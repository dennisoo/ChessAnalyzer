// Validates opening traps, pawn structures and final-test questions: node scripts/check-opening-traps.mjs
import assert from "node:assert";
import { Chess, validateFen } from "chess.js";
import { OPENING_LINES } from "../src/sections/training/openingLines.ts";
import { OPENING_FAMILIES } from "../src/sections/training/openingFamilies.ts";
import { STRUCTURES, buildQuestions, familyTrapList, trapSans } from "../src/sections/training/openingExtras.ts";

const families = new Set(OPENING_LINES.map((l) => l.family));
const play = (moves, what) => {
  const g = new Chess();
  moves.forEach((m, i) => {
    try {
      g.move(m);
    } catch {
      assert.fail(`${what}: illegal ${m} at ply ${i}`);
    }
  });
  return g;
};

let traps = 0;
for (const family of families) {
  const base = OPENING_FAMILIES.find((f) => f.family === family)?.traps ?? [];
  const list = familyTrapList(family, base);
  for (const t of list) {
    traps++;
    const g = play(trapSans(t.moves), `trap ${t.name}`);
    assert(t.falls, `trap ${t.name}: missing falls`);
    if (t.moves.trim().endsWith("#")) assert(g.isCheckmate(), `trap ${t.name}: last move should mate`);
  }
  const qs = buildQuestions(OPENING_LINES.filter((l) => l.family === family), list);
  for (const q of qs) {
    play([...q.pre, ...q.seq], q.title);
    // the user must have at least one move to make
    assert(q.seq.some((_, i) => (q.pre.length + i) % 2 === (q.color === "white" ? 0 : 1)), `${q.title}: no user move`);
  }
}
for (const f of OPENING_FAMILIES) assert(families.has(f.family), `unknown family ${f.family}`);
for (const l of OPENING_LINES) {
  play(l.moves, l.id);
  l.sidelines.forEach((s) => play([...l.moves.slice(0, s.atPly), s.move, ...s.reply], `${l.id} sideline ${s.move}`));
}
for (const s of STRUCTURES) {
  assert(families.has(s.family), `structure family ${s.family}`);
  assert(validateFen(s.fen).ok, `structure fen ${s.name}`);
  assert(s.white.length >= 2 && s.black.length >= 2 && s.coach, `structure ${s.name}: incomplete`);
}
const total = [...families].reduce((n, f) => n + buildQuestions(OPENING_LINES.filter((l) => l.family === f), familyTrapList(f, OPENING_FAMILIES.find((x) => x.family === f)?.traps)).length, 0);
console.log(`ok: ${traps} traps, ${STRUCTURES.length} structures, ${total} final-test questions`);
