// Erzeugt public/icons/captured-pieces-dark.svg aus captured-pieces.svg: jede schwarze Figur bekommt
// eine hellgraue Silhouette dahinter (dünner Vektor-Umriss fürs dunkle Theme, kein CSS-Filter).
// Usage: node scripts/generate-captured-dark.cjs
const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "../public/icons");
let svg = fs.readFileSync(path.join(dir, "captured-pieces.svg"), "utf8");
const COLOR = "#a9a9a9";
const outlines = [];
svg = svg.replace(/<symbol id="(b[pbnrq])"([^>]*)>([\s\S]*?)<\/symbol>/g, (all, id, attrs, body) => {
  const o = body
    .replace(/stroke="[^"]*"/g, `stroke="${COLOR}"`)
    .replace(/stroke-width="[^"]*"/g, 'stroke-width="4"')
    .replace(/fill="(?!none)[^"]*"/g, `fill="${COLOR}"`);
  outlines.push(`<symbol id="${id}o"${attrs}><g stroke="${COLOR}" stroke-width="4" fill="${COLOR}" stroke-linejoin="round">${o}</g></symbol>`);
  return all;
});
svg = svg.replace("</defs>", outlines.join("") + "</defs>");
svg = svg.replace(/<use href="#(b[pbnrq])"([^>]*)\/>/g, '<use href="#$1o"$2/><use href="#$1"$2/>');
fs.writeFileSync(path.join(dir, "captured-pieces-dark.svg"), svg);
console.log("ok", outlines.length);
