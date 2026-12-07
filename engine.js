/* Kronika času — motor knihy: stránkovanie, 3D listovanie, interaktívne bloky. */
(function () {
  'use strict';
  var K = window.KNIHA;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmt(s) {
    return esc(s).replace(/\*\*(.+?)\*\*/g, '<b class="kw">$1</b>').replace(/==(.+?)==/g, '<mark>$1</mark>').replace(/\*(.+?)\*/g, '<em>$1</em>');
  }
  function plain(s) { return String(s || '').replace(/\*\*|==|\*/g, ''); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('kronika:' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('kronika:' + k, JSON.stringify(v)); } catch (e) { } }
  };
  var ERAS = {
    uvod: { name: 'Úvod', color: '#3b4a7a' }, pravek: { name: 'Pravek', color: '#a04a1c' },
    kovy: { name: 'Doba kovov', color: '#2a6f61' }, orient: { name: 'Starý Orient', color: '#1d4f9a' },
    azia: { name: 'Ázia', color: '#a1263c' }, grecko: { name: 'Grécko', color: '#0e6585' },
    final: { name: 'Skúška', color: '#7a5a14' }, olymp: { name: 'Olympiáda', color: '#5b2a86' }
  };
  var ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI'];
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var chapters = K.chapters.slice().sort(function (a, b) { return a.order - b.order; });
  var lekcie = (K.ucivo || []).slice().sort(function (a, b) { return a.order - b.order; }), olStart = null;
  var scene = $('#scene'), stage = $('#stage'), shift = $('#shift'), book = $('#book'), leavesEl = $('#leaves'),
    measure = $('#measure'), tabsEl = $('#tabs'), chipsEl = $('#chips');
  var seq = [], leaves = [], cur = 0, side = 'R', single = false, pw = 0, ph = 0, L = 0;
  var examPage = -1, tocPage = 4, flying = 0;

  /* Kniha je tichá: žiadne zvuky. Snd ostáva ako prázdna náhrada, aby volania v knihe a v doplnkoch
     (games.js, pytia.js) nič nerobili a nebolo ich treba prepisovať. */
  var noop = function () { };
  var Snd = { on: false, flip: noop, tone: noop, ok: noop, bad: noop, tap: noop, fanfare: noop };

  /* ───────── media ───────── */
  function mediaBox(id, cls, alt) {
    var m = K.media[id], box = el('div', cls);
    if (!m || !m.img) { box.classList.add('ph'); if (cls === 'frame') box.textContent = 'ilustrácia'; return box; }
    var img = el('img'); img.alt = alt ? plain(alt) : ''; img.decoding = 'async'; img.dataset.src = m.img; box.appendChild(img);
    if (m.vid) {
      var v = el('video'); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.dataset.src = m.vid;
      v.addEventListener('playing', function () { v.classList.add('live'); });
      box.appendChild(v); box.classList.add('haslive');
    }
    if (cls === 'frame') { box.appendChild(el('div', 'glare')); if (m.vid) box.appendChild(el('span', 'livetag', 'živý obraz')); }
    return box;
  }

  /* images get their src only when their leaf comes near, so the book opens fast */
  function hydrate(root) { $$('img[data-src]', root).forEach(function (im) { im.src = im.dataset.src; im.removeAttribute('data-src'); }); }

  /* ───────── static blocks ───────── */
  var R = {
    h2: function (b) { return el('h2', 'b-h2', fmt(b.text)); },
    p: function (b) { return el('p', 'b-p' + (b.lead ? ' lead' : ''), fmt(b.text)); },
    fact: function (b) { return el('div', 'box b-fact', '<h4>' + esc(b.title || 'Vieš, že…?') + '</h4><div>' + fmt(b.text) + '</div>'); },
    note: function (b) { return el('div', 'b-note', '<h4>' + esc(b.title || 'Zo zošita') + '</h4>' + fmt(b.text)); },
    source: function (b) { return el('blockquote', 'b-source', fmt(b.text) + (b.from ? '<cite>' + esc(b.from) + '</cite>' : '')); },
    figure: function (b) { var f = el('figure', 'fig'); f.appendChild(mediaBox(b.img, 'frame', b.caption)); if (b.caption) f.appendChild(el('figcaption', '', fmt(b.caption))); return f; }
  };
  function titled(cls, b, cont, inner) {
    var d = el('div', cls); if (b.title && !cont) d.appendChild(el('h4', '', esc(b.title)));
    var host = el(inner); d.appendChild(host); return [d, host];
  }
  var S = {
    terms: function (b) { return { items: b.items, wrap: function () { var d = el('div', 'box b-terms'), dl = el('dl'); d.appendChild(dl); return [d, dl]; }, item: function (it) { return el('div', '', '<dt>' + fmt(it.term) + '</dt><dd>' + fmt(it.def) + '</dd>'); } }; },
    list: function (b) { return { items: b.items, wrap: function (c) { return titled('b-list', b, c, 'ul'); }, item: function (it) { return el('li', '', fmt(it)); } }; },
    dates: function (b) { return { items: b.items, wrap: function (c) { return titled('b-dates', b, c, 'ol'); }, item: function (it) { return el('li', '', '<time>' + fmt(it.date) + '</time><span>' + fmt(it.text) + '</span>'); } }; },
    people: function (b) {
      return { items: b.items, wrap: function (c) { var r = titled('b-people', b, c, 'div'); r[1].className = 'ppl'; return r; },
        item: function (it) { return el('div', 'who', '<div class="ava">' + esc(plain(it.name).trim().charAt(0)) + '</div><div><b>' + fmt(it.name) + '</b>' + (it.role ? ' <i>' + esc(it.role) + '</i>' : '') + '<p>' + fmt(it.text || '') + '</p></div>'); } };
    },
    remember: function (b) {
      return { items: b.items, wrap: function (c) { var d = el('div', 'box b-remember'); if (!c) d.appendChild(el('h4', '', esc(b.title || 'Zapamätaj si'))); var ul = el('ul'); d.appendChild(ul); return [d, ul]; },
        item: function (it) { return el('li', '', fmt(it)); } };
    }
  };

  /* ───────── widgets ───────── */
  function shell(badge, title, intro) {
    var root = el('div', 'w');
    root.innerHTML = '<div class="w-head"><span class="w-badge">' + esc(badge) + '</span>' + (title ? '<h3>' + fmt(title) + '</h3>' : '') + (intro ? '<p>' + fmt(intro) + '</p>' : '') + '</div><div class="w-body"><div class="w-in"></div></div><div class="w-foot"></div>';
    root.body = $('.w-in', root); root.foot = $('.w-foot', root); return root;
  }
  function medalFor(pct) { return pct >= 90 ? ['g', 'Zlato'] : pct >= 70 ? ['s', 'Striebro'] : pct >= 50 ? ['b', 'Bronz'] : ['n', 'Tréning']; }
  var W = {};
  W.quiz = function (b, ch, o) {
    o = o || {};
    var root = shell(o.badge || 'Kvíz', b.title || 'Skúška z kapitoly', o.intro), body = root.body;
    root.foot.innerHTML = '<div class="dots"></div><button class="btn next" disabled>Ďalej</button>';
    var dots = $('.dots', root), next = $('.next', root), items, i, score, marks, done;
    var key = 'quiz:' + (o.key || (ch && ch.id));
    function start() { items = o.pick ? o.pick() : shuffle(b.items); i = 0; score = 0; marks = []; done = false; show(); }
    function drawDots() { dots.innerHTML = items.map(function (_, k) { return '<i class="' + (marks[k] === true ? 'ok' : marks[k] === false ? 'no' : '') + (k === i && !done ? ' cur' : '') + '"></i>'; }).join(''); }
    function show() {
      var it = items[i]; next.disabled = true; next.textContent = i === items.length - 1 ? 'Vyhodnoť' : 'Ďalej';
      var ord = it.options.map(function (_, k) { return k; }); if (it.options.length > 2) ord = shuffle(ord);
      body.innerHTML = ''; if (it.from) body.appendChild(el('div', 'sub', esc(it.from)));
      body.appendChild(el('p', 'q', fmt(it.q)));
      var box = el('div', 'opts');
      ord.forEach(function (k, n) {
        var bt = el('button', 'opt', '<span class="l">' + 'ABCD'.charAt(n) + '</span><span>' + fmt(it.options[k]) + '</span>'); bt.dataset.k = k;
        bt.onclick = function () {
          var ok = k === it.answer; marks[i] = ok; if (ok) score++;
          $$('.opt', box).forEach(function (x) { x.classList.add('done'); if (+x.dataset.k === it.answer) x.classList.add('ok'); else if (x === bt) x.classList.add('no'); else x.classList.add('dim'); });
          Snd[ok ? 'ok' : 'bad'](); if (it.why) { var w = el('div', 'why', fmt(it.why)); body.appendChild(w); w.scrollIntoView && root.querySelector('.w-body').scrollTo(0, 9999); }
          next.disabled = false; drawDots();
        };
        box.appendChild(bt);
      });
      body.appendChild(box); root.querySelector('.w-body').scrollTo(0, 0); drawDots();
    }
    function finish() {
      done = true; var pct = Math.round(100 * score / items.length), m = medalFor(pct), best = store.get(key, 0);
      if (pct > best) { store.set(key, pct); best = pct; }
      body.innerHTML = '<div class="result"><div class="medal ' + m[0] + '">' + m[1] + '</div><div class="big">' + score + ' / ' + items.length + '</div>' +
        '<div>' + (pct >= 90 ? 'Výborne! Toto učivo ovládaš ako olympionička.' : pct >= 70 ? 'Veľmi dobre. Ešte pár detailov a je to zlato.' : pct >= 50 ? 'Dobrý základ. Prelistuj si kapitolu a skús to znova.' : 'Nevadí, každý šampión začínal tréningom. Vráť sa ku kapitole a skús znova.') + '</div>' +
        '<div class="sub">Tvoj rekord: ' + best + ' %</div></div>';
      if (o.back) { var bb = el('button', 'btn ghost', 'Iný okruh'); bb.onclick = function () { o.back(); }; $('.result', body).appendChild(bb); }
      next.textContent = 'Skús znova'; next.disabled = false; drawDots(); updateLaurels();
      if (pct >= 70) { Snd.fanfare(); confetti(); }
    }
    next.onclick = function () { if (done) start(); else if (i < items.length - 1) { i++; show(); } else finish(); };
    root._init = start; return root;
  };
  W.cards = function (b) {
    var root = shell('Kartičky', b.title || 'Kartičky na opakovanie', 'Najprv si odpovedz v duchu, potom kartičku otoč.'), body = root.body;
    body.classList.add('fill');
    root.foot.innerHTML = '<button class="btn ghost no">Ešte neviem</button><span class="sub cnt"></span><button class="btn yes">Viem</button>';
    var q, cnt = $('.cnt', root), card;
    function show() {
      if (!q.length) { body.innerHTML = '<div class="result"><div class="laur">❦ ❦ ❦</div><div class="big">Hotovo</div><div>Všetky kartičky vieš. Zopakuj si ich znova o pár dní.</div><button class="btn again">Ešte raz</button></div>'; $('.again', body).onclick = start; cnt.textContent = ''; root.foot.style.visibility = 'hidden'; Snd.ok(); return; }
      root.foot.style.visibility = ''; var it = q[0];
      body.innerHTML = '<div class="cardwrap"><div class="fcard"><div class="fa"><span>' + fmt(it.q) + '</span><small>ŤUKNI A OTOČ</small></div><div class="fb"><span>' + fmt(it.a) + '</span></div></div></div>';
      card = $('.fcard', body); card.onclick = function () { card.classList.toggle('flip'); Snd.tap(); };
      cnt.textContent = 'zostáva ' + q.length;
    }
    function start() { q = shuffle(b.items); show(); }
    $('.yes', root).onclick = function () { q.shift(); show(); };
    $('.no', root).onclick = function () { q.push(q.shift()); show(); };
    root._init = start; return root;
  };
  W.order = function (b) {
    var root = shell('Zoraď', b.title, b.prompt || 'Zoraď od najstaršieho po najmladšie. Ťukni na dve položky a vymenia sa.'), body = root.body;
    root.foot.innerHTML = '<span class="sub msg"></span><button class="btn chk">Skontroluj</button>';
    var arr, sel = -1, msg = $('.msg', root), solved = false;
    function draw(marks) {
      body.innerHTML = ''; var box = el('div', 'ord');
      arr.forEach(function (k, n) {
        var bt = el('button', (n === sel ? 'sel ' : '') + (marks ? (k === n ? 'ok' : 'no') : ''), '<span class="num">' + (n + 1) + '.</span><span>' + fmt(b.items[k]) + '</span>');
        bt.onclick = function () {
          if (solved) return; Snd.tap();
          if (sel < 0) { sel = n; } else { var t = arr[sel]; arr[sel] = arr[n]; arr[n] = t; sel = -1; }
          msg.textContent = ''; draw();
        };
        box.appendChild(bt);
      });
      body.appendChild(box);
    }
    function start() { solved = false; sel = -1; msg.textContent = ''; do { arr = shuffle(b.items.map(function (_, k) { return k; })); } while (b.items.length > 1 && arr.every(function (k, n) { return k === n; })); draw(); $('.chk', root).textContent = 'Skontroluj'; }
    $('.chk', root).onclick = function () {
      if (solved) { start(); return; }
      var ok = arr.every(function (k, n) { return k === n; }); sel = -1; draw(true);
      if (ok) { solved = true; msg.textContent = 'Správne poradie!'; Snd.ok(); $('.chk', root).textContent = 'Znova'; }
      else { msg.textContent = 'Zelené sú na mieste, červené presuň.'; Snd.bad(); }
    };
    root._init = start; return root;
  };
  W.match = function (b) {
    var root = shell('Spoj dvojice', b.title, b.prompt || 'Ťukni na pojem a potom na to, čo k nemu patrí.'), body = root.body;
    root.foot.innerHTML = '<span class="sub msg"></span><button class="btn ghost again">Znova</button>';
    var msg = $('.msg', root), selA = null, selB = null, left;
    function start() {
      body.innerHTML = ''; selA = selB = null; left = b.pairs.length; msg.textContent = '';
      var box = el('div', 'mt'), perm = shuffle(b.pairs.map(function (_, k) { return k; })), permA = shuffle(b.pairs.map(function (_, k) { return k; }));
      permA.forEach(function (ka, n) {
        var a = el('button', 'a', fmt(b.pairs[ka][0])); a.dataset.k = ka;
        var bb = el('button', 'b', fmt(b.pairs[perm[n]][1])); bb.dataset.k = perm[n];
        a.onclick = function () { pick(a, 'a'); }; bb.onclick = function () { pick(bb, 'b'); };
        box.appendChild(a); box.appendChild(bb);
      });
      body.appendChild(box);
    }
    function pick(bt, s) {
      Snd.tap();
      if (s === 'a') { if (selA) selA.classList.remove('sel'); selA = bt; } else { if (selB) selB.classList.remove('sel'); selB = bt; }
      bt.classList.add('sel');
      if (selA && selB) {
        var a = selA, c = selB; selA = selB = null; a.classList.remove('sel'); c.classList.remove('sel');
        if (a.dataset.k === c.dataset.k) { a.classList.add('done'); c.classList.add('done'); left--; Snd.ok(); if (!left) msg.textContent = 'Všetko správne spojené!'; }
        else { a.classList.add('no'); c.classList.add('no'); Snd.bad(); setTimeout(function () { a.classList.remove('no'); c.classList.remove('no'); }, 400); }
      }
    }
    $('.again', root).onclick = start; root._init = start; return root;
  };
  W.steps = function (b) {
    var root = shell('Krok za krokom', b.title, b.intro), body = root.body, i = 0;
    root.foot.innerHTML = '<div class="track"></div><button class="btn nx">Ďalej</button>';
    var track = $('.track', root), nx = $('.nx', root);
    function show() {
      var it = b.items[i]; body.innerHTML = ''; var v = el('div', 'st-view');
      if (it.img && K.media[it.img]) { v.appendChild(mediaBox(it.img, 'frame', it.title)); hydrate(v); }
      v.appendChild(el('div', 'sub', (i + 1) + ' / ' + b.items.length + (it.sub ? ' · ' + esc(it.sub) : '')));
      v.appendChild(el('h4', '', fmt(it.title))); v.appendChild(el('p', '', fmt(it.text))); body.appendChild(v);
      track.innerHTML = '';
      b.items.forEach(function (_, k) {
        if (k) track.appendChild(el('i'));
        var bt = el('button', k === i ? 'cur' : '', String(k + 1)); bt.setAttribute('aria-label', 'Krok ' + (k + 1));
        bt.onclick = function () { i = k; Snd.tap(); show(); }; track.appendChild(bt);
      });
      nx.textContent = i === b.items.length - 1 ? 'Od začiatku' : 'Ďalej';
    }
    nx.onclick = function () { i = (i + 1) % b.items.length; Snd.tap(); show(); };
    root._init = show; return root;
  };
  W.reveal = function (items, title) {
    var root = shell('Opakovačka', title, 'Než pôjdeš ďalej: vieš ešte, čo znamenajú tieto pojmy?'), box = el('div', 'rv');
    items.forEach(function (it) { var bt = el('button', '', '<b>' + fmt(it.term) + '</b><span>' + fmt(it.def) + '</span>'); bt.onclick = function () { bt.classList.toggle('open'); Snd.tap(); }; box.appendChild(bt); });
    root.body.appendChild(box); root.foot.remove(); return root;
  };

  /* ───────── pages ───────── */
  function mkPage(o) {
    o = o || {}; var era = o.era || 'uvod';
    var p = el('div', 'page era-' + era + (o.cls ? ' ' + o.cls : ''));
    var pg = { el: p, era: era, ch: o.ch == null ? -1 : o.ch, title: o.title || '', widgets: [], bare: !!o.bare };
    if (o.bare) { p.appendChild(el('div', 'page-in')); return pg; }
    p.innerHTML = '<div class="page-in"><div class="run"><span>' + esc(o.left || ERAS[era].name) + '</span><span>' + esc(o.title || '') + '</span></div><div class="orn"></div><div class="flow"></div><div class="folio"></div></div>';
    return pg;
  }
  function Flow(mk) {
    var pg = null, flow = null, out = [];
    function np() { if (pg) pg.el.remove(); pg = mk(); out.push(pg); flow = $('.flow', pg.el); measure.appendChild(pg.el); }
    function over() { return flow.scrollHeight > flow.clientHeight + 1; }
    function force() { flow.classList.add('shrink'); if (over()) flow.classList.add('scrolly'); }
    function carryHead() { var last = flow.lastElementChild; if (last && last.classList.contains('b-h2') && flow.children.length > 1) { last.remove(); return last; } return null; }
    function add(node) {
      if (!flow) np(); flow.appendChild(node); if (!over()) return;
      if (flow.children.length === 1) { force(); return; }
      node.remove(); var c = carryHead(); np(); if (c) flow.appendChild(c); flow.appendChild(node); if (over()) force();
    }
    function addSplit(spec) {
      var items = spec.items.slice(), cont = false, guard = 0;
      while (items.length && guard++ < 400) {
        if (!flow) np(); var w = spec.wrap(cont), root = w[0], host = w[1]; flow.appendChild(root); var n = 0;
        while (n < items.length) { var it = spec.item(items[n]); host.appendChild(it); if (over()) { it.remove(); break; } n++; }
        if (n === 0) {
          root.remove();
          if (flow.children.length === 0) { flow.appendChild(root); host.appendChild(spec.item(items[0])); force(); n = 1; }
          else { var c = carryHead(); np(); if (c) flow.appendChild(c); continue; }
        }
        items = items.slice(n); cont = true; if (items.length) np();
      }
    }
    function full(node) { if (!flow || flow.children.length) np(); flow.appendChild(node); pg.el.classList.add('interactive'); pg.widgets.push(node); flow = null; }
    function done() { if (pg) pg.el.remove(); return out; }
    return { add: add, addSplit: addSplit, full: full, done: done, brk: function () { flow = null; } };
  }
  /* okruh olympiády a strany učebnice, ku ktorým kapitola patrí (olympiada.js) */
  function olympLine(ch) {
    var OL = K.olympiada; if (!OL) return '';
    var o = OL.okruhy.filter(function (x) { return x.kapitoly.indexOf(ch.id) >= 0; })[0]; if (!o) return '';
    var pg = OL.ucebnica && OL.ucebnica[ch.id];
    return '<div class="op-olymp">★ Olympiáda: ' + esc(o.nazov) + (pg ? ' · učebnica ' + esc(pg) : '') + '</div>';
  }
  function chapterPages(ch, ci) {
    var out = [], op = mkPage({ era: ch.era, ch: ci, title: ch.title, bare: true, cls: 'opener' }), pin = $('.page-in', op.el);
    pin.appendChild(mediaBox(ch.opener, 'op-media', ch.title)); pin.appendChild(el('div', 'op-veil'));
    pin.appendChild(el('div', 'op-text', '<div class="op-num">KAPITOLA ' + (ROMAN[ci + 1] || ci + 1) + ' · ' + esc(ERAS[ch.era].name.toUpperCase()) + '</div><h2 class="op-title">' + fmt(ch.title) + '</h2>' +
      (ch.subtitle ? '<div class="op-sub">' + fmt(ch.subtitle) + '</div>' : '') + (ch.lead ? '<p class="op-lead">' + fmt(ch.lead) + '</p>' : '') + (ch.period ? '<span class="op-period">' + fmt(ch.period) + '</span>' : '') + olympLine(ch)));
    out.push(op);
    var f = Flow(function () { return mkPage({ era: ch.era, ch: ci, title: ch.title }); });
    /* every block (data-b) and list item (data-i) is tagged with its index, so a search hit can be found on its page */
    ch.blocks.forEach(function (b, bi) {
      try {
        if (R[b.t]) { var n = R[b.t](b); n.dataset.b = bi; f.add(n); }
        else if (S[b.t]) {
          if (!(b.items && b.items.length)) return;
          var sp = S[b.t](b), wrap0 = sp.wrap, item0 = sp.item;
          sp.wrap = function (c) { var r = wrap0(c); r[0].dataset.b = bi; return r; };
          sp.item = function (it) { var e = item0(it); e.dataset.i = b.items.indexOf(it); return e; };
          f.addSplit(sp);
        }
        else if (W[b.t]) { var wd = W[b.t](b, ch); wd.dataset.b = bi; f.full(wd); }
      } catch (e) { if (window.console) console.warn('blok', ch.id, b.t, e); }
    });
    return out.concat(f.done());
  }
  /* lekcia učiva na olympiádu (ucivo/*.js): úvodná strana ako pri kapitole, potom len statické bloky */
  function lessonPages(l, li) {
    var OL = K.olympiada, o = OL ? OL.okruhy.filter(function (x) { return x.id === l.okruh; })[0] : null;
    var op = mkPage({ era: 'olymp', title: l.title, bare: true, cls: 'opener' }), pin = $('.page-in', op.el);
    pin.appendChild(mediaBox(l.img, 'op-media', l.title)); pin.appendChild(el('div', 'op-veil'));
    pin.appendChild(el('div', 'op-text', '<div class="op-num">★ OLYMPIÁDA · LEKCIA ' + (li + 1) + ' Z ' + lekcie.length + '</div><h2 class="op-title">' + fmt(l.title) + '</h2>' +
      '<div class="op-sub">' + (o ? esc(o.nazov) + ' · ' : '') + 'učebnica ' + esc(l.strany || '') + '</div>' + (l.lead ? '<p class="op-lead">' + fmt(l.lead) + '</p>' : '')));
    var f = Flow(function () { return mkPage({ era: 'olymp', title: l.title, left: '★ ' + String(l.strany || 'Olympiáda').replace(/ /g, ' ') }); });
    (l.blocks || []).forEach(function (b) {
      try {
        if (R[b.t]) f.add(R[b.t](b));
        else if (S[b.t] && b.items && b.items.length) f.addSplit(S[b.t](b));
      } catch (e) { if (window.console) console.warn('lekcia', l.id, b.t, e); }
    });
    return [op].concat(f.done());
  }
  function allTerms() {
    var a = []; chapters.forEach(function (ch) { ch.blocks.forEach(function (b) { if (b.t === 'terms') b.items.forEach(function (it) { a.push(it); }); }); });
    return a;
  }
  function chTerms(ch) { var a = []; ch.blocks.forEach(function (b) { if (b.t === 'terms') a = a.concat(b.items); }); return a; }
  var ICON = {
    flip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6c-2-1.500-5-2-8-1.500v13c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V4.500c-3-.5-6 0-8 1.500zM12 6v13"/></svg>',
    live: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9.500v5l4.500-2.500z"/></svg>',
    pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="5"/><path d="M9 13.500L7.500 21l4.500-2.500 4.500 2.500-1.500-7.500"/></svg>',
    abc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 5h14M5 10h14M5 15h9M5 20h6"/></svg>'
  };
  var SEAL = '<svg class="seal" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--era)"><circle cx="50" cy="50" r="46"/><circle cx="50" cy="50" r="40" stroke-dasharray="2 5"/><path d="M36 26h28M36 74h28M39 26c0 14 9 17 11 24-2 7-11 10-11 24M61 26c0 14-9 17-11 24 2 7 11 10 11 24"/><path d="M44 68c2-5 4-7 6-12 2 5 4 7 6 12z" fill="currentColor" stroke="none"/><path d="M45 34h10l-5 9z" fill="currentColor" stroke="none" opacity=".6"/></svg>';

  var touchy = !!(window.matchMedia && window.matchMedia('(pointer:coarse)').matches);
  function build(keep) {
    var r = stage.getBoundingClientRect(), w = r.width, h = r.height;
    single = w < 780 || w < h * 1.05;
    /* the side gutters shrink in single-page mode, so measure again once the mode is known */
    scene.classList.toggle('single', single); r = stage.getBoundingClientRect(); w = r.width; h = r.height;
    if (single) { pw = Math.min(w, 560); ph = Math.min(h - 8, pw * 2.05); }
    else { ph = Math.min(h - 46, (w - 70) / 1.46); pw = Math.round(ph * 0.73); }
    pw = Math.max(260, Math.round(pw)); ph = Math.max(360, Math.round(ph));
    var fs = single ? Math.max(16, Math.min(20, pw * 0.036)) : Math.max(14.5, Math.min(22, pw * 0.0336));
    scene.style.setProperty('--fs', fs.toFixed(2) + 'px'); scene.classList.toggle('single', single);
    book.style.width = (2 * pw) + 'px'; book.style.height = ph + 'px';
    measure.style.width = pw + 'px'; measure.style.setProperty('--fs', fs.toFixed(2) + 'px');
    measure.innerHTML = '<style>#measure .page{width:' + pw + 'px;height:' + ph + 'px}</style>';
    seq = [];
    var name = store.get('meno', '');

    /* cover + front matter */
    var cov = mkPage({ bare: true, cls: 'cover' + (K.media.cover ? ' hasart' : '') });
    cov.el.innerHTML = '<div class="art"' + (K.media.cover ? ' style="background-image:url(' + K.media.cover.img + ')"' : '') + '></div><div class="ttl"><h1>Kronika času</h1><div class="sub">Pravek a starovek</div></div><div class="hint">Otvor knihu</div>';
    seq.push(cov);
    var ex = mkPage({ bare: true, cls: 'endp' });
    ex.el.innerHTML = '<div class="pat"></div><div class="plate"><small>TÁTO KRONIKA PATRÍ</small><input id="meno" type="text" maxlength="24" autocomplete="off" aria-label="Tvoje meno" placeholder="tvoje meno"><p>budúcej víťazke dejepisnej olympiády</p><button class="btn" id="cont" hidden></button></div>';
    seq.push(ex);
    var tp = mkPage({ bare: true, cls: 'titlep' });
    $('.page-in', tp.el).innerHTML = '<div class="tsub">Učebnica, ktorá ožíva</div>' + SEAL + '<h1>Kronika času</h1><div class="tsub">Pravek · Doba kovov · Starý Orient · Grécko</div><div class="tfor"></div><p>Štrnásť kapitol, živé obrazy, hry, kartičky a skúšky na ceste k dejepisnej olympiáde.</p>';
    seq.push(tp);
    var hw = mkPage({ title: 'Ako čítať kroniku' }), hf = $('.flow', hw.el);
    hf.innerHTML = '<h2 class="b-h2">Ako čítať túto kroniku</h2><div class="howto">' +
      '<div class="hw"><div class="ic">' + ICON.flip + '</div><div><b>Listuj</b><br>' + (touchy ? 'Potiahni prstom do strany alebo ťukni na pravý či ľavý okraj strany.' : 'Klikni na okraj strany, použi šípky ← → na klávesnici alebo potiahni prstom.') + '</div></div>' +
      '<div class="hw"><div class="ic">' + ICON.live + '</div><div><b>Živé obrazy</b><br>Ilustrácie sa po otvorení strany rozhýbu.' + (touchy ? '' : ' Skús cez ne prejsť myšou.') + '</div></div>' +
      '<div class="hw"><div class="ic">' + ICON.pen + '</div><div><b>Zvýraznené slová</b><br>To, čo je podčiarknuté farbou, sa oplatí vedieť naspamäť. Modré lístky sú z tvojho zošita.</div></div>' +
      '<div class="hw"><div class="ic">' + ICON.star + '</div><div><b>Skúšky a medaily</b><br>Každá kapitola končí kartičkami a kvízom. Za 90 % je zlato. Na konci knihy čaká veľká skúška.</div></div>' +
      '<div class="hw"><div class="ic">' + ICON.abc + '</div><div><b>Register pojmov</b><br>Všetky pojmy zo slovníčkov nájdeš podľa abecedy na konci knihy.</div></div></div>';
    seq.push(hw);

    /* chapters */
    var chP = chapters.map(chapterPages);
    /* toc (placeholders first) */
    var tocRows = [], tf = Flow(function () { return mkPage({ title: 'Obsah' }); });
    tf.add(el('h2', 'b-h2', 'Obsah'));
    var rowOl = null;
    if (lekcie.length) {
      var eO = el('div', 'toc-era', 'Olympiáda'); eO.style.setProperty('--era', ERAS.olymp.color); tf.add(eO);
      rowOl = el('button', 'toc-row', '<span class="n">★</span><span class="t">Učivo na olympiádu – ' + lekcie.length + ' lekcií</span><span class="d"></span><span class="pg">000</span>'); rowOl.style.setProperty('--era', ERAS.olymp.color); tf.add(rowOl);
    }
    var lastEra = null;
    var rowHry = null;
    chapters.forEach(function (ch, i) {
      if (ch.era !== lastEra) { var e = el('div', 'toc-era', esc(ERAS[ch.era].name)); e.style.setProperty('--era', ERAS[ch.era].color); tf.add(e); lastEra = ch.era; }
      var row = el('button', 'toc-row', '<span class="n">' + (ROMAN[i + 1] || i + 1) + '</span><span class="t">' + fmt(ch.title) + '</span><span class="d"></span><span class="lv" data-ch="' + esc(ch.id) + '"></span><span class="pg">000</span>');
      row.style.setProperty('--era', ERAS[ch.era].color); tf.add(row); tocRows.push(row);
      /* the games get their own row right under their chapter, so they are easy to find */
      if (W.games && !rowHry && ch.blocks.some(function (b) { return b.t === 'games'; })) { rowHry = el('button', 'toc-row hry', '<span class="n">ϟ</span><span class="t">Hry z Olympu – 4 hry</span><span class="d"></span><span class="pg">000</span>'); rowHry.style.setProperty('--era', ERAS[ch.era].color); tf.add(rowHry); }
    });
    var eF = el('div', 'toc-era', 'Na záver'); eF.style.setProperty('--era', ERAS.final.color); tf.add(eF);
    var rowExam = el('button', 'toc-row', '<span class="n">★</span><span class="t">Veľká skúška olympionika</span><span class="d"></span><span class="lv" data-ch="exam:okres"></span><span class="pg">000</span>');
    var rowTl = el('button', 'toc-row', '<span class="n">≈</span><span class="t">Rieka času – všetky letopočty</span><span class="d"></span><span class="pg">000</span>');
    rowTl.style.setProperty('--era', ERAS.final.color); tf.add(rowTl);
    var rowGl = el('button', 'toc-row', '<span class="n">A–Ž</span><span class="t">Register pojmov</span><span class="d"></span><span class="pg">000</span>');
    rowExam.style.setProperty('--era', ERAS.final.color); rowGl.style.setProperty('--era', ERAS.final.color); tf.add(rowExam);
    /* hry na otázky z olympiády (games.js) majú stránku hneď za skúškou */
    var rowHryOl = null;
    if (W.games && K.olympiada) { rowHryOl = el('button', 'toc-row hry', '<span class="n">ϟ</span><span class="t">Hry na olympiádu – 4 hry</span><span class="d"></span><span class="pg">000</span>'); rowHryOl.style.setProperty('--era', ERAS.final.color); tf.add(rowHryOl); }
    tf.add(rowGl);
    tocPage = seq.length; seq = seq.concat(tf.done());

    function alignLeft(make) { if (!single && seq.length % 2 === 0) seq.push(make()); }
    /* učivo na olympiádu: len to, čo je v učebnici na stranách z propozícií; vlastná záložka */
    olStart = null; var olRows = [];
    if (lekcie.length) {
      var olO = (K.olympiada && K.olympiada.okruhy) || [];
      alignLeft(function () { var m = mkPage({ era: 'olymp', title: '' }); $('.flow', m.el).innerHTML = '<div class="motto"><div><blockquote>Repetitio est mater studiorum<cite>LATINSKÉ PRÍSLOVIE</cite></blockquote><p>„Opakovanie je matka múdrosti.“ Na ďalších stranách je len to, čo bude na olympiáde.</p></div></div>'; return m; });
      var so = mkPage({ era: 'olymp', bare: true, cls: 'opener', title: 'Učivo na olympiádu' }), sin = $('.page-in', so.el);
      sin.appendChild(mediaBox('final-0', 'op-media', 'Olympia')); sin.appendChild(el('div', 'op-veil'));
      sin.appendChild(el('div', 'op-text', '<div class="op-num">★ ' + esc(((K.olympiada && K.olympiada.kolo) || 'Olympiáda').toUpperCase()) + '</div><h2 class="op-title">Učivo na olympiádu</h2>' +
        '<div class="op-sub">Len to, z čoho sa pripravujú úlohy</div>' +
        (olO.length ? '<ul class="op-okruhy">' + olO.map(function (o) { return '<li><b>' + esc(o.nazov) + '</b>' + (o.pod ? ' – ' + esc(o.pod) : '') + ' <i>' + esc(o.strany) + '</i></li>'; }).join('') + '</ul>' : '') +
        '<p class="op-lead">Presne podľa učebnice, strana po strane. Bez rozšírení, bez hier.</p>'));
      olStart = seq.length; seq.push(so); if (rowOl) rowOl.dataset.go = olStart;
      var lf = Flow(function () { return mkPage({ era: 'olymp', title: 'Učivo na olympiádu', left: 'Olympiáda' }); });
      lf.add(el('h2', 'b-h2', 'Čo bude na olympiáde'));
      lf.add(el('p', 'b-p lead', 'Všetko učivo z dvoch okruhov okresného kola, lekcia po lekcii podľa strán učebnice. Čo je zvýraznené, treba vedieť naspamäť.'));
      var groups = olO.length ? olO.map(function (o) { return { name: o.nazov + ' · ' + o.strany, list: lekcie.filter(function (l) { return l.okruh === o.id; }) }; }) : [{ name: 'Lekcie', list: lekcie }];
      groups.forEach(function (g) {
        if (!g.list.length) return;
        var ge = el('div', 'toc-era', esc(g.name)); ge.style.setProperty('--era', ERAS.olymp.color); lf.add(ge);
        g.list.forEach(function (l) {
          var row = el('button', 'toc-row', '<span class="n">' + (lekcie.indexOf(l) + 1) + '</span><span class="t">' + fmt(l.title) + '</span><span class="d"></span><span class="ol-s">' + esc(l.strany || '') + '</span><span class="pg">000</span>');
          row.style.setProperty('--era', ERAS.olymp.color); lf.add(row); l._row = row; olRows.push(row);
        });
      });
      seq = seq.concat(lf.done());
      var lP = lekcie.map(lessonPages);
      lekcie.forEach(function (l, i) { l._start = seq.length; if (l._row) l._row.dataset.go = l._start; seq = seq.concat(lP[i]); });
      var oc = mkPage({ era: 'olymp', title: 'Učivo na olympiádu', left: 'Olympiáda' });
      $('.flow', oc.el).innerHTML = '<h2 class="b-h2">Máš to prejdené</h2><p class="b-p">To je všetko učivo z oboch okruhov. Teraz si over, čo z neho vieš: skúška losuje otázky len z týchto strán učebnice.</p>' +
        '<div class="ol-next"><button class="btn" data-a="exam">Veľká skúška olympionika</button>' + (K.hry ? '<button class="btn ghost" data-a="hry">Hry na olympiádu</button>' : '') + '</div><p class="b-p lead">Veľa šťastia!</p>';
      $$('.ol-next button', oc.el).forEach(function (bt) { bt.onclick = function (e) { e.stopPropagation(); Snd.tap(); if (bt.dataset.a === 'exam') go(examPage); else K.hry.open('ol'); }; });
      seq.push(oc);
    }
    chapters.forEach(function (ch, i) {
      alignLeft(function () {
        var prev = chapters[i - 1], terms = prev ? chTerms(prev) : [];
        if (prev && terms.length >= 3) { var pg = mkPage({ era: prev.era, ch: i - 1, title: prev.title }); var wd = W.reveal(shuffle(terms).slice(0, 4), 'Krátke zastavenie'); $('.flow', pg.el).appendChild(wd); pg.el.classList.add('interactive'); return pg; }
        var m = mkPage({ era: 'uvod', title: '' }); $('.flow', m.el).innerHTML = '<div class="motto"><div><blockquote>Historia magistra vitae<cite>CICERO</cite></blockquote><p>„História je učiteľka života.“ Kto pozná minulosť, lepšie rozumie dnešku.</p></div></div>'; return m;
      });
      ch._start = seq.length; seq = seq.concat(chP[i]);
      tocRows[i].dataset.go = ch._start;
    });

    /* timeline: every date of the book in one place */
    var tl = Flow(function () { return mkPage({ era: 'final', title: 'Rieka času', left: 'Prehľad' }); });
    tl.add(el('h2', 'b-h2', 'Rieka času'));
    tl.add(el('p', 'b-p lead', 'Všetky letopočty z kroniky na jednom mieste, kapitola po kapitole. Zakry si pravý stĺpec a skús povedať, čo sa vtedy stalo.'));
    chapters.forEach(function (ch, i) {
      var items = []; ch.blocks.forEach(function (b) { if (b.t === 'dates') items = items.concat(b.items); });
      if (!items.length) return;
      var spec = S.dates({ title: (ROMAN[i + 1] || i + 1) + ' · ' + plain(ch.title), items: items }), w0 = spec.wrap;
      spec.wrap = function (c) { var r = w0(c); r[0].style.setProperty('--era', ERAS[ch.era].color); return r; };
      tl.addSplit(spec);
    });
    var tlPages = tl.done(); rowTl.dataset.go = seq.length; seq = seq.concat(tlPages);

    /* exam */
    alignLeft(function () { var m = mkPage({ era: 'final', title: '' }); $('.flow', m.el).innerHTML = '<div class="motto"><div><blockquote>Citius, altius, fortius<cite>OLYMPIJSKÉ HESLO</cite></blockquote><p>Rýchlejšie, vyššie, silnejšie. Pripravená na veľkú skúšku?</p></div></div>'; return m; });
    var OL = K.olympiada || null, okruhy = OL ? OL.okruhy : [];
    var eo = mkPage({ era: 'final', bare: true, cls: 'opener', title: 'Veľká skúška' }), ein = $('.page-in', eo.el);
    ein.appendChild(mediaBox('final-0', 'op-media', 'Olympia')); ein.appendChild(el('div', 'op-veil'));
    ein.appendChild(el('div', 'op-text', '<div class="op-num">' + (OL ? esc(OL.kolo.toUpperCase()) : 'ZÁVER · SKÚŠKA') + '</div><h2 class="op-title">Veľká skúška olympionika</h2>' +
      (okruhy.length ? '<div class="op-sub">Otázky z okruhov, z ktorých sa pripravujú úlohy</div><ul class="op-okruhy">' + okruhy.map(function (o) { return '<li><b>' + esc(o.nazov) + '</b>' + (o.pod ? ' – ' + esc(o.pod) : '') + ' <i>' + esc(o.strany) + '</i></li>'; }).join('') + '</ul>'
        : '<div class="op-sub">15 náhodných otázok z celej kroniky</div>') +
      '<p class="op-lead">Každý pokus je iný. Za 90 % a viac získaš zlatú medailu, za 70 % striebornú, za 50 % bronzovú.</p>'));
    examPage = seq.length; seq.push(eo); rowExam.dataset.go = examPage;
    /* otázky zo všetkých kvízov; tie, čo sú nad rámec učebnice ("nad": true), sa do skúšky nelosujú */
    var pool = []; chapters.forEach(function (ch) { ch.blocks.forEach(function (b) { if (b.t === 'quiz') b.items.forEach(function (it) { if (!it.nad) pool.push({ q: it.q, options: it.options, answer: it.answer, why: it.why, from: ch.title, ch: ch.id }); }); }); });
    function fromOkruh(o) { return pool.filter(function (x) { return o.kapitoly.indexOf(x.ch) >= 0; }); }
    var modes = okruhy.length
      ? [{ id: 'okres', title: 'Okresné kolo', sub: 'oba okruhy · 20 otázok', pick: function () { var n = Math.floor(20 / okruhy.length), all = []; okruhy.forEach(function (o) { all = all.concat(shuffle(fromOkruh(o)).slice(0, n)); }); return shuffle(all); } }]
        .concat(okruhy.map(function (o) { return { id: o.id, title: o.nazov, sub: (o.pod ? o.pod + ' · ' : '') + o.strany + ' · 15 otázok', pick: function () { return shuffle(fromOkruh(o)).slice(0, 15); } }; }))
      : [{ id: 'vsetko', title: 'Celá kronika', sub: '15 otázok', pick: function () { return shuffle(pool).slice(0, 15); } }];
    var ep = mkPage({ era: 'final', title: 'Veľká skúška' });
    /* najprv výber okruhu, potom kvíz; z výsledku sa dá vrátiť na výber */
    var ew = el('div', 'exam');
    function examMenu() {
      var m = shell('Olympiáda', 'Veľká skúška olympionika', OL ? OL.kolo + '. Vyber si, z čoho sa chceš skúšať.' : null); m.foot.remove();
      var box = el('div', 'ex-modes');
      modes.forEach(function (md) {
        var best = store.get('quiz:exam:' + md.id, 0), mm = medalFor(best);
        var bt = el('button', 'ex-mode', '<b>' + esc(md.title) + '</b><small>' + esc(md.sub) + '</small>' + (best ? '<i class="ex-best ' + mm[0] + '">' + best + ' % · ' + esc(mm[1].toLowerCase()) + '</i>' : ''));
        bt.onclick = function () { Snd.tap(); examRun(md); }; box.appendChild(bt);
      });
      m.body.appendChild(box); ew.innerHTML = ''; ew.appendChild(m);
    }
    function examRun(md) {
      var q = W.quiz({ title: md.title, items: [] }, null, { badge: 'Olympiáda', key: 'exam:' + md.id, pick: md.pick, back: examMenu });
      ew.innerHTML = ''; ew.appendChild(q); q._did = true; q._init();
    }
    ew._init = examMenu;
    $('.flow', ep.el).appendChild(ew); ep.el.classList.add('interactive'); ep.widgets.push(ew); seq.push(ep);
    if (rowHryOl) { var hp = mkPage({ era: 'final', title: 'Hry na olympiádu' }), hw = W.games({ t: 'games', group: 'ol' }); $('.flow', hp.el).appendChild(hw); hp.el.classList.add('interactive'); hp.widgets.push(hw); rowHryOl.dataset.go = seq.length; seq.push(hp); }

    /* glossary */
    var terms = allTerms(), seen = {}, gl = [];
    terms.sort(function (a, b) { return plain(a.term).localeCompare(plain(b.term), 'sk'); });
    terms.forEach(function (t) { var k = plain(t.term).toLowerCase(); if (seen[k]) return; seen[k] = 1; var L1 = plain(t.term).charAt(0).toLocaleUpperCase('sk'); if (!gl.length || gl[gl.length - 1]._l !== L1) gl.push({ letter: L1, _l: L1 }); gl.push({ term: t.term, def: t.def, _l: L1 }); });
    var gf = Flow(function () { return mkPage({ era: 'final', title: 'Register pojmov', left: 'Register' }); });
    gf.add(el('h2', 'b-h2', 'Register pojmov'));
    if (gl.length) gf.addSplit({ items: gl, wrap: function () { var d = el('div', 'gl'); return [d, d]; }, item: function (it) { return it.letter ? el('p', 'gl-letter', esc(it.letter)) : el('p', '', '<b>' + fmt(it.term) + '</b> — ' + fmt(it.def)); } });
    var glStart = seq.length; rowGl.dataset.go = glStart; seq = seq.concat(gf.done());

    /* colophon + back cover */
    var co = mkPage({ era: 'final', title: 'O tejto kronike' });
    $('.flow', co.el).innerHTML = '<h2 class="b-h2">O tejto kronike</h2><p class="b-p">Kronika času vznikla z troch prameňov: z tvojho <b class="kw">zošita</b>, z <b class="kw">učebnice dejepisu</b> a z <b class="kw">výpiskov</b>. Všetko, čo v nich bolo, nájdeš aj tu.</p>' +
      '<p class="b-p">Ilustrácie a živé obrazy namaľovala umelá inteligencia. Sú to umelecké predstavy o tom, ako mohla minulosť vyzerať, nie fotografie.</p>' +
      '<div class="box b-fact"><h4>Tip na olympiádu</h4><div>Kde sa učebnica a historici v letopočte rozchádzajú, nájdeš v kapitole rámček „Pozor, chyták“. V škole platí to, čo vás učila pani učiteľka. Pri nejasnosti sa jej opýtaj.</div></div>' +
      '<p class="b-p lead">Veľa šťastia na olympiáde!</p>';
    seq.push(co);
    while (seq.length % 2 === 0) { var bl = mkPage({ era: 'final', title: '' }); $('.flow', bl.el).innerHTML = '<div class="motto"><div>' + SEAL.replace('class="seal"', 'class="seal" style="width:7em;height:7em;color:var(--era)"') + '</div></div>'; seq.push(bl); }
    var bc = mkPage({ bare: true, cls: 'cover backc' }); bc.el.innerHTML = '<div class="art"></div><div class="mid"><div>KRONIKA ČASU<br><br>FINIS</div></div>'; seq.push(bc);

    /* numbers, toc */
    seq.forEach(function (pg, i) { pg.idx = i; var f = $('.folio', pg.el); if (f) f.textContent = i; });
    if (rowHry) { for (var hi = 0; hi < seq.length; hi++) if ($('[data-hub="bo"]', seq[hi].el)) { rowHry.dataset.go = hi; break; } }
    tocRows.concat([rowTl, rowExam, rowGl, rowHry, rowHryOl, rowOl], olRows).forEach(function (row) { if (!row) return; var g = row.dataset.go; if (g != null) { $('.pg', row).textContent = g; row.onclick = function () { go(+g); }; } });
    measure.innerHTML = '';

    /* mount leaves */
    leavesEl.innerHTML = ''; leaves = []; L = seq.length / 2;
    for (var i = 0; i < L; i++) {
      var leaf = el('div', 'leaf'), fr = el('div', 'face front'), bk = el('div', 'face back');
      fr.appendChild(seq[2 * i].el); fr.appendChild(el('div', 'shade')); bk.appendChild(seq[2 * i + 1].el); bk.appendChild(el('div', 'shade'));
      leaf.appendChild(fr); leaf.appendChild(bk); leavesEl.appendChild(leaf); leaves.push(leaf);
    }
    /* tabs: above the open book on a wide screen (#tabs), and as a strip to swipe above the page on a phone (#chips).
       The gold tab opens the games (registered by games.js). */
    var tabDefs = [], seenE = {};
    chapters.forEach(function (ch) { if (seenE[ch.era]) return; seenE[ch.era] = 1; tabDefs.push({ label: ERAS[ch.era].name, color: ERAS[ch.era].color, era: ch.era, run: function () { go(ch._start); } }); });
    if (olStart != null) tabDefs.unshift({ label: '★ Olympiáda', color: ERAS.olymp.color, era: 'olymp', title: 'Učivo na olympiádu', run: function () { go(olStart); } });
    tabDefs.push({ label: 'Skúška', color: ERAS.final.color, era: 'final', run: function () { go(examPage); } });
    var hryDef = K.hry ? { label: 'ϟ Hry', cls: 'hry', title: 'Hry', run: function () { Snd.tap(); K.hry.open(); } } : null;
    function fillTabs(host, defs) {
      if (!host) return; host.innerHTML = '';
      defs.forEach(function (d) {
        var t = el('button', d.cls || '', esc(d.label)); if (d.color) t.style.background = d.color; if (d.era) t.dataset.era = d.era; if (d.title) t.title = d.title;
        t.onclick = function (e) { e.stopPropagation(); d.run(); }; host.appendChild(t);
      });
    }
    var pytDef = K.pytia ? { label: '✦ Pýtia', cls: 'pyt', title: 'Opýtaj sa Pýtie', run: function () { Snd.tap(); K.pytia.open(); } } : null;
    var extra = [hryDef, pytDef].filter(Boolean);
    fillTabs(tabsEl, tabDefs.concat(extra));
    /* phone strip: games pinned on the left, the guide pinned on the right, the eras scroll between them */
    fillTabs(chipsEl, (hryDef ? [hryDef] : []).concat(tabDefs, pytDef ? [pytDef] : [])); if (chipsEl) chipsEl._era = null;

    /* ex libris wiring */
    var inp = $('#meno'), tfor = $('.tfor', tp.el);
    function showName() { tfor.textContent = name ? 'Pre: ' + name : ''; }
    if (inp) { inp.value = name; inp.oninput = function () { name = inp.value.trim(); store.set('meno', name); showName(); }; inp.onkeydown = function (e) { e.stopPropagation(); if (e.key === 'Enter') inp.blur(); }; }
    showName();
    var saved = store.get('pos', null), cont = $('#cont');
    if (cont && saved && chapters[saved.ch] && chapters[saved.ch]._start != null) { cont.hidden = false; cont.textContent = 'Pokračovať: ' + plain(chapters[saved.ch].title); cont.style.marginTop = '1em'; cont.onclick = function () { go(posToPage(saved)); }; }
    updateLaurels();

    var target = keep ? posToPage(keep) : 0;
    setPos(target, true);
    var ld = $('#loading'); if (ld) ld.remove();
  }
  function posToPage(p) {
    if (!p) return 0;
    if (p.ch >= 0 && chapters[p.ch] && chapters[p.ch]._start != null) {
      var st = chapters[p.ch]._start, n = seq.filter(function (x) { return x.ch === p.ch; }).length;
      return Math.min(seq.length - 1, st + Math.round((p.f || 0) * Math.max(0, n - 1)));
    }
    return Math.min(seq.length - 1, p.i || 0);
  }
  function curPos() {
    var v = visible(), pg = seq[v[v.length - 1]] || seq[0];
    if (pg.ch >= 0) { var st = chapters[pg.ch]._start, n = seq.filter(function (x) { return x.ch === pg.ch; }).length; return { ch: pg.ch, f: n > 1 ? Math.max(0, pg.idx - st) / (n - 1) : 0, i: pg.idx }; }
    return { ch: -1, i: pg.idx };
  }
  function updateLaurels() {
    $$('.lv').forEach(function (x) { var b = store.get('quiz:' + x.dataset.ch, 0); x.textContent = b >= 90 ? '● zlato' : b >= 70 ? '● striebro' : b >= 50 ? '● bronz' : ''; x.style.color = b >= 90 ? '#b8860b' : b >= 70 ? '#7c858f' : '#a0622d'; });
  }

  /* ───────── navigation ───────── */
  function visible() {
    var a = [];
    if (single) { a.push(side === 'L' ? 2 * cur - 1 : 2 * cur); }
    else { if (cur > 0) a.push(2 * cur - 1); if (cur < L) a.push(2 * cur); }
    return a.filter(function (i) { return i >= 0 && i < seq.length; });
  }
  function layout(prev, instant) {
    leaves.forEach(function (leaf, i) {
      var fl = i < cur, was = prev == null ? fl : i < prev, changed = fl !== was && !instant;
      var z = fl ? -(cur - 1 - i) * 0.5 : -(i - cur) * 0.5;
      if (changed) {
        flying++; leaf.classList.add('turning'); leaf.classList.toggle('rev', !fl); leaf.style.zIndex = 2000 + flying; leaf.style.display = '';
        leaf.classList.toggle('fast', flying > 1);
        /* swap which side is switched on as the leaf passes edge-on (38 % into the eased turn); see .leaf.sb in the CSS */
        clearTimeout(leaf._sb); leaf._sb = setTimeout(function () { leaf.classList.toggle('sb', fl); }, reduce ? 0 : (flying > 1 ? 190 : 361));
        var doneFn = function (e) { if (e && e.propertyName !== 'transform') return; leaf.removeEventListener('transitionend', doneFn); clearTimeout(tm); leaf.classList.remove('turning', 'rev', 'fast'); flying = Math.max(0, flying - 1); if (!flying) settle(); };
        leaf.addEventListener('transitionend', doneFn); var tm = setTimeout(doneFn, 1300);
        leaf.style.transform = 'translateZ(1px) rotateY(' + (fl ? -180 : 0) + 'deg)';
      } else if (!leaf.classList.contains('turning')) {
        leaf.style.transition = instant ? 'none' : ''; leaf.style.transform = 'translateZ(' + z + 'px) rotateY(' + (fl ? -180 : 0) + 'deg)';
        leaf.style.zIndex = fl ? i + 1 : L - i; leaf.style.display = (i >= cur - 3 && i <= cur + 2) ? '' : 'none';
        clearTimeout(leaf._sb); leaf.classList.toggle('sb', fl);
        if (instant) { void leaf.offsetWidth; leaf.style.transition = ''; }
      }
    });
    for (var h = Math.max(0, cur - 3); h <= Math.min(L - 1, cur + 3); h++) hydrate(leaves[h]);
    var view = single ? side : (cur === 0 ? 'R' : cur === L ? 'L' : 'C');
    shift.style.transform = view === 'R' ? 'translateX(-25%)' : view === 'L' ? 'translateX(25%)' : 'none';
    book.classList.toggle('closed', cur === 0); book.classList.toggle('ended', cur === L);
    $('.stack.l').style.width = (cur / L * 16).toFixed(1) + 'px'; $('.stack.r').style.width = ((L - cur) / L * 16).toFixed(1) + 'px';
    if (!flying) settle(true);
    hud(); clearTimeout(layout._t); layout._t = setTimeout(activate, instant ? 60 : 520);
  }
  function settle(soft) {
    leaves.forEach(function (leaf, i) {
      if (leaf.classList.contains('turning')) return; var fl = i < cur;
      leaf.style.transform = 'translateZ(' + (fl ? -(cur - 1 - i) * 0.5 : -(i - cur) * 0.5) + 'px) rotateY(' + (fl ? -180 : 0) + 'deg)';
      leaf.style.zIndex = fl ? i + 1 : L - i; if (!soft) leaf.style.display = (i >= cur - 3 && i <= cur + 2) ? '' : 'none';
      clearTimeout(leaf._sb); leaf.classList.toggle('sb', fl);
    });
  }
  function activate() {
    var vis = visible();
    seq.forEach(function (pg) {
      var on = vis.indexOf(pg.idx) >= 0; pg.el.classList.toggle('on', on);
      if (on) {
        pg.widgets.forEach(function (w) { if (w._init && !w._did) { w._did = true; w._init(); } });
        $$('.w', pg.el).forEach(function (w) { if (w._init && !w._did) { w._did = true; w._init(); } });
      }
      $$('video', pg.el).forEach(function (v) {
        if (on && !reduce) { if (!v.src && v.dataset.src) v.src = v.dataset.src; var p = v.play(); if (p && p.catch) p.catch(function () { }); }
        else if (!v.paused) v.pause();
      });
    });
    var p = curPos(); if (cur > 0) store.set('pos', p);
  }
  function hud() {
    var v = visible(), pg = seq[v[v.length - 1]] || seq[0], other = seq[v[0]] || pg;
    var t = pg.title || other.title || 'Kronika času';
    $('#w-t').textContent = (cur === 0 ? 'Kronika času' : t) + (cur > 0 && cur < L ? '  ·  s. ' + v.join('–') : '');
    $('#prog i').style.width = (100 * cur / L).toFixed(1) + '%';
    var era = (pg.ch >= 0 || pg.era === 'final' || pg.era === 'olymp') ? pg.era : null;
    $$('button', tabsEl).forEach(function (b) { b.classList.toggle('cur', b.dataset.era === era); });
    if (chipsEl) {
      $$('button', chipsEl).forEach(function (b) {
        var on = !!era && b.dataset.era === era; b.classList.toggle('cur', on);
        /* keep the current tab in view when the reader moves into another era */
        if (on && chipsEl._era !== era) { chipsEl._era = era; chipsEl.scrollLeft = Math.max(0, b.offsetLeft - (chipsEl.clientWidth - b.offsetWidth) / 2); }
      });
      if (!era && chipsEl._era) { chipsEl._era = null; chipsEl.scrollLeft = 0; }
    }
    $('#b-prev').disabled = cur === 0; $('#b-next').disabled = cur === L && (!single || side === 'L');
  }
  function setPos(p, instant) {
    p = Math.max(0, Math.min(seq.length - 1, p)); var prev = cur;
    cur = Math.ceil(p / 2); side = p % 2 ? 'L' : 'R'; layout(prev, instant);
  }
  function next() {
    var prev = cur;
    if (single) { if (side === 'L') { if (cur >= L) return; side = 'R'; } else { if (cur >= L) return; cur++; side = 'L'; } }
    else { if (cur >= L) return; cur++; }
    if (cur !== prev) Snd.flip(); layout(prev);
  }
  function back() {
    var prev = cur;
    if (single) { if (side === 'R') { if (cur <= 0) return; side = 'L'; } else { cur--; side = 'R'; } }
    else { if (cur <= 0) return; cur--; }
    if (cur !== prev) Snd.flip(); layout(prev);
  }
  function go(p) {
    var tc = Math.ceil(p / 2);
    if (Math.abs(tc - cur) <= 1 || reduce) { var prev = cur; cur = tc; side = p % 2 ? 'L' : 'R'; if (cur !== prev) Snd.flip(); layout(prev); return; }
    Snd.flip(); book.classList.remove('jump'); void book.offsetWidth; book.classList.add('jump');
    setTimeout(function () { setPos(p, true); }, 230); setTimeout(function () { Snd.flip(); }, 160);
    setTimeout(function () { book.classList.remove('jump'); }, 480);
  }

  /* ───────── input ───────── */
  $('.zone.next').onclick = function (e) { e.stopPropagation(); next(); };
  $('.zone.prev').onclick = function (e) { e.stopPropagation(); back(); };
  $('#b-next').onclick = next; $('#b-prev').onclick = back;
  $('#b-toc').onclick = function () { go(single ? tocPage : tocPage); };
  book.addEventListener('click', function (e) { if (cur === 0) { swiped = Date.now(); next(); } else if (cur === L && !e.target.closest('button')) { swiped = Date.now(); back(); } });
  if (!document.documentElement.requestFullscreen) $('#b-full').hidden = true;
  $('#b-full').onclick = function () {
    try { if (document.fullscreenElement) document.exitFullscreen(); else { var p = document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(function () { }); } } catch (e) { }
  };
  document.addEventListener('keydown', function (e) {
    var t = e.target && e.target.tagName; if (t === 'INPUT' || t === 'TEXTAREA' || scene.classList.contains('playing')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); next(); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); back(); }
    else if (e.key === 'Home') { go(0); } else if (e.key === 'o' || e.key === 'O') { go(tocPage); }
  });
  var swiped = 0;
  stage.addEventListener('click', function (e) {
    if (!single || cur === 0 || (cur === L && side === 'L') || Date.now() - swiped < 400) return;
    if (e.target.closest('button,input,a,label,.w,.fcard')) return;
    var pg = e.target.closest('.page'); if (!pg) return;
    var b = pg.getBoundingClientRect(), x = (e.clientX - b.left) / b.width;
    if (x > 0.72) next(); else if (x < 0.28) back();
  });
  var tx = null, ty = 0;
  stage.addEventListener('touchstart', function (e) { if (e.touches.length === 1) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; } }, { passive: true });
  stage.addEventListener('touchend', function (e) {
    if (tx == null) return; var t = e.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty; tx = null;
    if (Math.abs(dx) > 45 && Math.abs(dy) < 60 && Math.abs(dx) > Math.abs(dy) * 1.4) { swiped = Date.now(); if (dx < 0) next(); else back(); }
  }, { passive: true });
  /* tilt: closed book follows the pointer; frames tilt under it */
  var lastFrame = null;
  document.addEventListener('pointermove', function (e) {
    if (reduce || e.pointerType === 'touch') return;
    if (cur === 0) { var r = stage.getBoundingClientRect(); book.style.setProperty('--ty', (((e.clientX - r.left) / r.width - 0.5) * 16).toFixed(2) + 'deg'); }
    var f = e.target.closest ? e.target.closest('.frame') : null;
    if (lastFrame && lastFrame !== f) { lastFrame.style.transform = ''; lastFrame = null; }
    if (f && !f.classList.contains('ph')) {
      var b = f.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
      f.style.transform = 'perspective(700px) rotateY(' + ((x - 0.5) * 9).toFixed(2) + 'deg) rotateX(' + ((0.5 - y) * 9).toFixed(2) + 'deg) scale(1.02)';
      f.style.setProperty('--gx', (x * 100).toFixed(0) + '%'); f.style.setProperty('--gy', (y * 100).toFixed(0) + '%'); lastFrame = f;
    }
  });

  /* ───────── ambience ───────── */
  (function dust() {
    var c = $('#dust'); if (!c || reduce) return; var x = c.getContext('2d'), P = [], W_, H_;
    function size() { W_ = c.width = scene.clientWidth; H_ = c.height = scene.clientHeight; }
    size(); window.addEventListener('resize', size);
    for (var i = 0; i < 46; i++) P.push({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.6, s: 0.02 + Math.random() * 0.05, p: Math.random() * 6.28, d: (Math.random() - 0.5) * 0.02 });
    var last = 0;
    function tick(t) {
      requestAnimationFrame(tick); if (document.hidden || t - last < 40) return; var dt = Math.min(0.1, (t - last) / 1000); last = t;
      x.clearRect(0, 0, W_, H_);
      for (var i = 0; i < P.length; i++) {
        var p = P[i]; p.y -= p.s * dt; p.x += p.d * dt + Math.sin(t / 1900 + p.p) * 0.0002; if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
        var glow = Math.max(0, 1 - Math.hypot(p.x - 0.14, p.y - 0.05) / 0.9), a = (0.1 + 0.5 * glow) * (0.6 + 0.4 * Math.sin(t / 700 + p.p));
        x.beginPath(); x.fillStyle = 'rgba(255,214,150,' + a.toFixed(3) + ')'; x.arc(p.x * W_, p.y * H_, p.r, 0, 6.283); x.fill();
      }
    }
    requestAnimationFrame(tick);
  })();
  function confetti() {
    var c = $('#confetti'); if (!c || reduce) return; var x = c.getContext('2d'); c.width = stage.clientWidth; c.height = stage.clientHeight;
    var P = [], cols = ['#d2aa4f', '#f3e2b3', '#8d6a21', '#5c8a4a', '#fff3b0'];
    for (var i = 0; i < 110; i++) P.push({ x: c.width / 2 + (Math.random() - 0.5) * 80, y: c.height * 0.45, vx: (Math.random() - 0.5) * 13, vy: -6 - Math.random() * 11, a: Math.random() * 6.28, va: (Math.random() - 0.5) * 0.4, s: 5 + Math.random() * 7, c: cols[i % cols.length] });
    var n = 0;
    (function tick() {
      x.clearRect(0, 0, c.width, c.height); n++;
      P.forEach(function (p) { p.vy += 0.32; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.globalAlpha = Math.max(0, 1 - n / 150); x.beginPath(); x.ellipse(0, 0, p.s, p.s * 0.42, 0, 0, 6.283); x.fill(); x.restore(); });
      if (n < 150) requestAnimationFrame(tick); else x.clearRect(0, 0, c.width, c.height);
    })();
  }

  /* ───────── plugins ───────── */
  var API = { K: K, $: $, $$: $$, el: el, esc: esc, fmt: fmt, plain: plain, shuffle: shuffle, store: store, Snd: Snd, W: W, shell: shell,
    medalFor: medalFor, mediaBox: mediaBox, hydrate: hydrate, reduce: reduce, refresh: function () { activate(); }, go: function (p) { go(p); },
    chapters: chapters, eras: ERAS, isSingle: function () { return single; }, locate: locate, show: showBlock };
  /* where a block (and optionally one of its items) ended up after pagination: {page, el} or null */
  function locate(ci, bi, ii) {
    var ch = chapters[ci]; if (!ch || ch._start == null) return null;
    if (bi == null || bi < 0) return { page: ch._start, el: null };
    var first = null;
    for (var p = ch._start; p < seq.length && seq[p].ch === ci; p++) {
      var nodes = $$('[data-b="' + bi + '"]', seq[p].el);
      for (var k = 0; k < nodes.length; k++) {
        if (!first) first = { page: p, el: nodes[k] };
        if (ii == null) return first;
        var it = $('[data-i="' + ii + '"]', nodes[k]); if (it) return { page: p, el: it };
      }
    }
    return first;
  }
  /* turn to that place and mark it for a moment */
  function showBlock(ci, bi, ii) {
    var loc = locate(ci, bi, ii); if (!loc) return null;
    go(loc.page);
    if (loc.el) setTimeout(function () {
      var now = locate(ci, bi, ii); if (!now || !now.el) return; /* the book may have been re-paginated meanwhile */
      now.el.classList.remove('found'); void now.el.offsetWidth; now.el.classList.add('found');
      setTimeout(function () { now.el.classList.remove('found'); }, 4200);
    }, 750);
    return loc.page;
  }
  (K.plugins || []).forEach(function (f) { try { f(API); } catch (e) { if (window.console) console.warn('plugin', e); } });

  /* ───────── boot ───────── */
  if (K.media.desk) { var d = $('#desk'); d.style.backgroundImage = 'url(' + K.media.desk.img + ')'; var im = new Image(); im.onload = function () { d.classList.add('on'); }; im.src = K.media.desk.img; }
  var rz = null, lastW = 0, lastH = 0;
  var lowLand = window.matchMedia ? window.matchMedia('(orientation:landscape) and (max-height:480px)') : { matches: false };
  document.addEventListener('focusout', function (e) { if (e.target && e.target.tagName === 'INPUT') setTimeout(function () { window.scrollTo(0, 0); }, 60); });
  function start() {
    var r = stage.getBoundingClientRect(); lastW = r.width; lastH = r.height; build(null);
    /* deep link: #k=11 opens chapter XI, #k=11&o=3 three pages into it */
    var m = /[#&]k=(\d+)(?:&o=(-?\d+))?/.exec(location.hash || '');
    if (m && chapters[m[1] - 1] && chapters[m[1] - 1]._start != null) setPos(chapters[m[1] - 1]._start + (+m[2] || 0), true);
  }
  window.addEventListener('resize', function () {
    clearTimeout(rz); rz = setTimeout(function () {
      var r = stage.getBoundingClientRect(); if (Math.abs(r.width - lastW) < 8 && Math.abs(r.height - lastH) < 8) return;
      if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
      if (lowLand.matches) return;
      lastW = r.width; lastH = r.height; var keep = cur > 0 ? curPos() : null; build(keep);
    }, 280);
  });
  var booted = false;
  function boot() { if (booted) return; booted = true; start(); }
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(boot); setTimeout(boot, 1800); } else boot();
  window.KNIHA_API = { go: go, next: next, back: back, state: function () { return { cur: cur, L: L, pages: seq.length, single: single, pw: pw, ph: ph, visible: visible() }; }, toc: function () { return tocPage; }, exam: function () { return examPage; }, starts: function () { return chapters.map(function (c) { return c._start; }); } };
})();
