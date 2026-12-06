// node src/sections/training/repertoire/advice.check.mjs
import "../../../../scripts/ts-loader.mjs";
import assert from "node:assert";
const { adviseRepertoire } = await import("./advice.ts");

const NOW = Date.UTC(2026, 11, 1);
let id = 0;
const game = (o) => ({ dbId: id++, time: NOW - 86_400_000 * (id % 60), moves: [], accuracy: 80, timeClass: "rapid", maxWin: 60, minWin: 40, ...o });
const many = (n, o, wins) => Array.from({ length: n }, (_, i) => game({ ...o, score: i < wins ? 1 : 0 }));
const report = (weak = [], strong = []) => ({ weaknesses: weak.map((id) => ({ id })), strengths: strong.map((title) => ({ title })) });

// Sicilian 38 % (5/13) at 1500 vs equal opposition -> Switch to an intermediate vs-e4 choice
const sic = many(13, { color: "black", family: "Sicilian Defense", sans: ["e4", "c5"], ownRating: 1500, oppRating: 1500, theoryExitPly: 12, exitBy: "me", winAtTheoryExit: 38 }, 5);
// London 61 % (9/14) -> Keep
const lon = many(14, { color: "white", family: "London System", sans: ["d4"], ownRating: 1500, oppRating: 1500, theoryExitPly: 13, exitBy: "me", winAtTheoryExit: 52 }, 9);
// Slav, 2 games -> Start
const slav = many(2, { color: "black", family: "Slav Defense", sans: ["d4", "d5"], ownRating: 1500, oppRating: 1500 }, 1);
const r = adviseRepertoire({ features: [...sic, ...lon, ...slav], report: report([], ["Endgame play"]), now: NOW });
const by = Object.fromEntries(r.verdicts.map((v) => [v.slot, v]));
assert.equal(r.level, "intermediate");
assert.equal(by.vsE4.kind, "switch");
assert.equal(by.vsE4.suggest, "int-vsE4-scandi"); // endgame-strong user: least theory wins
assert.equal(by.white.kind, "keep");
assert.equal(by.vsD4.kind, "start");
assert.equal(by.vsD4.suggest, "int-vsD4-qgd");
for (const v of r.verdicts) for (const t of v.reasons) assert(!/win\s*(chance|%)|%\s*win/i.test(t), `win % in text: ${t}`);
assert(by.vsE4.reasons[0].includes("38 %") && by.vsE4.reasons[1].includes("move 6"), by.vsE4.reasons.join(" | "));
console.log(by.vsE4.reasons.join(" "));

// Same Sicilian at advanced level (in the table) -> Deepen, not Switch
const adv = sic.map((g) => ({ ...g, ownRating: 2000, oppRating: 2000 }));
const d = adviseRepertoire({ features: adv, report: report(), now: NOW }).verdicts.find((v) => v.slot === "vsE4");
assert.equal(d.kind, "deepen");
assert.equal(d.suggest, "adv-vsE4-sicilian");

// Opponent leaves the book first: no own exit ply, reason mentions the opponents
const opp = many(6, { color: "white", family: "Italian Game", sans: ["e4"], ownRating: 1000, oppRating: 1000, theoryExitPly: 7, exitBy: "opp", winAtTheoryExit: 50 }, 3);
const o = adviseRepertoire({ features: opp, now: NOW });
assert.equal(o.level, "beginner");
const w = o.verdicts.find((v) => v.slot === "white");
assert.equal(w.kind, "keep");
assert(w.reasons.some((t) => t.includes("opponents leave the book")), w.reasons.join(" | "));
console.log("ok advice");

// Club stats: start verdict gets one "around your level" sentence; too few games -> nothing
{
  const club = { "int-vsD4-qgd": { 1600: { white: 4000, draws: 2000, black: 4000, games: 10000 } } };
  const v = adviseRepertoire({ features: [], level: "intermediate", club, now: NOW }).verdicts.find((x) => x.slot === "vsD4");
  assert(v.reasons.includes("Around your level, players with it score 50 %."), v.reasons.join(" | "));
  const few = { "int-vsD4-qgd": { 1600: { white: 40, draws: 20, black: 40, games: 100 } } };
  const w = adviseRepertoire({ features: [], level: "intermediate", club: few, now: NOW }).verdicts.find((x) => x.slot === "vsD4");
  assert(!w.reasons.some((t) => t.startsWith("Around your level")));
  console.log("club ok");
}
