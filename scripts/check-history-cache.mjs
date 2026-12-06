// Selbsttest für src/lib/chessHistoryCache.ts: gecachtes history() == Original nach move/undo/load
// Usage: node --experimental-strip-types scripts/check-history-cache.mjs
import assert from "node:assert";
import { Chess } from "chess.js";
const orig = Chess.prototype.history;
const fresh = (g, o) => orig.call(g, o);
const { seedHistoryPrefix } = await import("../src/lib/chessHistoryCache.ts");
const g = new Chess();
const same = () => {
  assert.deepStrictEqual(g.history(), fresh(g));
  assert.deepStrictEqual(g.history({ verbose: true }).map((m) => m.lan), fresh(g, { verbose: true }).map((m) => m.lan));
};
for (const m of ["e4", "e5", "Nf3", "Nc6"]) { g.move(m); same(); }
g.history(); g.history(); same();
g.undo(); same(); g.move("Nf6"); same(); g.undo(); g.move("Nc6"); same();
g.loadPgn("1. d4 d5 2. c4"); same();
const p = new Chess(); p.loadPgn(g.pgn()); p.undo(); seedHistoryPrefix(p, g, 2);
assert.deepStrictEqual(p.history(), ["d4", "d5"]);
console.log("history cache ok");
