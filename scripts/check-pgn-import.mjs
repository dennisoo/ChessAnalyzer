// PGN import helpers over tricky inputs (getGameFromPgn, formatGameToDatabase, gameKeys, own-account side)
import "./ts-loader.mjs";
import assert from "node:assert/strict";
const { getGameFromPgn, formatGameToDatabase } = await import("../src/lib/chess.ts");
const { gameKeys, normalizedMoves } = await import("../src/lib/gameKeys.ts");
const { getMainAccountOrientation, ownColor } = await import("../src/sections/mainAccount/states.ts");

const tryLoad = (p) => { try { return getGameFromPgn(p); } catch (e) { return e; } };
const report = (n, r) => console.log(n.padEnd(22), r instanceof Error ? "ERR " + r.message.split("\n")[0] : "ok " + r.history().length + " plies");

const cases = {
  promotion: '[Event "x"]\n\n1. a4 b5 2. axb5 Nf6 3. b6 Ne4 4. b7 Ng5 5. bxa8=Q *',
  castling: "1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. O-O Nf6 5. d3 O-O 1/2-1/2",
  enPassant: "1. e4 a6 2. e5 d5 3. exd6 *",
  fen: '[SetUp "1"]\n[FEN "8/P7/8/8/8/8/k6K/8 w - - 0 1"]\n\n1. a8=Q+ Kb2 *',
  comments: '1. e4 {[%clk 0:03:00]} e5 $1 (1... c5 2. Nf3 (2. c3) 2... d6) 2. Nf3 ; line comment\n Nc6 1-0',
  noHeaders: "1. d4 d5 *",
  weirdResult: '[Result "?"]\n\n1. e4 e5 *',
  bom: "﻿[Event \"x\"]\n\n1. e4 e5 *",
  crlf: '[Event "x"]\r\n[White "A"]\r\n\r\n1. e4 e5\r\n2. Nf3 *\r\n',
  illegal: "1. e4 e5 2. Ke3 Qh4 3. Kxe5 *",
  multi: '[Event "a"]\n\n1. e4 e5 *\n\n[Event "b"]\n\n1. d4 d5 *',
  empty: "",
  garbage: "hello world",
  numericResult: '[Result "1/2-1/2"]\n\n1. e4 e5 1/2-1/2',
};
const res = {};
for (const [n, p] of Object.entries(cases)) { res[n] = tryLoad(p); report(n, res[n]); }

assert.equal(res.promotion.history().pop(), "bxa8=Q");
assert.equal(res.castling.history().includes("O-O"), true);
assert.equal(res.enPassant.history().pop(), "exd6");
assert.equal(res.fen.history().length, 2);
assert.equal(res.comments.history().length, 4);
assert.equal(res.noHeaders.history().length, 2);
assert.ok(res.illegal instanceof Error);
assert.ok(res.garbage instanceof Error || res.garbage.history().length === 0);
assert.ok(!(res.crlf instanceof Error) && res.crlf.history().length === 3);
assert.ok(!(res.bom instanceof Error), "BOM must not break import");
assert.ok(!(res.multi instanceof Error));
assert.equal(res.multi.history().length, 2, "multi-game PGN: first game only");
// formatGameToDatabase on header-less game
const row = formatGameToDatabase(res.noHeaders);
assert.equal(row.white.name.length > 0, true);
// FEN game round trip keeps start position
const fenRow = formatGameToDatabase(res.fen);
assert.match(fenRow.pgn, /\[FEN /);
assert.equal(getGameFromPgn(fenRow.pgn).history().length, 2);
// keys: same game with/without comments => same sig
const a = gameKeys('[White "A"]\n[Black "B"]\n[Date "2024.01.01"]\n\n1. e4 {c} e5 (1... c5) $1 2. Nf3 *');
const b = gameKeys('[White "a"]\n[Black "b"]\n[Date "2024-01-01"]\n\n1. e4 e5 2. Nf3 1-0');
assert.deepEqual(a, b);
assert.equal(normalizedMoves(cases.comments), "e4 e5 Nf3 Nc6");
// own account
assert.equal(getMainAccountOrientation('[White "Foo"]\n[Black "Bar"]', " foo "), true);
assert.equal(getMainAccountOrientation('[White "Foo"]\n[Black "Bar"]', "bar"), false);
assert.equal(getMainAccountOrientation('[White "Foo"]\n[Black "Foo"]', "foo"), false);
assert.equal(ownColor({ white: { name: "A" }, black: { name: "B" } }, ["x", "b"]), "black");
console.log("pgn import ok");
const { splitPgnGames } = await import("../src/lib/gameKeys.ts");
assert.equal(splitPgnGames(cases.multi).length, 2);
assert.equal(splitPgnGames("﻿" + cases.crlf).length, 1);
assert.equal(splitPgnGames(cases.noHeaders).length, 1);
assert.equal(splitPgnGames("").length, 0);
assert.equal(splitPgnGames('[Event "x"]\n\n1. e4 {\n[%clk 0:03:00] } e5 2. Nf3 *').length, 1); // wrapped clock comment is not a header
console.log("split ok");
