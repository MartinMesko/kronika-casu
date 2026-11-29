#!/usr/bin/env node
/* Pýtia – pomocník na tomto počítači.

   Podáva knihu na http://localhost:8766 a na otázky z nej odpovedá cez Claude Code
   (príkaz `claude`), teda na predplatnom, ktorým je Claude Code na tomto počítači prihlásený.
   Model: Claude Sonnet 5.5, úsilie high. Claude tu má jediné nástroje: hľadanie na webe
   a čítanie stránok z povolených domén (DOMENY). Žiadne súbory, žiadne príkazy, žiadne konektory.

   Spustenie:   node pytia-server.js            (len tento počítač)
                node pytia-server.js --wifi     (aj telefón v tej istej Wi-Fi; adresu vypíše)
   Prihlásenie: claude auth login               (raz, v termináli) */
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const { spawn, execFile } = require('child_process');

const PORT = +process.env.PYTIA_PORT || 8766;
const WIFI = process.argv.includes('--wifi');
const ROOT = __dirname;
const MODEL = 'claude-sonnet-5-5', EFFORT = 'high';
const CLAUDE = process.env.PYTIA_CLAUDE || 'claude';
/* stránky, z ktorých smie Pýtia čítať */
const DOMENY = ['sk.wikipedia.org', 'cs.wikipedia.org', 'en.wikipedia.org', 'www.britannica.com', 'www.worldhistory.org',
  'www.snm.sk', 'www.sav.sk', 'www.pamiatky.sk', 'www.olympiady.sk', 'www.nivam.sk', 'www.khanacademy.org',
  'www.nationalgeographic.com', 'www.britishmuseum.org', 'www.metmuseum.org', 'www.livescience.com'];
const WEB = '\n\nDôveryhodné stránky, na ktorých smieš hľadať a z ktorých smieš čítať (pri hľadaní použi allowed_domains): ' + DOMENY.join(', ') +
  '. Iné stránky nepoužívaj. Hľadaj najviac trikrát a z webu preber len to, čo odpovedá na otázku.';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json',
  '.webmanifest': 'application/manifest+json', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.md': 'text/plain; charset=utf-8' };
/* Claude dostane čisté prostredie a prázdny priečinok: nič z tohto počítača nevidí */
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), 'pytia-'));
const ENV = { HOME: os.homedir(), PATH: process.env.PATH, USER: process.env.USER || '', LANG: 'en_US.UTF-8' };
if (process.env.CLAUDE_CODE_OAUTH_TOKEN) ENV.CLAUDE_CODE_OAUTH_TOKEN = process.env.CLAUDE_CODE_OAUTH_TOKEN;

let login = null, running = 0;
function checkLogin(done) {
  execFile(CLAUDE, ['auth', 'status'], { env: ENV, cwd: WORK, timeout: 15000 }, (err, out) => {
    try { login = !!JSON.parse(out).loggedIn; } catch (e) { login = !err && /logged ?in"?:\s*true/i.test(String(out)); }
    if (process.env.CLAUDE_CODE_OAUTH_TOKEN) login = true;
    if (done) done();
  });
}

function sameOrigin(req) {
  /* prehliadač posiela Origin pri POST; cudzia stránka tak pomocníka použiť nemôže */
  const o = req.headers.origin; if (!o) return true;
  try { return new URL(o).host === req.headers.host; } catch (e) { return false; }
}
function json(res, code, obj) { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); }

function ask(req, res) {
  if (!sameOrigin(req)) return json(res, 403, { error: 'origin' });
  if (running >= 2) return json(res, 429, { error: 'busy' });
  let body = '';
  req.on('data', d => { body += d; if (body.length > 400000) req.destroy(); });
  req.on('end', () => {
    let q; try { q = JSON.parse(body); } catch (e) { return json(res, 400, { error: 'json' }); }
    const turns = Array.isArray(q.turns) ? q.turns.filter(t => t && typeof t.content === 'string') : [];
    if (!turns.length || typeof q.system !== 'string') return json(res, 400, { error: 'shape' });
    const last = turns[turns.length - 1], earlier = turns.slice(0, -1);
    const prompt = (earlier.length ? 'Doterajší rozhovor:\n' + earlier.map(t => (t.role === 'assistant' ? 'Pýtia: ' : 'Žiačka: ') + t.content).join('\n') + '\n\n' : '') + last.content;
    res.writeHead(200, { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' });
    const send = o => { if (!res.writableEnded) res.write(JSON.stringify(o) + '\n'); };
    const args = ['-p', '--model', MODEL, '--effort', EFFORT, '--system-prompt', q.system + WEB,
      '--tools', 'WebSearch,WebFetch', '--allowedTools', 'WebSearch', ...DOMENY.map(d => 'WebFetch(domain:' + d + ')'),
      '--strict-mcp-config', '--mcp-config', '{"mcpServers":{}}', '--setting-sources', '', '--disable-slash-commands', '--no-session-persistence',
      '--output-format', 'stream-json', '--verbose', '--include-partial-messages'];
    running++;
    const child = spawn(CLAUDE, args, { cwd: WORK, env: ENV, stdio: ['pipe', 'pipe', 'pipe'] });
    let buf = '', sent = false, finished = false, failed = false, errText = '';
    const kill = setTimeout(() => child.kill('SIGTERM'), 5 * 60 * 1000);
    const finish = () => { if (finished) return; finished = true; running--; clearTimeout(kill); if (!res.writableEnded) res.end(); };
    child.stdin.end(prompt);
    child.stderr.on('data', d => { errText += d; });
    child.stdout.on('data', d => {
      buf += d; const lines = buf.split('\n'); buf = lines.pop();
      for (const line of lines) {
        if (!line.trim()) continue; let ev; try { ev = JSON.parse(line); } catch (e) { continue; }
        if (ev.type === 'stream_event' && ev.event) {
          const e = ev.event;
          if (e.type === 'content_block_delta' && e.delta && e.delta.type === 'text_delta' && e.delta.text) { sent = true; send({ t: 'delta', v: e.delta.text }); }
          else if (e.type === 'content_block_start' && e.content_block && /tool_use/.test(e.content_block.type || '')) {
            if (sent) send({ t: 'delta', v: '\n\n' });
            send({ t: 'status', v: /fetch/i.test(e.content_block.name || '') ? 'Pýtia číta stránku na webe' : 'Pýtia hľadá na webe' });
          }
        } else if (ev.type === 'result') {
          const text = String(ev.result || '');
          if (ev.is_error) { failed = true; const auth = /authenticate|log ?in|sign in/i.test(text); if (auth) login = false; send({ t: 'error', code: auth ? 'login' : /limit/i.test(text) ? 'rate_limited' : 'upstream_error', v: text.slice(0, 300) }); }
          else { if (!sent && text) send({ t: 'delta', v: text }); send({ t: 'done' }); }
        }
      }
    });
    child.on('error', e => { send({ t: 'error', code: 'upstream_error', v: 'claude: ' + e.message }); finish(); });
    child.on('close', code => { if (code && !sent && !failed) send({ t: 'error', code: 'upstream_error', v: (errText || 'claude skončil s kódom ' + code).slice(0, 300) }); finish(); });
    res.on('close', () => { if (!finished) child.kill('SIGTERM'); });
  });
}

function serveFile(req, res) {
  let p; try { p = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch (e) { res.writeHead(400); return res.end(); }
  if (p.endsWith('/')) p += 'index.html';
  const file = path.normalize(path.join(ROOT, p));
  if (!file.startsWith(ROOT + path.sep) || path.basename(file).startsWith('.') || file.includes(path.sep + '.git' + path.sep)) { res.writeHead(403); return res.end(); }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Nenašlo sa.'); }
    const head = { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' };
    const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (m && (m[1] || m[2])) {   /* video v Safari potrebuje čiastočné odpovede */
      let a = m[1] ? +m[1] : Math.max(0, st.size - +m[2]), b = m[1] && m[2] ? Math.min(+m[2], st.size - 1) : st.size - 1;
      if (a > b || a >= st.size) { res.writeHead(416, { 'Content-Range': 'bytes */' + st.size }); return res.end(); }
      res.writeHead(206, { ...head, 'Content-Range': 'bytes ' + a + '-' + b + '/' + st.size, 'Content-Length': b - a + 1 });
      return req.method === 'HEAD' ? res.end() : fs.createReadStream(file, { start: a, end: b }).pipe(res);
    }
    res.writeHead(200, { ...head, 'Content-Length': st.size });
    req.method === 'HEAD' ? res.end() : fs.createReadStream(file).pipe(res);
  });
}

const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  if (url === '/pytia/stav') {
    const say = () => json(res, 200, { ok: true, model: MODEL, effort: EFFORT, web: true, login: login });
    return login ? say() : checkLogin(say);   /* po `claude auth login` netreba pomocníka reštartovať */
  }
  if (url === '/pytia/ask' && req.method === 'POST') return ask(req, res);
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
  serveFile(req, res);
});
checkLogin(() => {
  server.listen(PORT, WIFI ? '0.0.0.0' : '127.0.0.1', () => {
    console.log('Kronika času s Pýtiou: http://localhost:' + PORT);
    if (WIFI) for (const list of Object.values(os.networkInterfaces())) for (const n of list || []) if (n.family === 'IPv4' && !n.internal) console.log('Na telefóne v tej istej Wi-Fi: http://' + n.address + ':' + PORT);
    console.log(login ? 'Claude Code je prihlásený (' + MODEL + ', úsilie ' + EFFORT + ').' : 'POZOR: Claude Code nie je prihlásený. Spusti raz: claude auth login');
  });
});
