// Checks every bundled puzzle pack: legal start position + solution line, even move count (so the last move is the
// solver's), mate puzzles really end in mate, and how many puzzles have a second mating move on the final move
// (the app accepts any checkmating move, see puzzleBoard.tsx). Run: node --experimental-strip-types scripts/check-puzzle-packs.mjs
import "./ts-loader.mjs";
import { readdirSync, readFileSync } from "node:fs";
import { Chess } from "chess.js";

const root = "public/puzzles";
const files = [`${root}/lichess-puzzles.csv`];
for (const d of ["themes", "openings"]) for (const f of readdirSync(`${root}/${d}`)) files.push(`${root}/${d}/${f}`);

const seen = new Set();
const bad = { illegal: [], odd: [], notMate: [], promoMismatch: [] };
let total = 0, mates = 0, altMate = 0, altPromoOnly = 0;
const toMv = (m) => ({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] });
for (const f of files) {
  for (const line of readFileSync(f, "utf8").split("\n").slice(1)) {
    if (!line.trim()) continue;
    const [id, fen, mv, , themes = ""] = line.trim().split(",");
    if (seen.has(id)) continue;
    seen.add(id);
    total++;
    const moves = mv.split(" ");
    const g = new Chess();
    try {
      g.load(fen);
      moves.slice(0, -1).forEach((m) => g.move(toMv(m)));
    } catch { bad.illegal.push(id); continue; }
    if (moves.length % 2) bad.odd.push(id);
    const before = g.fen();
    let last;
    try { last = g.move(toMv(moves.at(-1))); } catch { bad.illegal.push(id); continue; }
    if (last.lan !== moves.at(-1)) bad.promoMismatch.push(id);
    if (/mate/.test(themes)) {
      mates++;
      if (!g.isCheckmate()) { bad.notMate.push(id); continue; }
      const h = new Chess(before);
      const others = h.moves({ verbose: true }).filter((m) => m.lan !== moves.at(-1) && (h.move(m), h.isCheckmate() ? (h.undo(), true) : (h.undo(), false)));
      if (others.length) { altMate++; if (others.every((m) => m.promotion)) altPromoOnly++; }
    }
  }
}
console.log({ total, mates, altMate, altPromoOnly });
for (const [k, v] of Object.entries(bad)) console.log(k, v.length, v.slice(0, 8).join(" "));
if (bad.illegal.length || bad.odd.length || bad.notMate.length) process.exit(1);
// Structure filters (?structure=): puzzleStructures' FEN-placement shortcut must agree with chess.js
{
  const { puzzleStructures } = await import("../src/sections/training/puzzles.ts");
  const { structuresOf } = await import("../src/sections/home/weaknesses/structure.ts");
  let n = 0, same = 0, tagged = 0;
  for (const l of readFileSync(files[0], "utf8").split("\n").slice(1, 801).filter(Boolean)) {
    const [id, fen, mv] = l.split(",");
    const moves = mv.split(" ");
    const g = new Chess(fen);
    g.move(toMv(moves[0]));
    const ref = structuresOf(g.fen().split(" ")[0], g.turn());
    const got = puzzleStructures({ id, fen, moves });
    n++;
    if (JSON.stringify(ref) === JSON.stringify(got)) same++;
    if (got.length) tagged++;
  }
  console.log({ structureSample: n, same, tagged });
  if (!tagged || same < n * 0.97) { console.log("puzzleStructures broken"); process.exit(1); }
}

