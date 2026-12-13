import { Chess } from "chess.js";
import { getLineWinPercentage } from "@/lib/engine/helpers/winPercentage";
import { uciMoveParams } from "@/lib/chess";
import type { UciEngine } from "@/lib/engine/uciEngine";
import type { LineEval } from "@/types/eval";

/** Alternativen bis so viele Bauerneinheiten schlechter als der beste Zug */
const TOLERANCE_CP = 30;
/** A mate against the mover may be this many moves shorter than the best line's */
const MATE_SLACK = 2;

// Linien-cp/mate sind aus Weiß-Sicht gespeichert; "besser" für Schwarz = kleiner.
export const sameEval = (best: LineEval, other: LineEval, whiteToMove: boolean): boolean => {
  const s = whiteToMove ? 1 : -1;
  if (other.mate !== undefined) {
    const m = other.mate * s;
    if (m > 0) return best.mate === undefined || best.mate * s > 0;
    // being mated is only "the same" if the best line is mated too and not much sooner
    return best.mate !== undefined && best.mate * s < 0 && -m >= -best.mate * s - MATE_SLACK;
  }
  if (best.mate !== undefined) return false;
  if (best.cp === undefined || other.cp === undefined) return false;
  const loss = whiteToMove ? best.cp - other.cp : other.cp - best.cp;
  return loss <= TOLERANCE_CP;
};

export const getAcceptableMoves = (bestMove: string, lines: LineEval[], whiteToMove: boolean): string[] => {
  const best = lines.find((l) => l.pv?.[0] === bestMove);
  const out = [bestMove];
  if (!best) return out;
  for (const l of lines) {
    const m = l.pv?.[0];
    if (m && !out.includes(m) && sameEval(best, l, whiteToMove)) out.push(m);
  }
  return out;
};

// Partial credit is deliberately strict ("when in doubt, none"): all thresholds live here.
/** Max win% the user's move may lose vs. the best move */
export const ALT_MAX_LOSS = 2;
/** Max win% gap best vs 2nd-best line, else the best move is (nearly) the only good one */
export const ALT_MAX_GAP = 3;
/** Max centipawns lost: win% is flat in won positions, so it alone lets a rook blunder through */
export const ALT_MAX_CP = 150;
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
    const al = a.lines[0];
    // win% covers walking into mate; the cp cap covers hanging material in already decided positions
    const cpLoss = al.mate === undefined && al.cp !== undefined && l1.cp !== undefined ? (white ? l1.cp - al.cp : al.cp - l1.cp) : 0;
    return w1 - me(getLineWinPercentage(al)) <= ALT_MAX_LOSS && cpLoss <= ALT_MAX_CP;
  } catch {
    return false;
  }
}
