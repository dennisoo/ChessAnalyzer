// Coach repertoire consistency: node --experimental-strip-types scripts/check-repertoire.mjs [--allow-missing]
import assert from "node:assert";
import "./ts-loader.mjs";
import { OPENING_LINES } from "../src/sections/training/openingLines.ts";
import { COUNTER_LINES } from "../src/sections/training/openingCounters.ts";
import { STRUCTURES } from "../src/sections/training/openingExtras.ts";
import { OPENING_FAMILIES } from "../src/sections/training/openingFamilies.ts";
import { COACH_REPERTOIRE } from "../src/sections/training/repertoire/coachRepertoire.ts";

const lines = new Map([...OPENING_LINES, ...COUNTER_LINES].map((l) => [l.id, l]));
const fams = new Set(OPENING_FAMILIES.map((f) => f.family));
const structs = new Set(STRUCTURES.map((s) => s.name));
const missing = new Set();
assert.equal(COACH_REPERTOIRE.length, 17);
assert.equal(new Set(COACH_REPERTOIRE.map((c) => c.id)).size, 17);
for (const c of COACH_REPERTOIRE) {
  const color = c.slot === "white" ? "white" : "black";
  c.families.forEach((f) => assert(fams.has(f), `${c.id}: unknown family ${f}`));
  c.structures.forEach((s) => assert(structs.has(s), `${c.id}: unknown structure ${s}`));
  assert(c.why.length >= 2 && c.lineIds.length >= 1, `${c.id}: why/lines`);
  for (const id of [...c.lineIds, ...c.covers.map((x) => x.lineId)]) {
    const l = lines.get(id);
    if (!l) { missing.add(id); continue; }
    assert.equal(l.color, color, `${c.id}: ${id} is for ${l.color}`);
    if (c.slot === "vsE4") assert.equal(l.moves[0], "e4", `${c.id}: ${id} does not start 1.e4`);
    if (c.slot === "vsD4") assert.notEqual(l.moves[0], "e4", `${c.id}: ${id} starts 1.e4`);
  }
}
if (missing.size) {
  console.log("missing lines:", [...missing].join(", "));
  if (!process.argv.includes("--allow-missing")) process.exit(1);
}
console.log("ok", COACH_REPERTOIRE.length, "choices");

// Opening Rush: one position per (fen, setup move); conflicting repertoire answers are all accepted
const { openingPositions } = await import("../src/sections/training/repertoire/openingRush.ts");
for (const c of COACH_REPERTOIRE) {
  const lineIds = [...c.lineIds, ...c.covers.map((x) => x.lineId)];
  const pos = openingPositions({ [c.slot]: { choiceId: c.id, lineIds, since: 0 } }, "auto");
  assert.equal(new Set(pos.map((p) => p.fen + p.moves[0])).size, pos.length, `${c.id}: duplicate rush position`);
  for (const p of pos) assert(!p.accept.includes(p.moves[1]), `${c.id}: accept repeats the main answer`);
}
const london = COACH_REPERTOIRE.find((c) => c.id === "int-white-london");
const lon = openingPositions({ white: { choiceId: london.id, lineIds: london.lineIds, since: 0 } }, "auto");
assert(lon.some((p) => p.accept.length), "london has two answers at one position");
