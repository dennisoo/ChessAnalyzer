// Self-check: what the Android share sheet hands over (src/lib/sharedGame.ts)
import assert from "node:assert/strict";
import "./ts-loader.mjs";
const { parseSharedText } = await import("../src/lib/sharedGame.ts");

const pgn = '[Event "Demo"]\n[White "A"]\n[Black "B"]\n\n1. e4 e5 2. Nf3 *';
assert.deepEqual(parseSharedText(pgn), { pgn });
assert.equal(parseSharedText(`${pgn}\n\n${pgn}`).pgn.trim(), pgn);
assert.deepEqual(parseSharedText("1. d4 d5 2. c4"), { pgn: "1. d4 d5 2. c4" });
assert.deepEqual(parseSharedText("Look: https://lichess.org/abcdEFGH"), { lichess: "abcdEFGH" });
assert.deepEqual(parseSharedText("https://lichess.org/abcdEFGH1234"), { lichess: "abcdEFGH" });
assert.deepEqual(parseSharedText("https://lichess.org/abcdEFGH/black#12"), { lichess: "abcdEFGH" });
assert.deepEqual(parseSharedText("A vs B - https://www.chess.com/game/live/123456"), { chessCom: "123456" });
assert.deepEqual(parseSharedText("https://www.chess.com/live/game/123456?move=3"), { chessCom: "123456" });
for (const s of ["", "hello", "https://www.chess.com/home", "https://lichess.org/@/someone"]) assert.equal(parseSharedText(s), undefined);
console.log("check-shared-game: ok");
