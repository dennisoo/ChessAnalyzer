// Validates "How to counter" lines and the side of every line: node scripts/check-opening-counters.mjs
import assert from "node:assert";
import { Chess } from "chess.js";
import { OPENING_LINES } from "../src/sections/training/openingLines.ts";
import { COUNTER_LINES } from "../src/sections/training/openingCounters.ts";

const play = (moves, what) => {
  const g = new Chess();
  moves.forEach((mv, i) => {
    try {
      g.move(mv);
    } catch {
      assert.fail(`${what}: illegal ${mv} at ply ${i}`);
    }
  });
  return g;
};
const ids = new Set();
const fams = new Set(OPENING_LINES.map((l) => l.family));
for (const l of [...OPENING_LINES, ...COUNTER_LINES]) {
  assert(!ids.has(l.id), `duplicate id ${l.id}`);
  ids.add(l.id);
  assert(l.color === "white" || l.color === "black", `${l.id}: side missing`);
  assert(fams.has(l.family), `${l.id}: unknown family`);
  assert.equal(l.why.length, l.moves.length, `${l.id}: why/moves length`);
  assert(l.keyIdeas.length >= 2 && l.plans.length >= 2 && l.idea, `${l.id}: incomplete`);
  play(l.moves, l.id);
}
for (const l of COUNTER_LINES) {
  assert(l.counter && l.id.startsWith("counter-"), `${l.id}: counter flag/id`);
  // the counter side is opposite to the opening's owner: no "Play it" line of the family is unique to it
  const par = l.color === "white" ? 0 : 1;
  assert(l.sidelines.length >= 1, `${l.id}: no sidelines`);
  for (const s of l.sidelines) {
    assert(s.atPly % 2 !== par, `${l.id}: sideline ${s.move} must be an opponent move`);
    const g = play([...l.moves.slice(0, s.atPly), s.move, ...s.reply], `${l.id} sideline ${s.move}`);
    if (l.id === "counter-caro-kann" && s.move === "Nd7") assert(g.isCheckmate(), "Qe2 trap should mate");
  }
}
// canonical SAN (Nd2 not Nbd2, mate with #): holes.ts compares the strings exactly
for (const l of COUNTER_LINES)
  for (const seq of [l.moves, ...l.sidelines.map((s) => [...l.moves.slice(0, s.atPly), s.move, ...s.reply])]) {
    const g = new Chess();
    for (const t of seq) assert.equal(g.move(t).san, t, `${l.id}: non-canonical ${t}`);
  }
for (const l of OPENING_LINES) assert(!l.counter, `${l.id}: play-line flagged counter`);
console.log(`ok: ${OPENING_LINES.length} play lines, ${COUNTER_LINES.length} counter lines in ${new Set(COUNTER_LINES.map((l) => l.family)).size} families`);
