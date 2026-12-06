// Baut public/icons/captured-pieces.svg aus den cburnett-Figuren (GPLv2+).
// Layout (Positionen/Größen) = SPRITE-Tabelle in src/components/board/capturedPieces.tsx.
// Usage: node scripts/generate-captured-sprite.cjs
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");
const src = fs.readFileSync(path.join(root, "src/components/board/capturedPieces.tsx"), "utf8");
const sprite = {};
for (const m of src.matchAll(/"([bw])-(\d)-([pbnrq])": \[(-?\d+), (-?\d+), (-?\d+), (-?\d+)\]/g))
  sprite[`${m[1]}-${m[2]}-${m[3]}`] = { c: m[1], n: +m[2], p: m[3], w: +m[4], h: +m[5], x: -m[6], y: -m[7] };
if (Object.keys(sprite).length < 20) throw new Error("SPRITE-Tabelle nicht gefunden");

const symbols = [];
for (const c of "bw") for (const p of "pbnrq") {
  const svg = fs.readFileSync(path.join(root, `public/piece/cburnett/${c}${p.toUpperCase()}.svg`), "utf8");
  const inner = svg.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
  symbols.push(`<symbol id="${c}${p}" viewBox="0 0 45 45">${inner}</symbol>`);
}
const uses = [];
for (const e of Object.values(sprite)) {
  const single = e.n === 1 ? e.w : sprite[`${e.c}-1-${e.p}`].w;
  const step = e.n === 1 ? 0 : (e.w - single) / (e.n - 1);
  const size = e.h + 2; // Figur etwas größer als die Zelle, wie bei Sprites üblich
  for (let i = 0; i < e.n; i++) {
    const x = e.x + i * step - (size - single) / 2;
    uses.push(`<use href="#${e.c}${e.p}" x="${x.toFixed(1)}" y="${e.y - 1}" width="${size}" height="${size}"/>`);
  }
}
const out = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="683" height="611" viewBox="0 0 683 611"><defs>${symbols.join("")}</defs>${uses.join("")}</svg>`;
fs.writeFileSync(path.join(root, "public/icons/captured-pieces.svg"), out);
console.log(`captured-pieces.svg: ${uses.length} Figuren, ${out.length} Bytes`);
