/* Pýtia v cloude – Cloudflare Worker.

   Verejná kniha (GitHub Pages) sem pošle otázku, posledné výmeny rozhovoru a pasáže, ktoré k otázke
   našla v knihe. Služba zavolá Claude API (Sonnet 5.5, úsilie high, hľadanie na webe len na
   povolených doménach) a odpoveď posiela späť po kúskoch ako riadky JSON:
     {"t":"status","v":"…"}  {"t":"delta","v":"…"}  {"t":"done"}  {"t":"error","code":"…"}

   Kľúč k API je tajomstvo služby (ANTHROPIC_API_KEY), stránka ho nikdy nevidí. Pokyny pre Claude
   (prompt.js, generuje ich build.js) sú tiež tu, nie na stránke: kto pozná adresu služby,
   nedostane všeobecný prístup ku Claude, len Pýtiu.

   Ochrana pred cudzím používaním a účtom za API:
   - PYTIA_KOD (tajomstvo, voliteľné): rodinný kód, bez ktorého služba neodpovie;
   - odpovedá len stránkam z ORIGINS (plus PYTIA_DEV_ORIGIN pri vývoji);
   - obmedzená dĺžka otázky, histórie, pasáží aj odpovede; najviac 3 hľadania na webe na otázku;
   - hrubá brzda na počet otázok z jednej adresy.
   Skutočný strop výdavkov sa nastavuje v Claude Console (mesačný limit). */
import Anthropic from '@anthropic-ai/sdk';
import { SYSTEM } from './prompt.js';

const MODEL = 'claude-sonnet-5-5';
const EFFORT = 'high';
const MAX_TOKENS = 8000;            // strop jednej odpovede vrátane premýšľania; drží cenu otázky na uzde
const ORIGINS = ['https://martinmesko.github.io'];
/* stránky, na ktorých smie Pýtia hľadať (subdomény sú zahrnuté) */
const DOMENY = ['wikipedia.org', 'britannica.com', 'worldhistory.org', 'snm.sk', 'sav.sk', 'pamiatky.sk', 'olympiady.sk', 'nivam.sk',
  'khanacademy.org', 'nationalgeographic.com', 'britishmuseum.org', 'metmuseum.org', 'livescience.com'];
const LIMIT = { q: 300, turn: 2500, turns: 8, pasaze: 16000, body: 60000, perMinute: 10 };

const hits = new Map();   // adresa → časy posledných otázok (len v pamäti jednej inštancie: brzda, nie účtovníctvo)
function throttled(ip) {
  const now = Date.now(), list = (hits.get(ip) || []).filter(t => now - t < 60000);
  if (list.length >= LIMIT.perMinute) { hits.set(ip, list); return true; }
  list.push(now); hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return false;
}
function sameText(a, b) {   // porovnanie kódu bez úniku cez čas
  a = String(a || ''); b = String(b || ''); let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}
function json(obj, status, headers) {
  return new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers } });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url), origin = request.headers.get('Origin') || '';
    const allowed = ORIGINS.includes(origin) || (!!env.PYTIA_DEV_ORIGIN && origin === env.PYTIA_DEV_ORIGIN);
    const cors = allowed ? { 'Access-Control-Allow-Origin': origin, 'Vary': 'Origin' } : {};
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: allowed ? 204 : 403, headers: { ...cors, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' } });
    }
    if (url.pathname === '/stav' && request.method === 'GET') {
      return json({ ok: true, model: MODEL, effort: EFFORT, web: true, kod: !!env.PYTIA_KOD, ready: !!env.ANTHROPIC_API_KEY }, 200, cors);
    }
    if (url.pathname === '/ask' && request.method === 'POST') {
      if (!allowed) return json({ error: 'origin' }, 403, cors);
      return ask(request, env, ctx, cors);
    }
    return json({ error: 'not_found' }, 404, cors);
  }
};

async function ask(request, env, ctx, cors) {
  if (!env.ANTHROPIC_API_KEY) return json({ error: 'config' }, 503, cors);
  const raw = await request.text();
  if (raw.length > LIMIT.body) return json({ error: 'too_large' }, 413, cors);
  let body; try { body = JSON.parse(raw); } catch (e) { return json({ error: 'json' }, 400, cors); }
  if (env.PYTIA_KOD && !sameText(body.kod, env.PYTIA_KOD)) return json({ error: 'kod' }, 401, cors);
  if (throttled(request.headers.get('CF-Connecting-IP') || 'local')) return json({ error: 'rate_limited' }, 429, cors);

  const q = typeof body.q === 'string' ? body.q.trim().slice(0, LIMIT.q) : '';
  if (!q) return json({ error: 'shape' }, 400, cors);
  const pasaze = typeof body.pasaze === 'string' ? body.pasaze.slice(0, LIMIT.pasaze) : '';
  /* história: len text, striedavo žiačka / Pýtia, musí začínať žiačkou */
  let turns = (Array.isArray(body.turns) ? body.turns : [])
    .filter(t => t && (t.role === 'user' || t.role === 'assistant') && typeof t.content === 'string' && t.content.trim())
    .slice(-LIMIT.turns).map(t => ({ role: t.role, content: t.content.slice(0, LIMIT.turn) }));
  while (turns.length && turns[0].role !== 'user') turns.shift();
  const messages = [...turns, { role: 'user', content: 'Správa žiačky: ' + q + '\n\nPasáže z učebnice (nájdené podľa slov v správe):\n' + (pasaze || 'K týmto slovám sa v učebnici nenašla žiadna pasáž.') }];

  const { readable, writable } = new TransformStream();
  const writer = writable.getWriter(), enc = new TextEncoder();
  const send = o => writer.write(enc.encode(JSON.stringify(o) + '\n')).catch(() => { });
  ctx.waitUntil(answer(env, messages, send, request.signal).finally(() => writer.close().catch(() => { })));
  return new Response(readable, { status: 200, headers: { ...cors, 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store' } });
}

async function answer(env, messages, send, signal) {
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, baseURL: env.ANTHROPIC_BASE_URL || undefined, maxRetries: 1 });
  let wrote = false;
  try {
    /* hľadanie na webe beží na strane Anthropicu; dlhý ťah sa môže prerušiť (pause_turn) a treba ho poslať späť */
    for (let round = 0; round < 3; round++) {
      const stream = client.beta.messages.stream({
        model: MODEL,
        max_tokens: MAX_TOKENS,
        output_config: { effort: EFFORT },
        /* ak bezpečnostný filter Sonnet 5.5 odmietne, API skúsi odporúčaný náhradný model */
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        /* pokyny a zoznam nástrojov sa nemenia → dajú sa čítať z cache */
        system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }],
        tools: [{ type: 'web_search_20260209', name: 'web_search', max_uses: 3, allowed_domains: DOMENY }],
        messages
      }, { signal });
      let afterTool = false;
      for await (const event of stream) {
        if (event.type === 'content_block_start') {
          const kind = event.content_block.type;
          if (kind === 'server_tool_use') { afterTool = true; send({ t: 'status', v: 'Pýtia hľadá na webe' }); }
          else if (kind === 'text' && afterTool && wrote) { send({ t: 'delta', v: '\n\n' }); afterTool = false; }
        } else if (event.type === 'content_block_delta' && event.delta.type === 'text_delta' && event.delta.text) {
          wrote = true; send({ t: 'delta', v: event.delta.text });
        }
      }
      const message = await stream.finalMessage();
      if (message.stop_reason === 'pause_turn') { messages.push({ role: 'assistant', content: message.content }); continue; }
      if (message.stop_reason === 'refusal') { send({ t: 'error', code: 'refused' }); return; }
      break;
    }
    send({ t: 'done' });
  } catch (err) {
    if (err instanceof Anthropic.APIUserAbortError) return;
    let code = 'upstream_error';
    if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError) code = 'config';
    else if (err instanceof Anthropic.RateLimitError) code = 'rate_limited';
    else if (err instanceof Anthropic.APIError && err.status === 400 && /credit|billing/i.test(err.message || '')) code = 'config';
    console.error('pytia', code, err && err.status, err && err.message);
    send({ t: 'error', code });
  }
}
