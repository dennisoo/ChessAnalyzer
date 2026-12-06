// react-chessboard 4.x rendert sein Drag-and-Drop-Root erst in einem useEffect (nach dem ersten Paint):
// beim Mount ist das Brett einen Frame lang leer -> Flackern beim Seiten-/Moduswechsel.
// Patch: dieser eine Effekt läuft als Layout-Effekt (vor dem Paint). Idempotent, läuft per postinstall.
const fs = require("node:fs");
const path = require("node:path");

const dir = path.join(__dirname, "..", "node_modules", "react-chessboard", "dist");
const MARK = "/* ca-patch: dnd-layout-effect */";

for (const [file, eff, layout] of [
  ["index.esm.js", "useEffect", "useLayoutEffect"],
  ["index.js", "react.useEffect", "react.useLayoutEffect"],
]) {
  const p = path.join(dir, file);
  if (!fs.existsSync(p)) continue;
  const src = fs.readFileSync(p, "utf8");
  if (src.includes(MARK)) continue;
  // "<eff>(() => {" direkt vor setIsMobile("ontouchstart" in window) (Zeilenenden egal)
  const at = src.indexOf('setIsMobile("ontouchstart" in window);');
  const start = at < 0 ? -1 : src.lastIndexOf(`${eff}(() => {`, at);
  if (start < 0 || at - start > 40) {
    console.warn(`[patch-react-chessboard] ${file}: Stelle nicht gefunden (andere Version?), übersprungen`);
    continue;
  }
  const patched =
    src.slice(0, start) +
    `${MARK}(typeof window !== "undefined" ? ${layout} : ${eff})` +
    src.slice(start + eff.length);
  fs.writeFileSync(p, patched);
  console.log(`[patch-react-chessboard] ${file} gepatcht`);
}
