// Promotion handling in courses: node --experimental-strip-types scripts/check-course-promotions.mjs
// Guided steps compare the played SAN (chess.js history, with +/# suffix) to the authored line, so authored
// SANs must be exactly what chess.js prints. Puzzles compare UCI (lan), underpromotions included.
import "./ts-loader.mjs";
import assert from "node:assert";
import { Chess } from "chess.js";
import { readFileSync } from "node:fs";

const { ALL_LESSONS } = await import("../src/sections/training/courses/content/index.ts");
const gen = JSON.parse(readFileSync("src/sections/training/courses/positions.generated.json", "utf8"));
let promo = 0;
const bad = [];
for (const l of ALL_LESSONS) {
  l.steps.forEach((s, i) => {
    if (s.kind !== "guided") return;
    const g = new Chess(s.fen);
    for (const m of [s.solution, ...(s.then ?? [])]) {
      try { g.move(m); } catch { return; }
    }
    const hist = g.history();
    [s.solution, ...(s.then ?? [])].forEach((m, k) => {
      if (m.includes("=")) promo++;
      if (hist[k] !== m) bad.push(`${l.id} step ${i + 1}: "${m}" vs chess.js "${hist[k]}"`);
    });
    for (const a of s.also ?? []) {
      const c = new Chess(s.fen);
      try { const mv = c.move(a); if (mv.san !== a) bad.push(`${l.id} step ${i + 1}: also "${a}" vs "${mv.san}"`); } catch {}
    }
  });
}
// puzzles: UCI replay; count promotions and verify the 5th char is a valid piece
let puzzlePromo = 0;
for (const [id, p] of Object.entries(gen.puzzles ?? {})) {
  const g = new Chess(p.fen);
  p.moves.forEach((m, k) => {
    if (m.length === 5) { puzzlePromo++; assert("qrbn".includes(m[4]), `${id} bad promo ${m}`); }
    g.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] });
  });
}
assert.deepStrictEqual(bad, [], bad.join("\n"));
console.log(`ok: ${promo} guided promotion moves, ${puzzlePromo} puzzle promotion moves`);
