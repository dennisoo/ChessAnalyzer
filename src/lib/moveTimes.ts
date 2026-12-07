import { Chess } from "chess.js";

/** Remaining clock in ms from a PGN comment like "[%clk 0:02:58.8]" */
export const getClockMs = (comment: string | undefined) => {
  const match = comment?.match(/\[%clk (\d+):(\d+):(\d+)(?:\.(\d*))?\]/);
  if (!match) return undefined;
  const [, h, m, sec, frac] = match;
  return ((+h * 60 + +m) * 60 + +sec) * 1000 + (frac ? Math.round(parseFloat(`0.${frac}`) * 1000) : 0);
};

/**
 * Time spent on each move in ms (index = ply, 0 = first move), from the [%clk] comments:
 * own clock before the move minus after it, plus the increment. A side's first move is
 * measured against the start time from the TimeControl header.
 * Empty for games without clocks and for daily games ("1/86400": days per move, not a clock).
 */
export const getMoveTimes = (game: Chess): (number | undefined)[] => {
  const tc = game.getHeaders().TimeControl ?? "";
  if (!tc || tc.includes("/")) return [];
  const [base, inc] = tc.split("+").map(Number);
  const incMs = (inc || 0) * 1000;

  const clockByFen = new Map(game.getComments().map(({ fen, comment }) => [fen, getClockMs(comment)]));
  const history = game.history({ verbose: true });
  const clocks = history.map((m) => clockByFen.get(m.after));
  if (!clocks.some((c) => c !== undefined)) return [];

  const last: Record<"w" | "b", number | undefined> = {
    w: base > 0 ? base * 1000 : undefined,
    b: base > 0 ? base * 1000 : undefined,
  };
  return history.map((m, i) => {
    const before = last[m.color];
    const after = clocks[i];
    last[m.color] = after;
    if (before === undefined || after === undefined) return undefined;
    return Math.max(0, before - after + incMs);
  });
};

/** "3.4s", "12s", "1:05"; whole seconds (Lichess clocks) without decimals: "3s" */
export const formatMoveTime = (ms: number) => {
  const s = ms / 1000;
  if (s < 10) return ms % 1000 ? `${s.toFixed(1)}s` : `${s}s`;
  if (s < 60) return `${Math.round(s)}s`;
  const total = Math.round(s);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

/**
 * Remaining clock of both players after each ply (index 0 = start position), from [%clk].
 * A side's clock carries over while the other side moves. Empty when getMoveTimes is.
 */
export const getClockLine = (game: Chess): { moveNb: number; w?: number; b?: number }[] => {
  if (!getMoveTimes(game).length) return [];
  const base = Number((game.getHeaders().TimeControl ?? "").split("+")[0]);
  const clockByFen = new Map(game.getComments().map(({ fen, comment }) => [fen, getClockMs(comment)]));
  let w = base > 0 ? base * 1000 : undefined;
  let b = w;
  const line = [{ moveNb: 0, w, b }];
  game.history({ verbose: true }).forEach((m, i) => {
    const clock = clockByFen.get(m.after);
    if (m.color === "w") w = clock ?? w;
    else b = clock ?? b;
    line.push({ moveNb: i + 1, w, b });
  });
  return line;
};
