// Run: node --experimental-strip-types traps.check.mjs  (quick assert check, imports the .ts directly)
import assert from "node:assert";
import { detectFallenTraps } from "./traps.ts";

const trap = { id: "t", name: "T", moves: ["e4", "e5", "Qh5"], victim: "b" };
const games = [
  { id: 1, color: "black", sans: ["e4", "e5", "Qh5", "Nc6"] },
  { id: 2, color: "white", sans: ["e4", "e5", "Qh5"] }, // wrong color
  { id: 3, color: "black", sans: ["e4", "c5"] }, // other line
];
const r = detectFallenTraps(games, [trap]);
assert.deepStrictEqual(r[0].gameIds, [1]);
assert.strictEqual(detectFallenTraps(games, []).length, 0);
console.log("ok");
