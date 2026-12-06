import assert from "node:assert/strict";
import { glicko2Update } from "../src/sections/training/glicko2.ts";

const p = { rating: 1500, rd: 350, vol: 0.06 };
const win = glicko2Update(p, 1500, 80, 1);
const loss = glicko2Update(p, 1500, 80, 0);
assert.ok(win.rating > 1500, "win raises rating");
assert.ok(loss.rating < 1500, "loss lowers rating");
assert.ok(win.rd < 350 && loss.rd < 350, "rd shrinks");
assert.ok(Math.abs(win.rating - 1500 - (1500 - loss.rating)) < 1, "symmetric");
// Sieg gegen stärkeren Gegner bringt mehr als gegen schwächeren
const s = { rating: 1500, rd: 100, vol: 0.06 };
assert.ok(glicko2Update(s, 1900, 80, 1).rating > glicko2Update(s, 1100, 80, 1).rating);
// rd bleibt >= 45
let q = { rating: 1500, rd: 50, vol: 0.06 };
for (let i = 0; i < 200; i++) q = glicko2Update(q, 1500, 80, i % 2 ? 1 : 0);
assert.ok(q.rd >= 45);
const half = glicko2Update(p, 1500, 80, 0.6);
assert.ok(half.rating < win.rating && half.rating > loss.rating, "partial score lands between win and loss");
console.log("glicko2 ok", win);
