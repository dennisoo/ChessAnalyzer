// Run: node --experimental-strip-types src/sections/training/coach/progress.check.mjs
import assert from "node:assert";
import { coachState, gamesNeeded, puzzleTarget, verdictOf, zScore } from "./progress.ts";

// z: missed forks 0.42 -> 0.18 per game (50 games before, 14 after): Poisson
const z1 = zScore({ kind: "events", k: 21, n: 50, g: 50 }, { kind: "events", k: 3, n: 14, g: 14 });
assert.ok(z1 > 1.2 && z1 < 2.2, `events z ${z1}`);
assert.equal(zScore({ kind: "events", k: 0, n: 10, g: 10 }, { kind: "events", k: 0, n: 5, g: 5 }), 0);
// two proportions: 20 % -> 10 % errors over 200 / 200 moves is clearly better; no change -> 0
const z2 = zScore({ kind: "rate", k: 40, n: 200, g: 20 }, { kind: "rate", k: 20, n: 200, g: 20 });
assert.equal(verdictOf(z2), "clearlyBetter");
assert.equal(zScore({ kind: "rate", k: 20, n: 100, g: 10 }, { kind: "rate", k: 20, n: 100, g: 10 }), 0);
assert.equal(verdictOf(-1.5), "worse");
assert.equal(verdictOf(0.7), "probablyBetter");
assert.equal(verdictOf(0.2), "noChange");

// gamesNeeded clamps to 5..40
assert.equal(gamesNeeded({ kind: "rate", k: 5, n: 300, g: 10 }), 5); // 30 moves/game -> 1 game -> 5
assert.equal(gamesNeeded({ kind: "rate", k: 1, n: 10, g: 20 }), 40); // 0.5 moves/game -> 50 -> 40
assert.equal(gamesNeeded({ kind: "events", k: 20, n: 50, g: 50 }), 8); // 0.4/game -> 7.5 -> 8
assert.equal(gamesNeeded({ kind: "score", k: 3, n: 10, g: 40 }), 12); // 3 games of that kind at 0.25/game
assert.equal(gamesNeeded({ kind: "events", k: 0, n: 0, g: 0 }), 40);
assert.equal(puzzleTarget(0), 10);
assert.equal(puzzleTarget(7), 24);
assert.equal(puzzleTarget(30), 30);

// phases: active -> waitReview -> needGames -> checkup
const base = { errors: 4, seen: 4, puzzles: { target: 10, solved: 10 }, lesson: { passed: true }, gamesAfter: 0, gamesNeeded: 8 };
assert.equal(coachState({ ...base, seen: 2, fix: [{ credit: 1, due: false }] }).phase, "active");
const wait = coachState({ ...base, fix: [{ credit: 1, due: false }, { credit: 0.5, due: false, next: 99 }] });
assert.equal(wait.phase, "waitReview");
assert.equal(wait.nextReviewAt, 99);
assert.equal(coachState({ ...base, fix: [{ credit: 0, due: true }] }).phase, "active");
const full = coachState({ ...base, fix: [{ credit: 1, due: false }] });
assert.equal(full.phase, "needGames");
assert.equal(full.pct, 1);
assert.equal(coachState({ ...base, fix: [{ credit: 1, due: false }], gamesAfter: 8 }).phase, "checkup");

// renormalised weights: no fix positions, no puzzles, no lesson -> games 10 + rush 25 only
const t = coachState({ errors: 10, seen: 5, fix: [], rush: { target: 3, runs: 3 }, gamesAfter: 0, gamesNeeded: 10 });
assert.deepEqual(t.stations.map((s) => s.id), ["games", "rush"]);
assert.ok(Math.abs(t.pct - (10 * 0.5 + 25) / 35) < 1e-9);
// fix credits: 0.5 counts half
const h = coachState({ errors: 0, seen: 0, fix: [{ credit: 0.5, due: false }, { credit: 1, due: false }], gamesAfter: 0, gamesNeeded: 5 });
assert.equal(h.pct, 0.75);

console.log("coach progress ok");
