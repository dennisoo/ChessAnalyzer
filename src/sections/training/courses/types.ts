// Course data (pure data, own text). Positions are FENs checked with chess.js by scripts/check-courses.mjs;
// play-out lines and puzzle positions come from scripts/build-courses.mjs -> positions.generated.json.

export type Level = "beginner" | "intermediate" | "advanced";

/** Arrows from -> to, e.g. ["g5", "f7"]; optional color */
export type ArrowPair = [string, string] | [string, string, string];

export type CourseStep =
  /** Teaching diagram; squares / routes ("d2-f1") named in the text are marked on the board. `line` (SAN) is played with Back/Next. */
  | { kind: "explain"; title: string; text: string; fen: string; line?: string[]; arrows?: ArrowPair[]; attackers?: string[]; defenders?: string[]; orientation?: "white" | "black" }
  /** User plays the key move with the text visible; not scored. `then`: rest of the idea after `solution` (SAN, opponent reply first, then user move, ...), every user move must be played.
   * `also`: other first moves that count as correct (only for one-move steps, or plan moves with `offPlan`). `wrong`: SAN -> coach reply for a typical wrong first move */
  | { kind: "guided"; title: string; text: string; fen: string; solution: string; then?: string[]; also?: string[]; wrong?: Record<string, string>;
      /** Plan drill: `also` lists the other plan moves (any of them counts if not bad, not only the engine's best); this is the coach line for any other move */
      offPlan?: string }
  /** Fixed Lichess puzzle, resolved from positions.generated.json (fen + moves, first move = opponent's setup move) */
  | { kind: "puzzle"; id: string; hint?: string }
  /** Authored position: find `solution` (SAN), then keep the edge for `moves` user moves (default 2) against the engine */
  | { kind: "playout"; key: string; fen: string; solution: string; text: string; hint?: string; moves?: number }
  /** Plan question with three options */
  | { kind: "choice"; text: string; fen: string; options: [string, string, string]; correct: 0 | 1 | 2; why: string };

export type ScoredKind = "puzzle" | "playout" | "choice";
export const isScored = (s: CourseStep) => s.kind === "puzzle" || s.kind === "playout" || s.kind === "choice";

export interface Lesson {
  id: string;
  level: Level;
  title: string;
  tagline: string;
  /** Lichess themes for "Practice more" */
  themes: string[];
  /** Weakness id prefixes from home/weaknesses/mine.ts, e.g. "miss-fork", "struct-isolated" */
  weaknessIds: string[];
  /** Related opening family (structure lessons) */
  family?: string;
  /** Extra summary links, e.g. { label: "Mate lessons", href: "/training?mode=mates" } */
  links?: { label: string; href: string }[];
  steps: CourseStep[];
  remember: string[];
}

/** scripts/build-courses.mjs output */
export interface GeneratedPositions {
  /** play-out key -> engine line from the authored position (pv in UCI, White-independent mover's view) */
  positions: Record<string, { fen: string; pv: string[]; alt?: string; win: number; gap: number; mate?: number }>;
  /** Lichess puzzle id -> position (moves in UCI, first = setup move) */
  puzzles: Record<string, { fen: string; moves: string[]; rating: number; themes: string[] }>;
}
