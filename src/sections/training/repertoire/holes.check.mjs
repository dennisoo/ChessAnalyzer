// node src/sections/training/repertoire/holes.check.mjs
import "../../../../scripts/ts-loader.mjs";
import assert from "node:assert";
const { findHoles, repertoireExit } = await import("./holes.ts");
const L = (id, moves, sidelines = []) => ({ id, color: "black", moves: moves.split(" "), sidelines });
const rep = [L("caro", "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5", [{ atPly: 4, move: "e5", reply: ["Bf5"] }])];
const all = [...rep, L("caro-x", "e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6")];
const games = [
  { sans: "e4 c6 d4 d5 exd5 cxd5".split(" ") }, // hole at 3.exd5, answered by caro-x
  { sans: "e4 c6 d4 d5 exd5 cxd5".split(" ") },
  { sans: "e4 c6 Nc3 d5".split(" ") }, // hole at 2.Nc3, no answer
  { sans: "e4 c6 d4 d5 e5 Bf5 Nf3".split(" ") }, // covered by the sideline, then the sideline ends
  { sans: "e4 c6 d4 d6".split(" ") }, // own deviation: not a hole
  { sans: "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3".split(" ") }, // past the end of the line
];
const h = findHoles(games, rep, all, "black");
assert.deepEqual(h.map((x) => [x.sans.join(" "), x.count, x.answer]), [
  ["e4 c6 d4 d5 exd5", 2, "caro-x"],
  ["e4 c6 Nc3", 1, undefined],
]);
assert.deepEqual(repertoireExit("e4 c6 d4 d5 exd5".split(" "), rep), { ply: 4, lineId: "caro" });
assert.deepEqual(repertoireExit("e4 c6 d4 d6".split(" "), rep), { ply: 3, lineId: "caro" });
assert.deepEqual(repertoireExit("e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3".split(" "), rep), { lineId: "caro" });
console.log("ok holes");
