// Rendert App-Icons und Favicons aus public/logo.svg (und logo-small.svg für 16 px).
// Usage: node scripts/generate-icons.cjs
const sharp = require("sharp");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");
const pub = (f) => path.join(root, "public", f);
const render = (size) => sharp(pub(size <= 16 ? "logo-small.svg" : "logo.svg"), { density: 384 }).resize(size, size).png().toBuffer();

// ICO mit PNG-Einträgen (ab Windows Vista unterstützt)
const toIco = (pngs) => {
  const head = Buffer.alloc(6 + 16 * pngs.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(pngs.length, 4);
  let offset = head.length;
  pngs.forEach(({ size, buf }, i) => {
    const e = 6 + 16 * i;
    head.writeUInt8(size >= 256 ? 0 : size, e);
    head.writeUInt8(size >= 256 ? 0 : size, e + 1);
    head.writeUInt16LE(1, e + 4);
    head.writeUInt16LE(32, e + 6);
    head.writeUInt32LE(buf.length, e + 8);
    head.writeUInt32LE(offset, e + 12);
    offset += buf.length;
  });
  return Buffer.concat([head, ...pngs.map((p) => p.buf)]);
};

(async () => {
  const out = {
    "public/app-icon-512.png": 512,
    "public/app-icon-64.png": 64,
    "public/apple-touch-icon.png": 180,
    "public/favicon-32x32.png": 32,
    "public/favicon-16x16.png": 16,
    "build-resources/icon.png": 512,
  };
  for (const [file, size] of Object.entries(out)) fs.writeFileSync(path.join(root, file), await render(size));
  const ico = toIco(await Promise.all([16, 32, 48, 256].map(async (size) => ({ size, buf: await render(size) }))));
  fs.writeFileSync(pub("favicon.ico"), ico);
  fs.writeFileSync(path.join(root, "build-resources/icon.ico"), ico);
  console.log("Icons geschrieben:", Object.keys(out).length + 2);
})();
