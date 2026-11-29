// Vypíše požiadavky na ilustrácie (id, prompt, pomer strán), ktoré ešte nemajú súbor v img/.
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, 'content'); const chapters = []; global.KNIHA = { add: c => chapters.push(c) };
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js') && !f.startsWith('99')).sort()) require(path.join(dir, f));
const have = new Set(fs.readdirSync(path.join(__dirname, 'img')).map(f => f.replace(/\.[^.]+$/, '')));
const STYLE = 'Painterly storybook illustration for a children\'s history encyclopedia, rich gouache and ink texture, warm cinematic lighting, deep atmospheric perspective, historically accurate. ';
const out = [];
for (const c of chapters.sort((a, b) => a.order - b.order)) for (const a of c.art || []) {
  if (have.has(a.id)) continue;
  const op = a.kind === 'opener';
  out.push({ id: a.id, aspect: op ? '3:4' : '3:2', motion: a.motion,
    prompt: STYLE + a.prompt.trim() + (op ? ' Vertical composition with the main subject in the upper two thirds; the bottom third is darker, calmer ground.' : ' Wide horizontal composition.') + ' No text, no letters, no numbers, no captions, no borders.' });
}
fs.writeFileSync(path.join(__dirname, '..', 'art_raw', 'todo.json'), JSON.stringify(out, null, 1));
console.log(out.length, 'obrázkov treba;', out.map(o => o.id).join(' '));
