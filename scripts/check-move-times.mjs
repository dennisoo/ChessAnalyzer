// Time spent per move from [%clk] comments (getMoveTimes / formatMoveTime)
import "./ts-loader.mjs";
import assert from "node:assert/strict";
import { Chess } from "chess.js";
const { getMoveTimes, formatMoveTime, getClockLine } = await import("../src/lib/moveTimes.ts");

const load = (pgn) => { const c = new Chess(); c.loadPgn(pgn); return c; };

// 3+2: first moves against the start time, increment added back
const blitz = load('[TimeControl "180+2"]\n\n1. e4 {[%clk 0:03:01]} 1... e5 {[%clk 0:02:59.5]} 2. Nf3 {[%clk 0:02:55]} 2... Nc6 {[%clk 0:03:00.5]} 1-0');
assert.deepEqual(getMoveTimes(blitz), [1000, 2500, 8000, 1000]);

// chess.com style with timestamps and repeated positions (fen differs by move number)
const rep = load('[TimeControl "60"]\n\n1. Nf3 {[%clk 0:01:00][%timestamp 1]} 1... Nf6 {[%clk 0:00:59]} 2. Ng1 {[%clk 0:00:58]} 2... Ng8 {[%clk 0:00:57]} 3. Nf3 {[%clk 0:00:50]} 3... Nf6 {[%clk 0:00:40]} 1/2-1/2');
assert.deepEqual(getMoveTimes(rep), [0, 1000, 2000, 2000, 8000, 17000]);

// missing clock on one move -> that move and the side's next one unknown
const gap = load('[TimeControl "60"]\n\n1. e4 {[%clk 0:00:58]} 1... e5 2. Nf3 {[%clk 0:00:50]} 2... Nc6 {[%clk 0:00:55]} 1-0');
assert.deepEqual(getMoveTimes(gap), [2000, undefined, 8000, undefined]);

assert.deepEqual(getMoveTimes(load('[TimeControl "1/86400"]\n\n1. e4 {[%clk 23:00:00]} 1-0')), []);
assert.deepEqual(getMoveTimes(load("1. e4 e5 *")), []);
assert.deepEqual(getMoveTimes(load('[TimeControl "60"]\n\n1. e4 e5 *')), []);

assert.equal(formatMoveTime(3400), "3.4s");
assert.equal(formatMoveTime(3000), "3s");
assert.equal(formatMoveTime(0), "0s");
assert.equal(formatMoveTime(12400), "12s");
assert.equal(formatMoveTime(65000), "1:05");
assert.deepEqual(getClockLine(blitz), [
  { moveNb: 0, w: 180000, b: 180000 },
  { moveNb: 1, w: 181000, b: 180000 },
  { moveNb: 2, w: 181000, b: 179500 },
  { moveNb: 3, w: 175000, b: 179500 },
  { moveNb: 4, w: 175000, b: 180500 },
]);
assert.deepEqual(getClockLine(load("1. e4 e5 *")), []);
console.log("check-move-times ok");
