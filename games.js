/* Kronika času — Hry z Olympu.
   Pridáva do knihy dva bloky (galéria bohov, rozcestník hier) a „arénu“: vrstvu na celú
   obrazovku nad knihou, v ktorej bežia hry: štyri o bohoch (údaje v bohovia.js) a tri na otázky
   z olympiády (berú otázky, letopočty a pojmy priamo z kapitol podľa okruhov v olympiada.js).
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
    '.rd-now p{margin:.1em 0 0;font-size:.9em;line-height:1.25}',
    /* skupiny hier v rozcestníku */
    '.gh-seg{display:inline-flex;gap:.25em;padding:.25em;border-radius:3em;background:#0a1428b3;box-shadow:inset 0 0 0 1px #d2aa4f88}',
    '#arena .gh-seg button{border:0;background:none;border-radius:3em;padding:.5em 1.1em;min-height:2.5em;font-family:var(--f-caps);letter-spacing:.08em;font-size:.8em;color:#f3e2b3;white-space:nowrap;transition:background .2s,color .2s}',
    '#arena .gh-seg button.on{background:linear-gradient(180deg,#f1d98f,#c99a35);color:#2a1c08;box-shadow:0 2px 8px #0006}',
    '.gh-tiles.n3{grid-template-columns:repeat(3,1fr);max-width:44em}',
    '.gh-tiles.n3 .gh-img img{object-position:50% 50%}',
    '.w .gh-tiles.n3{grid-template-columns:1fr 1fr}.w .gh-tiles.n3 .gh-tile:first-child{grid-column:1/-1}',
    '@media (max-aspect-ratio:1/1){.gh{grid-template-rows:auto auto minmax(0,1fr)}.gh-tiles.n3{grid-template-columns:1fr 1fr}.gh-tiles.n3 .gh-tile:first-child{grid-column:1/-1}}',
    /* výstup na Olymp */
    '.vy{width:min(100%,60em);height:100%;max-height:40em;display:grid;gap:.7em;grid-template-rows:auto minmax(0,1fr) auto}',
    '.vy-side{display:grid;gap:.4em;min-height:0}',
    '.vy-pic{display:none;position:relative;border-radius:.9em;overflow:hidden;box-shadow:0 0 0 1.5px #d2aa4f,0 10px 26px #0009;min-height:0}',
    '.vy-pic img{width:100%;height:100%;object-fit:cover;display:block}',
    '.vy-pic::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 55%,#0a1428e6)}',
    '.vy-cap{position:absolute;left:0;right:0;bottom:.6em;z-index:1;text-align:center;font-family:var(--f-display);font-size:1.4em;color:#ffe6a6;text-shadow:0 2px 8px #000}',
    '.vy-path{display:flex;gap:.22em;align-items:center}',
    '.vy-path i{flex:1;height:.6em;border-radius:1em;background:#ffffff26;box-shadow:inset 0 0 0 1px #d2aa4f55;transition:background .4s,box-shadow .4s,transform .4s}',
    '.vy-path i.done{background:linear-gradient(90deg,#c99a35,#f1d98f)}',
    '.vy-path i.cur{background:#fff3b0;box-shadow:0 0 12px #ffd76a;transform:scaleY(1.5)}',
    '.vy-path b{flex:none;font-family:var(--f-caps);font-weight:400;font-size:.7em;letter-spacing:.1em;color:#ffe6a6;padding-left:.3em}',
    '.vy-card{background:#f4ead2;color:#2a2018;border-radius:.9em;padding:.8em .9em;box-shadow:0 8px 24px #0009;display:grid;gap:.55em;align-content:start;align-self:start;max-height:100%;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch}',
    '.vy-card .ar-sub{color:#7a6a4d}',
    '.vy-q{margin:0;font-family:var(--f-display);font-size:1.3em;line-height:1.2;color:#0e3d55}',
    '.vy-opts{display:grid;gap:.4em}',
    '#arena .vy-opt{display:flex;align-items:center;gap:.6em;text-align:left;border:1.5px solid #cdb98a;background:#fffaf0;color:#2a2018;border-radius:.6em;padding:.5em .7em;min-height:2.8em;line-height:1.25;transition:transform .1s,opacity .3s,background .2s}',
    '.vy-opt u{flex:none;width:1.7em;height:1.7em;border-radius:50%;display:grid;place-items:center;background:#0e6585;color:#fff;font-family:var(--f-caps);font-size:.8em;text-decoration:none}',
    '#arena .vy-opt:active{transform:scale(.985)}',
    '#arena .vy-opt.ok{background:#cdeed5;border-color:#3f9a5c}',
    '#arena .vy-opt.no{background:#f6c9c0;border-color:#c0503c;animation:arShake .35s}',
    '#arena .vy-opt.gone{opacity:.28;pointer-events:none}',
    '.vy-opts.done .vy-opt{pointer-events:none}',
    '.vy-why{font-size:.95em;line-height:1.3;border-top:1px solid #cdb98a;padding-top:.5em}',
    '.vy-why[hidden]{display:none}',
    '.vy-foot{display:flex;align-items:center;justify-content:space-between;gap:.6em;min-height:2.9em}',
    '.vy-lives{display:inline-flex;gap:.35em;align-items:center}',
    '.vy-lives i{width:1.05em;height:1.5em;border-radius:50% 50% 50% 50%/62% 62% 38% 38%;background:radial-gradient(circle at 50% 70%,#fff3b0,#ffb84a 55%,#e0662a);box-shadow:0 0 12px #ffb84aaa;transition:opacity .4s,filter .4s,transform .4s}',
    '.vy-lives i.off{opacity:.25;filter:grayscale(1);box-shadow:none;transform:scale(.8)}',
    '@media (min-aspect-ratio:5/4){.vy{grid-template-columns:minmax(0,15em) 1fr;grid-template-rows:minmax(0,1fr) auto;column-gap:1.2em}.vy-side{grid-template-rows:minmax(0,1fr) auto;height:100%}.vy-pic{display:block}.vy-foot{grid-column:1/-1}.vy-opts{grid-template-columns:1fr 1fr}.vy-card{align-self:center;max-height:100%}}',
    /* čo bolo skôr */
    '.sk{width:min(100%,52em);height:100%;max-height:38em;display:grid;gap:.7em;grid-template-rows:auto minmax(0,1fr) auto}',
    '.sk-head{text-align:center}',
    '.sk-head h3{margin:0;font-family:var(--f-display);font-weight:400;font-size:1.7em;color:#ffe6a6;text-shadow:0 2px 10px #000;line-height:1.1}',
    '.sk-pair{display:grid;gap:.6em;grid-template-rows:1fr 1fr;min-height:0}',
    '#arena .sk-card{position:relative;border:0;border-radius:.9em;background:#f4ead2;color:#2a2018;padding:.8em .9em;box-shadow:0 0 0 1.5px #d2aa4f,0 8px 22px #0009;display:grid;place-content:center;justify-items:center;gap:.45em;text-align:center;min-height:0;font-size:1.05em;line-height:1.3;transition:transform .15s,box-shadow .25s,opacity .3s;animation:arRise .45s both}',
    '#arena .sk-card:nth-child(2){animation-delay:.12s}',
    '#arena .sk-card:active{transform:scale(.985)}',
    '.sk-date{font-family:var(--f-display);font-size:1.35em;color:#0e6585;line-height:1.1;animation:skFlip .5s cubic-bezier(.3,1.4,.5,1) both}',
    '@keyframes skFlip{from{opacity:0;transform:rotateX(90deg)}}',
    '.sk-tag{font-family:var(--f-caps);font-size:.68em;letter-spacing:.14em;border-radius:2em;padding:.2em .8em;background:#7a6a4d;color:#fff}',
    '.sk-card.first .sk-tag{background:#2f8a4e}',
    '#arena .sk-card.first{box-shadow:0 0 0 3px #7fe0a0,0 0 30px #7fe0a077}',
    '#arena .sk-card.no{box-shadow:0 0 0 3px #ff8c7a;animation:arShake .35s}',
    '.sk-pair.done .sk-card{pointer-events:none}',
    '.sk-foot{display:flex;align-items:center;justify-content:space-between;gap:.6em;min-height:2.9em}',
    '.sk-msg{font-size:.95em;line-height:1.25;text-shadow:0 1px 6px #000}',
    '@media (min-aspect-ratio:5/4){.sk-pair{grid-template-rows:none;grid-template-columns:1fr 1fr;max-height:20em;align-self:center;height:100%}}',
    /* lovec pojmov */
    '.pj-kind{font-family:var(--f-caps);font-size:.74em;letter-spacing:.14em;color:#e9d7a6;text-shadow:0 1px 6px #000}',
    '.pj-clue{background:#f4ead2;color:#2a2018;border-radius:.9em;padding:.85em 1em;box-shadow:0 8px 22px #0009;font-size:1.1em;line-height:1.35;max-width:30em;text-align:left;animation:arRise .35s both}',
    '#arena .bl-opt.pj{padding:.5em .8em;border-radius:.8em;justify-content:center;text-align:center;line-height:1.2;letter-spacing:.03em}',
    /* skok cez rieku času */
    '#arena.rk-on .ar-bg::after{background:linear-gradient(180deg,#0a1428a6 0%,#0a142840 26%,#0a142833 62%,#0a1428c7 100%)}',
    '.gh-tile.g-rieka .gh-img img{object-position:50% 22%}',
    '.rk{width:min(100%,36em);height:100%;display:grid;gap:.45em;grid-template-rows:auto minmax(0,1fr) auto}',
    '.rk-banner{background:#f4ead2;color:#2a2018;border-radius:.8em;padding:.5em .8em .55em;box-shadow:0 6px 18px #0008;display:grid;gap:.2em;align-content:start;min-height:7.4em}',
    '.rk-banner .ar-sub{color:#7a6a4d;font-size:.66em}',
    '.rk-task{font-size:1.02em;line-height:1.22}',
    '.rk-task b{color:#0e3d55}',
    '.rk-note{font-size:.84em;line-height:1.22;color:#5a4a30;border-top:1px solid #cdb98a;padding-top:.25em;min-height:1.3em}',
    '.rk-note.bad{color:#9a3020}',
    '.rk-board{position:relative;min-height:0;overflow:hidden;border-radius:.6em;-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 15%);mask-image:linear-gradient(180deg,transparent 0,#000 15%)}',
    '.rk-world{position:absolute;inset:0;transition:transform .7s cubic-bezier(.3,.7,.3,1);will-change:transform}',
    '#arena .rk-stone{position:absolute;transform:translateX(-50%);background:none;border:0;padding:0;margin:0;line-height:0;cursor:default;-webkit-tap-highlight-color:transparent;transition:opacity .4s,filter .4s}',
    '#arena .rk-stone.on{cursor:pointer}',
    '.rk-in{position:relative;display:block;animation:rkFloat 3.6s ease-in-out infinite;animation-delay:var(--d,0s)}',
    '.rk-in img{width:100%;display:block;filter:drop-shadow(0 .5em .35em #04101f99)}',
    '@keyframes rkFloat{50%{transform:translateY(3px)}}',
    '.rk-lab{position:absolute;left:8%;right:8%;top:5%;height:60%;display:grid;place-content:center;justify-items:center;text-align:center;color:#2a2018;font-family:var(--f-body);font-weight:700;line-height:1.06;-webkit-hyphens:auto;hyphens:auto;overflow-wrap:anywhere}',
    '.rk-lab.l2{font-size:.9em}.rk-lab.l3{font-size:.8em}',
    '.rk-lab small{display:block;font-weight:400;font-size:.82em;color:#0e5570;margin-top:.15em;line-height:1.05}',
    '.rk-lab.inf{font-size:.82em}.rk-lab.inf.l3{font-size:.72em}',
    '.rk-stone.cur .rk-lab,.rk-stone.cur .rk-lab.l2,.rk-stone.cur .rk-lab.l3{top:auto;bottom:1%;left:3%;right:3%;height:auto;font-size:.74em;background:#f4ead2f5;border-radius:.6em;padding:.3em .45em;box-shadow:0 2px 8px #0007,inset 0 0 0 1px #cdb98a}',
    '.rk-stone.cur .rk-lab:empty{display:none}',
    '.rk-stone.far{opacity:.72}.rk-stone.far .rk-lab{visibility:hidden}',
    '.rk-stone.off{opacity:.5;filter:saturate(.5)}',
    '.rk-stone.safe .rk-in img{filter:drop-shadow(0 0 .5em #ffe58a) drop-shadow(0 .5em .35em #04101f99)}',
    '.rk-stone.hint .rk-in{animation:rkHint .8s ease-in-out infinite}',
    '@keyframes rkHint{50%{transform:translateY(-5px);filter:drop-shadow(0 0 .7em #fff3b0)}}',
    '.rk-stone.land .rk-in{animation:rkBob .5s ease-out}',
    '@keyframes rkBob{35%{transform:translateY(7px)}70%{transform:translateY(-2px)}}',
    '.rk-stone.sink{pointer-events:none;animation:rkSink .75s ease-in forwards}',
    '@keyframes rkSink{to{transform:translateX(-50%) translateY(1.6em) scale(.78);opacity:0}}',
    '.rk-ring{position:absolute;aspect-ratio:2.6;border:2px solid #ffffffb8;border-radius:50%;transform:translateX(-50%) scale(.5);pointer-events:none;animation:rkRing .9s ease-out forwards}',
    '.rk-ring.b{animation-delay:.18s;opacity:0}',
    '@keyframes rkRing{from{opacity:.9}to{transform:translateX(-50%) scale(1.5);opacity:0}}',
    '.rk-hero{position:absolute;z-index:300;transform:translateX(-50%);pointer-events:none;transition:opacity .3s}',
    '.rk-hop{position:relative;display:block;width:100%;height:100%}',
    '.rk-hop img{position:absolute;left:50%;bottom:0;height:100%;transform:translateX(-50%);opacity:0;filter:drop-shadow(0 .3em .3em #04101f80)}',
    '.rk-hop img.b{height:87%}.rk-hop img.c{height:124%}',
    '.rk-hero:not(.air):not(.joy) img.a,.rk-hero.air img.b,.rk-hero.joy img.c{opacity:1}',
    '.rk-hero.air .rk-hop{animation:rkHop .52s linear}',
    '@keyframes rkHop{0%{transform:translateY(0) scale(.94,1.06);animation-timing-function:cubic-bezier(.15,.6,.4,1)}50%{transform:translateY(calc(var(--hop,60px)*-1)) scale(1);animation-timing-function:cubic-bezier(.6,0,.85,.4)}100%{transform:translateY(0) scale(1.05,.95)}}',
    '.rk-hero.idle .rk-hop{animation:rkIdle 2.6s ease-in-out infinite}',
    '@keyframes rkIdle{50%{transform:translateY(-2px) scale(1,1.015)}}',
    '.rk-hero.joy .rk-hop{animation:rkJoy .6s ease-in-out infinite}',
    '@keyframes rkJoy{50%{transform:translateY(-.5em)}}',
    '.rk-hero.fall{opacity:0}.rk-hero.fall .rk-hop{transition:transform .55s ease-in;transform:translateY(1.6em) scale(.7)}',
    '.rk-hero.back{animation:rkBack .5s ease-out}',
    '@keyframes rkBack{from{opacity:0}}',
    '.rk-bank{position:absolute;left:-6%;right:-6%;border-radius:50% 50% 0 0/38% 38% 0 0;background:linear-gradient(180deg,#7da04a,#4f7a33 45%,#35592a);box-shadow:inset 0 .35em 0 #c9d98a,0 -.2em 1.2em #04101f66;display:grid;justify-items:center;align-content:start;padding-top:.5em}',
    '.rk-bank span{font-family:var(--f-caps);letter-spacing:.2em;font-size:.72em;color:#f4f0c8;text-shadow:0 1px 4px #0008}',
    '.rk-panel{position:absolute;inset:0;z-index:8;display:grid;place-content:center;justify-items:center;gap:.55em;text-align:center;padding:.8em;background:#0a1428d9;border-radius:.6em;animation:arRise .45s both}',
    '.rk-panel h3{margin:0;font-family:var(--f-display);font-weight:400;font-size:1.6em;line-height:1.1;color:#ffe6a6}',
    '.rk-panel p{margin:0;max-width:26em;line-height:1.3}',
    '.rk-path{list-style:none;margin:0;padding:0;display:grid;gap:.12em;font-size:.84em;line-height:1.2;text-align:left}',
    '.rk-path li{display:grid;grid-template-columns:8.6em 1fr;gap:.6em}.rk-path i{font-style:normal;color:#ffe6a6;text-align:right}',
    '.rk-foot{display:flex;align-items:center;justify-content:space-between;gap:.6em;min-height:2.9em}',
    '.rk-lives{display:inline-flex;gap:.4em;align-items:center}',
    '.rk-lives i{width:1.45em;height:1.45em;border-radius:50%;border:.26em solid #e9c860;border-top-color:transparent;box-shadow:0 0 10px #ffd76a88,inset 0 0 0 1px #8a6a1a;transform:rotate(0deg);transition:opacity .4s,filter .4s,transform .4s}',
    '.rk-lives i.off{opacity:.28;filter:grayscale(1);box-shadow:none;transform:scale(.8)}'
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
    /* b.group: 'ol' = hry na otázky z olympiády, inak hry o bohoch */
    A.W.games = function (b) {
      var gid = b.group === 'ol' && UNITS.length ? 'ol' : 'bo', ol = gid === 'ol';
      var root = A.shell('Hry', b.title || (ol ? 'Hry na olympiádu' : 'Hry z Olympu'), ol ? 'Štyri hry na otázky, letopočty a pojmy z okruhov olympiády. Otvoria sa na celú obrazovku.' : 'Štyri hry o gréckych bohoch. Otvoria sa na celú obrazovku.'), body = root.body;
      body.classList.add('fill'); root.dataset.hub = gid; root.foot.remove();
      function draw() { body.innerHTML = ''; body.appendChild(tiles(open, gid)); }
      root._init = draw; hubs.push({ root: root, draw: draw }); return root;
    };

    /* ───────── aréna ───────── */
    var arena = el('div'); arena.id = 'arena'; arena.hidden = true; arena.setAttribute('role', 'dialog'); arena.setAttribute('aria-label', 'Hry');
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
    /* bgBase = pozadie arény, ktoré si hra vypýtala namiesto Olympu (vráti sa pri odchode z hry) */
    var bgBase = '';
    function clear() {
      timers.forEach(clearTimeout); timers = []; if (current && current.stop) current.stop(); current = null; toastEl.classList.remove('on');
      if (bgBase) { bgBase = ''; arena.classList.remove('rk-on'); if (!arena.hidden) backdrop(); }
    }
    function toast(html, ms) { toastEl.innerHTML = html; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, ms || 2400); }
    function zap() { if (A.reduce) return; arena.classList.remove('zap'); void arena.offsetWidth; arena.classList.add('zap'); }
    function backdrop() {
      var bg = $('.ar-bg', arena), tall = arena.clientHeight > arena.clientWidth, base = bgBase || 'olymp', id = tall && src(base + '-v') ? base + '-v' : base, v;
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

    /* ───────── hry na olympiádu: spoločné ───────── */
    /* okruhy z olympiada.js: celé okresné kolo + každý tematický celok zvlášť */
    var OL = K.olympiada, UNITS = [];
    if (OL && OL.okruhy && OL.okruhy.length) {
      UNITS = [{ id: 'okres', name: 'Okresné kolo', sub: 'oba okruhy', ch: [].concat.apply([], OL.okruhy.map(function (o) { return o.kapitoly; })) }]
        .concat(OL.okruhy.map(function (o) { return { id: o.id, name: o.nazov, sub: o.strany, ch: o.kapitoly }; }));
    }
    function inUnit(u) { return A.chapters.filter(function (ch) { return u.ch.indexOf(ch.id) >= 0; }); }
    function norm(s) { return A.plain(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
    function cap(s) { return s.charAt(0).toLocaleUpperCase('sk') + s.slice(1); }
    /* úvod hry: výber okruhu; rec(b) = ako vypísať rekord uložený pod hra:<hra>:<okruh> */
    function unitMenu(g, title, text, rec, onPick) {
      main.innerHTML = '<div class="ar-menu"><h3>' + title + '</h3><p>' + text + '</p><div class="ar-row"></div></div>';
      UNITS.forEach(function (u) {
        var best = store.get('hra:' + g.id + ':' + u.id, 0), bt = el('button', 'ar-btn big', '<b>' + esc(u.name) + '</b><small>' + esc(u.sub) + (best ? ' · rekord ' + esc(rec(best)) : '') + '</small>');
        bt.onclick = function () { Snd.tap(); onPick(u); }; $('.ar-row', main).appendChild(bt);
      });
    }

    var MEDAL = ['', 'bronz', 'striebro', 'zlato'];
    var GAMES = [
      { id: 'rieka', grp: 'ol', name: 'Skok cez rieku času', desc: 'Skákačka po kameňoch: správny je len jeden.', img: 'hra-rieka', run: rieka },
      { id: 'vystup', grp: 'ol', name: 'Výstup na Olymp', desc: 'Dvanásť otázok, tri pochodne. Vystúpiš až na vrchol?', img: 'hra-vystup', run: vystup },
      { id: 'skor', grp: 'ol', name: 'Čo bolo skôr?', desc: 'Dve udalosti. Ktorá sa stala skôr?', img: 'hra-skor', run: skor },
      { id: 'pojmy', grp: 'ol', name: 'Lovec pojmov', desc: '90 sekúnd: dejepisné pojmy a osobnosti.', img: 'hra-pojmy', run: pojmy },
      { id: 'pexeso', grp: 'bo', name: 'Pexeso bohov', desc: 'Nájdi dvojicu: boh a jeho znak.', img: 'boh-atena', run: pexeso },
      { id: 'kto', grp: 'bo', name: 'Kto som?', desc: 'Uhádni boha z čo najmenej nápovedí.', img: 'boh-hermes', run: kto },
      { id: 'blesky', grp: 'bo', name: 'Blesky z Olympu', desc: '60 sekúnd, čo najviac správnych odpovedí.', img: 'boh-zeus', run: blesky },
      { id: 'rodina', grp: 'bo', name: 'Rodina bohov', desc: 'Poskladaj rodokmeň Olympu.', img: 'boh-hera', run: rodina }
    ].filter(function (g) { return g.grp !== 'ol' || UNITS.length; });
    var GROUPS = [
      { id: 'ol', name: 'Na olympiádu', title: 'Hry na olympiádu', text: 'Otázky, letopočty a pojmy z okruhov okresného kola.' },
      { id: 'bo', name: 'Bohovia z Olympu', title: 'Hry z Olympu', text: 'Štyri hry o gréckych bohoch.' }
    ].filter(function (x) { return GAMES.some(function (g) { return g.grp === x.id; }); });
    var grp = store.get('hra:grp', GROUPS[0].id);
    function tiles(onPick, gid) {
      var list = GAMES.filter(function (g) { return g.grp === gid; }), box = el('div', 'gh-tiles' + (list.length === 3 ? ' n3' : ''));
      list.forEach(function (g, i) {
        var m = store.get('hra:' + g.id, 0);
        var bt = el('button', 'gh-tile ' + g.grp + ' g-' + g.id, '<span class="gh-img">' + pic(g.img, '') + '</span><span class="gh-txt"><b>' + esc(g.name) + '</b><small>' + esc(g.desc) + '</small></span>' + (m ? '<i class="gh-medal m' + m + '">' + MEDAL[m] + '</i>' : ''));
        bt.style.setProperty('--i', i); bt.onclick = function () { Snd.tap(); onPick(g.id); }; box.appendChild(bt);
      });
      return box;
    }
    /* gid = skupina, ktorú treba ukázať; bez neho tá, v ktorej sa hralo naposledy */
    function hub(gid) {
      clear(); setTop('', false);
      if (typeof gid === 'string') grp = gid;
      if (!GROUPS.some(function (x) { return x.id === grp; })) grp = GROUPS[0].id;
      store.set('hra:grp', grp);
      var cur = GROUPS.filter(function (x) { return x.id === grp; })[0];
      main.innerHTML = '<div class="gh"><div class="gh-head"><div class="ar-sub">Kronika času · hry</div><h2>' + cur.title + '</h2><p>' + cur.text + ' Za každú hru môžeš získať medailu.</p></div>' + (GROUPS.length > 1 ? '<div class="gh-seg"></div>' : '') + '</div>';
      var seg = $('.gh-seg', main);
      if (seg) GROUPS.forEach(function (x) {
        var bt = el('button', x.id === grp ? 'on' : '', esc(x.name)); bt.setAttribute('aria-pressed', x.id === grp ? 'true' : 'false');
        bt.onclick = function () { if (x.id !== grp) { Snd.tap(); hub(x.id); } }; seg.appendChild(bt);
      });
      $('.gh', main).appendChild(tiles(play, grp));
    }
    function play(id) {
      var g = GAMES.filter(function (x) { return x.id === id; })[0]; if (!g) { hub(); return; }
      grp = g.grp; clear(); setTop(g.name, true); main.innerHTML = ''; current = g.run(g) || {};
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

    /* ───────── 5. výstup na Olymp: otázky zo skúšky, tri pochodne ───────── */
    function poolQ(u) {
      var out = [];
      inUnit(u).forEach(function (ch) { ch.blocks.forEach(function (b) { if (b.t === 'quiz') b.items.forEach(function (it) { if (!it.nad) out.push({ q: it.q, options: it.options, answer: it.answer, why: it.why, from: A.plain(ch.title) }); }); }); });
      return out;
    }
    function vystup(g) {
      var N = 12;
      unitMenu(g, 'Vystúp až na Olymp', 'Dvanásť schodov, dvanásť otázok. Za správnu odpoveď vystúpiš o schod vyššie, za chybu ti zhasne jedna z troch pochodní. Dvakrát ti poradí Aténa: škrtne dve nesprávne odpovede.', function (b) { return b >= N ? 'vrchol' : b + '. schod'; }, start);
      function start(u) {
        var qs = shuffle(poolQ(u)), qi = 0, step = 0, lives = 3, jok = 2, cur = null, answered = false, usedHere = false;
        if (qs.length < 4) { hub(); return; }
        main.innerHTML = '<div class="vy"><div class="vy-side"><div class="vy-pic">' + pic('hra-vystup', '') + '<span class="vy-cap"></span></div><div class="vy-path"></div></div>' +
          '<div class="vy-card"><div class="ar-sub vy-from"></div><p class="vy-q"></p><div class="vy-opts"></div><div class="vy-why" hidden></div></div>' +
          '<div class="vy-foot"><span class="vy-lives" role="img"></span><span class="ar-row"><button class="ar-btn ghost vy-jok"></button><button class="ar-btn vy-next" hidden>Ďalej ›</button></span></div></div>';
        var path = $('.vy-path', main), opts = $('.vy-opts', main), why = $('.vy-why', main), nextBt = $('.vy-next', main), jokBt = $('.vy-jok', main), livesEl = $('.vy-lives', main), card = $('.vy-card', main);
        for (var k = 0; k < N; k++) path.appendChild(el('i')); path.appendChild(el('b', '', 'Olymp'));
        function status() {
          $$('i', path).forEach(function (s, j) { s.className = j < step ? 'done' : j === step ? 'cur' : ''; });
          var left = N - step;
          hud.textContent = 'schod ' + Math.min(step + 1, N) + ' / ' + N;
          $('.vy-cap', main).textContent = left <= 0 ? 'Na vrchole!' : 'Ešte ' + left + (left === 1 ? ' schod' : left < 5 ? ' schody' : ' schodov');
          livesEl.innerHTML = ''; for (var j = 0; j < 3; j++) livesEl.appendChild(el('i', j < lives ? '' : 'off')); livesEl.setAttribute('aria-label', 'Horiace pochodne: ' + lives);
          jokBt.textContent = 'Rada Atény · ' + jok + '×'; jokBt.hidden = answered || usedHere || !jok;
        }
        function ask() {
          if (qi >= qs.length) { qs = shuffle(qs); qi = 0; }
          cur = qs[qi++]; answered = false; usedHere = false;
          $('.vy-from', main).textContent = cur.from; $('.vy-q', main).innerHTML = A.fmt(cur.q);
          opts.classList.remove('done'); opts.innerHTML = ''; why.hidden = true; nextBt.hidden = true; card.scrollTop = 0;
          shuffle(cur.options.map(function (t, j) { return { t: t, ok: j === cur.answer }; })).forEach(function (o, j) {
            var bt = el('button', 'vy-opt', '<u>' + 'ABCD'.charAt(j) + '</u><span>' + A.fmt(o.t) + '</span>'); bt._o = o;
            bt.onclick = function () { pick(bt, o); }; opts.appendChild(bt);
          });
          status();
        }
        function pick(bt, o) {
          if (answered) return; answered = true; opts.classList.add('done');
          $$('.vy-opt', opts).forEach(function (x) { if (x._o.ok) x.classList.add('ok'); });
          if (o.ok) { step++; Snd.ok(); zap(); } else { lives--; bt.classList.add('no'); Snd.bad(); }
          why.innerHTML = '<b>' + (o.ok ? 'Správne.' : 'Tentoraz nie.') + '</b> ' + (cur.why ? A.fmt(cur.why) : ''); why.hidden = false;
          nextBt.hidden = false; nextBt.textContent = step >= N ? 'Na vrchol ›' : lives <= 0 ? 'Koniec výstupu ›' : 'Ďalej ›';
          status(); later(function () { card.scrollTop = card.scrollHeight; }, 60);
        }
        nextBt.onclick = function () { Snd.tap(); if (step >= N || lives <= 0) end(); else ask(); };
        jokBt.onclick = function () {
          if (answered || usedHere || !jok) return; jok--; usedHere = true; Snd.tap();
          shuffle($$('.vy-opt', opts).filter(function (x) { return !x._o.ok; })).slice(0, 2).forEach(function (x) { x.classList.add('gone'); });
          status();
        };
        function end() {
          var top = step >= N, miss = 3 - lives, rank = top ? (miss <= 1 ? 3 : 2) : step >= 6 ? 1 : 0, key = 'hra:vystup:' + u.id;
          if (step > store.get(key, 0)) store.set(key, step);
          finish(g, {
            rank: rank, big: top ? 'Si na Olympe!' : step ? step + '. schod' : 'Na úpätí',
            text: top ? (miss ? 'Vystúpila si až na vrchol. Cestou ' + (miss === 1 ? 'zhasla jedna pochodeň.' : 'zhasli dve pochodne.') : 'Vystúpila si až na vrchol a všetky tri pochodne horia!') : 'Pochodne zhasli' + (step ? ' na ' + step + '. schode z ' + N : ' hneď na úpätí') + '. Skús to znova, otázky budú iné.',
            sub: esc(u.name) + ' · zlato: vrchol najviac s jednou chybou · bronz: 6. schod'
          });
        }
        ask();
      }
      return {};
    }

    /* ───────── 6. čo bolo skôr: letopočty z časových tabuliek ───────── */
    /* Letopočet ako číslo (pred Kr. záporné) a p = neistota v rokoch; rozsahy (od – do) vracajú null a do hry nejdú. */
    function rok(d) {
      var s = A.plain(d).replace(/\([^)]*\)/g, '').replace(/[   ]/g, ' ').trim(), bc = /pred Kr/.test(s), m, n;
      if (/–/.test(s)) return null;
      if (/prelom/.test(s)) return { y: 0, p: 40 };
      if ((m = s.match(/(\d+)\.\s*tisícročie/))) { n = +m[1]; return bc ? { y: -(n * 1000 - 500), p: 450 } : { y: (n - 1) * 1000 + 500, p: 450 }; }
      if ((m = s.match(/(\d+)\.\s*storočie/))) { n = +m[1]; return bc ? { y: -(n * 100 - 50), p: 45 } : { y: (n - 1) * 100 + 50, p: 45 }; }
      if ((m = s.match(/\d+\.\s*\d+\.\s*(\d{3,4})/))) return { y: +m[1], p: 0 };
      m = s.match(/(\d[\d ]*(?:,\d+)?)\s*(mil\.|tis\.)?/); if (!m) return null;
      n = parseFloat(m[1].replace(/ /g, '').replace(',', '.')) * (m[2] === 'mil.' ? 1e6 : m[2] === 'tis.' ? 1e3 : 1); if (!isFinite(n)) return null;
      if (!bc && /^pred\s/.test(s)) return { y: -n, p: n * 0.15 };
      return { y: bc ? -n : n, p: /okolo|približne|takmer|asi/.test(s) ? Math.max(40, n * 0.05) : 0 };
    }
    function udalosti(u) {
      var out = [], seen = {};
      inUnit(u).forEach(function (ch) {
        ch.blocks.forEach(function (b) {
          if (b.t !== 'dates') return;
          b.items.forEach(function (it) {
            var r = rok(it.date); if (!r) return;
            var t = A.plain(it.text).replace(/\s*\([^)]*\)/g, '').replace(/\s+podľa (výpiskov|učebnice)/g, '').replace(/\s+–\s+týmto rokom.*$/, '').replace(/\s+([,;.])/g, '$1').trim(), k = r.p ? norm(t).slice(0, 18) : 'y' + r.y;
            if (!t || seen[k]) return; seen[k] = 1;
            out.push({ y: r.y, p: r.p, text: cap(t), short: it.short || '', date: A.plain(it.date).replace(/\s*\([^)]*\)/g, '').trim() });
          });
        });
      });
      return out;
    }
    /* dvojica je férová, len keď sú obe udalosti na tej istej strane letopočtu a rozdiel je väčší než neistota oboch */
    function fer(a, b) { var d = Math.abs(a.y - b.y); return (a.y <= 0) === (b.y <= 0) && d >= 1 && d > a.p + b.p; }
    function skor(g) {
      var N = 12;
      unitMenu(g, 'Čo bolo skôr?', 'Uvidíš dve udalosti. Ťukni na tú, ktorá sa stala skôr, potom sa ukážu oba letopočty. Čaká ťa ' + N + ' dvojíc a postupne budú k sebe bližšie.', function (b) { return b + ' / ' + N; }, start);
      function start(u) {
        var E = udalosti(u), used = {}, ad = 0, r = 0, score = 0, cur = null, done = false;
        function pair() {
          for (var round = 0; round < 2; round++) {
            for (var t = 0; t < 80; t++) {
              var a = E[Math.floor(Math.random() * E.length)]; if (!a || used[a.text] || (a.y > 0 && ad >= 3)) continue;
              var c = E.filter(function (b) { return b !== a && !used[b.text] && fer(a, b); }); if (!c.length) continue;
              c.sort(function (x, y) { return Math.abs(x.y - a.y) - Math.abs(y.y - a.y); });
              var b = c[Math.floor(Math.random() * Math.min(c.length, r < 4 ? c.length : r < 8 ? 8 : 4))];
              used[a.text] = used[b.text] = 1; if (a.y > 0) ad++;
              return Math.random() < 0.5 ? [a, b] : [b, a];
            }
            used = {}; ad = 0;
          }
          return null;
        }
        main.innerHTML = '<div class="sk"><div class="sk-head"><div class="ar-sub">' + esc(u.name) + '</div><h3>Čo bolo skôr?</h3></div><div class="sk-pair"></div><div class="sk-foot"><div class="sk-msg"></div><button class="ar-btn sk-next" hidden>Ďalej ›</button></div></div>';
        var box = $('.sk-pair', main), msg = $('.sk-msg', main), nextBt = $('.sk-next', main);
        function show() {
          cur = pair(); if (!cur) { end(); return; }
          done = false; box.classList.remove('done'); box.innerHTML = ''; msg.textContent = 'Ťukni na udalosť, ktorá sa stala skôr.'; nextBt.hidden = true; hud.textContent = (r + 1) + ' / ' + N;
          cur.forEach(function (e, j) { var bt = el('button', 'sk-card', '<span class="sk-text">' + esc(e.text) + '</span>'); bt.onclick = function () { pick(j); }; box.appendChild(bt); });
        }
        function pick(j) {
          if (done) return; done = true; box.classList.add('done');
          var first = cur[0].y < cur[1].y ? 0 : 1, good = j === first, cards = $$('.sk-card', box);
          cards.forEach(function (c, i) {
            c.classList.add(i === first ? 'first' : 'later');
            c.insertAdjacentHTML('afterbegin', '<span class="sk-tag">' + (i === first ? 'skôr' : 'neskôr') + '</span>');
            c.insertAdjacentHTML('beforeend', '<span class="sk-date">' + esc(cur[i].date) + '</span>');
          });
          if (good) { score++; Snd.ok(); zap(); } else { cards[j].classList.add('no'); Snd.bad(); }
          msg.innerHTML = good ? '<b>Správne.</b> Pozri si oba letopočty.' : '<b>Naopak.</b> Pozri si oba letopočty.';
          r++; nextBt.hidden = false; nextBt.textContent = r >= N ? 'Výsledok ›' : 'Ďalej ›';
        }
        nextBt.onclick = function () { Snd.tap(); if (r >= N) end(); else show(); };
        function end() {
          var rank = score >= 11 ? 3 : score >= 9 ? 2 : score >= 6 ? 1 : 0, key = 'hra:skor:' + u.id, best = Math.max(score, store.get(key, 0)); store.set(key, best);
          finish(g, { rank: rank, big: score + ' / ' + N, text: rank === 3 ? 'V letopočtoch sa vyznáš ako kronikárka!' : 'Na zlato treba 11 správnych, na striebro 9, na bronz 6.', sub: esc(u.name) + ' · rekord ' + best + ' / ' + N });
        }
        if (E.length < 6) { hub(); return; }
        show();
      }
      return {};
    }

    /* ───────── 7. lovec pojmov: vysvetlenie → pojem alebo meno ───────── */
    /* Pojmy z kapitol, ktoré nie sú dejepisné (všeobecné slová, zemepis, iné vedy) – do Lovca pojmov nejdú.
       Píšu sa malými písmenami bez diakritiky, tak ako ich vracia norm(). */
    var VSEOBECNE = ['restaurovat', 'geologia', 'starsie stvrtohory', 'mladsie stvrtohory', 'revolucia', 'komunita', 'obilniny', 'strukoviny', 'tkanie',
      'hierarchia', 'tazne zviera', 'observatorium', 'kanibalizmus', 'delta', 'reforma', 'zoldnier', 'joga', 'filozofia', 'kompas', 'eurazia',
      'datumova hranica', 'suezsky prieplav', 'beringov prieliv', 'uzina', 'kridlo', 'tylo', 'teror', 'expanzia', 'idea', 'logika', 'psychologia', 'teoria'];
    function pojmyData(u) {
      var out = [], seen = {};
      /* vysvetlenie nesmie prezradiť odpoveď (porovnávajú sa kmene slov bez diakritiky) */
      function leak(a, c) { var n = norm(c); return norm(a).split(/[^a-z0-9]+/).some(function (w) { return w.length >= 4 && n.indexOf(w.slice(0, Math.max(4, w.length - 2))) >= 0; }); }
      function add(a, c, kind, chid) {
        a = A.plain(a).trim(); c = A.plain(c).trim(); var k = norm(a);
        if (!a || !c || seen[k] || leak(a, c) || (kind === 't' && VSEOBECNE.indexOf(k) >= 0)) return; seen[k] = 1; out.push({ a: a, clue: cap(c), kind: kind, ch: chid });
      }
      inUnit(u).forEach(function (ch) {
        ch.blocks.forEach(function (b) {
          if (b.t === 'terms') b.items.forEach(function (it) { add(it.term, it.def, 't', ch.id); });
          if (b.t === 'people') b.items.forEach(function (it) { var ro = it.role || '', tx = it.text || ''; add(it.name, ro && norm(tx).indexOf(norm(ro)) !== 0 ? ro + '. ' + tx : tx || ro, 'p', ch.id); });
        });
      });
      return out;
    }
    /* názvy toho istého – nikdy nie ako nesprávna možnosť jeden k druhému */
    var SYN = ['eneolit', 'chalkolit', 'medena doba', 'doba medena'];
    function pojmy(g) {
      var T = 90000, over = false, raf = 0;
      unitMenu(g, 'Lovec pojmov', 'Máš 90 sekúnd. Prečítaj si vysvetlenie a ťukni na dejepisný pojem alebo osobnosť, ku ktorej patrí. Za chybu strácaš 4 sekundy, za sériu piatich správnych získaš 5 sekúnd navyše.', function (b) { return body_(b); }, start);
      function start(u) {
        var D = pojmyData(u), order = shuffle(D), oi = 0, score = 0, streak = 0, endAt = Date.now() + T, busy = false;
        if (D.length < 8) { hub(); return; }
        main.innerHTML = '<div class="bl"><div class="bl-bar"><i></i></div><div class="bl-q"></div><div class="bl-opts"></div></div>'; hud.textContent = body_(0);
        /* tri nesprávne možnosti: prednostne z tej istej kapitoly, nikdy nie pojem s takmer rovnakým vysvetlením */
        function wrong(t) {
          var head = norm(t.clue).slice(0, 20);
          function okD(x) { return x !== t && norm(x.clue).slice(0, 20) !== head && !(SYN.indexOf(norm(x.a)) >= 0 && SYN.indexOf(norm(t.a)) >= 0); }
          var same = shuffle(D.filter(function (x) { return okD(x) && x.kind === t.kind && x.ch === t.ch; })), rest = shuffle(D.filter(function (x) { return okD(x) && x.kind === t.kind && x.ch !== t.ch; }));
          var o = same.slice(0, 2).concat(rest).slice(0, 3);
          if (o.length < 3) o = o.concat(shuffle(D.filter(function (x) { return okD(x) && o.indexOf(x) < 0; }))).slice(0, 3);
          return o;
        }
        function tick() {
          if (over) return; var left = endAt - Date.now(), bar = $('.bl-bar', main); if (!bar) return;
          $('i', bar).style.transform = 'scaleX(' + Math.max(0, Math.min(1, left / T)).toFixed(4) + ')'; bar.classList.toggle('low', left < 12000);
          if (left <= 0) { end(); return; } raf = requestAnimationFrame(tick);
        }
        function ask() {
          if (over) return; if (oi >= order.length) { order = shuffle(D); oi = 0; }
          var t = order[oi++], q = $('.bl-q', main), box = $('.bl-opts', main); if (!q) return; busy = false;
          q.innerHTML = '<div class="pj-kind">' + (t.kind === 'p' ? 'Kto to je?' : 'Ako sa to volá v dejepise?') + '</div><div class="pj-clue">' + esc(t.clue) + '</div>';
          box.innerHTML = '';
          shuffle([t].concat(wrong(t))).forEach(function (o) {
            var bt = el('button', 'bl-opt pj', '<span>' + esc(o.a) + '</span>'); bt._t = o;
            bt.onclick = function () {
              if (busy || over) return; busy = true;
              if (o === t) { score++; streak++; bt.classList.add('ok'); Snd.ok(); zap(); if (streak % 5 === 0) { endAt += 5000; toast('Séria ' + streak + '! <b>+5 sekúnd</b>', 1500); } hud.textContent = body_(score); later(ask, 380); }
              else { streak = 0; endAt -= 4000; bt.classList.add('no'); Snd.bad(); $$('.bl-opt', box).forEach(function (x) { if (x._t === t) x.classList.add('ok'); }); later(ask, 1600); }
            };
            box.appendChild(bt);
          });
        }
        function end() {
          over = true; var rank = score >= 14 ? 3 : score >= 10 ? 2 : score >= 6 ? 1 : 0, key = 'hra:pojmy:' + u.id, best = Math.max(score, store.get(key, 0)); store.set(key, best);
          finish(g, { rank: rank, big: body_(score), text: rank === 3 ? 'Pojmy máš v malíčku!' : 'Na zlato treba 14 bodov, na striebro 10, na bronz 6.', sub: esc(u.name) + ' · rekord ' + body_(best) });
        }
        ask(); tick();
      }
      return { stop: function () { over = true; cancelAnimationFrame(raf); } };
    }

    /* ───────── 8. skok cez rieku času: logická skákačka po kameňoch ───────── */
    /* Tri rieky, každá z iných údajov kapitol: letopočty (bloky dates so skráteným názvom "short"),
       dvojice (bloky match) a otázky kvízov s krátkymi odpoveďami. V rade je vždy jeden správny kameň. */
    function dot(t) { return esc(String(t).replace(/[.\s]+$/, '')) + '.'; }
    function ferT(a, b) { var d = Math.abs(a.y - b.y); return d >= 1 && d > a.p + b.p; }
    /* reťaz n+1 udalostí idúcich po sebe; ku každému kroku dve udalosti, ktoré boli skôr než tá, na ktorej sa stojí */
    function rkCas(u, n) {
      var E = udalosti(u).filter(function (x) { return x.short && x.y <= 476; });   /* len pravek a starovek, nie novoveké objavy */
      for (var t = 0; t < 500; t++) {
        var cur = E[Math.floor(Math.random() * E.length)], chain = [cur], rows = [], ok = !!cur;
        for (var i = 0; i < n && ok; i++) {
          var later = E.filter(function (x) { return x.y > cur.y && ferT(x, cur); }).sort(function (a, b) { return a.y - b.y; });
          later = later.slice(0, Math.max(1, Math.min(4, later.length - (n - i - 1))));
          var early = E.filter(function (x) { return x.y < cur.y && ferT(x, cur) && chain.indexOf(x) < 0; }).sort(function (a, b) { return b.y - a.y; }).slice(0, 6);
          if (early.length < 2) early = early.concat(chain.filter(function (x) { return x !== cur && ferT(x, cur); }));
          if (!later.length || early.length < 2) { ok = false; break; }
          var nx = later[Math.floor(Math.random() * later.length)], cu = cur;
          rows.push({
            task: 'Stojíš na udalosti <b>' + esc(cu.short) + '</b> (' + esc(cu.date) + '). Skoč na to, čo bolo <b>neskôr</b>.',
            note: '<b>' + esc(nx.short) + '</b>: ' + dot(nx.date),
            stones: shuffle([{ label: nx.short, ok: true, info: nx.date, e: nx }].concat(shuffle(early).slice(0, 2).map(function (w) { return { label: w.short, info: w.date, bad: '<b>' + esc(w.short) + '</b> – to bolo skôr: ' + dot(w.date) }; })))
          });
          chain.push(nx); cur = nx;
        }
        if (ok) return { rows: rows, start: chain[0].short, startInfo: chain[0].date, chain: chain };
      }
      return null;
    }
    function rkPary(u, n) {
      var all = [];
      inUnit(u).forEach(function (ch) { ch.blocks.forEach(function (b) { if (b.t === 'match' && !b.nad && b.pairs && b.pairs.length >= 3) b.pairs.forEach(function (p) { all.push({ p: p, b: b }); }); }); });
      var rows = [], per = {};
      shuffle(all).forEach(function (x) {
        var k = all.indexOf(x), bi = x.b.pairs[0][0]; if (rows.length >= n || (per[bi] || 0) >= 2) return; per[bi] = (per[bi] || 0) + 1;
        var a = A.plain(x.p[0]), bb = A.plain(x.p[1]);
        rows.push({
          task: 'Ktorý kameň k tomu patrí? <b>' + esc(cap(bb)) + '</b>',
          note: '<b>' + esc(cap(a)) + '</b>: ' + dot(bb),
          stones: shuffle([{ label: a, ok: true }].concat(shuffle(x.b.pairs.filter(function (q) { return q !== x.p; })).slice(0, 2).map(function (q) { return { label: A.plain(q[0]), bad: '<b>' + esc(cap(A.plain(q[0]))) + '</b> – to je niečo iné: ' + dot(A.plain(q[1])) }; })))
        });
      });
      return rows.length >= n ? { rows: rows } : null;
    }
    function rkOtazky(u, n) {
      var L = 34, rows = [];
      shuffle(poolQ(u)).forEach(function (q) {
        if (rows.length >= n) return;
        var okT = A.plain(q.options[q.answer]), bad = q.options.filter(function (o, k) { return k !== q.answer && A.plain(o).length <= L; });
        if (okT.length > L || bad.length < 2 || A.plain(q.q).length > 120) return;
        rows.push({
          task: A.fmt(q.q), note: '<b>Správne.</b> ' + (q.why ? A.fmt(q.why) : ''),
          stones: shuffle([{ label: okT, ok: true }].concat(shuffle(bad).slice(0, 2).map(function (o) { return { label: A.plain(o), bad: '<b>' + esc(cap(A.plain(o))) + '</b> to nie je. Skús iný kameň.' }; })))
        });
      });
      return rows.length >= n ? { rows: rows } : null;
    }
    var RIEKY = [
      { name: 'Po prúde času', rule: 'Skáč vždy na udalosť, ktorá sa stala neskôr než tá, na ktorej stojíš.', make: rkCas },
      { name: 'Čo k čomu patrí', rule: 'Hore je nápoveď. Skoč na kameň, ktorý k nej patrí.', make: rkPary },
      { name: 'Otázky z olympiády', rule: 'Prečítaj si otázku a skoč na správnu odpoveď.', make: rkOtazky }
    ];
    function rieka(g) {
      var N = 6, COLS = [17.5, 50, 82.5], over = false;
      function riek(b) { return b + (b === 1 ? ' rieka' : b > 1 && b < 5 ? ' rieky' : ' riek'); }
      unitMenu(g, 'Skok cez rieku času', 'Tri rieky, na každej šesť skokov po kameňoch. V každom rade je len jeden správny kameň. Zlý sa potopí a zhasne ti jeden z troch vencov; na každom brehu sa jeden vráti. Raz za rieku ti poradí delfín.', riek, start);
      function start(u) {
        var plan = RIEKY.map(function (R) { return { R: R, d: R.make(u, N) }; }).filter(function (x) { return x.d; });
        if (!plan.length) { hub(); return; }
        var ri = 0, r = 0, lives = 3, miss = 0, done = 0, help = 1, busy = true, D = null, geo = {}, at = null;
        bgBase = 'rieka'; arena.classList.add('rk-on'); backdrop();
        main.innerHTML = '<div class="rk"><div class="rk-banner"><div class="ar-sub rk-step"></div><div class="rk-task"></div><div class="rk-note"></div></div>' +
          '<div class="rk-board"><div class="rk-world"></div></div>' +
          '<div class="rk-foot"><span class="rk-lives" role="img"></span><button class="ar-btn ghost rk-help"></button></div></div>';
        var board = $('.rk-board', main), world = $('.rk-world', main), taskEl = $('.rk-task', main), noteEl = $('.rk-note', main), stepEl = $('.rk-step', main), livesEl = $('.rk-lives', main), helpBt = $('.rk-help', main);
        var hero = el('div', 'rk-hero idle', '<span class="rk-hop"><img class="a" src="' + src('rieka-stoj') + '" alt="" draggable="false"><img class="b" src="' + src('rieka-skok') + '" alt="" draggable="false"><img class="c" src="' + src('rieka-jasot') + '" alt="" draggable="false"></span>');
        function measure() {
          var bw = board.clientWidth, bh = board.clientHeight; geo.rowH = bh / 2.6; geo.sw = Math.min(bw * 0.32, geo.rowH * 1.3, 190);
          world.style.fontSize = (geo.sw * 0.124).toFixed(1) + 'px'; hero.style.setProperty('--hop', (geo.rowH * 0.5).toFixed(0) + 'px');
        }
        function place(e) {
          if (e._bank) { e.style.bottom = (e._wr * geo.rowH) + 'px'; e.style.height = (geo.rowH * 1.6) + 'px'; return; }
          e.style.left = (COLS[e._col] + e._jx) + '%'; e.style.bottom = ((e._wr + 0.1 + e._jy) * geo.rowH) + 'px'; e.style.width = geo.sw + 'px';
        }
        function posHero(anim) {
          hero.style.transition = anim ? 'left .52s linear,bottom .52s linear,opacity .3s' : 'opacity .3s';
          hero.style.height = (geo.sw * 0.84) + 'px'; hero.style.width = (geo.sw * 0.56) + 'px';
          $$('.rk-stone.cur', world).forEach(function (x) { x.classList.remove('cur'); }); if (!at._bank) at.classList.add('cur');
          if (at._bank) { hero.style.left = '50%'; hero.style.bottom = ((at._wr + 0.42) * geo.rowH) + 'px'; }
          else { hero.style.left = at.style.left; hero.style.bottom = (parseFloat(at.style.bottom) + geo.sw * 0.32) + 'px'; }
        }
        function camera(anim) { world.style.transition = anim ? '' : 'none'; world.style.transform = 'translateY(' + (r * geo.rowH).toFixed(1) + 'px)'; if (!anim) { void world.offsetWidth; world.style.transition = ''; } }
        function layout() { measure(); $$('.rk-stone,.rk-bank', world).forEach(place); if (at) posHero(false); camera(false); }
        function label(bt, withInfo) {
          var s = bt._s, lab = $('.rk-lab', bt), n = (s.label || '').length; if (!s.label) return;
          lab.className = 'rk-lab' + (n > 24 ? ' l3' : n > 14 ? ' l2' : '') + (withInfo && s.info ? ' inf' : '');
          lab.innerHTML = '<span>' + esc(s.label) + '</span>' + (withInfo && s.info ? '<small>' + esc(s.info) + '</small>' : '');
        }
        function mkStone(wr, col, s) {
          var bt = el('button', 'rk-stone', '<span class="rk-in"><img src="' + src('rieka-kamen') + '" alt="" draggable="false"><span class="rk-lab"></span></span>');
          bt._wr = wr; bt._col = col; bt._s = s || {}; bt._jx = (Math.random() - 0.5) * 2.4; bt._jy = (Math.random() - 0.5) * 0.14;
          bt.style.zIndex = String(100 - wr); bt.style.setProperty('--d', (-Math.random() * 3.6).toFixed(2) + 's'); bt.tabIndex = -1;
          bt.onclick = function () { pick(bt); }; world.appendChild(bt); place(bt); return bt;
        }
        function mkRow(i, far) {      /* i = poradie otázky; jej kamene ležia vo svete v rade i + 1 */
          if (i >= N) { var b = el('div', 'rk-bank', '<span>Druhý breh</span>'); b._bank = true; b._wr = N + 1; world.appendChild(b); place(b); return; }
          D.rows[i].stones.forEach(function (s, c) { var bt = mkStone(i + 1, c, s); bt._row = i; if (far) bt.classList.add('far'); else { label(bt); bt.classList.add('on'); bt.tabIndex = 0; } });
        }
        function ring(bt) {
          ['', ' b'].forEach(function (c) { var i = el('i', 'rk-ring' + c); i.style.left = bt.style.left; i.style.bottom = (parseFloat(bt.style.bottom) + geo.sw * 0.08) + 'px'; i.style.width = (geo.sw * 1.15) + 'px'; world.appendChild(i); later(function () { i.remove(); }, 1200); });
        }
        function status() {
          stepEl.textContent = 'Rieka ' + (ri + 1) + ' z ' + plan.length + ' · ' + plan[ri].R.name + ' · skok ' + Math.min(r + 1, N) + ' z ' + N;
          hud.textContent = 'rieka ' + (ri + 1) + ' / ' + plan.length;
          livesEl.innerHTML = ''; for (var j = 0; j < 3; j++) livesEl.appendChild(el('i', j < lives ? '' : 'off')); livesEl.setAttribute('aria-label', 'Vence: ' + lives);
          helpBt.textContent = 'Delfín poradí · ' + help + '×'; helpBt.hidden = !help;
        }
        function say(html, bad) { noteEl.innerHTML = html || ''; noteEl.classList.toggle('bad', !!bad); }
        function task() { taskEl.innerHTML = D.rows[r].task; status(); busy = false; }
        function river() {
          D = plan[ri].d; r = 0; help = 1; world.innerHTML = ''; world.appendChild(hero); hero.className = 'rk-hero idle';
          measure(); at = mkStone(0, 1, { label: D.start, info: D.startInfo }); if (D.start) label(at, true); at.classList.add('safe');
          mkRow(0, false); mkRow(1, true); posHero(false); camera(false); say(plan[ri].R.rule); task();
        }
        function jump(to, cb) {
          at = to; hero.classList.remove('idle'); hero.classList.add('air'); posHero(true);
          later(function () { hero.classList.remove('air'); hero.classList.add('idle'); if (!to._bank) { to.classList.remove('land'); void to.offsetWidth; to.classList.add('land'); ring(to); } cb(); }, 520);
        }
        function pick(bt) {
          if (busy || over || !bt.classList.contains('on') || bt._row !== r) return; busy = true; Snd.tap();
          var prev = at, s = bt._s; $$('.rk-stone.hint', world).forEach(function (x) { x.classList.remove('hint'); });
          jump(bt, function () {
            if (s.ok) {
              Snd.ok(); bt.classList.add('safe'); say(D.rows[r].note);
              $$('.rk-stone', world).forEach(function (x) { if (x._row === r) { x.classList.remove('on'); x.tabIndex = -1; label(x, true); if (x !== bt) x.classList.add('off'); } });
              later(function () { r++; advance(); }, 750);
            } else {
              Snd.bad(); lives--; miss++; label(bt, true); say(s.bad, true);
              later(function () { bt.classList.remove('land'); bt.classList.add('sink'); hero.classList.add('fall'); ring(bt); }, 420);
              later(function () {
                bt.remove(); at = prev; posHero(false); hero.classList.remove('fall'); hero.classList.add('back'); status();
                later(function () { hero.classList.remove('back'); }, 520);
                if (lives <= 0) later(end, 700); else busy = false;
              }, 1250);
            }
          });
        }
        function advance() {
          camera(true);
          later(function () { $$('.rk-stone', world).forEach(function (x) { if (x._wr < r) x.remove(); }); }, 720);
          if (r >= N) {     /* posledný kameň: ešte skok na breh */
            later(function () {
              var bank = $('.rk-bank', world); hero.classList.remove('idle');
              jump(bank, function () { hero.classList.remove('idle'); hero.classList.add('joy'); done++; lives = Math.min(3, lives + 1); status(); burst(); Snd.fanfare(); later(shore, 1300); });
            }, 760);
            return;
          }
          $$('.rk-stone.far', world).forEach(function (x) { x.classList.remove('far'); x.classList.add('on'); x.tabIndex = 0; label(x); });
          mkRow(r + 1, true); task();
        }
        function shore() {
          if (over) return; if (ri + 1 >= plan.length) { end(); return; }
          var nx = plan[ri + 1].R, rec = D.chain ? '<ol class="rk-path">' + D.chain.map(function (e) { return '<li><i>' + esc(e.date) + '</i><span>' + esc(e.short) + '</span></li>'; }).join('') + '</ol>' : '';
          var p = el('div', 'rk-panel', '<div class="ar-sub">Rieka ' + (ri + 1) + ' z ' + plan.length + ' je za tebou</div><h3>' + (D.chain ? 'Tvoja cesta časom' : 'Si na brehu!') + '</h3>' + rec +
            '<p>Ďalšia rieka: <b>' + esc(nx.name) + '</b>. ' + esc(nx.rule) + '</p><button class="ar-btn">Ďalšia rieka ›</button>');
          board.appendChild(p); $('button', p).onclick = function () { Snd.tap(); p.remove(); ri++; river(); };
        }
        helpBt.onclick = function () {
          if (busy || over || !help) return; help--; Snd.tap(); status();
          $$('.rk-stone.on', world).forEach(function (x) { if (x._row === r && x._s.ok) x.classList.add('hint'); });
        };
        function end() {
          if (over) return; over = true;
          var all = done >= plan.length, rank = all ? (miss <= 1 ? 3 : 2) : done >= 2 ? 1 : 0, key = 'hra:rieka:' + u.id, best = Math.max(done, store.get(key, 0)); store.set(key, best);
          finish(g, {
            rank: rank, big: all ? 'Všetky rieky sú za tebou!' : riek(done) + ' z ' + plan.length,
            text: all ? (miss ? 'Prešla si na druhý breh. Počet potopených kameňov: ' + miss + '.' : 'Ani jeden kameň sa nepotopil!') : 'Vence zhasli na rieke „' + esc(plan[ri].R.name) + '“. Skús to znova, kamene budú iné.',
            sub: esc(u.name) + ' · zlato: tri rieky najviac s jednou chybou · bronz: dve rieky'
          });
        }
        current = { fit: layout, stop: function () { over = true; } };
        river();
      }
      return { stop: function () { over = true; } };
    }

    K.hry = { open: open, close: close, play: play };
  });
})();
