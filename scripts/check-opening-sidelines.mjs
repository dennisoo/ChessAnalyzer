// Sidelines must deviate on the opponent's ply and differ from the main move: node scripts/check-opening-sidelines.mjs
import assert from "node:assert";
import { OPENING_LINES } from "../src/sections/training/openingLines.ts";
const byFam = {};
for (const l of OPENING_LINES) {
  byFam[l.family] = (byFam[l.family] ?? 0) + 1;
  const userParity = l.color === "white" ? 0 : 1;
  for (const s of l.sidelines) {
    assert(s.atPly % 2 !== userParity && s.atPly < l.moves.length, `${l.id}: sideline ${s.move} on wrong side/ply`);
    assert(s.move !== l.moves[s.atPly], `${l.id}: sideline equals main move`);
    assert(s.reply.length >= 1 && s.note, `${l.id}: sideline incomplete`);
  }
}
console.log("ok", byFam);
