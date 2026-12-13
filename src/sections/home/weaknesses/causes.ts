// Why an error happened (which thinking step failed), from the position before the move, the move and the
// opponent's best reply line stored in the analysis. Pure chess.js, never throws. Heuristics on one engine
// line: only shown as shares over many errors, never as a verdict on a single move.

import { Chess } from "chess.js";
import type { Move, Square } from "chess.js";

export type Cause = "missedWin" | "ignoredThreat" | "hung" | "greedy" | "unsoundSac" | "allowedMate" | "quiet" | "other";

const VAL: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const material = (g: Chess, c: "w" | "b") => g.board().flat().reduce((s, p) => s + (p ? (p.color === c ? 1 : -1) * VAL[p.type] : 0), 0);

/** Same position with the other side to move (to ask "what did they already attack?") */
const flipped = (fen: string) => {
  const p = fen.split(" ");
  p[1] = p[1] === "w" ? "b" : "w";
  p[3] = "-";
  return new Chess(p.join(" "), { skipValidation: true });
};

const play = (g: Chess, uci: string): Move => g.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || undefined });

export interface CauseInput {
  /** Position before the user's move */
  fen: string;
  /** The user's move (SAN) */
  san: string;
  /** Opponent's best line after the move (UCI), from the stored analysis of the next position */
  reply?: string[];
  /** Mate in n for the opponent after the move (> 0 = the opponent mates) */
  oppMate?: number;
  /** Classification Miss or a missed punish */
  missed?: boolean;
}

export function causeOf({ fen, san, reply = [], oppMate, missed }: CauseInput): Cause {
  try {
    if (missed) return "missedWin";
    const g = new Chess(fen);
    const me = g.turn();
    const start = material(g, me);
    const m = g.move(san);
    const after = g.fen();
    // Material for the user over the move + 4 plies of the reply line (an even horizon ends after the user's recapture)
    let net = 0;
    let r0: Move | undefined;
    try {
      const t = new Chess(after);
      reply.slice(0, 4).forEach((u, i) => {
        const x = play(t, u);
        if (i === 0) r0 = x;
      });
      net = material(t, me) - start;
    } catch {
      net = material(g, me) - start;
    }
    const mated = oppMate !== undefined && oppMate > 0;

    // a mate in 1 that happens to capture is still the mate, not "a threat" or "hanging"
    if (r0?.captured && net < 0 && !(mated && oppMate === 1 && !m.captured)) {
      const s = r0.to as Square;
      const before = new Chess(fen);
      const victim = before.get(s);
      // The capture was already on in P: same piece on s, attacked by the same enemy piece, and that capture
      // already won something (s undefended, or attacked by a cheaper piece)
      const capturer = before.get(r0.from as Square);
      if (
        victim && capturer && victim.color === me && s !== m.from &&
        (!before.isAttacked(s, me) || VAL[capturer.type] < VAL[victim.type]) &&
        flipped(fen).moves({ square: r0.from as Square, verbose: true }).some((x) => x.to === s)
      )
        return "ignoredThreat";
      if (!m.captured) {
        const leftAlone = before.attackers(s, me).includes(m.from as Square) && !new Chess(after).isAttacked(s, me);
        if (s === m.to || leftAlone) return "hung";
      }
    }
    // A checking move that loses material is read as a sacrifice; a plain capture that loses it as greed
    if (m.san.includes("+") && net <= -2) return "unsoundSac";
    if (m.captured && (net < 0 || (mated && oppMate! <= 5))) return "greedy";
    if (mated) return "allowedMate";
    // No material changes hands (no capture or promotion) in the first 4 plies of the reply line
    const q = new Chess(after);
    const quiet = reply.slice(0, 4).every((u) => {
      const x = play(q, u);
      return !x.captured && !x.promotion;
    });
    if (quiet && reply.length > 0) return "quiet";
    return "other";
  } catch {
    return "other";
  }
}

export const CAUSE_LABEL: Record<Cause, string> = {
  missedWin: "You had a winning shot",
  ignoredThreat: "The threat was already there",
  hung: "You left it hanging",
  greedy: "The capture was poisoned",
  unsoundSac: "The sacrifice did not work",
  allowedMate: "You missed their mating idea",
  quiet: "A positional slip: the plan, not a tactic",
  other: "Other",
};
