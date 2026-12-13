import type { Game } from "@/types/game";
import { isEvalNewer } from "@/lib/engine/helpers/evalVersion";

/**
 * Dedupe-Schlüssel einer Partie. Zwei Partien sind dieselbe, sobald EIN Schlüssel passt:
 *  - cc:<id>  Externe Partie-ID (aus [Link]/[Site])
 *  - li:<id>  lichess-Partie-ID (8 Zeichen, aus [Site]/[Link])
 *  - sig:...  Spieler + Datum + normalisierte Züge (ohne Kommentare/Uhrzeiten/Varianten)
 * Alles unabhängig von sonstigen Headern (Event, Uhrzeiten, Link, Elo ...).
 */

const header = (pgn: string, name: string) =>
  pgn.match(new RegExp(`\\[${name} "(.*?)"\\]`))?.[1]?.trim() ?? "";

/** Reine Zugfolge: ohne Header, Kommentare, Varianten, NAGs, Zugnummern, Ergebnis */
export const normalizedMoves = (pgn: string): string => {
  let s = pgn
    .replace(/^\s*\[[^\]]*\]\s*$/gm, " ") // Header-Zeilen
    .replace(/\{[^}]*\}/g, " ") // {[%clk ...]} Kommentare
    .replace(/;[^\n]*/g, " "); // Zeilenkommentare
  let prev: string;
  do {
    prev = s;
    s = s.replace(/\([^()]*\)/g, " "); // Varianten (verschachtelt)
  } while (s !== prev);
  return s
    .replace(/\$\d+/g, " ") // NAGs
    .replace(/\d+\s*\.(\s*\.\.)?/g, " ") // Zugnummern "1." / "1..."
    .split(/\s+/)
    .map((t) => t.replace(/[!?]+$/g, ""))
    .filter((t) => t && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(t))
    .join(" ");
};

const normDate = (d: string) => (/\d/.test(d) ? d.replace(/[-/]/g, ".") : "");

export const gameSignature = (pgn: string): string =>
  [
    header(pgn, "White").toLowerCase(),
    header(pgn, "Black").toLowerCase(),
    normDate(header(pgn, "Date") || header(pgn, "UTCDate")),
    normalizedMoves(pgn),
  ].join("|");

/** Chess.com-Partie-ID: numerisch (alt) oder UUID (neuere Partien). UUID zuerst prüfen,
 *  sonst schneidet (\d+) nur die führenden Ziffern ab ("841a0000-…" -> "841") und
 *  verschiedene Partien bekämen dieselbe ID. */
const CC_GAME_ID = "([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|\\d+)(?![\\w-])";
const CC_PATTERNS = [
  new RegExp(`chess\\.com\\/(?:analysis\\/)?(?:game\\/)?(?:live|daily)\\/(?:game\\/)?${CC_GAME_ID}`, "i"),
  // Page URL of a finished game (what the browser extension sends as [Link]): "/game/<id>", without live/daily
  new RegExp(`chess\\.com\\/(?:[a-z]{2}(?:-[a-z]{2})?\\/)?(?:analysis\\/)?game\\/(?:(?:live|daily)\\/)?${CC_GAME_ID}`, "i"),
];

export const chessComId = (s: string): string | undefined => {
  for (const re of CC_PATTERNS) {
    const id = s.match(re)?.[1];
    if (id) return id.toLowerCase();
  }
  return undefined;
};

const lichessId = (s: string) =>
  s.match(/lichess\.org\/(?:embed\/)?([A-Za-z0-9]{8})(?![A-Za-z0-9])/)?.[1];

export const gameKeys = (pgn: string): string[] => {
  const keys: string[] = [];
  for (const h of ["Link", "Site"]) {
    const v = header(pgn, h);
    if (!v) continue;
    const cc = chessComId(v);
    if (cc) keys.push(`cc:${cc}`);
    const li = lichessId(v);
    if (li) keys.push(`li:${li}`);
  }
  const moves = normalizedMoves(pgn);
  if (moves) keys.push(`sig:${gameSignature(pgn)}`);
  return Array.from(new Set(keys));
};

const isIdKey = (k: string) => k.startsWith("cc:") || k.startsWith("li:");

/** Index-Schlüssel der sig: "sig:" = Zeile ohne ID, "sigid:" = Zeile mit ID */
const indexSigKey = (sig: string, rowHasId: boolean) =>
  rowHasId ? `sigid:${sig.slice(4)}` : sig;

/**
 * Chess.com gives the same game two ids: the numeric one (API url, links stored before late 2026)
 * and a UUID (PGN [Link] since then). Neither can be derived from the other, so a row with one kind
 * and a game with the other kind are matched by sig (players, date, all moves) instead.
 */
type CcKind = "n" | "u";
const ccKinds = (keys: Iterable<string>) => {
  const kinds = new Set<CcKind>();
  for (const k of keys) if (k.startsWith("cc:")) kinds.add(k.includes("-") ? "u" : "n");
  return kinds;
};
const crossSigKey = (sig: string, kind: CcKind) => `sigcc${kind}:${sig.slice(4)}`;

/** Schlüssel, unter denen eine Partie im Index abgelegt wird */
export const indexEntries = (pgn: string): string[] => {
  const keys = gameKeys(pgn);
  const hasId = keys.some(isIdKey);
  const sig = keys.find((k) => !isIdKey(k));
  const cross = sig ? [...ccKinds(keys)].map((kd) => crossSigKey(sig, kd)) : [];
  return [...keys.map((k) => (isIdKey(k) ? k : indexSigKey(k, hasId))), ...cross];
};

/**
 * Ist die Partie schon bekannt? Gleiche ID => ja. sig-Treffer zählt nur, wenn
 * eine der beiden Seiten keine ID hat (verschiedene IDs sind nie dieselbe Partie).
 * Gibt den Treffer-Schlüssel zurück.
 */
export const findKnownKey = (
  has: (key: string) => boolean,
  pgn: string
): string | undefined => {
  const keys = gameKeys(pgn);
  const ids = keys.filter(isIdKey);
  const hit = ids.find(has);
  if (hit) return hit;
  const sig = keys.find((k) => !isIdKey(k));
  if (!sig) return undefined;
  const plain = sig; // Zeile ohne ID: passt zu jeder neuen Partie
  if (has(plain)) return plain;
  const withId = `sigid:${sig.slice(4)}`; // Zeile mit ID: nur wenn die neue keine ID hat
  if (!ids.length && has(withId)) return withId;
  // Same Chess.com game under the other id kind (numeric row, UUID link or the reverse)
  const kinds = ccKinds(ids);
  for (const other of ["n", "u"] as const) {
    if (kinds.size && !kinds.has(other) && has(crossSigKey(sig, other))) return crossSigKey(sig, other);
  }
  return undefined;
};

export interface DedupeResult {
  /** Behaltene Zeile pro Gruppe, ggf. mit aus Duplikaten ergänzten Feldern */
  keepers: Game[];
  /** Zu löschende IDs */
  remove: number[];
  /** gelöschte ID -> behaltene ID (für Verweise z. B. reviewedGames.dbId) */
  remap: Map<number, number>;
  /** Alle Schlüssel -> ID der behaltenen Zeile */
  index: Map<string, number>;
}

/**
 * Gruppiert Partien über gemeinsame Schlüssel (Union-Find, linear) und wählt pro
 * Gruppe die beste Zeile: neueste Analyse-Version > Tiefe > "geschützt" > niedrigste ID.
 * Fehlende Felder des Keepers werden aus den Duplikaten ergänzt.
 */
export const dedupeGames = (
  games: Game[],
  protectedIds: Set<number> = new Set()
): DedupeResult => {
  const parent = games.map((_, i) => i);
  const find = (i: number): number => {
    while (parent[i] !== i) {
      parent[i] = parent[parent[i]];
      i = parent[i];
    }
    return i;
  };
  const keysOf = games.map((g) => gameKeys(g.pgn));
  const union = (a: number, b: number) => {
    parent[find(a)] = find(b);
  };
  // 1) Spiele mit gleicher ID gehören zusammen (verschiedene IDs nie)
  const idOwner = new Map<string, number>();
  keysOf.forEach((keys, i) =>
    keys.filter(isIdKey).forEach((k) => {
      const o = idOwner.get(k);
      if (o === undefined) idOwner.set(k, i);
      else union(i, o);
    })
  );
  // 2) sig-Treffer verbinden nur ID-lose Partien: mit der ersten ID-Gruppe
  //    oder (ohne ID-Gruppe) untereinander. ID-Gruppen werden nie überbrückt.
  const bySig = new Map<string, number[]>();
  keysOf.forEach((keys, i) => {
    const sig = keys.find((k) => !isIdKey(k));
    if (sig) (bySig.get(sig) ?? bySig.set(sig, []).get(sig)!).push(i);
  });
  for (const members of bySig.values()) {
    const withId = members.filter((i) => keysOf[i].some(isIdKey));
    const idLess = members.filter((i) => !keysOf[i].some(isIdKey));
    const anchor = withId.length ? withId[0] : idLess[0];
    for (const i of idLess) if (i !== anchor) union(i, anchor);
    // Same Chess.com game under a numeric and a UUID id: only when unambiguous (one id of each kind)
    const cc = withId.map((i) => keysOf[i].find((k) => k.startsWith("cc:"))).filter((k): k is string => !!k);
    const num = new Set(cc.filter((k) => !k.includes("-")));
    const uuid = new Set(cc.filter((k) => k.includes("-")));
    if (num.size === 1 && uuid.size === 1) {
      // anchor on a Chess.com row: withId[0] may be a Lichess game that would swallow both
      const ccRows = withId.filter((i) => keysOf[i].some((k) => k.startsWith("cc:")));
      for (const i of ccRows) union(i, ccRows[0]);
    }
  }

  const groups = new Map<number, number[]>();
  games.forEach((_, i) => {
    const r = find(i);
    (groups.get(r) ?? groups.set(r, []).get(r)!).push(i);
  });

  const keepers: Game[] = [];
  const remove: number[] = [];
  const remap = new Map<number, number>();
  const index = new Map<string, number>();

  for (const members of groups.values()) {
    const sorted = [...members].sort((a, b) => {
      const ga = games[a];
      const gb = games[b];
      if (isEvalNewer(ga.eval, gb.eval)) return -1;
      if (isEvalNewer(gb.eval, ga.eval)) return 1;
      const pa = protectedIds.has(ga.id) ? 1 : 0;
      const pb = protectedIds.has(gb.id) ? 1 : 0;
      return pb - pa || ga.id - gb.id;
    });
    let keeper = games[sorted[0]];
    const allKeys = new Set<string>();
    for (const i of sorted) keysOf[i].forEach((k) => allKeys.add(k));
    if (sorted.length > 1) {
      const merged: Game = { ...keeper };
      for (const i of sorted.slice(1)) {
        const loser = games[i];
        for (const [field, value] of Object.entries(loser)) {
          const f = field as keyof Game;
          if (merged[f] === undefined && value !== undefined) {
            (merged as unknown as Record<string, unknown>)[field] = value;
          }
        }
        remove.push(loser.id);
        remap.set(loser.id, keeper.id);
      }
      keeper = merged;
    }
    keepers.push(keeper);
    // Index aus den Schlüsseln der Gruppe (sig-Eintrag je nachdem, ob sie eine ID hat)
    const hasId = [...allKeys].some(isIdKey);
    allKeys.forEach((k) => index.set(isIdKey(k) ? k : indexSigKey(k, hasId), keeper.id));
    const sig = [...allKeys].find((k) => !isIdKey(k));
    if (sig) ccKinds(allKeys).forEach((kd) => index.set(crossSigKey(sig, kd), keeper.id));
  }

  return { keepers, remove, remap, index };
};

/** Splits a multi-game PGN text: a header line after movetext starts the next game */
export const splitPgnGames = (text: string): string[] => {
  const games: string[] = [];
  let cur: string[] = [];
  let hasMoves = false;
  for (const line of text.replace(/^﻿/, "").split(/\r?\n/)) {
    const isHeader = /^\s*\[[A-Za-z0-9_]+\s+"/.test(line); // tag pair, not a wrapped "[%clk ...]" comment line
    if (isHeader && hasMoves) {
      games.push(cur.join("\n"));
      cur = [];
      hasMoves = false;
    }
    if (!isHeader && line.trim()) hasMoves = true;
    cur.push(line);
  }
  games.push(cur.join("\n"));
  return games.filter((g) => g.trim());
};
