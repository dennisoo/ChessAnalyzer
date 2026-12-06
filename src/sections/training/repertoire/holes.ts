// Holes: opponent moves from the user's own games that the repertoire tree does not answer.
import type { OpeningLine } from "../openingLines";

export interface Hole {
  /** SAN moves up to and including the uncovered opponent move */
  sans: string[];
  count: number;
  /** A line (any family) of the user's color that starts with these moves, if one exists */
  answer?: string;
}

/** Main lines plus their sidelines as full move lists */
const branches = (lines: OpeningLine[]) =>
  lines.flatMap((l) => [l.moves, ...l.sidelines.map((s) => [...l.moves.slice(0, s.atPly), s.move, ...s.reply])]);

export function findHoles(games: { sans: string[] }[], lines: OpeningLine[], all: OpeningLine[], color: "white" | "black"): Hole[] {
  const tree = branches(lines);
  const oppParity = color === "white" ? 1 : 0;
  const counts = new Map<string, number>();
  for (const g of games) {
    let live = tree;
    for (let i = 0; i < g.sans.length && live.length; i++) {
      const next = live.filter((b) => b[i] === g.sans[i]);
      // Stop once the tree has no move here: the line simply ended (not a hole)
      const open = live.filter((b) => b.length > i);
      if (!next.length) {
        if (i % 2 === oppParity && open.length) {
          const k = g.sans.slice(0, i + 1).join(" ");
          counts.set(k, (counts.get(k) ?? 0) + 1);
        }
        break;
      }
      live = next;
    }
  }
  return [...counts]
    .map(([k, count]) => {
      const sans = k.split(" ");
      const hit = all.find((l) => l.color === color && branches([l]).some((b) => b.length > sans.length && sans.every((s, i) => b[i] === s)));
      return { sans, count, answer: hit?.id };
    })
    .sort((a, b) => b.count - a.count);
}

/** Where a game leaves the repertoire: first ply whose move no branch has (undefined: the lines ended first).
 *  `lineId` is the line followed longest before that point. */
export function repertoireExit(sans: string[], lines: OpeningLine[]): { ply?: number; lineId?: string } {
  let live = lines.flatMap((l) => branchesOf(l).map((b) => ({ b, id: l.id })));
  for (let i = 0; i < sans.length && live.length; i++) {
    const next = live.filter((x) => x.b[i] === sans[i]);
    if (!next.length) return live.some((x) => x.b.length > i) ? { ply: i, lineId: live[0].id } : { lineId: live[0].id };
    live = next;
  }
  return { lineId: live[0]?.id };
}
const branchesOf = (l: OpeningLine) => branches([l]);
