// Spielende-Erkennung der Play-Seite (getOutcome): node --experimental-strip-types scripts/check-play-end.mjs
import "./ts-loader.mjs";
import assert from "node:assert";
import { Chess } from "chess.js";
const { getOutcome } = await import("../src/sections/play/outcome.ts");
const t = (fen, playEnd) => getOutcome(new Chess(fen), playEnd)?.termination;

assert.equal(t("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1"), "Draw by stalemate");
assert.match(t("7k/6Q1/6K1/8/8/8/8/8 b - - 0 1"), /won by checkmate/);
assert.equal(t("8/8/8/4k3/8/4K3/8/8 w - - 0 1"), "Draw by insufficient material");
assert.equal(t("8/8/8/4k3/8/4KN2/8/8 w - - 0 1"), "Draw by insufficient material"); // K+N v K
assert.equal(t("8/8/8/4k3/8/4KB2/8/8 w - - 0 1"), "Draw by insufficient material"); // K+B v K
assert.equal(t("8/8/8/4kb2/8/4KB2/8/8 w - - 0 1"), "Draw by insufficient material"); // Läufer gleiche Farbe (f3,f5 beide hell? f3 hell, f5 dunkel -> unten geprüft)
assert.equal(t("8/8/8/2b1k3/8/4KB2/8/8 w - - 0 1"), undefined); // Läufer verschiedene Farben: kein Remis
assert.equal(t("8/8/8/4k3/8/4KNN1/8/8 w - - 0 1"), undefined); // K+NN v K ist kein automatisches Remis
assert.equal(t("8/8/8/4k3/8/4KP2/8/8 w - - 0 1"), undefined);
assert.match(t("4k3/8/8/8/8/8/8/4K3 w - - 100 80".replace("4k3/8/8/8/8/8/8/4K3", "4k3/8/8/8/8/8/8/R3K3")), /fifty-move/);
assert.equal(t("4k3/8/8/8/8/8/8/R3K3 w - - 99 80"), undefined);

// Dreifache Stellungswiederholung
const g = new Chess("4k3/8/8/8/8/8/8/R3K3 w - - 0 1");
for (let i = 0; i < 2; i++) for (const m of ["Rb1", "Kd8", "Ra1", "Ke8"]) g.move(m);
assert.equal(getOutcome(g)?.termination, "Draw by threefold repetition");

// Zeitüberschreitung / Aufgabe / Remis
const run = new Chess();
assert.equal(getOutcome(run), undefined);
assert.match(getOutcome(run, { winner: "b", reason: "timeout" }).termination, /won by timeout/);
assert.equal(getOutcome(run, { reason: "timeout" }).winner, undefined);
assert.equal(getOutcome(run, { winner: "w", reason: "resignation" }).winner, "w");
assert.equal(getOutcome(run, { reason: "agreement" }).termination, "Draw by agreement");
console.log("play end ok");
