import { Chess } from "chess.js";

// chess.js history() spielt bei jedem Aufruf die ganze Partie zurück und wieder vor (inkl. Zuggenerierung).
// Viele Komponenten rufen es pro Render auf -> beim Durchklicken ~100 ms pro Zug. Ergebnis pro Instanz cachen.
// Schlüssel: internes _history-Array + Länge + move-Objekt des letzten Eintrags (move/undo/load ändern mindestens eins davon).
type Entry = { arr: unknown[]; len: number; last: unknown; verbose?: unknown[]; plain?: unknown[] };
const cache = new WeakMap<Chess, Entry>();
// history() selbst ersetzt die _history-Einträge (undo/redo), behält aber deren internes move-Objekt -> das als Schlüssel
const lastMove = (arr: unknown[]) => (arr[arr.length - 1] as { move?: unknown } | undefined)?.move;
const proto = Chess.prototype as unknown as { history: (o?: { verbose?: boolean }) => unknown[]; __cached?: boolean };

if (!proto.__cached) {
  const original = proto.history;
  proto.__cached = true;
  proto.history = function (this: Chess, opts?: { verbose?: boolean }) {
    const arr = (this as unknown as { _history: unknown[] })._history;
    const verbose = !!opts?.verbose;
    let e = cache.get(this);
    if (!e || e.arr !== arr || e.len !== arr.length || e.last !== lastMove(arr)) {
      e = { arr, len: arr.length, last: lastMove(arr) };
      cache.set(this, e);
    }
    if (verbose) {
      if (!e.verbose) e.verbose = original.call(this, { verbose: true });
      return e.verbose.slice();
    }
    if (!e.plain) e.plain = original.call(this);
    return e.plain.slice();
  };
}

// Für Instanzen, deren Verlauf ein Präfix einer bekannten Partie ist (goToMove): Neuberechnung sparen.
export const seedHistoryPrefix = (target: Chess, source: Chess, length: number) => {
  const arr = (target as unknown as { _history: unknown[] })._history;
  if (arr.length !== length) return;
  cache.set(target, {
    arr,
    len: arr.length,
    last: lastMove(arr),
    verbose: source.history({ verbose: true }).slice(0, length),
    plain: source.history().slice(0, length),
  });
};
