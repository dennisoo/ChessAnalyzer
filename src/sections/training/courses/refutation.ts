// The opponent's answer to a wrong move in a lesson: one native Stockfish shared by all steps, a short search,
// and a one-line plain-words explanation in evaluations (never win %).

import { Chess } from "chess.js";
import { uciMoveParams } from "@/lib/chess";
import { StockfishNative } from "@/lib/engine/stockfishNative";
import type { UciEngine } from "@/lib/engine/uciEngine";
import { MAT_WORD, materialGain } from "../explainIdea";
import { evalWord, fmtEval, moverView } from "../ideaRules";

export interface Refutation {
  /** Opponent reply (UCI) */
  uci: string;
  san: string;
  /** One line for the coach, e.g. "After Rd7? Black plays Rc1+ and mates in 2." */
  text: string;
}

/** How long the refutation stays on the board before both moves are taken back */
export const REFUTE_SHOW_MS = 1800;
/** Arrow colour of the refutation */
export const REFUTE_COLOR = "rgba(250,65,45,0.85)";

/**
 * Text for the reply `pv[0]` in `fenAfter` (the position after the user's wrong move, opponent to move).
 * `line` is the engine line (White's view) of that position. A "?" only when it really loses material or gets mated.
 */
export function refutationText(fenAfter: string, wrongSan: string, pv: string[], line: { cp?: number; mate?: number }): Refutation | undefined {
  const g = new Chess(fenAfter);
  let reply;
  try {
    reply = g.move(uciMoveParams(pv[0]));
  } catch {
    return undefined;
  }
  const opp = reply.color === "w" ? "White" : "Black";
  const you = moverView(line, reply.color === "b"); // the user's side is the one not replying
  const head = (q: boolean) => `After ${wrongSan}${q ? "?" : ","} ${opp}`;
  let text: string;
  if (you.mate !== undefined && you.mate < 0)
    text = g.isCheckmate() ? `${head(true)} plays ${reply.san}, checkmate.` : `${head(true)} plays ${reply.san} and mates in ${-you.mate}.`;
  else if (you.mate !== undefined)
    text = `${head(false)} answers ${reply.san}: you still mate in ${you.mate}.`;
  else {
    // A one-move line ends before the recapture, so it says nothing about material
    const gain = pv.length >= 2 ? materialGain(fenAfter, pv) : 0;
    text =
      gain >= 1
        ? `${head(true)} plays ${reply.san} and wins ${MAT_WORD(gain)} (${fmtEval(you.cp)}).`
        : `${head(false)} answers ${reply.san}: ${evalWord(you.cp)} for you (${fmtEval(you.cp)}).`;
  }
  return { uci: pv[0], san: reply.san, text };
}

let shared: Promise<UciEngine> | undefined;
// Engine process is ~150-200 MB: stop it once no request has run for a minute
const IDLE_MS = 60_000;
let busy = 0;
let idleTimer: ReturnType<typeof setTimeout> | undefined;

/** Best reply to the wrong move, or undefined (no desktop engine, game over, slow engine): callers then just take the move back */
export async function findRefutation(fenAfter: string, wrongSan: string, ms = 300): Promise<Refutation | undefined> {
  if (!StockfishNative.isSupported() || new Chess(fenAfter).isGameOver()) return undefined;
  busy++;
  clearTimeout(idleTimer);
  try {
    // only a failed start is retried later; a slow search keeps the (single) engine process
    shared ??= StockfishNative.create().catch((e) => {
      shared = undefined;
      throw e;
    });
    const engine = await shared;
    const { move, lines } = await Promise.race([
      engine.getCoachMove(fenAfter, 3200, ms),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error("refutation timeout")), 4000)),
    ]);
    if (!move) return undefined;
    const line = lines[0] ?? {};
    return refutationText(fenAfter, wrongSan, line.pv?.[0] === move ? line.pv : [move], line);
  } catch {
    return undefined;
  } finally {
    if (--busy === 0)
      idleTimer = setTimeout(() => {
        const idle = shared;
        shared = undefined;
        idle?.then((e) => e.shutdown()).catch(() => undefined);
      }, IDLE_MS);
  }
}
