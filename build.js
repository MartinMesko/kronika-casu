// Zostaví media.js, index.html (lokálne otvorenie) a kronika-casu.html (na publikovanie).
const fs = require('fs'), path = require('path');
const dir = __dirname;
const media = {};
for (const f of fs.existsSync(path.join(dir, 'img')) ? fs.readdirSync(path.join(dir, 'img')) : []) {
  const m = f.match(/^(.+)\.(jpg|jpeg|webp|png)$/i); if (m) (media[m[1]] = media[m[1]] || {}).img = 'img/' + f;
}
for (const f of fs.existsSync(path.join(dir, 'vid')) ? fs.readdirSync(path.join(dir, 'vid')) : []) {
  const m = f.match(/^(.+)\.mp4$/i); if (m && media[m[1]]) media[m[1]].vid = 'vid/' + f;
}
fs.writeFileSync(path.join(dir, 'media.js'), 'KNIHA.media=' + JSON.stringify(media) + ';\n');
const content = fs.readdirSync(path.join(dir, 'content')).filter(f => f.endsWith('.js')).sort();
const ucivo = fs.existsSync(path.join(dir, 'ucivo')) ? fs.readdirSync(path.join(dir, 'ucivo')).filter(f => f.endsWith('.js')).sort() : [];
const tags = content.map(f => '<script src="content/' + f + '"></script>').concat(ucivo.map(f => '<script src="ucivo/' + f + '"></script>')).join('\n');
const frag = fs.readFileSync(path.join(dir, 'kniha.html'), 'utf8').replace('<!--CONTENT-->', tags);
fs.writeFileSync(path.join(dir, 'kronika-casu.html'), frag);
/* Artifact na claude.ai sa publikuje zo súborov: stránka musí byť celý dokument (rovnaká kostra, akú mal doteraz). */
const SKELET = '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}html{scroll-padding-top:env(safe-area-inset-top,0px)}body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#000}img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}</style></head><body>\n';
fs.writeFileSync(path.join(dir, 'artifact-index.html'), SKELET + frag + '\n</body></html>\n');
const v = Date.now().toString(36);
const local = frag.replace(/(<script src="[^"]+\.js)"/g, '$1?v=' + v + '"');
const head = [
  '<!doctype html>', '<html lang="sk">', '<meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
  '<meta name="description" content="Kronika času – interaktívna učebnica dejepisu: pravek a starovek.">',
  '<meta name="robots" content="noindex">',
  '<meta name="theme-color" content="#120d09">',
  '<meta name="mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-capable" content="yes">',
  '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',
  '<meta name="apple-mobile-web-app-title" content="Kronika času">',
  '<link rel="manifest" href="manifest.webmanifest">',
  '<link rel="apple-touch-icon" href="icon-180.png">',
  '<link rel="icon" type="image/png" href="icon-192.png">',
  // the book is one fixed screen: no page scroll, no rubber-banding, no pull-to-refresh
  '<style>html,body{margin:0;height:100%;overflow:hidden;overscroll-behavior:none;background:#120d09}body{position:fixed;inset:0;width:100%}img{max-width:100%}[hidden]{display:none!important}</style>'
].join('\n');
fs.writeFileSync(path.join(dir, 'index.html'), head + '\n' + local + '\n</html>\n');
fs.writeFileSync(path.join(dir, 'manifest.webmanifest'), JSON.stringify({
  name: 'Kronika času', short_name: 'Kronika', lang: 'sk', start_url: './', scope: './', display: 'standalone', orientation: 'portrait',
  background_color: '#120d09', theme_color: '#120d09',
  icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }]
}, null, 1) + '\n');
/* Pokyny pre Pýtiu v cloude: rovnaký text ako v knihe, s obsahom učebnice, uložený pri službe (cloud/prompt.js). */
if (fs.existsSync(path.join(dir, 'cloud'))) {
  const chapters = []; global.KNIHA = { add: c => chapters.push(c) };
  for (const f of content) { try { require(path.join(dir, 'content', f)); } catch (e) { console.log('CHYBA', f, e.message); } }
  const plain = s => String(s || '').replace(/\*\*|==|\*/g, '');
  const outline = chapters.sort((a, b) => a.order - b.order).map((ch, i) => (i + 1) + '. ' + plain(ch.title) + ': ' + ch.blocks.filter(b => b.t === 'h2').map(b => plain(b.text)).join('; ')).join('\n');
  const system = require(path.join(dir, 'pytia-pravidla.js'))(true, false, outline);
  fs.writeFileSync(path.join(dir, 'cloud', 'prompt.js'), '/* Generuje build.js z pytia-pravidla.js a obsahu kapitol. Neupravuj ručne. */\nexport const SYSTEM = ' + JSON.stringify(system) + ';\n');
}
console.log('media:', Object.keys(media).length, 'videá:', Object.values(media).filter(m => m.vid).length, 'kapitoly:', content.length, 'lekcie učiva:', ucivo.length);
