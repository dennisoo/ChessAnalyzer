import { DEFAULT_ENGINE } from "@/constants";
import { CoachLine } from "@/lib/playCoach";
import { Color, EngineName, MoveClassification } from "@/types/enums";
import { CurrentPosition, LineEval, PositionEval } from "@/types/eval";
import { Chess } from "chess.js";
import { atom } from "jotai";

export type TimeKind = "untimed" | "bullet" | "blitz" | "rapid";
export const TIME_CONTROLS: {
  label: string;
  base: number;
  inc: number;
  kind: TimeKind;
}[] = [
  { label: "Untimed", base: 0, inc: 0, kind: "untimed" },
  { label: "1+0", base: 60, inc: 0, kind: "bullet" },
  { label: "3+2", base: 180, inc: 2, kind: "blitz" },
  { label: "5+0", base: 300, inc: 0, kind: "blitz" },
  { label: "10+0", base: 600, inc: 0, kind: "rapid" },
  { label: "15+10", base: 900, inc: 10, kind: "rapid" },
];

/** Levels 1-13 = estimated Elo; 14 = full-strength Stockfish without limits */
export const MAX_LEVEL_ELO = 3500;
export const LEVELS = [
  ...[400, 600, 800, 1000, 1200, 1400, 1600, 1800, 2000, 2200, 2400, 2600, 2800].map(
    (elo, i) => ({ level: i + 1, elo, label: `Level ${i + 1}` })
  ),
  { level: 14, elo: MAX_LEVEL_ELO, label: "Max" },
];
export const levelByNumber = (n: number) =>
  LEVELS.find((l) => l.level === n) ?? LEVELS[4];

/** training: eval bar, hints, move icons, teacher comments, takeback; normal: takeback; challenge: neither */
export type PlayMode = "training" | "normal" | "challenge";

/** How a game ended outside the board rules */
export interface PlayEnd {
  winner?: Color;
  reason: "resignation" | "timeout" | "agreement";
}

export const gameAtom = atom(new Chess());
export const gameDataAtom = atom<CurrentPosition>({});
export const playerColorAtom = atom<Color>(Color.White);
export const enginePlayNameAtom = atom<EngineName>(DEFAULT_ENGINE);
export const engineEloAtom = atom(1200);
export const playLevelAtom = atom(5);
export const playModeAtom = atom<PlayMode>("normal");
/** Training: full-strength evals of the game's positions, keyed by FEN */
export const trainingEvalsAtom = atom<Record<string, PositionEval>>({});
/** Training: rating of each move (index = ply - 1), undefined while unknown */
export const moveRatingsAtom = atom<(MoveClassification | undefined)[]>([]);
/** Training: hint shown on the board (from-square of the best move, then the move itself) */
export const hintAtom = atom<{ fen: string; uci: string; full: boolean } | undefined>(
  undefined
);
export const isGameInProgressAtom = atom(false);
export const timeControlAtom = atom(TIME_CONTROLS[0]);
/** Remaining time in ms per color */
export const clocksAtom = atom<Record<Color, number>>({ w: 0, b: 0 });
export const playEndAtom = atom<PlayEnd | undefined>(undefined);
export const coachLineAtom = atom<CoachLine | undefined>(undefined);
/** Coach's eval (white view) of the position after its last move */
export const playEvalAtom = atom<{ fen: string; line: LineEval } | undefined>(
  undefined
);
