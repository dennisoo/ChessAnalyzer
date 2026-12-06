// Weakness mining: GameFeatures[] -> WeaknessReport. Pure (no IDB / React).
// One pass over all own moves groups them into categories; every detector then compares its
// category against the user's overall average. impact = expected points lost per game.
// Ranking key: impact shrunk by sample size (impact x n / (n + K)); findings whose errors are mostly another
// higher-ranked finding's errors are folded into it ("also shows up as").

import { FAMILIES, familySide, familySlug } from "@/sections/training/openingsFamily";
import type { FallenTrap } from "./traps";
import { ENDGAME_LABELS, STRUCTURE_LABELS } from "./structure";
import type { Cause } from "./causes";
import { habitOf } from "./habits";
import type {
  Confidence,
  GameFeatures,
  Motif,
  MoveFeature,
  OpeningRow,
  Trend,
  TrainLink,
  Weakness,
  WeaknessCategory,
  WeaknessExample,
  WeaknessReport,
} from "./types";

/** Same threshold as features.ts (kept local so this file stays import-light) */
export const ERR = 8;
/** Candidate examples kept per finding (games are walked newest first, so these are the newest) */
const MAX_CANDS = 300;
/** Shrink constants: moves for categories, events for event findings, games for game-level findings */
const K_MOVES = 40;
const K_EVENTS = 4;
const K_GAMES = 6;
/** A finding is folded into a higher-ranked one when at least this share of its errors are also that one's */
const FOLD_OVERLAP = 0.5;
/** Within this rank ratio a specific finding wins over a broad one it overlaps with */
const SPECIFIC_WINS = 0.8;
/** Games less than this far apart belong to one session */
const SESSION_GAP = 30 * 60 * 1000;
/** A category must be worse than average by at least this much win-% per move (and 10% relative) */
const MIN_EXCESS = 0.5;
const PHASES = ["opening", "middlegame", "endgame"] as const;
const BROAD = new Set<WeaknessCategory>(["phase", "pieces", "moveType"]);
const LENS = (w: Weakness) => w.category === "behaviour" || w.id === "rushed";
const GAME_LEVEL = new Set<WeaknessCategory>(["openings", "traps", "conversion"]);
const EVENT_LEVEL = new Set<WeaknessCategory>(["tactics", "blunders", "causes", "repeats"]);

const f0 = (x: number) => x.toFixed(0);
const f1 = (x: number) => x.toFixed(1);
const f2 = (x: number) => x.toFixed(2);
const mean = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0);

interface Cand {
  dbId: number;
  /** Game date */
  t: number;
  color: "white" | "black";
  m: MoveFeature;
}

interface Acc {
  m: number;
  loss: number;
  err: number;
  games: number;
  last: number;
  /** older / newer half: count and loss sum */
  om: number;
  ol: number;
  nm: number;
  nl: number;
  cands: Cand[];
  /** Error moves ("dbId:ply") for overlap folding */
  errs: Set<string>;
}

const newAcc = (): Acc => ({ m: 0, loss: 0, err: 0, games: 0, last: -1, om: 0, ol: 0, nm: 0, nl: 0, cands: [], errs: new Set() });

const pushCand = (arr: Cand[], c: Cand) => {
  if (arr.length < MAX_CANDS) arr.push(c);
};

const toExample = (c: Cand): WeaknessExample => ({
  dbId: c.dbId,
  ply: c.m.ply,
  fen: c.m.fen!,
  color: c.color,
  san: c.m.san,
  bestSan: c.m.bestSan,
  loss: c.m.loss,
});

/**
 * Up to 8 typical cases (trimmed to 3 after ranking, see dedupeExamples): positions still playable (25-90 % win
 * before the move), closest to the median loss, distinct games first, newest first on ties.
 */
const pickExamples = (cands: Cand[]): WeaknessExample[] => {
  const all = cands.filter((c) => c.m.fen);
  const playable = all.filter((c) => c.m.winBefore >= 25 && c.m.winBefore <= 90);
  const pool = playable.length >= 3 ? playable : all;
  const losses = pool.map((c) => c.m.loss).sort((a, b) => a - b);
  const med = losses[Math.floor(losses.length / 2)] ?? 0;
  const sorted = [...pool].sort((a, b) => Math.round(Math.abs(a.m.loss - med)) - Math.round(Math.abs(b.m.loss - med)) || b.t - a.t);
  const out: Cand[] = [];
  const used = new Set<number>();
  for (const c of sorted) if (out.length < 8 && !used.has(c.dbId)) (out.push(c), used.add(c.dbId));
  for (const c of sorted) if (out.length < 8 && !out.includes(c)) out.push(c);
  return out.map(toExample);
};
const worstOf = (cands: Cand[]): WeaknessExample | undefined => {
  const c = cands.filter((x) => x.m.fen).sort((a, b) => b.m.loss - a.m.loss)[0];
  return c && toExample(c);
};

/** 3 examples per weakness; positions already shown for a higher-ranked weakness are skipped when possible */
const dedupeExamples = (ws: Weakness[]) => {
  const shown = new Set<string>();
  const key = (e: WeaknessExample) => `${e.dbId}:${e.ply}`;
  for (const w of ws) {
    const fresh = w.examples.filter((e) => !shown.has(key(e)));
    w.examples = [...fresh, ...w.examples.filter((e) => shown.has(key(e)))].slice(0, 3);
    w.examples.forEach((e) => shown.add(key(e)));
  }
};

const conf = (games: number, samples: number): Confidence =>
  games >= 15 && samples >= 60 ? "high" : games >= 6 && samples >= 25 ? "medium" : "low";
/** Event detectors (few events by nature): judged on the size of the whole data set and the event count */
const confEvents = (totalGames: number, events: number): Confidence =>
  totalGames >= 15 && events >= 6 ? "high" : totalGames >= 6 && events >= 3 ? "medium" : "low";

/**
 * Trend of an excess/rate measure between the older and the newer half of the games (lower = better).
 * Clearly lower = improving: at least `absMin` and 30% of the older value. Needs a value on both sides.
 */
const trendOf = (oldV: number | undefined, newV: number | undefined, absMin: number): Trend => {
  if (oldV === undefined || newV === undefined) return "unknown";
  const d = Math.max(absMin, 0.3 * Math.abs(oldV));
  return newV <= oldV - d ? "improving" : newV >= oldV + d ? "worse" : "stable";
};

const link = (label: string, href: string): TrainLink => ({ label, href });
const MISTAKES = link("Fix your mistakes", "/training?mode=mistakes");
const FIND_OPENING = link("Find a better opening", "/training?mode=openings");
const theme = (label: string, t: string) => link(label, `/training?mode=puzzles&theme=${t}`);

// ---------------------------------------------------------------- category metadata

interface Meta {
  cat: WeaknessCategory;
  id: string;
  title: string;
  /** "per <this>" in the explanation */
  per: string;
  advice: string;
  train: TrainLink[];
  /** For strengths: short name */
  name: string;
  minMoves: number;
  minGames: number;
}

const PIECE_NAME: Record<string, string> = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" };

const metaOf = (key: string): Meta | undefined => {
  const [kind, v] = key.split(":");
  const std = { minMoves: 25, minGames: 5 };
  switch (kind) {
    case "phase": {
      const t = { opening: "Opening", middlegame: "Middlegame", endgame: "Endgame" }[v]!;
      return {
        cat: "phase", id: `phase-${v}`, title: `${t} play`, per: `${v} move`, name: `${t} play`, minMoves: 30, minGames: 1,
        advice: {
          opening: "Pick one reply to 1.e4 and 1.d4 (and one opening as White) and drill them until the first ten moves are automatic. Leave the book only when you know the idea behind the next move.",
          middlegame: "Before each move ask what your opponent just threatened and which of your pieces are undefended. A ten-second blunder check beats a clever plan.",
          endgame: "Learn the core endgame ideas (king activity, opposition, rook behind the passed pawn) and replay equal endgames against the engine until they feel routine.",
        }[v]!,
        train: [theme(`${t} puzzles`, v), MISTAKES],
      };
    }
    case "piece":
      return {
        cat: "pieces", id: `piece-${v}`, title: `Moves with the ${PIECE_NAME[v]}`, per: `${PIECE_NAME[v]} move`, name: `${PIECE_NAME[v]} play`, ...std,
        advice: `Before you move your ${PIECE_NAME[v]}, check what it currently protects and what it leaves undefended. Review your recent ${PIECE_NAME[v]} mistakes to find the pattern.`,
        train: [MISTAKES],
      };
    case "mt": {
      const d = {
        capture: ["Captures", "capturing move", "Before you capture, count attackers and defenders on the square and ask what the captured piece was holding together.", [MISTAKES, theme("Hanging piece puzzles", "hangingPiece")]],
        check: ["Checks", "move that gives check", "Play a check only if you know what you do after the king moves. Checks that lead nowhere hand your opponent a free tempo.", [MISTAKES, theme("Mate puzzles", "mate")]],
        quiet: ["Quiet moves", "quiet move", "Quiet moves go wrong when you skip the threat check. Ask what your opponent's last move changed before you play on.", [MISTAKES]],
      }[v]! as [string, string, string, TrainLink[]];
      return { cat: "moveType", id: `mt-${v}`, title: d[0], per: d[1], name: d[0].toLowerCase(), advice: d[2], train: d[3], ...std };
    }
    case "struct": {
      const s = v as keyof typeof STRUCTURE_LABELS;
      const adv: Record<string, string> = {
        doubled: "With doubled pawns, trade the weak pawn or use the open file it gave you. Avoid passive defence of the extra pawn.",
        isolated: "Isolated pawns need active pieces: keep them on, blockade squares in front of the pawn, and avoid endgames where it becomes a target.",
        backward: "A backward pawn is a target on a half-open file. Prepare the break that frees it, or trade the attacking pieces.",
        passed: "Push your passed pawn only with support: bring the king and rooks behind it, and watch for blockading pieces.",
        oppPassed: "Blockade the opponent's passed pawn with a minor piece and attack it from the side; do not let your pieces drift away from it.",
        oppositeCastling: "With opposite-side castling it is a pawn race: count tempi, open lines against the enemy king first and do not waste moves on defence.",
      };
      const th: Record<string, TrainLink> = {
        passed: theme("Advanced pawn puzzles", "advancedPawn"),
        oppositeCastling: theme("Kingside attack puzzles", "kingsideAttack"),
      };
      return {
        cat: "structure", id: `struct-${v}`, title: STRUCTURE_LABELS[s], per: `move with this structure (${STRUCTURE_LABELS[s].toLowerCase()})`,
        name: STRUCTURE_LABELS[s].toLowerCase(), advice: adv[v],
        train: [link("Structure puzzles", `/training?mode=puzzles&structure=${v}`), ...(th[v] ? [th[v]] : []), MISTAKES], ...std,
      };
    }
    case "endgame": {
      const lbl = ENDGAME_LABELS[v as keyof typeof ENDGAME_LABELS];
      const themes: Record<string, TrainLink[]> = {
        pawn: [theme("Pawn endgame puzzles", "pawnEndgame")],
        rook: [theme("Rook endgame puzzles", "rookEndgame")],
        minor: [theme("Bishop endgame puzzles", "bishopEndgame"), theme("Knight endgame puzzles", "knightEndgame")],
        queen: [theme("Queen endgame puzzles", "queenEndgame")],
        mixed: [theme("Endgame puzzles", "endgame")],
      };
      const adv: Record<string, string> = {
        pawn: "Pawn endgames are pure calculation: learn the opposition and the square rule, and count every tempo before pushing.",
        rook: "Keep your rook active and behind passed pawns, cut off the enemy king, and learn the Lucena and Philidor positions.",
        minor: "In bishop and knight endgames improve the king first and keep pawns on the colour your bishop controls.",
        queen: "In queen endgames the checking game decides: keep your king safe from perpetual check and push passed pawns with the queen behind them.",
        mixed: "With mixed material, trade the pieces that favour your opponent and keep your most active piece.",
      };
      return { cat: "endgame", id: `endgame-${v}`, title: lbl, per: `move in ${lbl.toLowerCase()}`, name: lbl.toLowerCase(), advice: adv[v], train: [...themes[v], MISTAKES], ...std };
    }
    case "trouble":
      return {
        cat: "time", id: "time-trouble", title: "Time trouble", per: "move played in time trouble", name: "clock management", minMoves: 15, minGames: 1,
        advice: "Decide faster in the opening and keep a reserve of at least a fifth of your clock for the critical middlegame. Practise quick, safe moves in Rush mode.",
        train: [link("Rush mode", "/training?mode=rush"), MISTAKES],
      };
    case "tunnel":
      return {
        cat: "blunders", id: "tunnel-vision", title: "Reacting to captures and checks", per: "move right after an opponent's capture or check", name: "reacting to forcing moves", ...std,
        advice: "After every capture or check by your opponent, stop and rescan the whole board before recapturing; the obvious reply is often not the best one.",
        train: [MISTAKES, theme("Hanging piece puzzles", "hangingPiece")],
      };
    case "defense":
      return {
        cat: "defense", id: "defense", title: "Defending worse positions", per: "move when you are worse", name: "defending", ...std,
        advice: "When worse, look for the move that makes things hardest for your opponent: trade their attackers, create counter-threats, and avoid passive shuffles.",
        train: [theme("Defensive move puzzles", "defensiveMove"), MISTAKES],
      };
  }
  return undefined;
};

// ---------------------------------------------------------------- tactics motifs

const MOTIF: Record<Exclude<Motif, "other">, { noun: string; miss: string; blunder: string; missAdvice: string; blunderAdvice: string; link: TrainLink }> = {
  mate: {
    noun: "mating attack", miss: "Missing mating attacks", blunder: "Getting mated",
    missAdvice: "Whenever the enemy king is short of squares, list every check and capture before you play a quiet move.",
    blunderAdvice: "Before each move look at every check your opponent has next turn, and keep a flight square for your king.",
    link: theme("Mate puzzles", "mate"),
  },
  backRankMate: {
    noun: "back-rank mate", miss: "Missing back-rank mates", blunder: "Back-rank weakness",
    missAdvice: "Check whether the enemy back rank is blocked by their own pawns; if so, look for a rook or queen landing on it.",
    blunderAdvice: "Give your king a luft square (h3 or h6 style pawn move) early, and never leave the back rank guarded by a single rook that can be deflected.",
    link: theme("Back-rank puzzles", "backRankMate"),
  },
  fork: {
    noun: "fork", miss: "Missing forks", blunder: "Walking into forks",
    missAdvice: "Scan for squares where one of your knights or your queen hits two pieces at once, especially the king plus a loose piece.",
    blunderAdvice: "Before each move check which enemy knight or queen move would attack two of your pieces, and cover or move one of them.",
    link: theme("Fork puzzles", "fork"),
  },
  pin: {
    noun: "pin", miss: "Missing pins", blunder: "Getting pinned",
    missAdvice: "Look along the lines of your bishops and rooks: any enemy piece with the king or queen behind it is a pin candidate.",
    blunderAdvice: "Unpin early by moving your king or queen off the line, and avoid putting pieces on a line with your king or queen where a bishop or rook can attack it.",
    link: theme("Pin puzzles", "pin"),
  },
  skewer: {
    noun: "skewer", miss: "Missing skewers", blunder: "Getting skewered",
    missAdvice: "Check long diagonals and open files: when the more valuable piece stands in front, a skewer wins the piece behind it.",
    blunderAdvice: "Do not line up king or queen with a lesser piece on an open line that a bishop or rook can reach.",
    link: theme("Skewer puzzles", "skewer"),
  },
  hangingPiece: {
    noun: "loose piece", miss: "Missing loose pieces", blunder: "Leaving pieces hanging",
    missAdvice: "At the start of each turn check which enemy pieces are undefended; free material is the cheapest win.",
    blunderAdvice: "After you choose a move, check that the piece you moved and every piece it was protecting is still defended.",
    link: theme("Hanging piece puzzles", "hangingPiece"),
  },
};

// ---------------------------------------------------------------- report

const timeTrouble = (f: GameFeatures, m: MoveFeature) => m.clock !== undefined && (m.clock < 20 || m.clock < 0.1 * (f.baseTime ?? 0));
const moveNo = (ply: number) => Math.ceil(ply / 2);

/** Category keys of one own move ("phase:middlegame", ...); the weakness id is metaOf(key).id */
const catKeys = (g: GameFeatures, m: MoveFeature): string[] => {
  const k = [`phase:${m.phase}`, `piece:${m.piece}`];
  if (m.capture) k.push("mt:capture");
  if (m.check) k.push("mt:check");
  if (!m.capture && !m.check) k.push("mt:quiet");
  m.structures.forEach((s) => k.push(`struct:${s}`));
  if (m.endgame) k.push(`endgame:${m.endgame}`);
  if (timeTrouble(g, m)) k.push("trouble:");
  if (m.afterCapture || m.afterCheck) k.push("tunnel:");
  if (m.winBefore >= 15 && m.winBefore <= 40) k.push("defense:");
  return k;
};

/** Tactics event key ("miss:fork" / "blunder:fork"); its weakness id is "miss-fork" / "blunder-fork" */
const eventKey = (m: MoveFeature): string | undefined => {
  if (!m.motif || m.motif === "other" || m.loss < ERR || !m.fen) return undefined;
  const miss = (m.cls as string | undefined) === "miss" || m.missedPunish;
  return `${miss ? "miss" : "blunder"}:${m.motif}`;
};

/** Causes with their own finding (hung / missed wins / mates are covered by the motif findings) */
const CAUSE_FINDING: Partial<Record<Cause, string>> = { ignoredThreat: "threat", greedy: "greedy", unsoundSac: "sac", quiet: "quiet" };
/** "cause-threat" etc. for an error with a cause that has its own finding */
const causeId = (m: MoveFeature) => (m.loss >= ERR && m.fen && m.cause && CAUSE_FINDING[m.cause] ? `cause-${CAUSE_FINDING[m.cause]}` : undefined);

/** Fast move in an only-move position: less than max(3 s, 2 % of the base time) */
const RUSH_MIN = 3;
const rushLimit = (g: GameFeatures) => Math.max(RUSH_MIN, 0.02 * (g.baseTime ?? 0));
const isRushed = (g: GameFeatures, m: MoveFeature) => !!m.critical && m.think !== undefined && m.think < rushLimit(g);

/** Position key without move counters (placement, side, castling) and a short id for it */
const fenKey = (fen: string) => fen.split(" ").slice(0, 3).join(" ");
const repeatId = (fen: string) => {
  let h = 5381;
  for (const ch of fenKey(fen)) h = ((h * 33) ^ ch.charCodeAt(0)) >>> 0;
  return `repeat-${h.toString(36)}`;
};

/** Own moves right after an own error (the next 3), per game */
const afterErrorPlies = (g: GameFeatures) => {
  const out = new Set<number>();
  g.moves.forEach((m, i) => {
    if (m.loss >= ERR) for (let k = 1; k <= 3 && i + k < g.moves.length; k++) out.add(g.moves[i + k].ply);
  });
  return out;
};

/** Is this own move part of the weakness `id`? Same rules as the detectors in buildReport. */
export const moveInWeakness = (id: string, g: GameFeatures, m: MoveFeature): boolean => {
  if (id === "conversion") return g.maxWin >= 90 && g.score < 1 && m.winBefore >= 70;
  if (id.startsWith("cause-")) return causeId(m) === id;
  if (id === "rushed") return isRushed(g, m);
  if (id === "critical") return !!m.critical;
  if (id === "tilt-game") return afterErrorPlies(g).has(m.ply);
  if (id.startsWith("repeat-")) return m.loss >= ERR && !!m.fen && repeatId(m.fen) === id;
  if (id.startsWith("opening-")) return !!g.family && m.ply <= 40 && id === `opening-${familySlug(g.family)}-${g.color}`;
  const ev = eventKey(m);
  if (ev && ev.replace(":", "-") === id) return true;
  return catKeys(g, m).some((k) => metaOf(k)?.id === id);
};

export interface TrainingPosition {
  key: string;
  dbId: number;
  ply: number;
  time: number;
  color: "white" | "black";
  fen: string;
  san: string;
  winBefore: number;
  m: MoveFeature;
}

/** Positions with a clear winning idea from the user's own games, for one weakness (or all with id undefined), best first */
export const trainingPositions = (features: GameFeatures[], id?: string): TrainingPosition[] => {
  const out: TrainingPosition[] = [];
  for (const g of features)
    for (const m of g.moves)
      if (m.idea && m.fen && m.san && (!id || moveInWeakness(id, g, m)))
        out.push({ key: `${g.dbId}:${m.ply}`, dbId: g.dbId, ply: m.ply, time: g.time, color: g.color, fen: m.fen, san: m.san, winBefore: m.winBefore, m });
  // clearest ideas first (gap + what the game move threw away), newer games break ties
  const score = (p: TrainingPosition) => Math.min(p.m.idea!.gap, 40) + Math.min(p.m.idea!.win - p.m.idea!.winPlayed, 60) / 2;
  return out.sort((a, b) => score(b) - score(a) || b.time - a.time);
};

export interface Measure {
  /** rate: k errors among n moves; events: k events in g games; score: k points lost in n games */
  kind: "rate" | "events" | "score";
  k: number;
  n: number;
  /** Games in the sample */
  g: number;
  /** Same direction and unit as Weakness.value (lower = better); undefined when the sample is too small */
  value?: number;
}

/** Index of each game in its session (1 = first game), games sorted oldest first */
const sessionIndex = (gs: GameFeatures[]) => {
  const out = new Map<number, { idx: number; prev?: GameFeatures }>();
  let idx = 0;
  gs.forEach((g, i) => {
    const prev = gs[i - 1];
    idx = prev && g.time - prev.time < SESSION_GAP ? idx + 1 : 1;
    out.set(g.dbId, { idx, prev: idx > 1 ? prev : undefined });
  });
  return out;
};

/** The measure behind weakness `w` on a set of games (shared by progressSeries and the coach check-up) */
export const measureWeakness = (games: GameFeatures[], w: Pick<Weakness, "id" | "category">): Measure => {
  const g = games.length;
  const lost = (xs: GameFeatures[]) => xs.reduce((s, x) => s + (1 - x.score), 0);
  const score = (xs: GameFeatures[]): Measure => ({ kind: "score", k: lost(xs), n: xs.length, g, value: xs.length >= 2 ? (lost(xs) / xs.length) * 100 : undefined });
  if (w.category === "openings") return score(games.filter((x) => x.moves.some((m) => moveInWeakness(w.id, x, m))));
  if (w.id === "conversion") {
    const big = games.filter((x) => x.maxWin >= 90);
    const k = big.filter((x) => x.score < 1).length;
    return { kind: "score", k, n: big.length, g, value: big.length >= 2 ? (k / big.length) * 100 : undefined };
  }
  if (w.id === "tilt-session" || w.id === "session-long") {
    const gs = games.filter((x) => x.time).sort((a, b) => a.time - b.time);
    const ses = sessionIndex(gs);
    return score(gs.filter((x) => (w.id === "tilt-session" ? ses.get(x.dbId)!.prev?.score === 0 : ses.get(x.dbId)!.idx >= 6)));
  }
  if (EVENT_LEVEL.has(w.category) && w.id !== "tunnel-vision") {
    const k = games.reduce((s, x) => s + x.moves.filter((m) => moveInWeakness(w.id, x, m)).length, 0);
    return { kind: "events", k, n: g, g, value: g ? k / g : undefined };
  }
  let n = 0, k = 0;
  games.forEach((x) => x.moves.forEach((m) => moveInWeakness(w.id, x, m) && (n++, m.loss >= ERR && k++)));
  return { kind: "rate", k, n, g, value: n >= 8 ? (k / n) * 100 : undefined };
};

/**
 * Value of weakness `w` per time slice (oldest first), same direction as Weakness.value (lower = better):
 * error rate for move categories, events per game for tactics, % not won for conversion, % points lost for openings.
 */
export const progressSeries = (features: GameFeatures[], w: Weakness, slices = 4): { from: number; to: number; value?: number; games: number }[] => {
  const gs = [...features].filter((g) => g.time).sort((a, b) => a.time - b.time);
  if (gs.length < slices * 3) return [];
  const size = Math.ceil(gs.length / slices);
  const out = [];
  for (let i = 0; i < gs.length; i += size) {
    const part = gs.slice(i, i + size);
    out.push({ from: part[0].time, to: part[part.length - 1].time, value: measureWeakness(part, w).value, games: part.length });
  }
  return out;
};

const CAUSE_TEXT: Record<string, { title: string; what: string; advice: string; train: TrainLink[] }> = {
  "cause-threat": {
    title: "Missing your opponent's threat",
    what: "The piece you lost was already attacked before your move, and you played something else",
    advice: "Before you move, ask what your opponent's last move wants. A threat you see in time costs nothing.",
    train: [theme("Defensive move puzzles", "defensiveMove"), MISTAKES],
  },
  "cause-greedy": {
    title: "Poisoned captures",
    what: "You took material and lost more than you won",
    advice: "Before you capture, look at your opponent's best reply after the capture: checks, recaptures and pieces that get trapped.",
    train: [theme("Hanging piece puzzles", "hangingPiece"), MISTAKES],
  },
  "cause-sac": {
    title: "Sacrifices that did not work",
    what: "You gave material with check and did not get enough for it",
    advice: "Sacrifice only when you can see the follow-up: at least two forcing moves that win back more than you gave.",
    train: [theme("Sacrifice puzzles", "sacrifice"), MISTAKES],
  },
  "cause-quiet": {
    title: "Positional slips",
    what: "Nothing was lost to a tactic, but your move gave your opponent a better plan",
    advice: "In quiet positions pick a plan first (which piece is worst, which pawn break matters), then the move that serves it.",
    train: [MISTAKES],
  },
};

/** Behaviour findings (W3): tilt after errors and losses, long sessions, rushing and only-move positions */
const behaviourFindings = (games: GameFeatures[], avg: number, errShare: number, errsOf: Map<string, Set<string>>): Weakness[] => {
  const G = games.length;
  const out: Weakness[] = [];
  const base = (id: string, title: string, category: WeaknessCategory, samples: number, gamesN: number, impact: number): Weakness => ({
    id, title, category, samples, games: gamesN, impact,
    explanation: "", advice: "", metric: "", value: 0,
    confidence: conf(gamesN, samples),
    trend: "unknown",
    examples: [],
    train: [],
  });

  // --- tilt in a game: error rate in the 3 own moves after an own error, against all moves, both only while
  // the game is still open (25-75 %): lost positions produce errors by themselves
  {
    const open = (m: MoveFeature) => m.winBefore >= 25 && m.winBefore <= 75;
    let n = 0, e = 0, l = 0, bn = 0, be = 0, bl = 0;
    const cands: Cand[] = [];
    const errs = new Set<string>();
    const gset = new Set<number>();
    for (const g of games) {
      const after = afterErrorPlies(g);
      for (const m of g.moves) {
        if (!open(m)) continue;
        bn++;
        bl += m.loss;
        if (m.loss >= ERR) be++;
        if (after.has(m.ply)) {
          n++;
          l += m.loss;
          gset.add(g.dbId);
          if (m.loss >= ERR) (e++, m.fen && (errs.add(`${g.dbId}:${m.ply}`), pushCand(cands, { dbId: g.dbId, t: g.time, color: g.color, m })));
        }
      }
    }
    const rate = n ? e / n : 0;
    const base0 = bn ? be / bn : errShare;
    if (n >= 30 && rate >= 1.5 * base0 && rate - base0 >= 0.03) {
      const w = base("tilt-game", "Mistakes come in pairs", "behaviour", n, gset.size, Math.max(0, (l / n - (bn ? bl / bn : avg)) / 100) * (n / G));
      w.explanation = `While the game is still open, ${f0(rate * 100)}% of your next three moves after a mistake are mistakes too, against ${f0(base0 * 100)}% otherwise.`;
      w.advice = "After a mistake, take one full breath and read the board again before your next move. The position changed; your plan may have too.";
      w.metric = `${f1(rate / Math.max(base0, 0.001))}× more likely`;
      w.baseline = `${f0(base0 * 100)}% otherwise`;
      w.value = rate * 100;
      w.examples = pickExamples(cands);
      w.train = [MISTAKES];
      errsOf.set(w.id, errs);
      out.push(w);
    }
  }

  // --- only-move positions: rushed (fast) vs thought about, and critical vs normal positions
  {
    const acc = { fast: { n: 0, e: 0, l: 0 }, slow: { n: 0, e: 0, l: 0 }, crit: { n: 0, e: 0, l: 0 }, norm: { n: 0, e: 0, l: 0 } };
    const fastC: Cand[] = [], critC: Cand[] = [];
    const fastE = new Set<string>(), critE = new Set<string>();
    const fastG = new Set<number>(), critG = new Set<number>();
    const put = (a: { n: number; e: number; l: number }, m: MoveFeature) => (a.n++, (a.l += m.loss), m.loss >= ERR && a.e++);
    for (const g of games)
      for (const m of g.moves) {
        if (!m.critical) {
          put(acc.norm, m);
          continue;
        }
        put(acc.crit, m);
        critG.add(g.dbId);
        const k = `${g.dbId}:${m.ply}`;
        const cand = { dbId: g.dbId, t: g.time, color: g.color, m };
        if (m.loss >= ERR && m.fen) (critE.add(k), pushCand(critC, cand));
        if (m.think === undefined) continue;
        if (isRushed(g, m)) {
          put(acc.fast, m);
          fastG.add(g.dbId);
          if (m.loss >= ERR && m.fen) (fastE.add(k), pushCand(fastC, cand));
        } else put(acc.slow, m);
      }
    const r = (a: { n: number; e: number }) => (a.n ? a.e / a.n : 0);
    const la = (a: { n: number; l: number }) => (a.n ? a.l / a.n : 0);
    const { fast, slow, crit, norm } = acc;
    if (fast.n >= 15 && slow.n >= 10 && r(fast) >= 1.5 * r(slow) && r(fast) - r(slow) >= 0.05) {
      const w = base("rushed", "Rushing the critical moments", "time", fast.n, fastG.size, Math.max(0, (la(fast) - la(slow)) / 100) * (fast.n / G));
      w.explanation = `When only one move holds, you go wrong ${f0(r(fast) * 100)}% of the time if you play fast (under ${RUSH_MIN} s or 2% of your clock), but only ${f0(r(slow) * 100)}% when you take time.`;
      w.advice = "When the position is sharp and only one move holds, sit on your hands for ten seconds. Those are the moves worth your clock.";
      w.metric = `${f0(r(fast) * 100)}% errors when fast`;
      w.baseline = `${f0(r(slow) * 100)}% when you think`;
      w.value = r(fast) * 100;
      w.examples = pickExamples(fastC);
      w.train = [link("Puzzle Sprint", "/training?mode=rush"), MISTAKES];
      errsOf.set(w.id, fastE);
      out.push(w);
    }
    // In only-move positions everyone errs more; about twice the normal rate is typical, only more is a finding
    if (crit.n >= 30 && norm.n >= 30 && r(crit) > 2 * r(norm) && la(crit) > 2 * la(norm)) {
      const w = base("critical", "Only-move positions", "behaviour", crit.n, critG.size, ((la(crit) - 2 * la(norm)) / 100) * (crit.n / G));
      w.explanation = `In positions where only one move keeps the balance, ${f0(r(crit) * 100)}% of your moves are mistakes, against ${f0(r(norm) * 100)}% in normal positions (more than twice is unusual).`;
      w.advice = "When your position suddenly feels tense, check every forcing move your opponent has before you choose. Defensive puzzles train exactly this.";
      w.metric = `${f0(r(crit) * 100)}% errors`;
      w.baseline = `${f0(r(norm) * 100)}% in normal positions`;
      w.value = r(crit) * 100;
      w.examples = pickExamples(critC);
      w.train = [theme("Defensive move puzzles", "defensiveMove"), MISTAKES];
      errsOf.set(w.id, critE);
      out.push(w);
    }
  }

  // --- sessions: games less than SESSION_GAP apart, oldest first
  {
    const gs = games.filter((g) => g.time).sort((a, b) => a.time - b.time);
    const afterLoss: GameFeatures[] = [], afterOther: GameFeatures[] = [], early: GameFeatures[] = [], late: GameFeatures[] = [];
    let idx = 0;
    gs.forEach((g, i) => {
      const prev = gs[i - 1];
      idx = prev && g.time - prev.time < SESSION_GAP ? idx + 1 : 1;
      (idx >= 6 ? late : early).push(g);
      if (idx > 1) (prev.score === 0 ? afterLoss : afterOther).push(g);
    });
    const res = (xs: GameFeatures[]) => mean(xs.map(residual));
    const diff = res(afterOther) - res(afterLoss);
    if (afterLoss.length >= 10 && afterOther.length >= 10 && diff >= 0.08) {
      const w = base("tilt-session", "Playing on after a loss", "behaviour", afterLoss.length, afterLoss.length, diff * (afterLoss.length / G));
      w.explanation = `Right after a loss you score ${f0(diff * 100)}% less than after a win or draw (${afterLoss.length} games, adjusted for your opponents' strength where ratings are known).`;
      w.advice = "Stop after two losses in a row. Take a break, look at what went wrong, and come back fresh.";
      w.metric = `−${f0(diff * 100)}% after a loss`;
      w.value = diff * 100;
      w.confidence = afterLoss.length >= 25 ? "high" : afterLoss.length >= 15 ? "medium" : "low";
      out.push(w);
    }
    const accDrop = mean(early.map((g) => g.accuracy)) - mean(late.map((g) => g.accuracy));
    if (late.length >= 8 && early.length >= 8 && accDrop >= 3) {
      // shortcut: points per accuracy point (0.5 %) is a rough guess, tune with the weakness lab
      const pts = Math.max(res(early) - res(late), accDrop * 0.005);
      const w = base("session-long", "Long sessions", "behaviour", late.length, late.length, pts * (late.length / G));
      w.explanation = `From the sixth game of a session on, your accuracy drops by ${f0(accDrop)} points (${late.length} late games).`;
      w.advice = "Your best games are the first five. Plan shorter sessions, or a real break after five games.";
      w.metric = `−${f0(accDrop)} accuracy`;
      w.value = accDrop;
      w.confidence = late.length >= 25 ? "high" : late.length >= 15 ? "medium" : "low";
      out.push(w);
    }
  }
  return out;
};

/** W4 "When" and "Why" lines from the error moves of a finding */
export const describeErrors = (errs: { g: GameFeatures; m: MoveFeature }[], tcGames: Record<string, number>): Pick<Weakness, "when" | "why"> => {
  const parts: string[] = [];
  const n = errs.length;
  // move number bucket with the biggest share (only when it really dominates)
  const buckets = [[1, 10], [11, 20], [21, 30], [31, 40], [41, 999]] as const;
  const counts = buckets.map(([a, b]) => errs.filter(({ m }) => moveNo(m.ply) >= a && moveNo(m.ply) <= b).length);
  const top = counts.indexOf(Math.max(...counts));
  if (counts[top] / n >= 0.4) parts.push(`Mostly moves ${buckets[top][0]}${buckets[top][1] > 100 ? "+" : `–${buckets[top][1]}`}`);
  // time class whose rate per game is >= 1.5x every other one with >= 5 games
  const rate: Record<string, number> = {};
  for (const tc of Object.keys(tcGames)) if (tcGames[tc] >= 5) rate[tc] = errs.filter(({ g }) => g.timeClass === tc).length / tcGames[tc];
  const tcs = Object.keys(rate).sort((a, b) => rate[b] - rate[a]);
  if (tcs.length >= 2 && rate[tcs[0]] >= 1.5 * rate[tcs[1]] && rate[tcs[1]] > 0)
    parts.push(`in ${tcs[0]} (${(rate[tcs[0]] / rate[tcs[1]]).toFixed(1)}× your ${tcs[1]} rate)`);
  else if (tcs.length >= 2 && rate[tcs[0]] > 0 && rate[tcs[1]] === 0) parts.push(`only in ${tcs[0]}`);
  // think time, when clocks exist for most errors
  const timed = errs.filter(({ m }) => m.think !== undefined);
  if (timed.length >= Math.max(5, n / 2)) {
    const fast = timed.filter(({ m }) => m.think! < 5).length / timed.length;
    const slow = timed.filter(({ m }) => m.think! > 30).length / timed.length;
    if (fast >= 0.5) parts.push("with < 5 s used");
    else if (slow >= 0.5) parts.push("after thinking > 30 s");
  }
  const cc: Partial<Record<Cause, number>> = {};
  errs.forEach(({ m }) => m.cause && (cc[m.cause] = (cc[m.cause] ?? 0) + 1));
  const why = (Object.entries(cc) as [Cause, number][])
    .map(([cause, k]) => ({ cause, share: k / n }))
    // "other" explains nothing; a single cause is already the finding itself (cause-* findings)
    .filter((x) => x.share >= 0.1 && x.cause !== "other" && x.share < 0.95)
    .sort((a, b) => b.share - a.share);
  return { when: parts.length ? `${parts.join(", ")}.` : undefined, why: why.length ? why : undefined };
};

/** Win expectation from the PGN ratings (undefined without both ratings) */
export const expectedOf = (g: GameFeatures) =>
  g.ownRating && g.oppRating ? 1 / (1 + Math.pow(10, (g.oppRating - g.ownRating) / 400)) : undefined;
/** Result above / below expectation (0.5 expected without ratings) */
const residual = (g: GameFeatures) => g.score - (expectedOf(g) ?? 0.5);

/** Samples behind a finding, in the unit its shrink constant is made for */
const shrinkOf = (w: Weakness) =>
  GAME_LEVEL.has(w.category) ? w.games / (w.games + K_GAMES) : EVENT_LEVEL.has(w.category) ? w.samples / (w.samples + K_EVENTS) : w.samples / (w.samples + K_MOVES);

/**
 * Rank by shrunk impact, then fold: a finding whose errors are mostly (FOLD_OVERLAP) errors of a higher-ranked
 * shown finding becomes an "also shows up as" line there. A specific finding close in rank (SPECIFIC_WINS)
 * takes the place of a broad one; further behind it stays its own card (never folds into a broad bucket).
 */
export const foldOverlaps = (ws: Weakness[], errsOf: Map<string, Set<string>>): Weakness[] => {
  ws.forEach((w) => (w.rank = w.impact * shrinkOf(w)));
  ws.sort((a, b) => b.rank! - a.rank!);
  const overlap = (b: Weakness, a: Weakness) => {
    if (LENS(a)) return 0;
    const eb = errsOf.get(b.id);
    const ea = errsOf.get(a.id);
    if (!eb || !ea || eb.size < 3) return 0;
    let n = 0;
    eb.forEach((k) => ea.has(k) && n++);
    return n / eb.size;
  };
  const shown: Weakness[] = [];
  for (const w of ws) {
    // behaviour lenses (tilt, rushing, only-move positions) cut across all errors: they neither absorb nor fold
    if (LENS(w) || shown.length === 0) {
      shown.push(w);
      continue;
    }
    const i = shown.findIndex((a) => overlap(w, a) >= FOLD_OVERLAP);
    if (i < 0) {
      shown.push(w);
      continue;
    }
    const host = shown[i];
    if (BROAD.has(host.category) && !BROAD.has(w.category) && w.rank! >= SPECIFIC_WINS * host.rank!) {
      w.also = [host.title, ...(host.also ?? []), ...(w.also ?? [])];
      host.also = undefined;
      shown[i] = w;
    } else if (BROAD.has(host.category) && !BROAD.has(w.category)) shown.push(w);
    // a specific finding never disappears into a broad bucket (tuned with weakness-lab: "Middlegame play" swallowed them)
    else host.also = [...(host.also ?? []), w.title];
  }
  return shown;
};

export const buildReport = (features: GameFeatures[], opts: { traps?: FallenTrap[] } = {}): WeaknessReport => {
  const games = [...features].sort((a, b) => b.time - a.time || b.dbId - a.dbId);
  const G = games.length;
  const byId = new Map(games.map((g) => [g.dbId, g]));
  const nHalf = G >= 16 ? Math.floor(G / 2) : 0; // trend needs >= 8 games each side
  const halfOf = (i: number): "n" | "o" | undefined => (nHalf && i < nHalf ? "n" : nHalf && i >= G - nHalf ? "o" : undefined);

  const cats = new Map<string, Acc>();
  const evs = new Map<string, Acc>();
  const causeEvs = new Map<string, Acc>();
  const reps = new Map<string, Acc>();
  const causeCount: Partial<Record<Cause, number>> = {};
  /** Error sets per finding id, for overlap folding */
  const errsOf = new Map<string, Set<string>>();
  const add = (map: Map<string, Acc>, key: string, gid: number, half: "n" | "o" | undefined, loss: number, cand?: Cand) => {
    let a = map.get(key);
    if (!a) map.set(key, (a = newAcc()));
    a.m++;
    a.loss += loss;
    if (loss >= ERR) (a.err++, cand && a.errs.add(`${cand.dbId}:${cand.m.ply}`));
    if (a.last !== gid) (a.last = gid, a.games++);
    if (half === "o") (a.om++, (a.ol += loss));
    else if (half === "n") (a.nm++, (a.nl += loss));
    if (cand) pushCand(a.cands, cand);
  };

  let N = 0;
  let L = 0;
  let E = 0;
  let oM = 0, oL = 0, nM = 0, nL = 0;
  const conv = { o: { big: 0, bad: 0 }, n: { big: 0, bad: 0 } };
  const bigGames: GameFeatures[] = [];

  games.forEach((g, gi) => {
    const half = halfOf(gi);
    for (const m of g.moves) {
      N++;
      L += m.loss;
      if (m.loss >= ERR) E++;
      if (half === "o") (oM++, (oL += m.loss));
      else if (half === "n") (nM++, (nL += m.loss));
      const cand = m.loss >= ERR && m.fen ? { dbId: g.dbId, t: g.time, color: g.color, m } : undefined;
      for (const k of catKeys(g, m)) add(cats, k, g.dbId, half, m.loss, cand);
      const ev = eventKey(m);
      if (ev) add(evs, ev, g.dbId, half, m.loss, cand);
      const ce = causeId(m);
      if (ce) add(causeEvs, ce, g.dbId, half, m.loss, cand);
      if (m.loss >= ERR && m.cause) causeCount[m.cause] = (causeCount[m.cause] ?? 0) + 1;
      if (m.loss >= ERR && m.fen) add(reps, repeatId(m.fen), g.dbId, half, m.loss, cand);
    }
    if (g.maxWin >= 90) {
      bigGames.push(g);
      if (half) {
        conv[half].big++;
        if (g.score < 1) conv[half].bad++;
      }
    }
  });

  const avg = N ? L / N : 0;
  const errRate = N ? (E / N) * 100 : 0;
  const avgScore = mean(games.map((g) => g.score));
  const perGame = (n: number) => (G ? n / G : 0);
  const weaknesses: Weakness[] = [];
  const strengthRows: { title: string; detail: string; rank: number }[] = [];

  // --- category detectors (phase, structure, endgame, piece, move type, time trouble, tunnel vision, defence)
  for (const [key, a] of cats) {
    const meta = metaOf(key);
    if (!meta || a.m < meta.minMoves || a.games < meta.minGames) continue;
    const gAvg = a.loss / a.m;
    const excess = gAvg - avg;
    if (excess >= Math.max(MIN_EXCESS, 0.1 * avg)) {
      const er = (a.err / a.m) * 100;
      const oldEx = a.om >= 8 && oM ? a.ol / a.om - oL / oM : undefined;
      const newEx = a.nm >= 8 && nM ? a.nl / a.nm - nL / nM : undefined;
      const impact = (excess / 100) * perGame(a.m);
      const w: Weakness = {
        id: meta.id,
        category: meta.cat,
        title: meta.title,
        explanation: `You lose ${f1(gAvg)}% win chance per ${meta.per} vs ${f1(avg)}% overall (${a.m} moves, ${a.games} games).`,
        advice: meta.advice,
        metric: `${f1(er)}% errors`,
        baseline: `${f1(errRate)}% overall`,
        value: er,
        impact,
        confidence: conf(a.games, a.m),
        games: a.games,
        samples: a.m,
        trend: trendOf(oldEx, newEx, 1),
        examples: pickExamples(a.cands),
        worst: worstOf(a.cands),
        train: meta.train,
      };
      errsOf.set(w.id, a.errs);
      weaknesses.push(w);
    } else if (excess <= -Math.max(1, 0.2 * avg) && meta.cat !== "moveType" && key !== "defense:" && key !== "tunnel:" && key !== "trouble:") {
      strengthRows.push({
        title: meta.title, // shown under "Strengths"
        detail: `Only ${f1(gAvg)}% win chance lost per ${meta.per} vs ${f1(avg)}% overall (${a.m} moves, ${a.games} games).`,
        rank: -excess * Math.sqrt(a.m),
      });
    }
  }

  // --- tactics (missed) and blunders (walked into) by motif; points are the direct loss, not an excess
  for (const [key, a] of evs) {
    const [kind, motif] = key.split(":") as ["miss" | "blunder", Exclude<Motif, "other">];
    const d = MOTIF[motif];
    if (a.m < 3 || a.games < 2) continue;
    const miss = kind === "miss";
    const impact = a.loss / 100 / Math.max(1, G);
    const rate = a.m / Math.max(1, G);
    weaknesses.push({
      id: `${kind}-${motif}`,
      category: miss ? "tactics" : "blunders",
      title: miss ? d.miss : d.blunder,
      explanation: miss
        ? `You missed a ${d.noun} (or a chance to punish an error with one) ${a.m} times in ${a.games} of ${G} games, giving up ${f1(a.loss / a.m)}% win chance each time.`
        : `A ${d.noun} was behind ${a.m} of your costly mistakes in ${a.games} of ${G} games, each losing ${f1(a.loss / a.m)}% win chance.`,
      advice: miss ? d.missAdvice : d.blunderAdvice,
      metric: `${f2(rate)} / game`,
      value: rate,
      impact,
      confidence: confEvents(G, a.m),
      games: a.games,
      samples: a.m,
      trend: nHalf ? trendOf(a.om / nHalf, a.nm / nHalf, 0.1) : "unknown",
      examples: pickExamples(a.cands),
      worst: worstOf(a.cands),
      train: [d.link, MISTAKES],
    });
    errsOf.set(`${kind}-${motif}`, a.errs);
  }

  // --- causes of errors (W2): which thinking step failed, as events per game like the motifs
  for (const [id, a] of causeEvs) {
    if (a.m < 3 || a.games < 2) continue;
    const d = CAUSE_TEXT[id];
    const rate = a.m / Math.max(1, G);
    weaknesses.push({
      id,
      category: "causes",
      title: d.title,
      explanation: `${d.what} ${a.m} times in ${a.games} of ${G} games (${f2(rate)} per game), costing ${f1(a.loss / a.m)}% win chance each time.`,
      advice: d.advice,
      metric: `${f2(rate)} / game`,
      value: rate,
      impact: a.loss / 100 / Math.max(1, G),
      confidence: confEvents(G, a.m),
      games: a.games,
      samples: a.m,
      trend: nHalf ? trendOf(a.om / nHalf, a.nm / nHalf, 0.1) : "unknown",
      examples: pickExamples(a.cands),
      worst: worstOf(a.cands),
      train: d.train,
    });
    errsOf.set(id, a.errs);
  }

  // --- the same position gone wrong in several games
  const repeats: Weakness[] = [];
  for (const [id, a] of reps) {
    if (a.games < 2) continue;
    const c = a.cands[0];
    if (!c) continue;
    const early = c.m.ply <= 30;
    repeats.push({
      id,
      category: "repeats",
      title: `The same position, ${a.games}× wrong`,
      explanation: `You reached this position in ${a.games} games and went wrong each time${c.m.san ? ` (${c.m.san}${c.m.bestSan ? `, better was ${c.m.bestSan}` : ""})` : ""}.`,
      advice: "Learn the right move here once and it pays off every time this position comes back.",
      metric: `${a.games}× in this position`,
      value: a.games,
      // early positions come back more often (openings): rank them double
      impact: (a.loss / 100 / Math.max(1, G)) * (early ? 2 : 1),
      confidence: a.games >= 3 ? "high" : "medium",
      games: a.games,
      samples: a.m,
      trend: "unknown",
      examples: pickExamples(a.cands),
      family: games.find((g) => g.dbId === c.dbId)?.family,
      train: [link("Fix this position", `/training?mode=fix&w=${id}`)],
    });
    errsOf.set(id, a.errs);
  }
  repeats.sort((a, b) => b.impact - a.impact);
  weaknesses.push(...repeats.slice(0, 2));

  weaknesses.push(...behaviourFindings(games, avg, E / Math.max(1, N), errsOf));

  // --- conversion: games that were clearly winning (>= 90%) but not won
  const blown = bigGames.filter((g) => g.score < 1);
  if (bigGames.length >= 3 && blown.length >= 2) {
    const rate = (blown.length / bigGames.length) * 100;
    const pts = blown.reduce((s, g) => s + (1 - g.score), 0);
    const cands: Cand[] = [];
    blown.forEach((g) => g.moves.forEach((m) => m.fen && m.winBefore >= 70 && pushCand(cands, { dbId: g.dbId, t: g.time, color: g.color, m })));
    const rt = (h: { big: number; bad: number }) => (h.big >= 3 ? (h.bad / h.big) * 100 : undefined);
    weaknesses.push({
      id: "conversion",
      category: "conversion",
      title: "Converting winning positions",
      explanation: `You reached a winning position (90%+ win chance) in ${bigGames.length} games but only won ${bigGames.length - blown.length} of them (${blown.length} draws or losses).`,
      advice: "When you are winning, trade pieces and remove counterplay instead of hunting for a faster finish. Before each move ask what your opponent wants.",
      metric: `${f0(rate)}% not won`,
      baseline: "0% ideal",
      value: rate,
      impact: pts / G,
      confidence: confEvents(G, blown.length),
      games: blown.length,
      samples: bigGames.length,
      trend: nHalf ? trendOf(rt(conv.o), rt(conv.n), 15) : "unknown",
      examples: pickExamples(cands),
      train: [theme("Crushing puzzles", "crushing"), MISTAKES],
    });
  }

  // --- openings by family + color
  const fam = new Map<string, GameFeatures[]>();
  games.forEach((g) => g.family && fam.set(`${g.family}|${g.color}`, [...(fam.get(`${g.family}|${g.color}`) ?? []), g]));
  const famHref = (family: string, color: "white" | "black") => {
    const info = FAMILIES.find((f) => f.family === family);
    if (!info) return undefined;
    return `/training?mode=openings&family=${info.slug}${color !== familySide(family) ? "&view=counter" : ""}`;
  };
  const openings: OpeningRow[] = [];
  for (const [key, gs] of fam) {
    if (gs.length < 2) continue;
    const [family, color] = key.split("|") as [string, "white" | "black"];
    const exits = gs.filter((g) => g.theoryExitPly !== undefined);
    const wins = gs.filter((g) => g.winAtTheoryExit !== undefined);
    const row: OpeningRow = {
      family, color, games: gs.length,
      score: mean(gs.map((g) => g.score)) * 100,
      accuracy: mean(gs.map((g) => g.accuracy)),
      avgExitPly: exits.length ? mean(exits.map((g) => g.theoryExitPly!)) : undefined,
      avgWinAtExit: wins.length ? mean(wins.map((g) => g.winAtTheoryExit!)) : undefined,
      href: famHref(family, color),
    };
    openings.push(row);
    // Against these opponents: expected score from the ratings when most games have them, else the overall average
    const rated = gs.filter((g) => expectedOf(g) !== undefined);
    const byRating = rated.length >= Math.max(3, (2 * gs.length) / 3);
    const expected = byRating ? mean(rated.map((g) => expectedOf(g)!)) : avgScore;
    const gap = expected - (byRating ? mean(rated.map((g) => g.score)) : row.score / 100);
    if (gs.length >= 3 && gap >= 0.05) {
      const cands: Cand[] = [];
      gs.forEach((g) => g.moves.forEach((m) => m.fen && m.ply <= 40 && pushCand(cands, { dbId: g.dbId, t: g.time, color: g.color, m })));
      const slug = familySlug(family);
      const known = FAMILIES.some((f) => f.family === family);
      const olds = gs.filter((g) => games.indexOf(g) >= G - nHalf);
      const news = gs.filter((g) => games.indexOf(g) < nHalf);
      const lossRate = (xs: GameFeatures[]) => (xs.length >= 3 ? (1 - mean(xs.map((g) => g.score))) * 100 : undefined);
      const exitTxt = row.avgExitPly !== undefined ? ` You leave theory around move ${moveNo(row.avgExitPly)}${row.avgWinAtExit !== undefined ? ` with ${f0(row.avgWinAtExit)}% win chance` : ""}.` : "";
      weaknesses.push({
        id: `opening-${slug}-${color}`,
        category: "openings",
        family,
        title: `${family} as ${color === "white" ? "White" : "Black"}`,
        explanation: byRating
          ? `You score ${f0(row.score)}% in ${gs.length} games with the ${family} as ${color} where ${f0(expected * 100)}% was expected against these opponents.${exitTxt}`
          : `You score ${f0(row.score)}% in ${gs.length} games with the ${family} as ${color} (${f0(avgScore * 100)}% overall).${exitTxt}`,
        advice: "Replay these games to find where the position first went wrong, then drill that line in the opening trainer until you know the next three moves.",
        metric: `${f0(row.score)}% score`,
        baseline: byRating ? `${f0(expected * 100)}% expected` : `${f0(avgScore * 100)}% overall`,
        value: 100 - row.score,
        impact: gap * (gs.length / G),
        confidence: gs.length >= 8 ? "high" : gs.length >= 4 ? "medium" : "low",
        games: gs.length,
        samples: gs.reduce((s, g) => s + g.moves.length, 0),
        trend: nHalf ? trendOf(lossRate(olds), lossRate(news), 15) : "unknown",
        examples: pickExamples(cands),
        train: known
          ? [link(`Train the ${family}`, famHref(family, color)!), FIND_OPENING, link("Opening puzzles", `/training?mode=puzzles&opening=${slug}`), MISTAKES]
          : [FIND_OPENING, MISTAKES],
      });
    }
  }
  openings.sort((a, b) => b.games - a.games || a.score - b.score);

  // --- traps fallen for (opts.traps from traps.ts)
  for (const ft of opts.traps ?? []) {
    const gs = ft.gameIds.map((id) => byId.get(id)).filter((g): g is GameFeatures => !!g);
    if (gs.length < 2) continue;
    const gap = avgScore - mean(gs.map((g) => g.score));
    if (gap <= 0) continue;
    const cands: Cand[] = [];
    const reach = ft.trap.moves.length + 4;
    gs.forEach((g) => g.moves.forEach((m) => m.fen && m.ply <= reach && pushCand(cands, { dbId: g.dbId, t: g.time, color: g.color, m })));
    const family = ft.trap.family;
    const info = family ? FAMILIES.find((f) => f.family === family) : undefined;
    const counter = info && gs[0] && gs[0].color !== familySide(family!) ? "&view=counter" : "";
    weaknesses.push({
      id: `trap-${ft.trap.id}`,
      category: "traps",
      family,
      title: `Falling for the ${ft.trap.name}`,
      explanation: `You fell for the ${ft.trap.name} in ${gs.length} of ${G} games and scored ${f0(mean(gs.map((g) => g.score)) * 100)}% in them (${f0(avgScore * 100)}% overall).`,
      advice: ft.trap.explanation && ft.trap.explanation.length <= 200 ? ft.trap.explanation : "Learn the key idea of this trap so you recognise it one move earlier, and pick the safe alternative in the trainer.",
      metric: `${gs.length} / ${G} games`,
      value: gs.length,
      impact: gap * (gs.length / G),
      confidence: confEvents(G, gs.length),
      games: gs.length,
      samples: gs.length,
      trend: "unknown",
      examples: pickExamples(cands),
      train: info
        ? [link(`Study the ${family}`, `/training?mode=openings&family=${info.slug}${counter}`), link("Opening puzzles", `/training?mode=puzzles&opening=${info.slug}`)]
        : [MISTAKES],
    });
  }

  const shown = foldOverlaps(weaknesses, errsOf);
  dedupeExamples(shown);
  const byKey = new Map<string, { g: GameFeatures; m: MoveFeature }>();
  for (const g of games) for (const m of g.moves) if (m.loss >= ERR) byKey.set(`${g.dbId}:${m.ply}`, { g, m });
  const tcGames: Record<string, number> = {};
  games.forEach((g) => (tcGames[g.timeClass] = (tcGames[g.timeClass] ?? 0) + 1));
  for (const w of [...shown, ...repeats]) {
    w.habit = habitOf(w.id);
    const errs = [...(errsOf.get(w.id) ?? [])].map((k) => byKey.get(k)).filter((x): x is { g: GameFeatures; m: MoveFeature } => !!x);
    if (errs.length >= 5) Object.assign(w, describeErrors(errs, tcGames));
  }

  const phaseLoss = Object.fromEntries(
    PHASES.map((p) => {
      const a = cats.get(`phase:${p}`);
      return [p, { moves: a?.m ?? 0, avgLoss: a ? a.loss / a.m : 0, errorRate: a ? (a.err / a.m) * 100 : 0 }];
    })
  ) as WeaknessReport["phaseLoss"];

  return {
    games: G,
    moves: N,
    avgAccuracy: mean(games.map((g) => g.accuracy)),
    score: avgScore * 100,
    avgLoss: avg,
    // fewer, better findings: drop what rounds to "≈ 0.00 points" and weak low-confidence guesses
    weaknesses: shown.filter((w) => w.impact >= 0.005 && (w.confidence !== "low" || w.impact >= 0.03)),
    causes: causeCount,
    repeats: repeats.slice(2),
    strengths: strengthRows.sort((a, b) => b.rank - a.rank).slice(0, 3).map(({ title, detail }) => ({ title, detail })),
    openings,
    phaseLoss,
  };
};
