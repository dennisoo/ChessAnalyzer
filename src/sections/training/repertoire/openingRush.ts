// Opening Rush: puzzle-shaped positions from repertoire lines, played by the Puzzle Sprint shell.
// Each position = [opponent's last move, trainee's next line move] from the position before the opponent's move.
import { Chess } from "chess.js";
import type { Puzzle } from "../puzzles";
import { ALL_LINES } from "../openingsFamily";
import type { Level } from "../courses/types";
import { choicesFor } from "./coachRepertoire";
import type { MyRepertoire } from "./advice";

/** rating = move number of the trainee's move, name = opening line name */
export type OpeningPos = Puzzle & { name: string; /** other repertoire answers to the same position */ accept: string[] };

export function openingPositions(mine: MyRepertoire, level: Level | "auto"): OpeningPos[] {
  let ids = Object.values(mine).flatMap((s) => s?.lineIds ?? []);
  if (!ids.length)
    ids = choicesFor(level === "auto" ? "intermediate" : level).flatMap((c) => [...c.lineIds, ...c.covers.map((x) => x.lineId)]);
  const byPos = new Map<string, OpeningPos>();
  for (const id of new Set(ids)) {
    const line = ALL_LINES.find((l) => l.id === id);
    if (!line) continue;
    const parity = line.color === "white" ? 0 : 1;
    // trainee moves from index `from` on (ply >= 2; sidelines only past the deviation)
    const add = (seq: string[], from: number, tag: string) => {
      const g = new Chess();
      const fens: string[] = [];
      const uci: string[] = [];
      try {
        for (const san of seq) {
          fens.push(g.fen());
          const m = g.move(san);
          uci.push(m.from + m.to + (m.promotion ?? ""));
        }
      } catch {}
      for (let i = Math.max(from, 2); i < uci.length; i++)
        if (i % 2 === parity) {
          const [fen, moves] = [fens[i - 1], [uci[i - 1], uci[i]]];
          const dup = byPos.get(fen + moves[0]);
          // lines of one repertoire can answer the same position differently: accept all of them
          if (!dup) byPos.set(fen + moves[0], { id: `${id}:${tag}:${i}`, fen, moves, rating: Math.ceil((i + 1) / 2), themes: [], name: line.name, accept: [] });
          else if (dup.moves[1] !== moves[1] && !dup.accept.includes(moves[1])) dup.accept.push(moves[1]);
        }
    };
    add(line.moves, 0, "m");
    line.sidelines.forEach((s, k) => add([...line.moves.slice(0, s.atPly), s.move, ...s.reply], s.atPly + 1, `s${k}`));
  }
  return [...byPos.values()];
}
