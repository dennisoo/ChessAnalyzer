// Rules for "Fix your mistakes" training positions, shared by the selection (weaknesses/features.ts)
// and the trainer (fixMode.tsx). Deliberately strict: when in doubt, no partial credit and no position.
// Import-light (no "@/" imports) so ideaRules.check.mjs can run it with plain node.

/** Near-equivalent move: at most this much worse than the best one, in win-% AND in centipawns */
export const NEAR_WIN = 2;
export const NEAR_CP = 60;
/** The near-best moves must be this much (win-%) ahead of every other move */
export const IDEA_GAP = 12;
/** The idea must leave the mover at least this well off (win-%) ... */
export const IDEA_MIN_WIN = 65;
/** ... and be worth at least this much more than the move played in the game */
export const IDEA_MIN_GAIN = 15;
/** Forced mates longer than this are not human-findable training material */
export const IDEA_MAX_MATE = 5;

export interface Line {
  pv: string[];
  cp?: number;
  mate?: number;
  multiPv: number;
}

export interface View {
  win: number;
  cp: number;
  /** Mate in n from the mover's view (negative: gets mated) */
  mate?: number;
}

// Same curve as lib/engine/helpers/winPercentage.ts (Lichess), inlined to keep this file import-free
const winFromCp = (cp: number) => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * Math.max(-1000, Math.min(1000, cp)))) - 1);

/** Stored lines are White's view; this is the mover's view */
export const moverView = (l: { cp?: number; mate?: number }, white: boolean): View => {
  const s = white ? 1 : -1;
  if (l.mate !== undefined) return { win: l.mate * s > 0 ? 100 : 0, cp: l.mate * s > 0 ? 10000 : -10000, mate: l.mate * s };
  const cp = (l.cp ?? 0) * s;
  return { win: winFromCp(cp), cp };
};

/** Is `other` (a move's result) near-equivalent to `best`? Missing a forced mate never is (unless still mating quickly). */
export const isNear = (best: View, other: View): boolean => {
  if (best.mate !== undefined && best.mate > 0) return other.mate !== undefined && other.mate > 0 && other.mate <= best.mate + 2;
  if (other.mate !== undefined) return other.mate > 0;
  return best.win - other.win <= NEAR_WIN && best.cp - other.cp <= NEAR_CP;
};

/**
 * Play-out moves (after the key move): any move that stays clearly winning counts. Rejected only when it
 * throws away a clear part of the advantage (IDEA_GAP win-%) or no longer leaves the mover well off.
 */
export const keepsWin = (best: View, other: View): boolean => {
  if (isNear(best, other)) return true;
  if (other.mate !== undefined) return other.mate > 0;
  return other.win >= IDEA_MIN_WIN && best.win - other.win < IDEA_GAP;
};

/** Lesson play-outs: like keepsWin without the "well off" floor, so holding / defensive positions work too */
export const keepsEdge = (best: View, other: View): boolean =>
  isNear(best, other) || (other.mate !== undefined ? other.mate > 0 : best.win - other.win < IDEA_GAP);

/** Centipawns back from a win-% of the same curve (exact inside +-1000 cp, the curve's clamp) */
export const cpFromWin = (win: number) => {
  const s = Math.min(0.9999, Math.max(0.0001, win / 100));
  return Math.max(-1000, Math.min(1000, Math.log(s / (1 - s)) / 0.00368208));
};

/** "+1.2", "-0.4", "0.0"; the clamp shows as "+10" */
export const fmtEval = (cp: number) => {
  const p = Math.round(Math.max(-1000, Math.min(1000, cp)) / 10) / 10;
  return p > 0 ? `+${p.toFixed(1)}` : p.toFixed(1);
};

/** Mover's view in words */
export const evalWord = (cp: number) =>
  cp >= 300 ? "winning" : cp >= 150 ? "a clear advantage" : cp >= 50 ? "a small edge" : cp > -50 ? "roughly equal" : cp > -150 ? "slightly worse" : cp > -300 ? "clearly worse" : "losing";

export interface IdeaPick {
  pv: string[];
  alt?: string;
  win: number;
  winPlayed: number;
  gap: number;
  mate?: number;
}

/**
 * A position is a training position when at most two moves are near-best, every other move is clearly worse
 * (IDEA_GAP, or the best move mates and the rest do not), the best move leaves the mover well off and it was
 * worth much more than the move played. Needs multi-PV lines (>= 2) to judge the gap.
 */
export const findIdea = (lines: Line[] | undefined, white: boolean, winPlayed: number): IdeaPick | undefined => {
  const ls = (lines ?? []).filter((l) => l.pv?.length && (l.cp !== undefined || l.mate !== undefined)).sort((a, b) => a.multiPv - b.multiPv);
  if (ls.length < 2) return undefined;
  const v = ls.map((l) => moverView(l, white));
  const best = v[0];
  const mate = best.mate !== undefined && best.mate > 0 ? best.mate : undefined;
  if (mate !== undefined && mate > IDEA_MAX_MATE) return undefined;
  if (mate === undefined && best.win < IDEA_MIN_WIN) return undefined;
  if (best.win - winPlayed < IDEA_MIN_GAIN) return undefined;
  let near = 1;
  while (near < v.length && isNear(best, v[near])) near++;
  if (near > 2 || near === v.length) return undefined; // no visible gap to the rest
  const next = v[near];
  const gap = best.win - next.win;
  if (gap < IDEA_GAP && !(mate !== undefined && !(next.mate! > 0))) return undefined;
  return { pv: ls[0].pv.slice(0, 9), alt: near === 2 ? ls[1].pv[0] : undefined, win: best.win, winPlayed, gap, mate };
};
