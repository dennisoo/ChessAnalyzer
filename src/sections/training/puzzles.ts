import { useEffect, useMemo, useState } from "react";
import { useAtom, useAtomValue } from "jotai";
import { Chess } from "chess.js";
import { isLegalPosition } from "@/lib/chess";
import { structuresOf } from "../home/weaknesses/structure";
import type { Structure } from "../home/weaknesses/types";
import { nextPuzzleIdAtom, puzzleRatingAtom, recentPuzzlesAtom } from "./states";

export interface Puzzle {
  id: string;
  fen: string;
  moves: string[];
  rating: number;
  themes: string[];
}

const parseCsv = (text: string): Puzzle[] =>
  text
    .split("\n")
    .slice(1)
    .filter((l) => l.trim())
    .map((line) => {
      const [id, fen, moves = "", rating, themes = ""] = line.trim().split(",");
      return {
        id,
        fen,
        moves: moves.split(" "),
        rating: Number(rating),
        themes: themes.split(" ").filter(Boolean),
      };
    })
    .filter((p) => p.fen && p.moves.length >= 2 && Number.isFinite(p.rating));

const packCache = new Map<string, Promise<Puzzle[]>>();

/** Lazy-loaded pack (public/puzzles/{themes,openings}/<name>.csv); missing file -> [] */
function loadPuzzlePack(kind: "theme" | "opening", name: string): Promise<Puzzle[]> {
  const url = `/puzzles/${kind === "theme" ? "themes" : "openings"}/${encodeURIComponent(name)}.csv`;
  let p = packCache.get(url);
  if (!p) {
    p = fetch(url)
      .then((r) => (r.ok ? r.text().then(parseCsv) : []))
      .catch(() => {
        packCache.delete(url); // transient network error: allow retry
        return [] as Puzzle[];
      });
    packCache.set(url, p);
  }
  return p;
}

export interface PackManifest {
  themes: Record<string, number>;
  openings: Record<string, number>;
}

let manifest: Promise<PackManifest> | undefined;
export function loadPackManifest(): Promise<PackManifest> {
  manifest ??= fetch("/puzzles/packs.json")
    .then((r) => (r.ok ? r.json() : { themes: {}, openings: {} }))
    .catch(() => ({ themes: {}, openings: {} }));
  return manifest;
}

let cache: Promise<Puzzle[]> | undefined;

export function loadPuzzles(): Promise<Puzzle[]> {
  cache ??= fetch("/puzzles/lichess-puzzles.csv")
    .then((r) => {
      if (!r.ok) throw new Error(`Puzzle CSV: ${r.status}`);
      return r.text();
    })
    .then(parseCsv)
    .then((all) => {
      if (!all.length) throw new Error("Puzzle CSV: empty");
      return all;
    })
    .catch((e) => {
      cache = undefined; // nächster Aufruf darf es erneut versuchen
      throw e;
    });
  return cache;
}

export interface PuzzleFocus {
  kind: "theme" | "opening" | "structure";
  name: string;
}

const dedupeById = (l: Puzzle[]) => [...new Map(l.map((p) => [p.id, p])).values()];

/**
 * THE puzzle loader: base set plus the packs a focus needs, deduped by id.
 * Without focus: `pool` is empty and `all` is the mixed base set. With focus: `pool` is the focused subset
 * (`pred` narrows it further) and `all` also contains it (so ?id= links to pack puzzles resolve).
 */
export async function loadPuzzlePool(focus?: PuzzleFocus): Promise<{ all: Puzzle[]; pool: Puzzle[]; pred?: (p: Puzzle) => boolean }> {
  const base = await loadPuzzles();
  if (!focus) return { all: base, pool: [] };
  let pool: Puzzle[] = [];
  let pred: ((p: Puzzle) => boolean) | undefined;
  if (focus.kind === "theme") pool = dedupeById([...(await loadPuzzlePack("theme", focus.name)), ...base.filter((p) => p.themes.includes(focus.name))]);
  else if (focus.kind === "opening") pool = await loadPuzzlePack("opening", focus.name);
  else {
    const packs = await Promise.all([loadPuzzlePack("theme", "middlegame"), loadPuzzlePack("theme", "endgame")]);
    pool = dedupeById([...base, ...packs.flat()]);
    pred = (p) => puzzleStructures(p).includes(focus.name as Structure);
  }
  return { all: dedupeById([...base, ...pool]), pool, pred };
}

const validCache = new Map<string, boolean>();

/** Legale Startstellung und alle Lösungszüge (UCI) der Reihe nach spielbar; pro Id gecacht, erst beim Auswählen geprüft */
export function isPuzzleValid(p: Puzzle): boolean {
  let ok = validCache.get(p.id);
  if (ok === undefined) {
    ok = isLegalPosition(p.fen);
    if (ok) {
      try {
        const c = new Chess(p.fen);
        for (const m of p.moves) c.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] });
      } catch {
        ok = false;
      }
    }
    validCache.set(p.id, ok);
  }
  return ok;
}

/** Zufälliges gültiges Element des Pools (ungültige werden verworfen), sonst undefined */
function pickValid(pool: Puzzle[]): Puzzle | undefined {
  const rest = [...pool];
  while (rest.length) {
    const i = Math.floor(Math.random() * rest.length);
    if (isPuzzleValid(rest[i])) return rest[i];
    rest.splice(i, 1);
  }
  return undefined;
}

/** Zufälliges Puzzle im Bereich ±75, Fenster wächst bis etwas gefunden wird */
export function pickPuzzle(
  puzzles: Puzzle[],
  targetRating: number,
  excludeIds: string[] = []
): Puzzle {
  const exclude = new Set(excludeIds);
  for (let w = 75; ; w += 75) {
    const pool = puzzles.filter(
      (p) => Math.abs(p.rating - targetRating) <= w && !exclude.has(p.id)
    );
    const p = pickValid(pool);
    if (p) return p;
    if (w > 3000) return pickValid(puzzles) ?? puzzles[0];
  }
}

/** Puzzle nahe am Rating, das `pred` erfüllt; Fenster wächst bis etwas gefunden wird (undefined: keins übrig) */
export function pickPuzzleWhere(
  puzzles: Puzzle[],
  pred: (p: Puzzle) => boolean,
  rating: number,
  excludeIds: string[] = []
): Puzzle | undefined {
  const exclude = new Set(excludeIds);
  const matching = puzzles.filter((p) => !exclude.has(p.id) && pred(p));
  if (!matching.length) return undefined;
  for (let w = 100; ; w += 100) {
    const pool = matching.filter((p) => Math.abs(p.rating - rating) <= w);
    const p = pickValid(pool);
    if (p) return p;
    if (pool.length === matching.length) return undefined; // alles geprüft, nichts gültig
  }
}

/** Puzzle eines Themas nahe am Rating (undefined: keins übrig) */
export const pickPuzzleByTheme = (puzzles: Puzzle[], theme: string, rating: number, excludeIds: string[] = []) =>
  pickPuzzleWhere(puzzles, (p) => p.themes.includes(theme), rating, excludeIds);

const structCache = new Map<string, Structure[]>();

/** Pawn-structure tags of the position the user solves (after the setup move) for the side to move; cached per id */
export function puzzleStructures(p: Puzzle): Structure[] {
  let s = structCache.get(p.id);
  if (!s) {
    // Setup move applied on the placement only, no chess.js (fast enough for thousands of candidates).
    // shortcut: castling rook and en-passant victim are not moved; only the king file of opposite castling can be off by it
    const [placement, turn] = p.fen.split(" ");
    const rows = placement.split("/").map((r) => r.replace(/\d/g, (d) => ".".repeat(Number(d))).split(""));
    const sq = (s: string) => [8 - Number(s[1]), s.charCodeAt(0) - 97] as const;
    const m = p.moves[0] ?? "";
    const [fr, ff] = sq(m.slice(0, 2));
    const [tr, tf] = sq(m.slice(2, 4));
    const piece = rows[fr]?.[ff];
    if (piece && piece !== "." && rows[tr]) {
      rows[fr][ff] = ".";
      rows[tr][tf] = m[4] ? (turn === "w" ? m[4].toUpperCase() : m[4]) : piece;
    }
    const after = rows.map((r) => r.join("").replace(/\.+/g, (e) => String(e.length))).join("/");
    s = structuresOf(after, turn === "w" ? "b" : "w");
    structCache.set(p.id, s);
  }
  return s;
}

/** "mateIn2" -> "Mate in 2" */
export const humanizeTheme = (t: string) =>
  t
    .replace(/([a-z])([A-Z0-9])/g, "$1 $2")
    .replace(/^./, (c) => c.toUpperCase())
    .replace(/(\d)/, " $1")
    .replace(/\s+/g, " ")
    .replace(/ (In|Of|The)\b/g, (m) => m.toLowerCase());

/** Stellung nach dem Setup-Zug des Gegners (= was der Nutzer löst) */
export function getPuzzlePreview(puzzle: Puzzle): {
  fen: string;
  orientation: "white" | "black";
  lastMove?: [string, string];
} {
  const chess = new Chess();
  if (isLegalPosition(puzzle.fen)) chess.load(puzzle.fen);
  const m = puzzle.moves[0];
  try {
    chess.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] });
  } catch {
    // Setup-Zug unlesbar: Ausgangsstellung zeigen
  }
  return {
    fen: chess.fen(),
    orientation: chess.turn() === "w" ? "white" : "black",
    lastMove: [m.slice(0, 2), m.slice(2, 4)],
  };
}

/** Gleiches "nächstes Puzzle" für Home, Übersicht und Puzzle-Modus (bleibt bis es gespielt wurde) */
export function useNextPuzzle(): Puzzle | undefined {
  return useNextPuzzleState().puzzle;
}

/** Wie useNextPuzzle, plus error (Puzzle-Datenbank nicht ladbar) damit Aufrufer statt Skeleton einen Text zeigen können */
export function useNextPuzzleState(): { puzzle: Puzzle | undefined; error: boolean } {
  const [error, setError] = useState(false);
  const rating = useAtomValue(puzzleRatingAtom).rating;
  const recent = useAtomValue(recentPuzzlesAtom);
  const [nextId, setNextId] = useAtom(nextPuzzleIdAtom);
  const [all, setAll] = useState<Puzzle[]>();
  useEffect(() => {
    loadPuzzles().then(setAll).catch(() => setError(true));
  }, []);

  const stored = all && nextId && !recent.includes(nextId) ? all.find((p) => p.id === nextId && isPuzzleValid(p)) : undefined;
  const picked = useMemo(
    () => (all && !stored ? pickPuzzle(all, rating, recent) : undefined),
    // Nur neu wählen, wenn das gespeicherte Puzzle fehlt/gespielt ist, nicht bei jeder Rating-Änderung
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [all, stored]
  );
  useEffect(() => {
    if (picked) setNextId(picked.id);
  }, [picked, setNextId]);
  return { puzzle: stored ?? picked, error };
}
