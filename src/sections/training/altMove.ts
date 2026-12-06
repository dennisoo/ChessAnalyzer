import { Chess } from "chess.js";
import { getLineWinPercentage } from "@/lib/engine/helpers/winPercentage";
import { uciMoveParams } from "@/lib/chess";
import type { UciEngine } from "@/lib/engine/uciEngine";

// Partial credit is deliberately strict ("when in doubt, none"): all thresholds live here.
/** Max win% the user's move may lose vs. the best move */
export const ALT_MAX_LOSS = 2;
/** Max win% gap best vs 2nd-best line, else the best move is (nearly) the only good one */
export const ALT_MAX_GAP = 3;
const DEPTH = 12;
const TIMEOUT_MS = 4000;

const timeout = <T,>(p: Promise<T>) =>
  Promise.race([p, new Promise<never>((_, rej) => setTimeout(() => rej(new Error("timeout")), TIMEOUT_MS))]);

/**
 * True if `uci` is an equally good alternative to `best` in `fen`: the best move is not forcing
 * (no mate, capture, check, promotion), several moves are about as good, and `uci` loses <= ALT_MAX_LOSS win%.
 */
export async function isAcceptableAlternative(
  engine: UciEngine,
  fen: string,
  best: string,
  uci: string
): Promise<boolean> {
  try {
    const white = fen.split(" ")[1] === "w";
    const me = (w: number) => (white ? w : 100 - w); // lines are white-perspective
    const g = new Chess(fen);
    const bm = g.move(uciMoveParams(best));
    if (bm.captured || bm.promotion || /[+#]/.test(bm.san)) return false;
    const before = await timeout(engine.evaluatePositionWithUpdate({ fen, depth: DEPTH, multiPv: 2 }));
    const [l1, l2] = before.lines;
    if (!l2 || l1.mate !== undefined || l2.mate !== undefined || l1.pv[0] !== best) return false;
    const w1 = me(getLineWinPercentage(l1));
    if (w1 - me(getLineWinPercentage(l2)) > ALT_MAX_GAP) return false;
    const after = new Chess(fen);
    after.move(uciMoveParams(uci));
    if (after.isGameOver()) return false;
    const a = await timeout(engine.evaluatePositionWithUpdate({ fen: after.fen(), depth: DEPTH, multiPv: 2 }));
    if (!a.lines[0]) return false;
    // also covers hanging material / walking into mate (win% collapses)
    return w1 - me(getLineWinPercentage(a.lines[0])) <= ALT_MAX_LOSS;
  } catch {
    return false;
  }
}
