// Kontrola obsahu kapitol voči schéme.
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, 'content'); const chapters = []; global.KNIHA = { add: c => chapters.push(c) };
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort()) { try { require(path.join(dir, f)); } catch (e) { console.log('CHYBA', f, e.message); } }
const types = ['h2','p','terms','fact','note','list','dates','people','source','figure','remember','steps','order','match','cards','quiz','gods','games'];
let bad = 0; const err = (c, m) => { bad++; console.log('!', c.id, m); };
const wc = s => String(s || '').trim().split(/\s+/).length;
for (const c of chapters) {
  const ids = new Set((c.art || []).map(a => a.id)); let q = 0, words = 0;
  if (!ids.has(c.opener)) err(c, 'opener bez art: ' + c.opener);
  c.blocks.forEach((b, i) => {
    if (!types.includes(b.t)) err(c, i + ' neznámy typ ' + b.t);
    if (b.t === 'figure' && !ids.has(b.img)) err(c, i + ' figure bez art ' + b.img);
    if (['terms','list','dates','people','remember','steps','cards','quiz','order'].includes(b.t) && !(b.items && b.items.length)) err(c, i + ' ' + b.t + ' bez items');
    if (b.t === 'match' && !(b.pairs && b.pairs.length)) err(c, i + ' match bez pairs');
    if (b.t === 'p') { words += wc(b.text); if (wc(b.text) > 75) err(c, i + ' dlhý odsek ' + wc(b.text)); }
    if (b.t === 'quiz') b.items.forEach((it, k) => { q++; if (!(it.answer >= 0 && it.answer < it.options.length)) err(c, i + ' kvíz ' + k + ' zlý index'); if (new Set(it.options).size !== it.options.length) err(c, i + ' kvíz ' + k + ' duplicitné možnosti'); });
    if (b.t === 'order' && b.items.length > 7) err(c, i + ' order priveľa');
    if (b.t === 'match' && b.pairs.length > 6) err(c, i + ' match priveľa');
    for (const v of Object.values(b)) if (typeof v === 'string' && /<[a-z]/i.test(v)) err(c, i + ' HTML v texte');
  });
  const ans = c.blocks.filter(b => b.t === 'quiz').flatMap(b => b.items.map(i => i.answer));
  console.log(String(c.order).padStart(2), c.id.padEnd(24), c.era.padEnd(7), 'blokov', String(c.blocks.length).padStart(3), 'slov v p', String(words).padStart(4), 'kvíz', q, 'odpovede', [0,1,2,3].map(k => ans.filter(a => a === k).length).join('/'), 'art', ids.size);
}
console.log(bad ? bad + ' problémov' : 'OK', '— kapitol:', chapters.length);

// Učivo na olympiádu (ucivo/*.js): len statické bloky, obrázky musia existovať.
{
  const udir = path.join(__dirname, 'ucivo'), lekcie = []; global.KNIHA.lekcia = c => lekcie.push(c);
  const T = ['h2', 'p', 'list', 'terms', 'dates', 'people', 'fact', 'source', 'figure', 'remember'];
  const has = id => ['jpg', 'webp', 'png'].some(x => fs.existsSync(path.join(__dirname, 'img', id + '.' + x)));
  let ub = 0; const uerr = (c, m) => { ub++; console.log('!', c.id, m); };
  if (fs.existsSync(udir)) for (const f of fs.readdirSync(udir).filter(f => f.endsWith('.js')).sort()) { try { require(path.join(udir, f)); } catch (e) { ub++; console.log('CHYBA', f, e.message); } }
  const seen = new Set();
  for (const c of lekcie.sort((a, b) => a.order - b.order)) {
    if (seen.has(c.order)) uerr(c, 'duplicitné poradie ' + c.order); seen.add(c.order);
    if (!['pravek', 'starovek'].includes(c.okruh)) uerr(c, 'neznámy okruh ' + c.okruh);
    if (!c.title || !c.strany) uerr(c, 'chýba title alebo strany');
    if (!has(c.img)) uerr(c, 'chýba obrázok ' + c.img);
    let words = 0;
    c.blocks.forEach((b, i) => {
      if (!T.includes(b.t)) uerr(c, i + ' nepovolený typ ' + b.t);
      if (b.t === 'figure' && !has(b.img)) uerr(c, i + ' figure bez obrázka ' + b.img);
      if (['terms', 'list', 'dates', 'people', 'remember'].includes(b.t) && !(b.items && b.items.length)) uerr(c, i + ' ' + b.t + ' bez items');
      if (b.t === 'terms') b.items.forEach(it => { if (!it.term || !it.def) uerr(c, i + ' terms bez term/def'); });
      if (b.t === 'dates') b.items.forEach(it => { if (!it.date || !it.text) uerr(c, i + ' dates bez date/text'); });
      if (b.t === 'people') b.items.forEach(it => { if (!it.name || !it.text) uerr(c, i + ' people bez name/text'); });
      if (['list', 'remember'].includes(b.t)) b.items.forEach(it => { if (typeof it !== 'string') uerr(c, i + ' ' + b.t + ' položka nie je text'); });
      if (b.t === 'p') { if (wc(b.text) > 75) uerr(c, i + ' dlhý odsek ' + wc(b.text)); }
      words += wc(JSON.stringify(b));
      for (const v of Object.values(b)) if (typeof v === 'string' && /<[a-z]/i.test(v)) uerr(c, i + ' HTML v texte');
    });
    console.log('lekcia', String(c.order).padStart(2), c.id, c.okruh.padEnd(8), (c.strany || '').padEnd(9), 'blokov', String(c.blocks.length).padStart(3), 'slov', String(words).padStart(4), c.title);
  }
  console.log(ub ? ub + ' problémov v učive' : 'OK', '— lekcií učiva:', lekcie.length);
}
