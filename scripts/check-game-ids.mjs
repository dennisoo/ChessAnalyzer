// Chess.com game ids: numeric (old) and UUID (newer games) must be extracted in full,
// otherwise different games collide (e.g. "3a000000-…" and "3b000000-…" both became "3").
import "./ts-loader.mjs";
import assert from "node:assert/strict";
const { chessComId, gameKeys } = await import("../src/lib/gameKeys.ts");
const { getChessComGameId, getChessComGameIdFromPgn, historyGameKey } = await import(
  "../src/lib/reviewedGames.ts"
);

const U1 = "841a0000-0000-11f1-8000-000000000001";
const U2 = "3a000000-0000-11f1-8000-000000000002";
const U3 = "3b000000-0000-11f1-8000-000000000003";
const U4 = "abc00000-0000-11f1-8000-000000000004"; // starts with a letter

for (const u of [U1, U2, U3, U4]) {
  assert.equal(chessComId(`https://www.chess.com/game/live/${u}`), u);
  assert.equal(getChessComGameId(`https://www.chess.com/game/live/${u}`), u);
  assert.equal(getChessComGameId(`https://www.chess.com/game/live/${u.toUpperCase()}`), u);
}
assert.equal(getChessComGameId("https://www.chess.com/game/live/100000000001"), "100000000001");
assert.equal(getChessComGameId("https://www.chess.com/game/daily/123456?move=4"), "123456");
assert.equal(getChessComGameId("https://www.chess.com/analysis/game/live/100000000001"), "100000000001");
assert.equal(chessComId("https://www.chess.com/de/game/live/100000000001"), "100000000001");
// No truncated prefix of a malformed id
assert.equal(getChessComGameId("https://www.chess.com/game/live/841a0000"), undefined);

const pgn = (link) => `[Event "Live Chess"]\n[White "a"]\n[Black "b"]\n[Date "2026.12.01"]\n[Link "${link}"]\n\n1. e4 e5 *`;
assert.equal(getChessComGameIdFromPgn(pgn(`https://www.chess.com/game/live/${U1}`)), U1);

// Different UUID games never share a cc: key
const k2 = gameKeys(pgn(`https://www.chess.com/game/live/${U2}`)).filter((k) => k.startsWith("cc:"));
const k3 = gameKeys(pgn(`https://www.chess.com/game/live/${U3}`)).filter((k) => k.startsWith("cc:"));
assert.deepEqual(k2, [`cc:${U2}`]);
assert.deepEqual(k3, [`cc:${U3}`]);

// History lookup uses the PGN link (the key the analysis is stored under) before the API url
assert.equal(
  historyGameKey({ id: U1, url: "https://www.chess.com/game/live/100000000001", pgn: pgn(`https://www.chess.com/game/live/${U1}`) }),
  U1
);
assert.equal(historyGameKey({ id: "x", url: "https://www.chess.com/game/live/42", pgn: "" }), "42");
assert.equal(historyGameKey({ id: "x", url: "https://example.org/1" }), "x");

// The API now sends a numeric url but a UUID [Link] for the SAME game (old games too);
// rows stored earlier carry the numeric link -> the lookup takes the key that exists
const api = { id: U2, url: "https://www.chess.com/game/live/100000000001", pgn: pgn(`https://www.chess.com/game/live/${U2}`) };
assert.equal(historyGameKey(api, (k) => k === "100000000001"), "100000000001");
assert.equal(historyGameKey(api, (k) => k === U2), U2);
assert.equal(historyGameKey(api), U2);

// Same game stored with the numeric link is found from the UUID pgn (players, date, moves), and the reverse
const { findKnownKey, indexEntries, dedupeGames } = await import("../src/lib/gameKeys.ts");
const oldRow = pgn("https://www.chess.com/game/live/100000000001");
const newPgn = pgn(`https://www.chess.com/game/live/${U2}`);
const idx = new Set(indexEntries(oldRow));
assert.ok(findKnownKey((k) => idx.has(k), newPgn), "uuid pgn finds numeric row");
const idx2 = new Set(indexEntries(newPgn));
assert.ok(findKnownKey((k) => idx2.has(k), oldRow), "numeric pgn finds uuid row");
// ... but two different UUID games with the same moves never match each other, nor two numeric ones
assert.equal(findKnownKey((k) => idx2.has(k), pgn(`https://www.chess.com/game/live/${U3}`)), undefined);
assert.equal(findKnownKey((k) => idx.has(k), pgn("https://www.chess.com/game/live/42")), undefined);
// Dedupe merges the numeric and the UUID row of one game, but not when it is ambiguous
const row = (id, p) => ({ id, pgn: p, white: {}, black: {} });
assert.deepEqual(dedupeGames([row(1, oldRow), row(2, newPgn)]).remove, [2]);
assert.deepEqual(dedupeGames([row(1, oldRow), row(2, newPgn), row(3, pgn(`https://www.chess.com/game/live/${U3}`))]).remove, []);

// A Lichess row sharing the sig must not swallow the numeric+UUID Chess.com pair (anchor is a cc: row)
assert.deepEqual(
  dedupeGames([row(1, pgn("https://lichess.org/abcdefgh")), row(2, oldRow), row(3, newPgn)]).remove,
  [3]
);

// More URL forms: old "/live/game/<id>", localized with region, uppercase host, query string
assert.equal(chessComId("https://www.chess.com/live/game/123456"), "123456");
assert.equal(chessComId(`https://www.chess.com/pt-br/game/live/${U2}?tab=review`), U2);
assert.equal(chessComId(`HTTPS://WWW.CHESS.COM/DE/ANALYSIS/GAME/LIVE/${U3.toUpperCase()}`), U3);

// A stored analysis is only used for the game it belongs to
const { evalFitsGame } = await import("../src/lib/evalFits.ts");
const line = (uci) => ({ lines: uci ? [{ pv: [uci], depth: 10, multiPv: 1 }] : [] });
const g1 = `[Event "?"]\n\n1. e4 e5 2. Nf3 *`;
const ev1 = { positions: [line("e2e4"), line("g8f6"), line("f1c4"), line()] };
assert.equal(evalFitsGame(ev1, g1), true);
assert.equal(evalFitsGame(ev1, `[Event "?"]\n\n1. d4 d5 2. c4 *`), false, "illegal engine move in another game");
assert.equal(evalFitsGame(ev1, `[Event "?"]\n\n1. e4 e5 *`), false, "position count");
assert.equal(evalFitsGame(ev1, `[Event "?"]\n\n*`), false, "no moves, no crash");
assert.equal(evalFitsGame(undefined, g1), false);

// Browser extension: PGN from the page (fewer headers, clocks, [Link] = page URL "/game/<id>" without
// live/daily) vs the same game from the archive API (all headers, numeric url, UUID [Link] at the end).
// Synthetic players and ids.
{
  const { isKnownHistoryGame } = await import("../src/lib/reviewedGames.ts");
  const moves = `1. d4 {[%clk 0:09:59.6]} d5 {[%clk 0:09:58.3]} 2. Bf4 {[%clk 0:09:56.6]} Nc6 {[%clk 0:09:56.5]} 3. e3 {[%clk 0:09:51.7]} Bf5 {[%clk 0:09:50.1]} 1-0`;
  const NUM = "100000000777";
  const UID = "77700000-0000-11f1-8000-000000000777";
  const ext = (link) =>
    `[Event "Live Chess"]\n[Site "Chess.com"]\n[Date "2026.12.10"]\n[White "PlayerOne"]\n[Black "PlayerTwo"]\n[Result "1-0"]\n[TimeControl "600"]\n[Link "${link}"]\n\n${moves}`;
  const apiPgn = `[Event "Live Chess"]\n[Site "Chess.com"]\n[Date "2026.12.10"]\n[Round "-"]\n[White "PlayerOne"]\n[Black "PlayerTwo"]\n[Result "1-0"]\n[WhiteElo "1100"]\n[BlackElo "1080"]\n[TimeControl "600"]\n[UTCDate "2026.12.10"]\n[UTCTime "20:14:25"]\n[Termination "PlayerOne won by resignation"]\n[EndTime "20:19:48"]\n[Link "https://www.chess.com/game/live/${UID}"]\n\n${moves}`;
  const api = { id: UID, url: `https://www.chess.com/game/live/${NUM}`, pgn: apiPgn };

  for (const page of [
    `https://www.chess.com/game/${NUM}`,
    `https://www.chess.com/game/${UID}`,
    `https://www.chess.com/game/live/${NUM}`,
    `https://www.chess.com/analysis/game/live/${NUM}/review`,
    `https://www.chess.com/de/game/${NUM}`,
  ]) {
    const extPgn = ext(page);
    // 1) the analysis of an extension game is saved: it needs a Chess.com id from the page URL
    const key = getChessComGameIdFromPgn(extPgn);
    assert.ok(key === NUM || key === UID, `id from ${page}`);
    // 2) Fetch games does not import the API copy again
    const idx = new Set(indexEntries(extPgn));
    assert.ok(isKnownHistoryGame((k) => idx.has(k), api), `sync knows ${page}`);
    // 3) Home finds the stored summary (accuracy, dbId) for the API entry
    assert.equal(historyGameKey(api, (k) => k === key), key, `home finds ${page}`);
  }
  // Same players, date and moves but another id of the same kind is still a different game
  // (numeric vs UUID can only be compared by players+date+moves; identical rematches would match there)
  const idx = new Set(indexEntries(ext(`https://www.chess.com/game/${UID}`)));
  assert.equal(isKnownHistoryGame((k) => idx.has(k), { url: "https://www.chess.com/game/live/100000000778", pgn: apiPgn.replace(UID, "77800000-0000-11f1-8000-000000000778") }), false);
  // Bot games are another id space and stay unmatched
  assert.equal(chessComId("https://www.chess.com/game/computer/123456"), undefined);
}

console.log("game ids ok");
