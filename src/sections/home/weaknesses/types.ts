// Contract between the weakness engine (features.ts / mine.ts) and the UI (weaknessesSection.tsx).
// Everything is derived from the analyses stored in the game database (IndexedDB "games").

import { MoveClassification } from "@/types/enums";
import { GamePhase } from "@/lib/engine/helpers/gamePhases";
import type { Cause } from "./causes";

export type Motif =
  | "mate"
  | "backRankMate"
  | "fork"
  | "pin"
  | "skewer"
  | "hangingPiece"
  | "other";

export type Structure =
  | "doubled"
  | "isolated"
  | "backward"
  | "passed" // the user has a passed pawn
  | "oppPassed" // the opponent has a passed pawn
  | "oppositeCastling";

export type EndgameType = "pawn" | "rook" | "minor" | "queen" | "mixed";
export type PieceType = "p" | "n" | "b" | "r" | "q" | "k";
export type TimeClass = "bullet" | "blitz" | "rapid" | "daily";

/** One move of the user (main account) */
export interface MoveFeature {
  ply: number;
  phase: GamePhase;
  cls?: MoveClassification;
  /** Win-% lost by this move from the mover's point of view, 0..100 */
  loss: number;
  /** Win-% of the mover before the move, 0..100 */
  winBefore: number;
  piece: PieceType;
  capture: boolean;
  check: boolean;
  /** Opponent's previous move was a capture */
  afterCapture: boolean;
  /** Opponent's previous move gave check */
  afterCheck: boolean;
  /** Remaining clock in seconds before the move, if the PGN has [%clk] */
  clock?: number;
  structures: Structure[];
  endgame?: EndgameType;
  /** For errors (loss >= 8): what the engine line shows. own error -> opponent's punishing reply; Miss -> the user's missed best move */
  motif?: Motif;
  /** Opponent's previous move lost >= 15 win-% and the user did not punish it (loss >= 10) */
  missedPunish?: boolean;
  /** Only for errors (loss >= 8): position before the move, played SAN, best SAN */
  fen?: string;
  san?: string;
  bestSan?: string;
  /** Set when the position held a clear, human-findable winning idea the user missed (see features.ts) */
  idea?: Idea;
  /** Seconds spent on the move (needs [%clk]) */
  think?: number;
  /** Only-move position: best line >= 10 win-% ahead of the second */
  critical?: boolean;
  /** Errors only (loss >= 8): which thinking step failed (causes.ts) */
  cause?: Cause;
}

/** A training position: one best move clearly ahead of the rest, and the stored engine line to play it out */
export interface Idea {
  /** Engine main line from the position before the user's move (UCI, user's move first) */
  pv: string[];
  /** A second, near-equivalent first move (UCI) that earns partial credit */
  alt?: string;
  /** Mover's win-% after the best move / after the move played in the game */
  win: number;
  winPlayed: number;
  /** Win-% gap between the near-best moves and the next move */
  gap: number;
  /** Forced mate in n (mover's view) */
  mate?: number;
}

export interface GameFeatures {
  dbId: number;
  /** Game date in ms (0 = unknown) */
  time: number;
  color: "white" | "black";
  /** 1 win, 0.5 draw, 0 loss */
  score: number;
  /** Ratings from the PGN headers (WhiteElo / BlackElo) */
  ownRating?: number;
  oppRating?: number;
  accuracy: number;
  timeClass: TimeClass;
  /** Base time in seconds from [TimeControl] (undefined for daily/unknown) */
  baseTime?: number;
  opening?: string;
  family?: string;
  eco?: string;
  /** First ply of the user that was not a book move (undefined: never left theory) */
  theoryExitPly?: number;
  /** Mover-perspective win-% right after leaving theory */
  winAtTheoryExit?: number;
  /** Who played the first non-book move: the user, or the opponent right before */
  exitBy?: "me" | "opp";
  /** Highest / lowest win-% of the user during the game */
  maxWin: number;
  minWin: number;
  /** SAN moves of the whole game (for trap detection / previews) */
  sans: string[];
  moves: MoveFeature[];
}

export type WeaknessCategory =
  | "phase"
  | "tactics"
  | "blunders"
  | "time"
  | "openings"
  | "traps"
  | "structure"
  | "endgame"
  | "conversion"
  | "defense"
  | "pieces"
  | "moveType"
  | "causes"
  | "behaviour"
  | "repeats";

export type Confidence = "low" | "medium" | "high";
export type Trend = "improving" | "worse" | "stable" | "unknown";

export interface WeaknessExample {
  dbId: number;
  ply: number;
  fen: string;
  color: "white" | "black";
  san?: string;
  bestSan?: string;
  loss: number;
}

export interface TrainLink {
  label: string;
  href: string;
  icon?: string;
}

export interface Weakness {
  id: string;
  category: WeaknessCategory;
  title: string;
  /** One plain sentence: what goes wrong, with the numbers */
  explanation: string;
  /** Coach advice, 1-2 sentences */
  advice: string;
  /** The headline metric, already formatted (e.g. "12%" or "0.8 / game") */
  metric: string;
  /** Same metric for comparison, formatted (e.g. "6% overall"), optional */
  baseline?: string;
  /** Numeric value of the metric, for progress snapshots (lower = better) */
  value: number;
  /** Expected points lost per game because of this weakness (ranking key) */
  impact: number;
  confidence: Confidence;
  /** Games / moves behind the finding */
  games: number;
  samples: number;
  trend: Trend;
  examples: WeaknessExample[];
  /** Opening family (openings and traps findings) */
  family?: string;
  /** First = primary "Train this" button */
  train: TrainLink[];
  /** Ranking key: impact shrunk by sample size (impact x n / (n + K)) */
  rank?: number;
  /** Titles of overlapping findings folded into this one ("also shows up as") */
  also?: string[];
  /** "Mostly moves 21-30, in blitz (2.1x your rapid rate), with < 5 s used" */
  when?: string;
  /** Causes of the finding's errors with a share >= 10 %, biggest first */
  why?: { cause: Cause; share: number }[];
  /** One concrete rule (habits.ts) */
  habit?: string;
  /** Worst error of the finding (examples are typical cases) */
  worst?: WeaknessExample;
}

export interface OpeningRow {
  family: string;
  color: "white" | "black";
  games: number;
  /** 0..100 */
  score: number;
  accuracy: number;
  /** Average ply where the user left theory */
  avgExitPly?: number;
  /** Average mover win-% right after leaving theory */
  avgWinAtExit?: number;
  href?: string;
}

export interface WeaknessReport {
  games: number;
  moves: number;
  avgAccuracy: number;
  /** 0..100 */
  score: number;
  /** Average win-% lost per own move */
  avgLoss: number;
  /** Sorted by impact (confidence-weighted), best first */
  weaknesses: Weakness[];
  strengths: { title: string; detail: string }[];
  openings: OpeningRow[];
  phaseLoss: Record<GamePhase, { moves: number; avgLoss: number; errorRate: number }>;
  /** All own errors by cause (W2), for the "by cause" bar */
  causes: Partial<Record<Cause, number>>;
  /** Repeated positions beyond the 2 shown as cards */
  repeats: Weakness[];
}
