import { Chess } from "chess.js";
import { OPENING_FAMILIES, OpeningFamily } from "./openingFamilies";
import { OPENING_LINES, OpeningLine } from "./openingLines";
import { COUNTER_LINES } from "./openingCounters";

export const familySlug = (f: string) => f.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export interface FamilyInfo {
  family: string;
  slug: string;
  lines: OpeningLine[];
  /** "How to counter" lines (played from the opposing side) */
  counters: OpeningLine[];
  data?: OpeningFamily;
}

/**
 * Seite, für die die Eröffnung gedacht ist, wo die Linien beide Seiten mischen
 * (Caro-Kann ist eine Schwarz-Eröffnung, Advance/Panov sind Weiß' Antworten darauf).
 * Sonst gilt die Farbe der Linien.
 */
const FAMILY_SIDE: Record<string, OpeningLine["color"]> = {
  "Sicilian Defense": "black",
  "French Defense": "black",
  "Caro-Kann Defense": "black",
  "Scandinavian Defense": "black",
  "Slav Defense": "black",
  "Petrov's Defense": "black",
  "Italian Game": "white",
  "Ruy Lopez": "white",
  "Queen's Gambit": "white",
  "King's Gambit": "white",
};

export const familySide = (family: string): OpeningLine["color"] =>
  FAMILY_SIDE[family] ?? OPENING_LINES.find((l) => l.family === family)!.color;

export const FAMILIES: FamilyInfo[] = [...new Set(OPENING_LINES.map((l) => l.family))].map((family) => {
  const side = familySide(family);
  const own = OPENING_LINES.filter((l) => l.family === family);
  return {
    family,
    slug: familySlug(family),
    lines: own.filter((l) => l.color === side),
    // Linien der Gegenseite sind Antworten auf die Eröffnung -> "How to counter" (gleiche IDs, Fortschritt bleibt)
    counters: [
      ...own.filter((l) => l.color !== side).map((l) => ({ ...l, counter: true })),
      ...COUNTER_LINES.filter((l) => l.family === family),
    ],
    data: OPENING_FAMILIES.find((f) => f.family === family),
  };
});

/** Every trainable line, "Play it" and "How to counter" (counter-Flag gesetzt) */
export const ALL_LINES: OpeningLine[] = FAMILIES.flatMap((f) => [...f.lines, ...f.counters]);

export const familyOfLine = (l: OpeningLine) => FAMILIES.find((f) => f.family === l.family);

/** Number of leading plies all lines share */
const commonLen = (lines: OpeningLine[]) => {
  const n = Math.min(...lines.map((l) => l.moves.length));
  let i = 0;
  while (i < n && lines.every((l) => l.moves[i] === lines[0].moves[i])) i++;
  return i;
};

/** Position after the shared first moves of a family's lines */
export function familyStart(f: FamilyInfo) {
  const g = new Chess();
  const n = commonLen(f.lines);
  f.lines[0].moves.slice(0, n).forEach((m) => g.move(m));
  const last = g.history({ verbose: true }).pop();
  return { fen: g.fen(), lastMove: last ? ([last.from, last.to] as [string, string]) : undefined };
}

export const seqText = (moves: string[], from = 0, to = moves.length) =>
  moves
    .slice(from, to)
    .map((m, k) => {
      const i = from + k;
      return i % 2 === 0 ? `${i / 2 + 1}.${m}` : k === 0 ? `${(i - 1) / 2 + 1}...${m}` : m;
    })
    .join(" ");

export interface TreeNode {
  text: string;
  line?: OpeningLine;
  children: TreeNode[];
}

/** Compressed move tree: a node per branching point, leaves are the lines. */
export function buildTree(lines: OpeningLine[], ply = 0): TreeNode[] {
  const groups = new Map<string, OpeningLine[]>();
  lines.forEach((l) => {
    const k = l.moves[ply] ?? "";
    groups.set(k, [...(groups.get(k) ?? []), l]);
  });
  return [...groups.entries()].map(([k, g]) => {
    if (!k) return { text: "", line: g[0], children: [] };
    let end = ply + 1;
    while (g.every((l) => l.moves[end] !== undefined && l.moves[end] === g[0].moves[end])) end++;
    const text = seqText(g[0].moves, ply, end);
    if (g.length === 1) return { text: seqText(g[0].moves, ply), line: g[0], children: [] };
    return { text, children: buildTree(g, end) };
  });
}

/** Parse a trap's SAN string (with or without move numbers) into FENs; stops at the first illegal token. */
export function trapFens(moves: string) {
  const g = new Chess();
  const fens = [g.fen()];
  const sans: string[] = [];
  for (const t of moves.split(/\s+/)) {
    const san = t.replace(/^\d+\.+/, "");
    if (!san) continue;
    try {
      g.move(san);
    } catch {
      break;
    }
    sans.push(san);
    fens.push(g.fen());
  }
  return { fens, sans };
}
