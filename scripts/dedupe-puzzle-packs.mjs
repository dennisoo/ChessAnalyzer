// Removes puzzles that are already in the base set (lichess-puzzles.csv) from the theme packs and
// writes the per-theme pool size (pack + base puzzles with that theme) into packs.json.
// Lossless: loadPuzzlePool() merges base puzzles of the theme back in. Opening packs stay as they are,
// because the base file has no opening tags. Run after build-puzzle-packs.mjs.
import fs from "node:fs";
import path from "node:path";

const DIR = "public/puzzles";
const rows = (f) => fs.readFileSync(f, "utf8").trim().split("\n").slice(1);
const base = rows(path.join(DIR, "lichess-puzzles.csv"));
const baseIds = new Set(base.map((l) => l.split(",")[0]));
const manifest = JSON.parse(fs.readFileSync(path.join(DIR, "packs.json"), "utf8"));

let removed = 0;
for (const t of Object.keys(manifest.themes)) {
  const f = path.join(DIR, "themes", `${t}.csv`);
  if (!fs.existsSync(f)) continue;
  const all = rows(f);
  const kept = all.filter((l) => !baseIds.has(l.split(",")[0]));
  removed += all.length - kept.length;
  fs.writeFileSync(f, "id,fen,moves,rating,themes\n" + kept.join("\n") + "\n");
  const inBase = base.filter((l) => l.split(",")[4].split(" ").includes(t)).length;
  manifest.themes[t] = kept.length + inBase;
}
fs.writeFileSync(path.join(DIR, "packs.json"), JSON.stringify(manifest, null, 1) + "\n");
console.log(`removed ${removed} base duplicates from theme packs`);
