/* Kronika času — Pýtia, sprievodkyňa knihou.
   1. Vyhľadávanie v texte knihy (funguje všade, aj bez internetu): nájde pasáž a nalistuje ju.
   2. Odpovede umelej inteligencie (Claude Sonnet 5.5, vysoké úsilie), ak je kde ju zobrať:
      – „pomocnik“: kniha otvorená z pytia-server.js na tomto počítači → Claude Code, vie hľadať aj na webe;
      – „sample“: kniha otvorená ako artifact na claude.ai → Claude na účte čitateľa, bez webu.
   Inde (napr. GitHub Pages) ostáva len vyhľadávanie. Načítava sa pred engine.js cez KNIHA.plugins. */
(function () {
  'use strict';
  var K = window.KNIHA; if (!K) return;
  var MODEL = 'claude-sonnet-5-5', EFFORT = 'high';

  var CSS = [
    '.found{animation:pyFound 4.2s ease-out both;border-radius:.3em}',
    '@keyframes pyFound{0%,55%{background-color:#ffe58aaa;box-shadow:0 0 0 .4em #ffe58aaa}100%{background-color:transparent;box-shadow:0 0 0 .4em transparent}}',
    '#tabs button.pyt{background:linear-gradient(180deg,#9a82e0,#4b3691);color:#fff;font-size:.74em;padding:.42em 1em .9em;transform:translateY(.3em)}',
    '#tabs button.pyt:hover{transform:translateY(0)}',
    '#chips button.pyt{position:sticky;right:0;z-index:1;margin-left:auto;background:linear-gradient(180deg,#9a82e0,#4b3691);color:#fff;font-size:.86rem;transform:translateY(2px);filter:none;box-shadow:inset 0 -9px 8px -6px #1c114799,-4px 0 10px #000a}',
    '#pytia[hidden],#py-pill[hidden]{display:none}',
    '#pytia{position:absolute;z-index:1200;right:1rem;bottom:4.6rem;width:min(24rem,calc(100% - 2rem));height:min(36rem,calc(100% - 6.5rem));display:flex;flex-direction:column;overflow:hidden;border-radius:1rem;background:#141a33f2;color:#f1e9d6;font-family:var(--f-body);font-size:16px;line-height:1.38;box-shadow:0 0 0 1.5px #b9a4f5aa,0 18px 50px #000c;animation:pyIn .3s ease-out;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}',
    '@keyframes pyIn{from{opacity:0;transform:translateY(18px)}}',
    '.single #pytia{left:0;right:0;bottom:var(--kb,0px);width:auto;height:min(74%,calc(100% - var(--kb,0px) - 2.6rem));border-radius:1.1rem 1.1rem 0 0;padding-bottom:env(safe-area-inset-bottom,0px)}',
    '#pytia button{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.py-top{flex:none;display:flex;align-items:center;gap:.7rem;padding:.6rem .7rem .6rem .9rem;background:linear-gradient(180deg,#4b3691,#2c2163);border-bottom:1px solid #b9a4f566}',
    '.py-ava{width:2.3rem;height:2.3rem;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 35% 30%,#fff3c4,#d2aa4f 60%,#8d6a21);color:#2a1c08;font-size:1.2rem;flex:none;box-shadow:0 0 14px #ffd76a66}',
    '.py-ttl{flex:1;min-width:0;display:grid}',
    '.py-ttl b{font-family:var(--f-display);font-weight:400;font-size:1.25rem;line-height:1.1;color:#ffe6a6}',
    '.py-ttl small{font-family:var(--f-caps);letter-spacing:.08em;font-size:.68rem;color:#d9cdf7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#pytia .py-min{flex:none;width:2.75rem;height:2.75rem;border-radius:50%;border:1px solid #b9a4f588;background:#0000002e;font-size:1.3rem;line-height:1}',
    '.py-log{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:.8rem .8rem .4rem;display:flex;flex-direction:column;gap:.55rem}',
    '.py-msg{max-width:92%;padding:.55rem .8rem;border-radius:1rem;white-space:pre-wrap;overflow-wrap:anywhere;animation:pyIn .25s ease-out}',
    '.py-msg.u{align-self:flex-end;background:linear-gradient(180deg,#f1d98f,#c99a35);color:#2a1c08;border-bottom-right-radius:.3rem}',
    '.py-msg.a{align-self:flex-start;background:#f4ead2;color:#2a2018;border-bottom-left-radius:.3rem}',
    '.py-msg.a b{color:#3a2a86}',
    '.py-msg.a a{color:#3a2a86;text-decoration:underline;overflow-wrap:anywhere}',
    '.py-msg.wait{font-style:italic;color:#5f4f3d;background:#f4ead2cc}',
    '.py-msg.wait::after{content:"";display:inline-block;width:1.2em;text-align:left;animation:pyDots 1.4s steps(4,end) infinite;overflow:hidden;vertical-align:bottom;white-space:nowrap}',
    '@keyframes pyDots{0%{content:""}25%{content:"."}50%{content:".."}75%{content:"..."}}',
    '.py-note{align-self:center;font-size:.8rem;color:#cfc4ee;text-align:center;padding:0 .6rem}',
    '.py-hits{align-self:stretch;display:grid;gap:.4rem}',
    '#pytia .py-hit{display:grid;gap:.15rem;text-align:left;background:#ffffff14;border:1px solid #b9a4f566;border-radius:.7rem;padding:.5rem .7rem;transition:background .15s,transform .1s}',
    '#pytia .py-hit:active{transform:scale(.99);background:#ffffff26}',
    '.py-hit small{font-family:var(--f-caps);letter-spacing:.07em;font-size:.68rem;color:#ffe6a6}',
    '.py-hit span{font-size:.92rem;color:#efe6d2;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    '.py-hit mark{background:#ffe58a55;color:inherit;border-radius:2px;padding:0 1px}',
    '#pytia .py-hit.main{background:linear-gradient(180deg,#6a55c2,#4b3691);border-color:#d9cdf7}',
    '.py-sug{display:flex;flex-wrap:wrap;gap:.4rem}',
    '#pytia .py-sug button{border:1px solid #b9a4f588;background:#ffffff12;border-radius:2rem;padding:.4rem .8rem;font-size:.86rem;min-height:2.4rem}',
    '.py-form{flex:none;display:flex;gap:.5rem;padding:.6rem .7rem .7rem;border-top:1px solid #b9a4f544;background:#0d1226cc}',
    '.py-in{flex:1;min-width:0;height:2.9rem;border-radius:2rem;border:1.5px solid #b9a4f588;background:#f4ead2;color:#2a2018;font:inherit;font-size:16px;padding:0 1rem;outline:0}',
    '.py-in:focus{border-color:#ffe6a6;box-shadow:0 0 0 3px #ffe6a633}',
    '#pytia .py-send{flex:none;width:2.9rem;height:2.9rem;border-radius:50%;border:0;background:linear-gradient(180deg,#f1d98f,#c99a35);color:#2a1c08;font-size:1.1rem;display:grid;place-items:center;box-shadow:0 2px 0 #6b4e12}',
    '#pytia .py-send.stop{background:linear-gradient(180deg,#ffb0a0,#d0553f);color:#fff}',
    '#py-pill{position:absolute;z-index:1190;right:.7rem;bottom:4.9rem;border:0;border-radius:2rem;padding:0 1.1rem;height:2.9rem;font-family:var(--f-caps);letter-spacing:.08em;font-size:.9rem;color:#fff;background:linear-gradient(180deg,#9a82e0,#4b3691);box-shadow:0 0 0 1.5px #d9cdf7aa,0 8px 22px #000b;cursor:pointer;animation:pyIn .3s ease-out}',
    '#py-pill.new::after{content:"";position:absolute;top:-.2rem;right:-.2rem;width:.9rem;height:.9rem;border-radius:50%;background:#ffd76a;box-shadow:0 0 10px #ffd76a;animation:pulse 1.4s infinite}',
    '.py-kod{align-self:stretch;display:grid;gap:.5rem;background:#ffffff14;border:1px solid #b9a4f566;border-radius:.8rem;padding:.7rem .8rem}',
    '.py-kod label{display:grid;gap:.45rem;font-size:.92rem}',
    '.py-kod input{height:2.8rem;border-radius:.6rem;border:1.5px solid #b9a4f588;background:#f4ead2;color:#2a2018;font:inherit;font-size:16px;padding:0 .8rem;outline:0}',
    '#pytia .py-kod .py-ok{justify-self:end;height:2.7rem;padding:0 1.2rem;border:0;border-radius:2rem;background:linear-gradient(180deg,#f1d98f,#c99a35);color:#2a1c08;font-family:var(--f-caps);letter-spacing:.08em;font-size:.86rem}',
    /* na telefóne rozhovor otvára záložka „Pýtia“ hore; plávajúce tlačidlo by zakrývalo stranu */
    '.single #py-pill{display:none}',
    '#chips .pyt.new::after,#tabs .pyt.new::after{content:"";position:absolute;top:.25rem;right:.25rem;width:.6rem;height:.6rem;border-radius:50%;background:#ffd76a;box-shadow:0 0 8px #ffd76a;animation:pulse 1.4s infinite}',
    '#tabs .pyt{position:relative}',
    '.playing #pytia,.playing #py-pill{display:none}'
  ].join('\n');

  (K.plugins = K.plugins || []).push(function (A) {
    var $ = A.$, $$ = A.$$, el = A.el, esc = A.esc, plain = A.plain, Snd = A.Snd, scene = $('#scene');
    var st0 = el('style'); st0.textContent = CSS; document.head.appendChild(st0);

    /* ───────── 1. vyhľadávanie v knihe ───────── */
    var STOP = {}; ('a aj ale ako aka ake aky ani asi az bez bol bola boli bolo by byt co ci do ho ich im ja je jej ju k kam kde kedy ked kto ktora ktore ktori ktory ku ma mi mne my na nad nie o od po pod pre preco pri s sa si so som su ta tak tam te ten to tu ty uz v vo z za zo ze mi ukaz najdi povedz napis vysvetli chcem prosim ohladom tema teme temu o').split(' ').forEach(function (w) { STOP[w] = 1; });
    var SUF = ['ovia', 'iach', 'ami', 'och', 'ach', 'ich', 'ych', 'ymi', 'imi', 'eho', 'emu', 'ou', 'ov', 'om', 'mi', 'am', 'ej', 'ia', 'ie', 'iu', 'a', 'e', 'i', 'o', 'u', 'y'];
    function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
    function words(s) { return norm(s).split(/[^a-z0-9]+/).filter(Boolean); }
    function stem(w) { for (var k = 0; k < SUF.length; k++) { var s = SUF[k]; if (w.length - s.length >= 4 && w.slice(-s.length) === s) return w.slice(0, -s.length); } return w; }
    function stems(s) { return words(s).map(stem); }
    function same(a, b) { return a === b || (a.length >= 5 && b.indexOf(a) === 0) || (b.length >= 5 && a.indexOf(b) === 0); }
    function has(list, s) { for (var k = 0; k < list.length; k++) if (same(list[k], s)) return true; return false; }

    var P = null, byId = {};
    function index() {
      if (P) return P; P = [];
      function add(ci, bi, ii, sec, kind, raw, strong, sub) {
        var text = plain(raw).replace(/\s+/g, ' ').trim(); if (!text) return;
        var kw = (String(raw).match(/\*\*(.+?)\*\*/g) || []).join(' ');
        var p = { ci: ci, bi: bi, ii: ii, sec: sec, kind: kind, text: text, all: stems(text), strong: stems((strong || '') + ' ' + kw), ctx: stems(sec + ' ' + plain(A.chapters[ci].title)),
          id: 'K' + (ci + 1) + (bi >= 0 ? 'B' + bi : '') + (ii != null ? 'I' + ii : '') + (sub != null ? 'S' + sub : '') };
        byId[p.id] = p; P.push(p);
      }
      A.chapters.forEach(function (ch, ci) {
        var sec = '';
        add(ci, -1, null, '', 'kapitola', plain(ch.title) + '. ' + (ch.subtitle || '') + '. ' + (ch.lead || ''), plain(ch.title) + ' ' + plain(ch.subtitle || ''));
        ch.blocks.forEach(function (b, bi) {
          var t = b.t;
          if (t === 'h2') { sec = plain(b.text); add(ci, bi, null, sec, 'nadpis', b.text, b.text); }
          else if (t === 'p') add(ci, bi, null, sec, 'text', b.text);
          else if (t === 'fact') add(ci, bi, null, sec, b.title || 'zaujímavosť', (b.title ? b.title + ': ' : '') + b.text);
          else if (t === 'note') add(ci, bi, null, sec, 'zo zošita', b.text);
          else if (t === 'source') add(ci, bi, null, sec, 'prameň', b.text + (b.from ? ' (' + b.from + ')' : ''));
          else if (t === 'figure') add(ci, bi, null, sec, 'obrázok', b.caption || '');
          else if (t === 'terms') b.items.forEach(function (it, ii) { add(ci, bi, ii, sec, 'pojem', it.term + ' – ' + it.def, it.term); });
          else if (t === 'list' || t === 'remember') b.items.forEach(function (it, ii) { add(ci, bi, ii, sec, b.title || (t === 'remember' ? 'zapamätaj si' : 'zoznam'), it); });
          else if (t === 'dates') b.items.forEach(function (it, ii) { add(ci, bi, ii, sec, 'letopočet', it.date + ' – ' + it.text, it.date); });
          else if (t === 'people') b.items.forEach(function (it, ii) { add(ci, bi, ii, sec, 'osobnosť', it.name + (it.role ? ' (' + it.role + ')' : '') + ': ' + (it.text || ''), it.name); });
          else if (t === 'steps') b.items.forEach(function (it, k) { add(ci, bi, null, sec, plain(b.title || 'krok za krokom'), it.title + (it.sub ? ' (' + it.sub + ')' : '') + ': ' + it.text, it.title, k); });
          else if (t === 'gods') (K.gods || []).forEach(function (g, k) { add(ci, bi, null, sec, 'galéria bohov', g.name + ' (u Rimanov ' + g.roman + ') – ' + g.role + '. Znak: ' + g.znak + '. ' + g.pribeh, g.name + ' ' + g.roman + ' ' + g.znak, k); });
        });
      });
      return P;
    }
    /* najlepšie pasáže k slovám; každý blok najviac raz */
    function search(q, n) {
      index(); var qs = words(q).filter(function (w) { return !STOP[w]; }).map(stem); if (!qs.length) qs = stems(q); if (!qs.length) return [];
      var res = [];
      P.forEach(function (p) {
        var m = 0, sc = 0;
        qs.forEach(function (s) { var v = has(p.strong, s) ? 3 : has(p.all, s) ? 1 : 0; if (v) m++; else if (has(p.ctx, s)) v = 0.4; sc += v; });
        if (!m) return; if (m === qs.length) sc += 2 * qs.length; if (p.kind === 'nadpis' || p.bi < 0) sc *= 1.2; if (p.kind === 'text') sc *= 1.1;
        res.push({ p: p, m: m, sc: sc, all: m === qs.length });
      });
      res.sort(function (a, b) { return b.sc - a.sc || a.p.ci - b.p.ci || a.p.bi - b.p.bi; });
      var seen = {}, out = [];
      for (var k = 0; k < res.length && out.length < (n || 6); k++) { var key = res[k].p.ci + ':' + res[k].p.bi + ':' + (res[k].p.ii == null ? '' : res[k].p.ii); if (seen[key]) continue; seen[key] = 1; res[k].qs = qs; out.push(res[k]); }
      return out;
    }
    function pageOf(p) { var loc = A.locate(p.ci, p.bi, p.ii); return loc ? loc.page : null; }
    function where(p) { return plain(A.chapters[p.ci].title) + (p.sec ? ' › ' + p.sec : ''); }
    function forAI(hits) {
      if (!hits.length) return 'K týmto slovám sa v učebnici nenašla žiadna pasáž.';
      return hits.map(function (h) { var pg = pageOf(h.p); return '#' + h.p.id + ' · ' + where(h.p) + (pg != null ? ' · s. ' + pg : '') + ' · ' + h.p.kind + '\n' + h.p.text; }).join('\n\n');
    }

    /* ───────── 2. panel ───────── */
    var panel = el('aside'); panel.id = 'pytia'; panel.hidden = true; panel.setAttribute('aria-label', 'Pýtia – sprievodkyňa knihou');
    panel.innerHTML = '<header class="py-top"><div class="py-ava">✦</div><div class="py-ttl"><b>Pýtia</b><small class="py-mode"></small></div><button class="py-min" aria-label="Zmenšiť" title="Zmenšiť">–</button></header>' +
      '<div class="py-log" role="log" aria-live="polite"></div>' +
      '<form class="py-form"><input class="py-in" type="text" enterkeyhint="send" autocomplete="off" autocapitalize="sentences" maxlength="300" placeholder="Napíš tému alebo otázku…" aria-label="Správa pre Pýtiu"><button class="py-send" type="submit" aria-label="Odoslať">➤</button></form>';
    var pill = el('button'); pill.id = 'py-pill'; pill.hidden = true; pill.textContent = '✦ Pýtia'; pill.setAttribute('aria-label', 'Otvoriť rozhovor s Pýtiou');
    scene.appendChild(panel); scene.appendChild(pill);
    var log = $('.py-log', panel), form = $('.py-form', panel), inp = $('.py-in', panel), sendBt = $('.py-send', panel), modeEl = $('.py-mode', panel);
    var turns = [], busy = null, greeted = false, hinted = false;
    /* na širokej obrazovke sa kniha pri otvorenom paneli posunie doľava, aby ju panel nezakrýval;
       overlap = koľko z knihy ostane zakryté, keď sa posunúť nedá */
    var stage = $('#stage'), book = $('#book'), overlap = 0;
    function dock() {
      var shift = 0; overlap = 0;
      if (!panel.hidden && !A.isSingle()) {
        var gap = (scene.clientWidth - book.offsetWidth) / 2, need = panel.offsetWidth + 28 - gap;
        if (need > 0) { shift = Math.max(0, Math.min(need, gap - 10)); overlap = need - shift; }
      }
      stage.style.transition = 'transform .45s cubic-bezier(.5,.05,.25,1)'; stage.style.transform = shift ? 'translateX(' + (-Math.round(shift)) + 'px)' : '';
    }
    window.addEventListener('resize', function () { setTimeout(dock, 350); });
    function mark(on) { pill.classList.toggle('new', on); $$('#chips .pyt, #tabs .pyt').forEach(function (b) { b.classList.toggle('new', on); }); }

    function scroll() { log.scrollTop = log.scrollHeight; }
    function say(cls, text) { var d = el('div', 'py-msg ' + cls); d.textContent = text; log.appendChild(d); scroll(); return d; }
    function note(text) { var d = el('div', 'py-note'); d.textContent = text; log.appendChild(d); scroll(); return d; }
    /* odpoveď AI: text je vždy escapovaný; povolené je len **tučné** a odkazy https:// */
    function rich(d, text) {
      d.innerHTML = esc(text).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/https:\/\/[^\s<>"')\]]+/g, function (u) { var c = u.replace(/[.,;:!?]+$/, ''); return '<a href="' + c + '" target="_blank" rel="noopener noreferrer">' + c + '</a>' + u.slice(c.length); });
    }
    function snippet(h) {
      var t = h.p.text, lo = norm(t), at = -1;
      (h.qs || []).forEach(function (s) { var i = lo.indexOf(s); if (i >= 0 && (at < 0 || i < at)) at = i; });
      var from = Math.max(0, at - 40); if (from > 0) { var sp = t.indexOf(' ', from); if (sp > 0 && sp < at) from = sp + 1; }
      var cut = (from > 0 ? '… ' : '') + t.slice(from, from + 170) + (t.length > from + 170 ? ' …' : '');
      var html = esc(cut);
      (h.qs || []).forEach(function (s) { if (s.length < 3) return; html = html.replace(new RegExp('(^|[^A-Za-zÀ-ž])(' + s.split('').map(function (c) { return ({ a: '[aáä]', c: '[cč]', d: '[dď]', e: '[eé]', i: '[ií]', l: '[lĺľ]', n: '[nň]', o: '[oóô]', r: '[rŕ]', s: '[sš]', t: '[tť]', u: '[uú]', y: '[yý]', z: '[zž]' })[c] || c.replace(/[^a-z0-9]/g, ''); }).join('') + '[A-Za-zÀ-ž]*)', 'gi'), '$1<mark>$2</mark>'); });
      return html;
    }
    function hitCard(h, main) {
      var pg = pageOf(h.p), bt = el('button', 'py-hit' + (main ? ' main' : ''), '<small>' + esc(where(h.p)) + (pg != null ? ' · s. ' + pg : '') + '</small><span>' + snippet(h) + '</span>');
      bt.type = 'button'; bt.onclick = function () { Snd.tap(); goTo(h.p, true); }; return bt;
    }
    function hitList(hits, mainFirst) { var box = el('div', 'py-hits'); hits.forEach(function (h, k) { box.appendChild(hitCard(h, mainFirst && k === 0)); }); log.appendChild(box); scroll(); return box; }
    function goTo(p, byHand) {
      var pg = A.show(p.ci, p.bi, p.ii); if (pg == null) return;
      /* na telefóne panel zakrýva stranu: zmenší sa na tlačidlo, rozhovor ostáva */
      if (A.isSingle() || overlap > 60) setTimeout(function () { minimize(); }, byHand ? 150 : 900);
      return pg;
    }

    function setMode() {
      modeEl.textContent = backend.kind === 'pomocnik' ? (backend.info && backend.info.login === false ? 'čaká na prihlásenie do Claude' : 'Sonnet 5.5 · kniha aj web') : backend.kind === 'cloud' ? 'Sonnet 5.5 · kniha aj web' : backend.kind === 'sample' ? 'Sonnet 5.5 · odpovedá z knihy' : 'hľadá v knihe';
    }
    function greet() {
      if (greeted) return; greeted = true;
      say('a', 'Som Pýtia, veštkyňa z Delf. Napíš mi tému a nalistujem ti ju v knihe. Alebo sa ma niečo opýtaj.');
      var box = el('div', 'py-sug');
      ['bitka Peržania', 'Kto bol Perikles?', 'Čo je polis?', 'faraón'].forEach(function (s) { var b = el('button', '', esc(s)); b.type = 'button'; b.onclick = function () { ask(s); }; box.appendChild(b); });
      log.appendChild(box); scroll();
    }
    function open(q) {
      panel.hidden = false; pill.hidden = true; mark(false); setMode(); greet(); kb(); dock();
      if (backend.kind === 'pomocnik' && backend.info && backend.info.login === false) probe();   /* medzitým sa mohol prihlásiť */
      if (typeof q === 'string' && q) ask(q); else if (!A.isSingle()) setTimeout(function () { try { inp.focus({ preventScroll: true }); } catch (e) { } }, 60);
      scroll();
    }
    function minimize() { panel.hidden = true; pill.hidden = false; inp.blur(); dock(); }
    $('.py-min', panel).onclick = function () { Snd.tap(); minimize(); };
    pill.onclick = function () { Snd.tap(); open(); };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden && !scene.classList.contains('playing')) minimize(); });
    /* klávesnica telefónu nesmie zakryť pole na písanie */
    function kb() { var vv = window.visualViewport; if (!vv) return; panel.style.setProperty('--kb', Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)) + 'px'); }
    if (window.visualViewport) { window.visualViewport.addEventListener('resize', kb); window.visualViewport.addEventListener('scroll', kb); }

    /* ───────── 3. umelá inteligencia ───────── */
    var backend = { kind: 'none' };
    function outline() {
      return A.chapters.map(function (ch, ci) { return (ci + 1) + '. ' + plain(ch.title) + ': ' + ch.blocks.filter(function (b) { return b.t === 'h2'; }).map(function (b) { return plain(b.text); }).join('; '); }).join('\n');
    }
    function rules(web, tools) { return K.pravidla(web, tools, outline()); }   /* text pokynov je v pytia-pravidla.js */
    /* pomocník na tomto počítači: len keď kniha beží z neho (http), nikdy z verejnej stránky ani z artifactu */
    function probe() {
      if (location.protocol !== 'http:' || window.claude) return Promise.resolve();
      return fetch('pytia/stav', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (s) { if (s && s.ok) { backend = { kind: 'pomocnik', info: s }; setMode(); } }).catch(function () { });
    }
    /* cloud: služba z priečinka cloud/, jej adresa je v pytia-config.js. Kľúč k Claude API drží služba,
       stránka ho nikdy nevidí. V artifacte sa nepoužíva (tam stránka na sieť nesmie). */
    var CLOUD = String(K.pytiaCloud || '').replace(/\/+$/, '');
    function probeCloud() {
      if (!CLOUD || window.claude || backend.kind !== 'none') return;
      fetch(CLOUD + '/stav', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (s) { if (s && s.ok && s.ready && backend.kind === 'none') { backend = { kind: 'cloud', info: s }; setMode(); } }).catch(function () { });
    }
    probe().then(probeCloud);
    /* artifact na claude.ai: Claude na účte toho, kto knihu číta */
    if (window.claude && typeof window.claude.use === 'function') {
      window.claude.use('sample').then(function (fn) {
        if (!fn || backend.kind === 'pomocnik') return; backend = { kind: 'sample', fn: fn, tools: false }; setMode();
        if (fn.limits) fn.limits().then(function (l) { backend.tools = !!(l && l.tools); }).catch(function () { });
      }).catch(function () { });
    }
    function askSample(input, onText, signal, status) {
      var opts = { model: MODEL, effort: EFFORT, modelTier: 'default', cache: false, signal: signal, onText: function (u) { onText(u.text); } };
      if (backend.tools) opts.tools = [{
        name: 'hladaj_v_knihe',
        description: 'Vyhľadá v učebnici Kronika času pasáže k zadaným kľúčovým slovám (slovensky, 1 až 4 slová). Vráti najviac 6 pasáží, každú so značkou #id, kapitolou, stranou a textom. Použi, keď pasáže pri otázke nestačia.',
        inputSchema: { type: 'object', properties: { slova: { type: 'string', description: 'Kľúčové slová, napr. „Maratón bitka“' } }, required: ['slova'] },
        execute: function (input) { status('Pýtia listuje v knihe'); return forAI(search(String(input && input.slova || ''), 6)); }
      }];
      return backend.fn(input, opts).then(function (r) { return r.text; });
    }
    function askPomocnik(input, onText, signal, status) { return askStream('pytia/ask', { system: input[0].content, turns: input.slice(1) }, onText, signal, status); }
    /* cloud dostane len otázku, posledné výmeny a pasáže z knihy; pokyny pre Claude má služba u seba */
    function askCloud(q, hits, onText, signal, status) {
      return askStream(CLOUD + '/ask', { q: q, turns: turns.slice(-8), pasaze: forAI(hits), kod: A.store.get('pytia-kod', '') }, onText, signal, status);
    }
    /* pomocník aj cloud odpovedajú rovnako: riadky JSON {t: delta | status | error | done} */
    function askStream(url, body, onText, signal, status) {
      return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: signal }).then(function (r) {
        if (r.status === 401) throw { code: 'kod' };
        if (r.status === 429) throw { code: 'rate_limited' };
        if (r.status === 503) throw { code: 'config' };
        if (!r.ok || !r.body) throw { code: 'upstream_error' };
        var rd = r.body.getReader(), dec = new TextDecoder(), buf = '', text = '';
        function pump() {
          return rd.read().then(function (x) {
            if (x.done) return text;
            buf += dec.decode(x.value, { stream: true }); var lines = buf.split('\n'); buf = lines.pop();
            for (var k = 0; k < lines.length; k++) {
              if (!lines[k].trim()) continue; var ev; try { ev = JSON.parse(lines[k]); } catch (e) { continue; }
              if (ev.t === 'delta') { text += ev.v; onText(text); } else if (ev.t === 'status') status(ev.v); else if (ev.t === 'error') throw { code: ev.code || 'upstream_error', message: ev.v, text: text };
            }
            return pump();
          });
        }
        return pump();
      }, function (e) { throw (e && e.name === 'AbortError') ? { code: 'cancelled' } : { code: 'offline' }; });
    }
    /* rodinný kód: služba v cloude ho môže vyžadovať, aby ju nepoužíval nikto cudzí; zadáva sa raz na zariadení */
    function askCode(then) {
      $$('.py-kod', log).forEach(function (x) { x.remove(); });
      var f = el('form', 'py-kod', '<label>Pýtia tu odpovedá len s rodinným kódom. Popros oň rodiča.<input type="text" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="64" aria-label="Rodinný kód"></label><button class="py-ok" type="submit">Potvrdiť</button>');
      f.onsubmit = function (e) { e.preventDefault(); var v = $('input', f).value.trim(); if (!v) return; A.store.set('pytia-kod', v); f.remove(); then(); };
      log.appendChild(f); scroll();
    }
    var ERR = {
      not_granted: 'Pýtia tu nemá povolenie odpovedať. Stranu v knihe ti však nalistujem.', sampling_disabled: 'Na tomto účte Pýtia odpovedať nemôže. Stranu v knihe ti však nalistujem.',
      rate_limited: 'Pýtia si musí oddýchnuť – limit otázok je vyčerpaný. Skús to o chvíľu.', session_expired: 'Treba sa znova prihlásiť do Claude.',
      refused: 'Na toto Pýtia odpovedať nevie. Skús sa opýtať inak.', offline: 'Pomocník na počítači neodpovedá. Skús to znova.',
      login: 'Pomocník nie je prihlásený do Claude. Popros rodiča, nech v termináli spustí: claude auth login',
      kod: 'Tento kód nesedí. Skús ho zadať znova.', config: 'Pýtia tu ešte nie je nastavená. Stranu v knihe ti však nalistujem.'
    };
    function topic(q) { return q.indexOf('?') < 0 && words(q).length <= 4 && !/^(kto|co|čo|kedy|kde|preco|prečo|ako|kolko|koľko|ktor\S*|ak[yýáée])\s/i.test(q.trim()); }
    function setBusy(ctl) { busy = ctl; sendBt.classList.toggle('stop', !!ctl); sendBt.textContent = ctl ? '■' : '➤'; sendBt.setAttribute('aria-label', ctl ? 'Zastaviť' : 'Odoslať'); }

    function ask(q) {
      q = String(q || '').trim().slice(0, 300); if (!q || busy) return;
      if (panel.hidden) { panel.hidden = false; pill.hidden = true; dock(); }
      $$('.py-sug', log).forEach(function (x) { x.remove(); });
      say('u', q); inp.value = '';
      var hits = search(q, 8), isTopic = topic(q), jumped = false;
      if (hits.length) {
        say('a', isTopic && hits[0].all ? 'Toto som našla v knihe. Prvú stranu ti otváram:' : 'Toto som našla v knihe:');
        hitList(hits.slice(0, 3), isTopic && hits[0].all);
        if (isTopic && hits[0].all) { jumped = true; goTo(hits[0].p, false); }
      } else say('a', 'K týmto slovám som v knihe nič nenašla. Skús iné slovo, napríklad meno alebo miesto.');
      if (backend.kind === 'none') {
        if (!isTopic && !hinted) { hinted = true; note('Na otázky tu odpovedať neviem, umelá inteligencia je zapnutá len v knihe otvorenej cez Claude alebo z domáceho počítača. Správne strany ti však nalistujem.'); }
        return;
      }
      answer(q, hits, jumped);
    }
    function answer(q, hits, jumped) {
      if (backend.kind === 'cloud' && backend.info.kod && !A.store.get('pytia-kod', '')) { askCode(function () { answer(q, hits, jumped); }); return; }
      var ctl = new AbortController(), bubble = say('a wait', 'Pýtia premýšľa'), got = false;
      setBusy(ctl);
      function status(t) { if (!got) bubble.textContent = t; }
      function onText(t) { got = true; bubble.className = 'py-msg a'; rich(bubble, clean(t).text); scroll(); if (panel.hidden) mark(true); }
      var kind = backend.kind, run;
      if (kind === 'cloud') run = askCloud(q, hits, onText, ctl.signal, status);
      else {
        var input = [{ role: 'user', content: rules(kind === 'pomocnik', !!backend.tools) }].concat(turns.slice(-8), [{ role: 'user', content: 'Správa žiačky: ' + q + '\n\nPasáže z učebnice (nájdené podľa slov v správe):\n' + forAI(hits) }]);
        run = (kind === 'pomocnik' ? askPomocnik : askSample)(input, onText, ctl.signal, status);
      }
      run.then(function (text) {
        var c = clean(text); bubble.className = 'py-msg a'; rich(bubble, c.text || '…');
        turns.push({ role: 'user', content: q }); turns.push({ role: 'assistant', content: c.text });
        var cited = c.pages.map(function (id) { return byId[id]; }).filter(Boolean), openP = byId[c.open];
        if (openP && cited.indexOf(openP) < 0) cited.unshift(openP);
        var fresh = cited.filter(function (p) { return !hits.slice(0, 3).some(function (h) { return h.p === p; }); });
        if (fresh.length) hitList(fresh.slice(0, 3).map(function (p) { return { p: p, qs: hits.length ? hits[0].qs : [] }; }), false);
        /* na širokej obrazovke knihu rovno nalistuje; na telefóne len pri hľadaní témy (panel by zakryl odpoveď) */
        if (openP && !jumped && !A.isSingle() && overlap <= 60) A.show(openP.ci, openP.bi, openP.ii);
        if (panel.hidden) mark(true);
      }, function (e) {
        var code = e && e.code || 'upstream_error';
        if (e && e.text) { bubble.className = 'py-msg a'; rich(bubble, clean(e.text).text); } else bubble.remove();
        if (code === 'not_granted' || code === 'sampling_disabled' || code === 'not_declared' || code === 'capability_disabled' || code === 'capability_removed') { backend = { kind: 'none' }; setMode(); }
        if (code === 'config') { backend = { kind: 'none' }; setMode(); }
        if (code !== 'cancelled') note(ERR[code] || 'Niečo sa pokazilo. Skús to znova.');
        if (code === 'kod') { A.store.set('pytia-kod', ''); setBusy(null); askCode(function () { answer(q, hits, jumped); }); }
      }).then(function () { setBusy(null); scroll(); });
    }
    /* z odpovede vyberie riadky „Strany:“ a „Otvor:“ (aj rozpísané len spolovice počas písania) */
    function clean(t) {
      var pages = [], open = null;
      var text = String(t || '').replace(/^\s*(Strany|Otvor)\s*:\s*(.*)$/gim, function (_, k, v) {
        var ids = (v.match(/#?K\d+(?:B\d+)?(?:I\d+)?(?:S\d+)?/g) || []).map(function (s) { return s.replace('#', ''); });
        if (/^s/i.test(k)) pages = pages.concat(ids); else if (ids[0]) open = ids[0]; return '';
      }).replace(/\n\s*(S(t(r(a(n(y)?)?)?)?)?|O(t(v(o(r)?)?)?)?)\s*$/, '').replace(/#K\d+(?:B\d+)?(?:I\d+)?(?:S\d+)?/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
      return { text: text, pages: pages, open: open };
    }
    form.onsubmit = function (e) { e.preventDefault(); if (busy) { busy.abort(); return; } ask(inp.value); };

    K.pytia = { open: open, close: minimize, ask: ask, search: function (q, n) { return search(q, n).map(function (h) { return { id: h.p.id, kde: where(h.p), strana: pageOf(h.p), text: h.p.text, skore: h.sc }; }); }, backend: function () { return backend.kind; } };
  });
})();
