// Self-check for the K+Q / K+R vs K tablebase: node scripts/check-basic-mates.mjs
import assert from "node:assert";
import "./ts-loader.mjs";
const { mateDistance, bestDefenceUci } = await import("../src/sections/training/basicMateTable.ts");
const { MATE_LESSONS } = await import("../src/sections/training/mateLessons.ts");

const t0 = Date.now();
const maxOf = (piece) => {
  let max = 0;
  const files = "abcdefgh";
  const sq = (s) => files[s & 7] + ((s >> 3) + 1);
  for (let wk = 0; wk < 64; wk++)
    for (let bk = 0; bk < 64; bk++)
      for (let p = 0; p < 64; p++) {
        if (wk === bk || p === wk || p === bk) continue;
        const fen = [7, 6, 5, 4, 3, 2, 1, 0].map((r) => {
          let row = "", e = 0;
          for (let f = 0; f < 8; f++) {
            const s = r * 8 + f;
            const ch = s === wk ? "K" : s === bk ? "k" : s === p ? piece : "";
            if (ch) { if (e) row += e; e = 0; row += ch; } else e++;
          }
          return row + (e || "");
        }).join("/") + " w - - 0 1";
        const d = mateDistance(fen);
        if (d !== null && d > max) max = d;
      }
  return max;
};
assert.strictEqual(maxOf("R"), 16, "max KRK DTM");
assert.strictEqual(maxOf("Q"), 10, "max KQK DTM");
console.log(`tables ok (${Date.now() - t0} ms)`);
assert.strictEqual(mateDistance("4k3/8/4K3/8/8/8/8/R7 w - - 0 1"), 1);
assert.strictEqual(mateDistance("7k/8/6K1/8/8/8/8/R7 w - - 0 1"), 1);
// defender: from a mate-in-1-after-any-move check, the chosen move exists and is legal-looking
assert(bestDefenceUci("8/8/8/4k3/8/8/8/R3K3 b - - 0 1"));
for (const l of MATE_LESSONS.filter((l) => l.optimal))
  l.starts.forEach((s, i) => assert.strictEqual(mateDistance(s), l.optimal[i], `${l.id} start ${i + 1}`));
for (const l of MATE_LESSONS)
  l.starts.forEach((s, i) => console.log(l.id, `pos ${i + 1}`, "goal", l.goal, "DTM", mateDistance(s) ?? "n/a"));
// regression: >32 White moves used to overflow the successor buffer into the next position
assert.strictEqual(mateDistance("8/8/2Q5/4k3/8/8/8/K7 w - - 0 1"), 9);
assert(mateDistance("k7/8/8/4Q3/8/3K4/8/8 w - - 0 1") > 0, "35-move position solvable");
