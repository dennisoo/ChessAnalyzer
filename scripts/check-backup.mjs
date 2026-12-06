// Selbsttest der Merge-Regeln des Backup-Imports (src/lib/backupMerge.ts).
// Der volle Round-Trip (Export -> Import in leeres Profil -> Stores vergleichen) läuft im Electron-Harness, siehe README "Backup".
import assert from "node:assert/strict";
import { isSkippedKey, mergeStorageValue, mergeValue, remapGameRefs } from "../src/lib/backupMerge.ts";

// Einstellungen (Top-Level-Primitive) bleiben lokal, fehlende Schlüssel kommen dazu
assert.equal(mergeStorageValue('"midnight"', '"forest"'), '"midnight"');
assert.equal(mergeStorageValue("18", "22"), "18");
assert.equal(mergeStorageValue(null, '"forest"'), '"forest"');

// Fortschritt: höherer Wert gewinnt, Neues kommt dazu, Listen ohne Duplikate
assert.deepEqual(
  JSON.parse(mergeStorageValue('{"a":{"stars":1,"done":false},"b":{"stars":3}}', '{"a":{"stars":2,"done":true},"c":{"stars":1}}')),
  { a: { stars: 2, done: false }, b: { stars: 3 }, c: { stars: 1 } }
);
assert.deepEqual(mergeValue([{ t: 1 }, { t: 2 }], [{ t: 2 }, { t: 3 }]), [{ t: 1 }, { t: 2 }, { t: 3 }]);

// Kein Prototype-Pollution über "__proto__" aus der (fremden) Datei
const polluted = mergeValue({}, JSON.parse('{"__proto__":{"x":1},"ok":1}'));
assert.equal(({}).x, undefined);
assert.equal(Object.getPrototypeOf(polluted), Object.prototype);
assert.deepEqual(polluted, { ok: 1 });

// Verweise auf Partie-IDs werden auf die neuen IDs umgeschrieben
const remap = new Map([[5, 105], [7, 7]]);
assert.deepEqual(JSON.parse(remapGameRefs("fixResults", '{"5:12":{"credit":1},"9:3":{"credit":0}}', remap)), {
  "105:12": { credit: 1 },
  "9:3": { credit: 0 },
});
assert.deepEqual(JSON.parse(remapGameRefs("coachProgress", '{"w":{"seen":["5:1","8:2"]}}', remap)), { w: { seen: ["105:1", "8:2"] } });
assert.deepEqual(JSON.parse(remapGameRefs("reviewedGames", '{"x":{"dbId":5,"white":80}}', remap)), { x: { dbId: 105, white: 80 } });
assert.equal(remapGameRefs("boardColor", '"green"', remap), '"green"');

// Caches bleiben draußen
assert.ok(isSkippedKey("iconify0") && isSkippedKey("homeInsightsCache") && !isSkippedKey("courseProgress"));

console.log("backup merge ok");
