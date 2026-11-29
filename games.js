/* Kronika času — Hry z Olympu.
   Pridáva do knihy dva bloky (galéria bohov, rozcestník hier) a „arénu“: vrstvu na celú
   obrazovku nad knihou, v ktorej bežia štyri hry. Údaje o bohoch sú v bohovia.js.
   Načítava sa pred engine.js a zaregistruje sa cez KNIHA.plugins. */
(function () {
  'use strict';
  var K = window.KNIHA; if (!K || !K.gods) return;

  var CSS = [
    /* ── bloky v knihe ── */
    '.gd{display:grid;gap:.6em;align-content:start}',
    '.gd-top{display:grid;grid-template-columns:44% 1fr;gap:.85em;align-items:start}',
    '.gd-pic .frame{aspect-ratio:3/4;border-radius:.5em;box-shadow:0 0 0 2px var(--gold-2),0 .4em 1.1em #3b2a1277}',
    '.gd-pic .frame img{object-position:50% 15%}',
    '.gd-id h4{margin:.1em 0 .15em;font-family:var(--f-display);font-weight:400;font-size:1.75em;line-height:1;color:var(--era)}',
    '.gd-role{margin:0 0 .55em;font-style:italic;line-height:1.25}',
    '.gd-id dl{margin:0;display:grid;gap:.35em}',
    '.gd-id dt{font-family:var(--f-caps);font-size:.68em;letter-spacing:.12em;color:var(--ink-soft)}',
    '.gd-id dd{margin:0;font-weight:700;display:flex;align-items:center;gap:.45em;line-height:1.15}',
    '.gd-id dd img{width:2.3em;height:2.3em;border-radius:50%;object-fit:cover;box-shadow:0 0 0 1.5px var(--gold-2);flex:none}',
    '.gd-story{margin:0;font-size:.96em}',
    '.gd-id dd.gd-more{font-weight:400;font-size:.9em;color:var(--ink-soft)}',
    '.w-foot.gd-foot{display:block;min-height:0}',
    '.gd-strip{display:grid;grid-template-columns:repeat(7,1fr);gap:.3em;justify-items:center}',
    '.gd-strip button{width:100%;max-width:2.7em;aspect-ratio:1;border-radius:50%;overflow:hidden;padding:0;border:2px solid transparent;background:#2a2018;opacity:.7;transition:transform .2s,opacity .2s,border-color .2s}',
    '.gd-strip button img{width:100%;height:100%;object-fit:cover;object-position:50% 12%;display:block}',
    '.gd-strip button.cur{opacity:1;border-color:var(--gold-2);transform:scale(1.14)}',
    '.w .gh-tiles{grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;height:100%;gap:.55em;font-size:.86em}',
    '.w .gh-tile{aspect-ratio:auto;min-height:0}',
    /* ── aréna ── */
    '#arena[hidden]{display:none}',
    '#arena{position:absolute;inset:0;z-index:1500;display:flex;flex-direction:column;overflow:hidden;color:#f6ecd2;font-family:var(--f-body);font-size:clamp(15px,1.3vmin + 9px,19px);line-height:1.35;background:#0a1428;animation:arIn .45s ease-out;-webkit-user-select:none;user-select:none;touch-action:manipulation;-webkit-tap-highlight-color:transparent;',
    '  padding:calc(env(safe-area-inset-top,0px) + .35em) max(.7em,env(safe-area-inset-right,0px)) max(.7em,env(safe-area-inset-bottom,0px)) max(.7em,env(safe-area-inset-left,0px))}',
    '@keyframes arIn{from{opacity:0;transform:scale(1.04)}}',
    '#arena button{font:inherit;color:inherit;cursor:pointer}',
    '.ar-bg{position:absolute;inset:0;z-index:0}',
    '.ar-bg img,.ar-bg video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}',
    '.ar-bg img{animation:arKb 40s ease-in-out infinite alternate}',
    '.ar-bg video{opacity:0;transition:opacity 1.2s}.ar-bg video.live{opacity:1}',
    '.ar-bg::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,#0a1428b8 0%,#0a142880 32%,#0a1428d6 100%)}',
    '@keyframes arKb{from{transform:scale(1.03)}to{transform:scale(1.12) translateY(-1.5%)}}',
    '.ar-dust{position:absolute;inset:0;pointer-events:none;z-index:1}',
    '.ar-dust i{position:absolute;bottom:-10px;border-radius:50%;background:#ffe6a6;box-shadow:0 0 8px #ffd76a;opacity:0;animation:arDust linear infinite}',
    '@keyframes arDust{0%{transform:translate(0,0);opacity:0}15%{opacity:.8}100%{transform:translate(var(--dx),-105vh);opacity:0}}',
    '.ar-top{position:relative;z-index:3;flex:none;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:.5em;min-height:2.9em}',
    '#arena .ar-back{justify-self:start;background:#0a1428b3;border:1px solid #d2aa4f99;border-radius:2em;height:2.6em;padding:0 1em;font-family:var(--f-caps);letter-spacing:.08em;font-size:.82em;display:inline-flex;align-items:center;gap:.45em;white-space:nowrap}',
    '.ar-title{font-family:var(--f-caps);letter-spacing:.14em;font-size:.9em;color:#f3e2b3;text-align:center;white-space:nowrap}',
    '.ar-hud{justify-self:end;font-family:var(--f-caps);letter-spacing:.08em;font-size:.86em;color:#ffe6a6;font-variant-numeric:tabular-nums;white-space:nowrap}',
    '.ar-main{position:relative;z-index:2;flex:1;min-height:0;display:grid;place-items:center;padding:.3em 0}',
    '.ar-main>*{animation:arRise .5s both}',
    '@keyframes arRise{from{opacity:0;transform:translateY(14px)}}',
    '.ar-sub{font-family:var(--f-caps);letter-spacing:.14em;font-size:.74em;color:#e9d7a6cc}',
    '#arena .ar-btn{background:linear-gradient(180deg,#f1d98f,#c99a35);color:#2a1c08;border:0;border-radius:2em;padding:.6em 1.4em;min-height:2.7em;font-family:var(--f-caps);letter-spacing:.1em;font-size:.86em;box-shadow:0 2px 0 #6b4e12,0 6px 18px #0006;transition:transform .12s}',
    '#arena .ar-btn:active{transform:translateY(2px)}',
    '#arena .ar-btn.ghost{background:#0a1428b3;color:#f3e2b3;box-shadow:inset 0 0 0 1.5px #d2aa4faa}',
    '#arena .ar-btn[hidden]{display:none}',
    '#arena .ar-btn.big{display:grid;gap:.1em;padding:.8em 1.6em;border-radius:1em;min-width:8em}.ar-btn.big b{font-size:1.15em;font-weight:400}.ar-btn.big small{font-family:var(--f-body);letter-spacing:0;opacity:.85}',
    '.ar-row{display:flex;flex-wrap:wrap;gap:.6em;justify-content:center}',
    '.ar-toast{position:absolute;left:50%;bottom:calc(max(.8em,env(safe-area-inset-bottom,0px)) + .4em);z-index:6;transform:translate(-50%,1.5em);opacity:0;pointer-events:none;transition:transform .35s cubic-bezier(.3,1.4,.5,1),opacity .3s;background:#f4ead2;color:#2a2018;border-radius:.6em;padding:.5em .9em;width:max-content;max-width:min(92%,30em);text-align:center;box-shadow:0 8px 26px #000a;border-bottom:3px solid #d2aa4f;font-size:.95em}',
    '.ar-toast.on{opacity:1;transform:translate(-50%,0)}',
    '.ar-fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:7}',
    '#arena.zap::after{content:"";position:absolute;inset:0;z-index:5;pointer-events:none;background:radial-gradient(60% 50% at 50% 35%,#fff7cf,#ffe58a66 45%,transparent 75%);animation:arZap .45s ease-out forwards}',
    '@keyframes arZap{from{opacity:.8}to{opacity:0}}',
    '@keyframes arShake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}',
    '@keyframes arFloat{50%{transform:translateY(-8px)}}',
    '.noimg{display:grid;place-items:center;width:100%;height:100%;background:#1d3a6b;color:#f3e2b3;font-family:var(--f-caps);font-size:.7em;text-align:center}',
    '.ar-menu{display:grid;gap:.9em;justify-items:center;text-align:center;max-width:32em;padding:0 .4em}',
    '.ar-menu h3{margin:0;font-family:var(--f-display);font-weight:400;font-size:1.9em;color:#ffe6a6;line-height:1.1;text-shadow:0 2px 10px #000}',
    '.ar-menu p{margin:0;text-shadow:0 1px 6px #000}',
    '.ar-res{display:grid;justify-items:center;gap:.65em;text-align:center;max-width:30em;padding:0 .4em}',
    '.ar-res .medal{width:6.2em;height:6.2em;border-radius:50%;display:grid;place-items:center;font-family:var(--f-display);font-size:1.2em;color:#fff;box-shadow:inset 0 -6px 12px #0004,inset 0 4px 10px #fff6,0 6px 20px #0008,0 0 50px #ffd76a55;animation:arSpin 1.2s cubic-bezier(.2,.8,.2,1)}',
    '@keyframes arSpin{from{transform:rotateY(720deg) scale(.3)}}',
    '.ar-res .big{font-family:var(--f-display);font-size:2.6em;line-height:1;color:#ffe6a6;text-shadow:0 2px 10px #000}',
    '.ar-res p{margin:0;text-shadow:0 1px 6px #000}',
    /* rozcestník */
    '.gh{width:min(100%,58em);max-height:100%;display:grid;gap:1em;justify-items:center}',
    '.gh-head{text-align:center}',
    '.gh-head h2{margin:.1em 0;font-family:var(--f-display);font-weight:400;font-size:2.5em;line-height:1.05;background:linear-gradient(180deg,#fff3c4,#d2aa4f 60%,#9a7421);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 3px #000a)}',
    '.gh-head p{margin:0;font-style:italic;color:#f1e6cfdd}',
    '.gh-tiles{width:100%;display:grid;grid-template-columns:repeat(4,1fr);gap:.8em}',
    '.gh-tile{position:relative;aspect-ratio:3/4;border-radius:.8em;overflow:hidden;border:0;padding:0;background:#0a1428;box-shadow:0 0 0 1.5px #d2aa4f,0 10px 26px #0009;text-align:left;font:inherit;cursor:pointer;animation:ghIn .6s cubic-bezier(.2,.9,.3,1.2) both;animation-delay:calc(var(--i)*90ms);transition:transform .25s,box-shadow .25s}',
    '@keyframes ghIn{from{opacity:0;transform:translateY(26px) scale(.94)}}',
    '@media (hover:hover){.gh-tile:hover{transform:translateY(-6px) scale(1.02);box-shadow:0 0 0 2px #ffe6a6,0 18px 36px #000b}.gh-tile:hover img{transform:scale(1.08)}}',
    '.gh-img{position:absolute;inset:0}.gh-img img{width:100%;height:100%;object-fit:cover;object-position:50% 18%;transition:transform .6s;display:block}',
    '.gh-tile::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 30%,#0a1428f2 86%)}',
    '.gh-txt{position:absolute;left:0;right:0;bottom:0;z-index:1;padding:.7em .8em;display:grid;gap:.15em;color:#f6ecd2}',
    '.gh-txt b{font-family:var(--f-display);font-weight:400;font-size:1.25em;line-height:1.1;color:#ffe6a6}',
    '.gh-txt small{font-size:.82em;line-height:1.25;opacity:.92}',
    '.gh-medal{position:absolute;top:.5em;right:.5em;z-index:1;font-style:normal;font-family:var(--f-caps);font-size:.66em;letter-spacing:.1em;padding:.25em .7em;border-radius:2em;color:#2a1c08;box-shadow:0 2px 8px #0008}',
    '.gh-medal.m3{background:#f1d98f}.gh-medal.m2{background:#d5dae0}.gh-medal.m1{background:#e0a878}',
    '@media (max-aspect-ratio:1/1){.gh{height:100%;grid-template-rows:auto minmax(0,1fr)}.gh-tiles{grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;height:100%;max-height:36em;gap:.6em}.gh-tile{aspect-ratio:auto;min-height:0}.gh-head h2{font-size:2.1em}}',
    /* pexeso */
    '.px{display:grid;grid-template-columns:repeat(var(--c,4),var(--w,80px));gap:8px;justify-content:center;align-content:center}',
    '#arena .px-card{width:var(--w,80px);aspect-ratio:.74;perspective:700px;background:none;border:0;padding:0;animation:pxIn .5s cubic-bezier(.2,.9,.3,1.2) both;animation-delay:calc(var(--i)*30ms)}',
    '@keyframes pxIn{from{opacity:0;transform:translateY(20px) rotate(-6deg) scale(.8)}}',
    '.px-in{position:relative;display:block;width:100%;height:100%;transform-style:preserve-3d;transition:transform .6s cubic-bezier(.3,1.25,.5,1)}',
    '.px-card.up .px-in{transform:rotateY(180deg)}',
    '.px-back,.px-front{position:absolute;inset:0;border-radius:.55em;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden}',
    '.px-back{display:grid;place-items:center;background:radial-gradient(circle at 50% 38%,#24508f,#0b1730 72%);box-shadow:inset 0 0 0 2px #d2aa4f,inset 0 0 0 5px #0b1730,inset 0 0 0 6px #d2aa4f77,0 4px 12px #0008}',
    '.px-back::after{content:"Ω";font-family:var(--f-display);font-size:calc(var(--w,80px)*.5);line-height:1;color:#d2aa4f;text-shadow:0 0 14px #ffd76a66}',
    '.px-front{transform:rotateY(180deg);background:#f4ead2;display:flex;flex-direction:column;box-shadow:inset 0 0 0 2px #d2aa4f,0 4px 12px #0008}',
    '.px-front img,.px-front .noimg{flex:1;min-height:0;width:100%;object-fit:cover;object-position:50% 14%;display:block}',
    '.px-front b{flex:none;font-family:var(--f-caps);font-weight:400;letter-spacing:.03em;font-size:max(9px,calc(var(--w,80px)*.115));line-height:1.1;color:#2a2018;text-align:center;padding:.3em .15em}',
    '.px-card.s .px-front{background:#0b1730}.px-card.s .px-front b{color:#ffe6a6}',
    '.px-card.hit .px-front{box-shadow:inset 0 0 0 3px #ffe58a,0 0 24px #ffd76aaa}',
    '#arena .px-card.hit{animation:pxHit .6s}',
    '@keyframes pxHit{40%{transform:scale(1.09)}}',
    /* kto som */
    '.kt{width:min(100%,56em);height:100%;display:grid;gap:.7em;grid-template-rows:auto minmax(0,1fr) auto}',
    '.kt-clues{display:grid;gap:.45em}',
    '.kt-clues ol{list-style:none;margin:0;padding:0;display:grid;gap:.4em}',
    '.kt-clues li{position:relative;background:#f4ead2;color:#2a2018;border-radius:.6em;padding:.45em .8em .45em 3em;min-height:2.7em;display:flex;align-items:center;line-height:1.25;box-shadow:0 4px 14px #0006;animation:arRise .4s both}',
    '.kt-clues li::before{content:attr(data-b);position:absolute;left:.5em;top:50%;transform:translateY(-50%);width:1.9em;height:1.9em;border-radius:50%;display:grid;place-items:center;background:#0e6585;color:#fff;font-family:var(--f-caps)}',
    '.kt-clues li.lock{background:#0a1428a6;color:#e9d7a6aa;box-shadow:inset 0 0 0 1.5px #d2aa4f66;font-style:italic;animation:none}',
    '.kt-clues li.lock::before{background:#d2aa4f44;color:#f3e2b3}',
    '.kt-more{justify-self:start}',
    '.kt-opts{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:minmax(0,1fr);gap:.5em;min-height:0}',
    '#arena .kt-opt{position:relative;border:0;padding:0;border-radius:.7em;overflow:hidden;background:#0a1428;box-shadow:0 0 0 1.5px #d2aa4f99,0 6px 16px #0008;min-height:5em;transition:transform .15s,box-shadow .2s,opacity .3s}',
    '.kt-opt img,.kt-opt .noimg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 16%}',
    '.kt-opt b{position:absolute;left:0;right:0;bottom:0;padding:1.2em .4em .35em;background:linear-gradient(transparent,#0a1428e6);font-family:var(--f-caps);font-weight:400;letter-spacing:.08em;font-size:.9em;color:#ffe6a6;text-align:center}',
    '#arena .kt-opt.ok{box-shadow:0 0 0 3px #7fe0a0,0 0 30px #7fe0a088;transform:scale(1.02)}',
    '#arena .kt-opt.no{box-shadow:0 0 0 3px #ff8c7a;animation:arShake .35s}',
    '.kt-opt.dim{opacity:.4}',
    '.kt-opts.done .kt-opt{pointer-events:none}',
    '.kt-foot{display:flex;align-items:center;justify-content:space-between;gap:.6em;min-height:2.9em}',
    '.kt-msg{font-size:.95em;line-height:1.25;text-shadow:0 1px 6px #000}',
    '@media (min-aspect-ratio:5/4){.kt{grid-template-columns:1fr 1.15fr;grid-template-rows:minmax(0,1fr) auto;column-gap:1.4em}.kt-clues{align-self:center}.kt-foot{grid-column:1/-1}.kt-opts{max-height:34em;align-self:center;height:100%}}',
    /* blesky */
    '.bl{width:min(100%,40em);height:100%;max-height:36em;display:grid;gap:.8em;grid-template-rows:auto minmax(0,1fr) auto}',
    '.bl-bar{height:.7em;border-radius:1em;background:#ffffff26;overflow:hidden;box-shadow:inset 0 0 0 1px #d2aa4f55}',
    '.bl-bar i{display:block;height:100%;width:100%;transform-origin:0 50%;background:linear-gradient(90deg,#ffb84a,#fff3b0);box-shadow:0 0 14px #ffd76a}',
    '.bl-bar.low i{background:linear-gradient(90deg,#ff6a4a,#ffb84a)}',
    '.bl-q{display:grid;place-content:center;justify-items:center;text-align:center;gap:.6em;min-height:0}',
    '.bl-q p{margin:0;font-style:italic;color:#f1e6cfee;text-shadow:0 1px 6px #000}',
    '.bl-sym{width:min(38vmin,11em);aspect-ratio:1;border-radius:50%;overflow:hidden;box-shadow:0 0 0 3px #d2aa4f,0 0 0 8px #0a142899,0 0 44px #ffd76a77;animation:arFloat 3.2s ease-in-out infinite}',
    '.bl-sym img{width:100%;height:100%;object-fit:cover;display:block}',
    '.bl-txt{font-family:var(--f-display);font-size:2.1em;line-height:1.1;color:#ffe6a6;text-shadow:0 2px 12px #000;padding:.2em .4em}',
    '.bl-opts{display:grid;grid-template-columns:1fr 1fr;gap:.5em}',
    '#arena .bl-opt{display:flex;align-items:center;gap:.6em;padding:.3em .8em .3em .3em;border-radius:3em;border:0;background:#f4ead2;color:#2a2018;font-family:var(--f-caps);letter-spacing:.05em;box-shadow:0 4px 12px #0007;min-height:3.1em;text-align:left;transition:transform .1s}',
    '.bl-opt img,.bl-opt .noimg{width:2.5em;height:2.5em;border-radius:50%;object-fit:cover;object-position:50% 12%;flex:none}',
    '#arena .bl-opt:active{transform:scale(.97)}',
    '#arena .bl-opt.ok{background:#bfecc9;box-shadow:0 0 0 3px #7fe0a0}',
    '#arena .bl-opt.no{background:#f6c9c0;animation:arShake .35s}',
    /* rodina */
    '.rd{width:min(100%,44em);height:100%;display:grid;gap:.7em;grid-template-rows:minmax(0,1fr) auto;align-items:center}',
    '.rd-tree{display:grid;gap:1.1em;justify-items:center}',
    '.rd-par{position:relative;display:flex;align-items:center;gap:.6em;font-family:var(--f-caps);letter-spacing:.1em}',
    '.rd-par span{background:#f4ead2;color:#2a2018;border-radius:2em;padding:.3em 1em;box-shadow:0 0 0 2px #d2aa4f}',
    '.rd-par i{color:#ffe6a6;font-style:normal}',
    '.rd-par::after,.rd-box.k::after{content:"";position:absolute;left:50%;top:100%;width:2px;height:1.1em;background:#d2aa4f}',
    '#arena .rd-box{position:relative;width:100%;border:0;border-radius:.9em;padding:.5em .6em .6em;background:#0a1428c4;box-shadow:inset 0 0 0 1.5px #d2aa4f88;display:grid;gap:.4em;justify-items:center;transition:box-shadow .2s}',
    '.rd-box b{font-family:var(--f-caps);font-weight:400;letter-spacing:.12em;font-size:.82em;color:#ffe6a6}',
    '#arena .rd-box.no{animation:arShake .35s;box-shadow:inset 0 0 0 2px #ff8c7a}',
    '#arena .rd-box.yes{box-shadow:inset 0 0 0 2px #7fe0a0,0 0 26px #7fe0a055}',
    '.rd-slots{display:flex;flex-wrap:wrap;justify-content:center;gap:.3em}',
    '.rd-slot{width:3em;display:grid;justify-items:center;gap:.1em}',
    '.rd-slot u{width:2.6em;height:2.6em;border-radius:50%;overflow:hidden;box-shadow:inset 0 0 0 1.5px #d2aa4f77;background:#ffffff12;display:block;text-decoration:none}',
    '.rd-slot u img{width:100%;height:100%;object-fit:cover;object-position:50% 12%;display:block;animation:rdPop .5s cubic-bezier(.3,1.5,.5,1)}',
    '.rd-slot small{font-size:.58em;font-family:var(--f-caps);letter-spacing:.03em;color:#f3e2b3;white-space:nowrap;min-height:1.3em}',
    '@keyframes rdPop{from{transform:scale(0)}}',
    '.rd-row2{width:100%;display:grid;grid-template-columns:1fr auto;gap:.6em;align-items:stretch}',
    '.rd-now{display:flex;align-items:center;gap:.8em;background:#f4ead2;color:#2a2018;border-radius:.9em;padding:.5em .8em;box-shadow:0 8px 22px #0009;min-height:5.4em;width:min(100%,27em);justify-self:center}',
    '.rd-now .who{width:4em;height:4em;border-radius:50%;overflow:hidden;flex:none;box-shadow:0 0 0 2.5px #d2aa4f;animation:rdPop .45s cubic-bezier(.3,1.5,.5,1)}',
    '.rd-now .who img{width:100%;height:100%;object-fit:cover;object-position:50% 12%;display:block}',
    '.rd-now b.nm{font-family:var(--f-display);font-weight:400;font-size:1.4em;color:#0e6585}',
    '.rd-now p{margin:.1em 0 0;font-size:.9em;line-height:1.25}'
  ].join('\n');

  (K.plugins = K.plugins || []).push(function (A) {
    var $ = A.$, $$ = A.$$, el = A.el, esc = A.esc, shuffle = A.shuffle, store = A.store, Snd = A.Snd;
    var G = K.gods, scene = $('#scene');
    var st0 = el('style'); st0.textContent = CSS; document.head.appendChild(st0);

    /* krátke názvy znakov na karty pexesa a poznámky k rodokmeňu */
    var KARTA = { hades: 'Kerberos', demeter: 'klasy', hestia: 'krb', artemis: 'luk a šípy', dionyzos: 'hrozno' };
    var ROD = {
      zeus: 'Zeus je najmladší syn Krona a Rhey.', hera: 'Héra je dcéra Krona a Rhey – Diova sestra aj manželka.',
      poseidon: 'Poseidón je syn Krona a Rhey, Diov brat.', hades: 'Hádes je syn Krona a Rhey, Diov brat.',
      demeter: 'Demeter je dcéra Krona a Rhey.', hestia: 'Hestia je najstaršia dcéra Krona a Rhey.',
      atena: 'Aténa je dcéra Dia – vyskočila z jeho hlavy.', apolon: 'Apolón je syn Dia a bohyne Léto, dvojča Artemidy.',
      artemis: 'Artemis je dcéra Dia a bohyne Léto, dvojča Apolóna.', ares: 'Áres je syn Dia a Héry.',
      afrodita: 'Afrodita sa podľa najznámejšej povesti zrodila z morskej peny.', hefaistos: 'Hefaistos je syn Dia a Héry.',
      hermes: 'Hermes je syn Dia a nymfy Maie.', dionyzos: 'Dionýzos je syn Dia a smrteľnej princeznej Semely.'
    };
    function src(id) { var m = K.media[id]; return m && m.img ? m.img : ''; }
    /* small=1 → zmenšenina (img/<id>-s), ak existuje */
    function pic(id, alt, small) { var s = (small && src(id + '-s')) || src(id); return s ? '<img src="' + s + '" alt="' + esc(alt || '') + '" draggable="false">' : '<span class="noimg">' + esc(alt || '') + '</span>'; }
    function zena(g) { return /^(bohyňa|kráľovná)/.test(g.role); }
    /* n ďalších bohov; same=1 → prednostne rovnakého rodu, aby „narodila som sa“ nič neprezradilo */
    function others(g, n, same) {
      var rest = G.filter(function (x) { return x !== g; }); if (!same) return shuffle(rest).slice(0, n);
      var z = zena(g); return shuffle(rest.filter(function (x) { return zena(x) === z; })).concat(shuffle(rest.filter(function (x) { return zena(x) !== z; }))).slice(0, n);
    }
    function body_(n) { return n + (n === 1 ? ' bod' : n >= 2 && n <= 4 ? ' body' : ' bodov'); }

    /* ───────── bloky v knihe ───────── */
    A.W.gods = function (b) {
      var root = A.shell('Galéria', b.title || 'Galéria bohov', 'Ťukni na medailón a spoznaj boha či bohyňu.'), body = root.body, i = 0;
      body.classList.add('fill'); root.foot.classList.add('gd-foot'); root.foot.innerHTML = '<div class="gd-strip"></div>';
      var strip = $('.gd-strip', root);
      function show() {
        var g = G[i];
        body.innerHTML = '<div class="gd"><div class="gd-top"><div class="gd-pic"></div><div class="gd-id"><div class="sub">' + (g.olymp ? (zena(g) ? 'olympská bohyňa' : 'olympský boh') : 'mimo Olympu') + '</div><h4>' + esc(g.name) + '</h4><p class="gd-role">' + esc(g.role) + '</p>' +
          '<dl><div><dt>U Rimanov</dt><dd>' + esc(g.roman) + '</dd></div><div><dt>Znak</dt><dd>' + (src('sym-' + g.id) ? pic('sym-' + g.id, '', 1) : '') + '<span>' + esc(g.znak) + '</span></dd></div><div><dt>Ďalšie znaky</dt><dd class="gd-more">' + esc(g.dalsie) + '</dd></div></dl></div></div>' +
          '<p class="gd-story">' + esc(g.pribeh) + '</p></div>';
        var box = A.mediaBox('boh-' + g.id, 'frame', g.name); $('.gd-pic', body).appendChild(box); A.hydrate(box);
        var v = $('video', box); if (v && !A.reduce && v.dataset.src) { v.src = v.dataset.src; var p = v.play(); if (p && p.catch) p.catch(function () { }); }
        $$('button', strip).forEach(function (bt, k) { bt.classList.toggle('cur', k === i); });
      }
      root._init = function () {
        strip.innerHTML = '';
        G.forEach(function (g, k) { var bt = el('button', '', pic('boh-' + g.id, g.name, 1)); bt.setAttribute('aria-label', g.name); bt.onclick = function () { i = k; Snd.tap(); show(); }; strip.appendChild(bt); });
        show();
      };
      return root;
    };
    var hubs = [];
    A.W.games = function (b) {
      var root = A.shell('Hry', b.title || 'Hry z Olympu', 'Štyri hry o gréckych bohoch. Otvoria sa na celú obrazovku.'), body = root.body;
      body.classList.add('fill'); root.dataset.hub = '1'; root.foot.remove();
      function draw() { body.innerHTML = ''; body.appendChild(tiles(open)); }
      root._init = draw; hubs.push({ root: root, draw: draw }); return root;
    };

    /* ───────── aréna ───────── */
    var arena = el('div'); arena.id = 'arena'; arena.hidden = true; arena.setAttribute('role', 'dialog'); arena.setAttribute('aria-label', 'Hry z Olympu');
    arena.innerHTML = '<div class="ar-bg"></div><div class="ar-dust"></div><header class="ar-top"><button class="ar-back"></button><div class="ar-title"></div><div class="ar-hud"></div></header><main class="ar-main"></main><div class="ar-toast" role="status"></div><canvas class="ar-fx"></canvas>';
    scene.appendChild(arena);
    var main = $('.ar-main', arena), hud = $('.ar-hud', arena), ttl = $('.ar-title', arena), backBt = $('.ar-back', arena), toastEl = $('.ar-toast', arena);
    var timers = [], current = null, inGame = false, toastT = 0;
    (function () {
      var dust = $('.ar-dust', arena); if (A.reduce) return;
      for (var d = 0; d < 18; d++) {
        var s = el('i'), z = (2 + Math.random() * 3).toFixed(1) + 'px'; s.style.left = (Math.random() * 100).toFixed(1) + '%'; s.style.width = s.style.height = z;
        s.style.setProperty('--dx', ((Math.random() - 0.5) * 120).toFixed(0) + 'px'); s.style.animationDuration = (9 + Math.random() * 12).toFixed(1) + 's'; s.style.animationDelay = (-Math.random() * 20).toFixed(1) + 's'; dust.appendChild(s);
      }
    })();
    function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
    function clear() { timers.forEach(clearTimeout); timers = []; if (current && current.stop) current.stop(); current = null; toastEl.classList.remove('on'); }
    function toast(html, ms) { toastEl.innerHTML = html; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, ms || 2400); }
    function zap() { if (A.reduce) return; arena.classList.remove('zap'); void arena.offsetWidth; arena.classList.add('zap'); }
    function backdrop() {
      var bg = $('.ar-bg', arena), tall = arena.clientHeight > arena.clientWidth, id = tall && src('olymp-v') ? 'olymp-v' : 'olymp', v;
      if (bg.dataset.id !== id) {
        bg.dataset.id = id; bg.innerHTML = src(id) ? '<img src="' + src(id) + '" alt="">' : '';
        var m = K.media[id];
        if (m && m.vid && !A.reduce) { v = el('video'); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.src = m.vid; v.addEventListener('playing', function () { this.classList.add('live'); }); bg.appendChild(v); }
      }
      v = $('video', bg); if (v) { var p = v.play(); if (p && p.catch) p.catch(function () { }); }
    }
    function burst() {
      var c = $('.ar-fx', arena); if (A.reduce) return; var x = c.getContext('2d'); c.width = arena.clientWidth; c.height = arena.clientHeight;
      var P = [], cols = ['#d2aa4f', '#f3e2b3', '#fff3b0', '#8fd3ff', '#ffffff'], n = 0;
      for (var i = 0; i < 120; i++) P.push({ x: c.width / 2 + (Math.random() - 0.5) * 60, y: c.height * 0.4, vx: (Math.random() - 0.5) * 14, vy: -5 - Math.random() * 11, a: Math.random() * 6.28, va: (Math.random() - 0.5) * 0.4, s: 4 + Math.random() * 6, c: cols[i % cols.length] });
      (function tick() {
        x.clearRect(0, 0, c.width, c.height); n++;
        P.forEach(function (p) { p.vy += 0.3; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.globalAlpha = Math.max(0, 1 - n / 150); x.beginPath(); x.ellipse(0, 0, p.s, p.s * 0.42, 0, 0, 6.283); x.fill(); x.restore(); });
        if (n < 150 && !arena.hidden) requestAnimationFrame(tick); else x.clearRect(0, 0, c.width, c.height);
      })();
    }
    function setTop(title, game) {
      inGame = !!game; ttl.textContent = title; hud.textContent = '';
      backBt.innerHTML = game ? '‹ <span>Hry</span>' : '✕ <span>Späť do knihy</span>'; backBt.setAttribute('aria-label', game ? 'Späť na výber hier' : 'Späť do knihy');
    }
    function open(id) {
      arena.hidden = false; scene.classList.add('playing'); backdrop();
      $$('#leaves video').forEach(function (v) { if (!v.paused) v.pause(); });
      if (id) play(id); else hub();
    }
    function close() {
      clear(); arena.hidden = true; scene.classList.remove('playing'); main.innerHTML = '';
      var v = $('.ar-bg video', arena); if (v) v.pause();
      hubs = hubs.filter(function (h) { return h.root.isConnected; }); hubs.forEach(function (h) { if (h.root._did) h.draw(); });
      A.refresh();
    }
    backBt.onclick = function () { Snd.tap(); if (inGame) hub(); else close(); };
    document.addEventListener('keydown', function (e) { if (!arena.hidden && e.key === 'Escape') { if (inGame) hub(); else close(); } });
    window.addEventListener('resize', function () { if (arena.hidden) return; backdrop(); if (current && current.fit) current.fit(); });

    var MEDAL = ['', 'bronz', 'striebro', 'zlato'];
    var GAMES = [
      { id: 'pexeso', name: 'Pexeso bohov', desc: 'Nájdi dvojicu: boh a jeho znak.', img: 'boh-atena', run: pexeso },
      { id: 'kto', name: 'Kto som?', desc: 'Uhádni boha z čo najmenej nápovedí.', img: 'boh-hermes', run: kto },
      { id: 'blesky', name: 'Blesky z Olympu', desc: '60 sekúnd, čo najviac správnych odpovedí.', img: 'boh-zeus', run: blesky },
      { id: 'rodina', name: 'Rodina bohov', desc: 'Poskladaj rodokmeň Olympu.', img: 'boh-hera', run: rodina }
    ];
    function tiles(onPick) {
      var box = el('div', 'gh-tiles');
      GAMES.forEach(function (g, i) {
        var m = store.get('hra:' + g.id, 0);
        var bt = el('button', 'gh-tile', '<span class="gh-img">' + pic(g.img, '') + '</span><span class="gh-txt"><b>' + esc(g.name) + '</b><small>' + esc(g.desc) + '</small></span>' + (m ? '<i class="gh-medal m' + m + '">' + MEDAL[m] + '</i>' : ''));
        bt.style.setProperty('--i', i); bt.onclick = function () { Snd.tap(); onPick(g.id); }; box.appendChild(bt);
      });
      return box;
    }
    function hub() {
      clear(); setTop('', false);
      main.innerHTML = '<div class="gh"><div class="gh-head"><div class="ar-sub">Kronika času · grécki bohovia</div><h2>Hry z Olympu</h2><p>Vyber si hru. Za každú môžeš získať medailu.</p></div></div>';
      $('.gh', main).appendChild(tiles(play));
    }
    function play(id) {
      var g = GAMES.filter(function (x) { return x.id === id; })[0]; if (!g) { hub(); return; }
      clear(); setTop(g.name, true); main.innerHTML = ''; current = g.run(g) || {};
    }
    /* o: rank 0–3, big, text, sub */
    function finish(g, o) {
      timers.forEach(clearTimeout); timers = []; if (current && current.stop) current.stop(); current = null;
      if (o.rank > store.get('hra:' + g.id, 0)) store.set('hra:' + g.id, o.rank);
      main.innerHTML = '<div class="ar-res"><div class="medal ' + ['n', 'b', 's', 'g'][o.rank] + '">' + ['Tréning', 'Bronz', 'Striebro', 'Zlato'][o.rank] + '</div><div class="big">' + o.big + '</div><p>' + o.text + '</p>' + (o.sub ? '<div class="ar-sub">' + o.sub + '</div>' : '') +
        '<div class="ar-row"><button class="ar-btn again">Hrať znova</button><button class="ar-btn ghost other">Iná hra</button><button class="ar-btn ghost out">Späť do knihy</button></div></div>';
      $('.again', main).onclick = function () { Snd.tap(); play(g.id); }; $('.other', main).onclick = function () { Snd.tap(); hub(); }; $('.out', main).onclick = function () { Snd.tap(); close(); };
      hud.textContent = '';
      if (o.rank >= 2) { Snd.fanfare(); burst(); } else Snd.ok();
    }

    /* ───────── 1. pexeso: boh ↔ znak ───────── */
    function pexeso(g) {
      var st = {};
      main.innerHTML = '<div class="ar-menu"><h3>Koľko dvojíc zvládneš?</h3><p>Otoč dve karty. Dvojicu tvorí boh a jeho znak – napríklad Zeus a blesk.</p><div class="ar-row"></div></div>';
      [[6, 'Ľahké'], [8, 'Stredné'], [12, 'Ťažké']].forEach(function (l) {
        var best = store.get('hra:pexeso:' + l[0], 0), bt = el('button', 'ar-btn big', '<b>' + l[1] + '</b><small>' + l[0] + ' dvojíc' + (best ? ' · rekord ' + best + ' ťahov' : '') + '</small>');
        bt.onclick = function () { Snd.tap(); start(l[0]); }; $('.ar-row', main).appendChild(bt);
      });
      function start(n) {
        var cards = [], open2 = [], lock = false, moves = 0, left = n;
        shuffle(G).slice(0, n).forEach(function (x) { cards.push({ g: x, k: 'b' }); cards.push({ g: x, k: 's' }); });
        cards = shuffle(cards); main.innerHTML = '<div class="px"></div>'; var grid = $('.px', main); hud.textContent = 'ťahy: 0';
        cards.forEach(function (c, i) {
          var bt = el('button', 'px-card ' + c.k, '<span class="px-in"><span class="px-back"></span><span class="px-front">' + pic((c.k === 'b' ? 'boh-' : 'sym-') + c.g.id, c.k === 'b' ? c.g.name : c.g.znak, 1) + '<b>' + esc(c.k === 'b' ? c.g.name : (KARTA[c.g.id] || c.g.znak)) + '</b></span></span>');
          bt.style.setProperty('--i', i); bt.setAttribute('aria-label', 'Karta ' + (i + 1)); bt.onclick = function () { flip(bt, c); }; grid.appendChild(bt);
        });
        st.fit = function () {
          var W = main.clientWidth - 4, H = main.clientHeight - 4, N = cards.length, best = null;
          for (var c = 2; c <= N; c++) { var r = Math.ceil(N / c); if (c * r !== N) continue; var w = Math.min((W - (c - 1) * 8) / c, (H - (r - 1) * 8) / r * 0.74); if (!best || w > best.w) best = { c: c, w: w }; }
          grid.style.setProperty('--c', best.c); grid.style.setProperty('--w', Math.max(40, Math.floor(Math.min(best.w, 230))) + 'px');
        };
        st.fit();
        function flip(bt, c) {
          if (lock || bt.classList.contains('up')) return; bt.classList.add('up'); Snd.flip(); open2.push([bt, c]);
          if (open2.length < 2) return; moves++; hud.textContent = 'ťahy: ' + moves;
          var a = open2[0], b2 = open2[1]; open2 = [];
          if (a[1].g === b2[1].g) {
            left--;
            later(function () { a[0].classList.add('hit'); b2[0].classList.add('hit'); Snd.ok(); toast('<b>' + esc(a[1].g.name) + '</b> – ' + esc(a[1].g.znak) + ' · ' + esc(a[1].g.kratko)); if (!left) later(win, 1100); }, 480);
          } else { lock = true; later(function () { a[0].classList.remove('up'); b2[0].classList.remove('up'); lock = false; }, 1050); }
        }
        function win() {
          var rank = moves <= Math.ceil(n * 1.7) ? 3 : moves <= n * 2.4 ? 2 : moves <= n * 3.2 ? 1 : 0, best = store.get('hra:pexeso:' + n, 0);
          if (!best || moves < best) { best = moves; store.set('hra:pexeso:' + n, moves); }
          finish(g, { rank: rank, big: moves + ' ťahov', text: 'Našla si všetkých ' + n + ' dvojíc. ' + (rank === 3 ? 'Pamäť hodná bohyne Mnemosyné!' : 'Na zlato treba najviac ' + Math.ceil(n * 1.7) + ' ťahov.'), sub: 'Rekord: ' + best + ' ťahov' });
        }
      }
      return st;
    }

    /* ───────── 2. kto som? ───────── */
    function kto(g) {
      var order = shuffle(G).slice(0, 8), r = 0, pts = 0;
      function round() {
        var t = order[r], shown = 1, done = false;
        main.innerHTML = '<div class="kt"><div class="kt-clues"><div class="ar-sub">Hádanka ' + (r + 1) + ' z ' + order.length + ' · Kto som?</div><ol></ol><button class="ar-btn ghost kt-more">Ďalšia nápoveď</button></div><div class="kt-opts"></div>' +
          '<div class="kt-foot"><span class="kt-msg">Číslo pri nápovedi = koľko bodov ešte môžeš získať.</span><button class="ar-btn kt-next" hidden>Ďalej</button></div></div>';
        var ol = $('ol', main), more = $('.kt-more', main), box = $('.kt-opts', main), msg = $('.kt-msg', main), nx = $('.kt-next', main);
        function clues() {
          ol.innerHTML = '';
          t.hadanky.forEach(function (h, k) { var li = el('li', k < shown ? '' : 'lock', k < shown ? esc(h) : 'Skrytá nápoveď'); li.dataset.b = String(3 - k); ol.appendChild(li); });
          more.hidden = shown >= 3 || done;
        }
        more.onclick = function () { shown++; Snd.tap(); clues(); };
        shuffle([t].concat(others(t, 3, 1))).forEach(function (o) {
          var bt = el('button', 'kt-opt', pic('boh-' + o.id, o.name, 1) + '<b>' + esc(o.name) + '</b>'); bt._g = o;
          bt.onclick = function () {
            if (done) return; done = true; box.classList.add('done'); var ok = o === t, p = ok ? 4 - shown : 0; pts += p;
            $$('.kt-opt', box).forEach(function (x) { if (x._g === t) x.classList.add('ok'); else if (x === bt) x.classList.add('no'); else x.classList.add('dim'); });
            shown = 3; clues();
            msg.innerHTML = (ok ? '<b>Správne, +' + p + '.</b> ' : '<b>Tentoraz nie.</b> ') + esc(t.name) + ' – ' + esc(t.role) + '.';
            Snd[ok ? 'ok' : 'bad'](); if (ok) zap(); hud.textContent = body_(pts); nx.hidden = false; nx.textContent = r === order.length - 1 ? 'Vyhodnoť' : 'Ďalej';
          };
          box.appendChild(bt);
        });
        nx.onclick = function () { Snd.tap(); r++; if (r < order.length) round(); else end(); };
        clues();
      }
      function end() {
        var max = order.length * 3, pct = pts / max, rank = pct >= 0.85 ? 3 : pct >= 0.65 ? 2 : pct >= 0.45 ? 1 : 0, best = Math.max(pts, store.get('hra:kto:best', 0)); store.set('hra:kto:best', best);
        finish(g, { rank: rank, big: pts + ' / ' + max, text: rank === 3 ? 'Bohov spoznáš už podľa prvej vety. Výborne!' : rank ? 'Dobrá práca. Skús hádať skôr, než si otvoríš ďalšiu nápoveď.' : 'Prelistuj si galériu bohov a skús to znova.', sub: 'Rekord: ' + body_(best) });
      }
      hud.textContent = body_(0); round(); return {};
    }

    /* ───────── 3. blesky z Olympu: 60 sekúnd ───────── */
    function blesky(g) {
      var raf = 0, endAt = 0, score = 0, streak = 0, busy = false, last = null, T = 60000, over = false;
      main.innerHTML = '<div class="ar-menu"><h3>Blesky z Olympu</h3><p>Máš 60 sekúnd. Za správnu odpoveď je bod, chyba ťa stojí 3 sekundy. Päť správnych po sebe ti 5 sekúnd pridá.</p><div class="ar-row"><button class="ar-btn go">Štart</button></div></div>';
      $('.go', main).onclick = function () { Snd.tap(); main.innerHTML = '<div class="bl"><div class="bl-bar"><i></i></div><div class="bl-q"></div><div class="bl-opts"></div></div>'; endAt = Date.now() + T; hud.textContent = body_(0); ask(); tick(); };
      function tick() {
        if (over) return; var left = endAt - Date.now(), bar = $('.bl-bar', main); if (!bar) return;
        $('i', bar).style.transform = 'scaleX(' + Math.max(0, Math.min(1, left / T)).toFixed(4) + ')'; bar.classList.toggle('low', left < 10000);
        if (left <= 0) { end(); return; } raf = requestAnimationFrame(tick);
      }
      function ask() {
        if (over) return; var t; do { t = G[Math.floor(Math.random() * G.length)]; } while (t === last); last = t; busy = false;
        var type = Math.floor(Math.random() * 3), q = $('.bl-q', main), box = $('.bl-opts', main); if (!q) return;
        if (type === 0 && !src('sym-' + t.id)) type = 1;
        q.innerHTML = type === 0 ? '<div class="bl-sym">' + pic('sym-' + t.id, t.znak) + '</div><p>Komu patrí tento znak?</p>' : type === 1 ? '<div class="bl-txt">' + esc(t.kratko) + '</div><p>Kto to je?</p>' : '<div class="bl-txt">' + esc(t.roman) + '</div><p>Tak ho volali Rimania. Ako sa volá u Grékov?</p>';
        box.innerHTML = '';
        shuffle([t].concat(others(t, 3))).forEach(function (o) {
          var bt = el('button', 'bl-opt', pic('boh-' + o.id, '', 1) + '<span>' + esc(o.name) + '</span>'); bt._g = o;
          bt.onclick = function () {
            if (busy || over) return; busy = true;
            if (o === t) { score++; streak++; bt.classList.add('ok'); Snd.ok(); zap(); if (streak % 5 === 0) { endAt += 5000; toast('Séria ' + streak + '! <b>+5 sekúnd</b>', 1500); } hud.textContent = body_(score); later(ask, 330); }
            else { streak = 0; endAt -= 3000; bt.classList.add('no'); Snd.bad(); $$('.bl-opt', box).forEach(function (x) { if (x._g === t) x.classList.add('ok'); }); later(ask, 1000); }
          };
          box.appendChild(bt);
        });
      }
      function end() {
        over = true; var rank = score >= 20 ? 3 : score >= 13 ? 2 : score >= 7 ? 1 : 0, best = Math.max(score, store.get('hra:blesky:best', 0)); store.set('hra:blesky:best', best);
        finish(g, { rank: rank, big: body_(score), text: rank === 3 ? 'Rýchla ako Hermes!' : 'Na zlato treba 20 bodov, na striebro 13, na bronz 7.', sub: 'Rekord: ' + body_(best) });
      }
      return { stop: function () { over = true; cancelAnimationFrame(raf); } };
    }

    /* ───────── 4. rodina bohov: rodokmeň ───────── */
    function rodina(g) {
      var q = shuffle(G), i = 0, miss = 0, busy = false;
      function box(rod, title, n, cls) { var s = ''; for (var k = 0; k < n; k++) s += '<span class="rd-slot"><u></u><small></small></span>'; return '<button class="rd-box ' + cls + '" data-rod="' + rod + '"><b>' + title + '</b><span class="rd-slots">' + s + '</span></button>'; }
      main.innerHTML = '<div class="rd"><div class="rd-tree"><div class="rd-par"><span>Kronos</span><i>+</i><span>Rhea</span></div>' + box('kronos', 'Deti Krona a Rhey', 6, 'k') + '<div class="rd-row2">' + box('zeus', 'Deti Dia', 7, '') + box('pena', 'Z morskej peny', 1, '') + '</div></div><div class="rd-now"></div></div>';
      var now = $('.rd-now', main);
      function show() {
        var t = q[i]; busy = false; hud.textContent = (i + 1) + ' / ' + q.length;
        now.innerHTML = '<span class="who">' + pic('boh-' + t.id, t.name, 1) + '</span><div><b class="nm">' + esc(t.name) + '</b><p>Kam v rodokmeni patrí? Ťukni na správnu vetvu.</p></div>';
      }
      $$('.rd-box', main).forEach(function (bx) {
        bx.onclick = function () {
          if (busy) return; var t = q[i];
          if (bx.dataset.rod === t.rod) {
            busy = true; var slot = $$('.rd-slot', bx).filter(function (s) { return !s.dataset.f; })[0];
            if (slot) { slot.dataset.f = '1'; $('u', slot).innerHTML = pic('boh-' + t.id, t.name, 1); $('small', slot).textContent = t.name; }
            bx.classList.add('yes'); Snd.ok(); $('p', now).innerHTML = '<b>Správne.</b> ' + esc(ROD[t.id] || '');
            later(function () { bx.classList.remove('yes'); i++; if (i < q.length) show(); else end(); }, 1700);
          } else {
            miss++; bx.classList.remove('no'); void bx.offsetWidth; bx.classList.add('no'); Snd.bad(); $('p', now).textContent = 'Sem nie. Skús inú vetvu.';
            later(function () { bx.classList.remove('no'); }, 420);
          }
        };
      });
      function end() {
        var rank = miss <= 1 ? 3 : miss <= 3 ? 2 : miss <= 6 ? 1 : 0;
        finish(g, { rank: rank, big: (q.length - Math.min(miss, q.length)) + ' / ' + q.length, text: 'Rodokmeň Olympu je hotový. ' + (miss ? 'Počet omylov: ' + miss + '.' : 'Bez jediného omylu!'), sub: 'Kronos + Rhea → Zeus a jeho súrodenci → Diove deti' });
      }
      show(); return {};
    }

    /* tlačidlo „Hry“ v spodnej lište knihy: hry sú dostupné z ktorejkoľvek strany */
    var barBt = $('#b-hry'); if (barBt) { barBt.hidden = false; barBt.onclick = function () { Snd.tap(); open(); }; }

    K.hry = { open: open, close: close, play: play };
  });
})();
