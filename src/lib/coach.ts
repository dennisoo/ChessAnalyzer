import { Chess, Move } from "chess.js";
import { getMaterialDifference, uciMoveParams } from "@/lib/chess";
import { LineEval } from "@/types/eval";
import { MoveClassification } from "@/types/enums";

const PIECE_NAMES: Record<string, string> = {
  p: "pawn",
  n: "knight",
  b: "bishop",
  r: "rook",
  q: "queen",
  k: "king",
};

interface CoachInput {
  classification?: MoveClassification;
  lastMove: Move;
  /** Bester Zug in der Stellung vor dem gespielten Zug (SAN) */
  bestMoveSan?: string;
  /** Beste Linie vor dem Zug (Weiß-Perspektive) */
  lineBefore?: LineEval;
  /** Beste Linie nach dem Zug (Weiß-Perspektive) */
  lineAfter?: LineEval;
  opening?: string;
  isCheckmate: boolean;
  /** Der Zug stammt vom Gegner des Nutzers -> Fehler als Chance darstellen */
  byOpponent?: boolean;
}

/** Bewertung aus Sicht des ziehenden Spielers: positiv = gut für ihn */
const forMover = (value: number | undefined, isWhite: boolean) =>
  value === undefined ? undefined : isWhite ? value : -value;

/** Kleiner, stabiler Hash -> gleiche Stellung ergibt immer denselben Spruch */
const hashString = (s: string): number => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

type Ctx = {
  best: string;
  piece?: string;
  /** Gezogene Figur, z. B. "knight" */
  moved: string;
  /** Umwandlungsfigur, z. B. "knight" */
  promoted?: string;
  mateBefore?: number;
  mateAfter?: number;
  opening?: string;
};
type Line = (c: Ctx) => string;

// Spruch-Pools pro Situation (Englisch wie die restliche App)
const LINES = {
  checkmate: [
    () => "Checkmate! That's how you finish a game.",
    () => "Checkmate! Clean and clinical.",
    () => "And that's mate. Beautiful finish!",
    () => "Game over! Checkmate on the board.",
  ],
  book: [
    (c) => `A book move. This is the ${c.opening}.`,
    (c) => `Straight out of the opening book: the ${c.opening}.`,
    (c) => `Theory! You're following the ${c.opening}.`,
    (c) => `A well-known move in the ${c.opening}.`,
  ],
  bookNoName: [
    () => "A book move, played many times by strong players.",
    () => "Solid opening theory. Nothing to worry about here.",
    () => "That's a classic opening move.",
  ],
  forced: [
    () => "This was the only move here.",
    () => "No choice in this position. Forced.",
    () => "The only legal option. Moving on!",
  ],
  brilliant: [
    () => "Brilliant! A strong sacrifice that's really hard to find.",
    () => "WOW. A brilliant move! Would you have found that over the board?",
    () => "Brilliant! Giving up material for a winning position. Bold!",
    () => "That's a move people will talk about. Brilliant!",
  ],
  greatMate: [
    (c) => `A great move! It keeps the forced mate in ${c.mateAfter}.`,
    (c) => `Great find! Mate in ${c.mateAfter} is still on.`,
  ],
  great: [
    () => "A great move! It was the only move that keeps the position together.",
    () => "Great find! Everything else would have been worse.",
    () => "That's a great move. Not easy to spot!",
    () => "Only move, and you found it. Great!",
  ],
  bestMate: [
    (c) => `The best move. Mate in ${c.mateAfter} is on the board.`,
    (c) => `Perfect! Forced mate in ${c.mateAfter}.`,
    (c) => `Best! There's no escape now: mate in ${c.mateAfter}.`,
  ],
  bestCapture: [
    (c) => `The best move. Taking the ${c.piece} is exactly right.`,
    (c) => `Grabbing the ${c.piece} is the best choice here.`,
    (c) => `Best! The ${c.piece} was there for the taking.`,
  ],
  best: [
    () => "That's the best move in this position.",
    () => "Best move! The engine agrees with you.",
    () => "Exactly what Stockfish would play.",
    () => "Spot on. That's the best move.",
    () => "You found the best move. Nice!",
  ],
  excellentCapture: [
    (c) => `Excellent. Winning the ${c.piece} is a strong choice.`,
    (c) => `Excellent! Taking the ${c.piece} works well here.`,
  ],
  excellent: [
    (c) => `Excellent. ${c.best} was only slightly better.`,
    (c) => `Very good move! Almost as strong as ${c.best}.`,
    () => "Excellent! That keeps everything under control.",
    (c) => `Strong move. ${c.best} was a hair better, but this is great.`,
  ],
  good: [
    (c) => `A solid move, but ${c.best} was more precise.`,
    (c) => `That's fine, but ${c.best} was a bit stronger.`,
    (c) => `Good enough. ${c.best} would have been more accurate.`,
    () => "A decent move. Not the best, but it keeps you in the game.",
  ],
  inaccuracyMate: [
    (c) => `That lets a forced mate slip. ${c.best} would have kept mate in ${c.mateBefore}.`,
    (c) => `Mate in ${c.mateBefore} was there! ${c.best} keeps it going.`,
  ],
  inaccuracy: [
    (c) => `That's not quite right. ${c.best} was better.`,
    (c) => `Hmm, a small slip. I'd have played ${c.best}.`,
    (c) => `An inaccuracy. ${c.best} keeps more of your advantage.`,
    (c) => `Not ideal. Look at ${c.best} instead.`,
  ],
  mistakeAllowsMate: [
    (c) => `A mistake. Now your opponent has mate in ${c.mateAfter}. ${c.best} was needed.`,
    (c) => `Careful! That allows mate in ${c.mateAfter}. ${c.best} was the defense.`,
  ],
  mistakeMissedMate: [
    (c) => `You missed a forced mate in ${c.mateBefore}. ${c.best} was the way.`,
    (c) => `Mate in ${c.mateBefore} was available with ${c.best}!`,
  ],
  mistake: [
    (c) => `That's a mistake. ${c.best} would have kept your advantage.`,
    (c) => `Ouch, a mistake. ${c.best} was much better.`,
    (c) => `That gives away a lot. ${c.best} was the move.`,
    (c) => `Not good. Take a closer look at ${c.best}.`,
  ],
  missMate: [
    (c) => `You missed a forced mate in ${c.mateBefore}! ${c.best} was the move.`,
    (c) => `So close! ${c.best} was mate in ${c.mateBefore}.`,
  ],
  miss: [
    (c) => `Your opponent made a mistake, but you missed the chance to punish it. ${c.best} was much stronger.`,
    (c) => `A missed opportunity! ${c.best} would have taken advantage of that.`,
    (c) => `Your opponent slipped, and you let them off the hook. ${c.best}!`,
    (c) => `There was a chance to win big with ${c.best}. Missed it!`,
  ],
  blunderAllowsMate: [
    (c) => `A blunder. This allows mate in ${c.mateAfter}. ${c.best} was the move.`,
    (c) => `Oh no! That walks into mate in ${c.mateAfter}. ${c.best} was necessary.`,
    (c) => `Big blunder: mate in ${c.mateAfter} is coming. ${c.best} would have held.`,
  ],
  blunderMaterial: [
    (c) => `A blunder. This loses a lot of material. ${c.best} was the move.`,
    (c) => `Oops, that hangs material. ${c.best} was much safer.`,
    (c) => `That drops a piece's worth. ${c.best} was the move!`,
  ],
  blunder: [
    (c) => `A blunder. ${c.best} was much better.`,
    (c) => `Yikes, that's a blunder. ${c.best} keeps you in the game.`,
    (c) => `That changes everything, and not in a good way. ${c.best}!`,
    (c) => `A big mistake. ${c.best} was the right idea.`,
  ],
} satisfies Record<string, Line[]>;

// Zusätzliche Formulierungen, damit sich der Coach seltener wiederholt
const MORE: Partial<Record<keyof typeof LINES, Line[]>> = {
  checkmate: [
    () => "Checkmate! The king has nowhere to go.",
    () => "That's the end of the story. Checkmate!",
    () => "Mate! Take a bow.",
  ],
  book: [
    (c) => `Opening theory in the ${c.opening}. So far, so good.`,
    (c) => `The ${c.opening}. Masters have played this a thousand times.`,
  ],
  bookNoName: [
    () => "Still in the book. Smooth start.",
    () => "A main line move. You know your openings!",
  ],
  forced: [() => "Forced. Sometimes the board decides for you."],
  brilliant: [
    () => "Brilliant!! I did not see that coming.",
    () => "Now THAT is chess. A brilliant sacrifice!",
    () => "Brilliant! Most players would never even consider this.",
  ],
  great: [
    () => "Great move! You found the one idea that works.",
    () => "Precise! That was the critical move.",
    () => "Great! Under pressure, you found the only good continuation.",
  ],
  best: [
    () => "Textbook. That's the best move.",
    () => "Perfect choice. I'd have played the same.",
    () => "Top engine move. Keep it up!",
    () => "Best! You're playing really accurately right now.",
    (c) => `The ${c.moved} goes to exactly the right square.`,
  ],
  bestCapture: [
    (c) => `Yes! Taking the ${c.piece} is the best move.`,
    (c) => `Free ${c.piece}? Don't mind if I do. Best move!`,
  ],
  excellent: [
    () => "Excellent! Very close to perfect.",
    (c) => `A strong ${c.moved} move. Only ${c.best} was a touch better.`,
    () => "Excellent. That keeps the pressure on.",
  ],
  excellentCapture: [(c) => `Excellent. The ${c.piece} capture makes a lot of sense.`],
  good: [
    (c) => `Playable, but ${c.best} was the cleaner option.`,
    () => "Okay move. There was something a little better, though.",
    (c) => `Not bad! Still, keep ${c.best} in mind for positions like this.`,
  ],
  inaccuracy: [
    (c) => `Close, but not quite. ${c.best} was the better idea.`,
    (c) => `That loosens your position a bit. ${c.best} was more precise.`,
    (c) => `A little careless. ${c.best} would have been stronger.`,
    () => "Hmm, I'm not so sure about that one.",
  ],
  mistake: [
    (c) => `That hurts. ${c.best} was the move to find.`,
    (c) => `A real mistake. With ${c.best} you'd still be fine.`,
    (c) => `Careful, that was a serious slip. ${c.best} was much safer.`,
    () => "That move makes things a lot harder for you.",
  ],
  miss: [
    (c) => `Your opponent left the door open, but you didn't walk through. ${c.best}!`,
    (c) => `Look again! ${c.best} would have punished that.`,
    () => "There was a tactic hiding here. Missed it!",
  ],
  blunder: [
    (c) => `Oh no... ${c.best} was the move here.`,
    (c) => `That's a game-changer, sadly for you. ${c.best} was needed.`,
    (c) => `Ouch! Blunder. Always check your opponent's threats. ${c.best} was best.`,
    () => "That's a blunder. Take a deep breath, it happens to everyone.",
  ],
  blunderMaterial: [
    (c) => `The ${c.moved} move hangs material. ${c.best} was the safe choice.`,
    (c) => `Material is falling. ${c.best} would have avoided this.`,
  ],
};
for (const [key, extra] of Object.entries(MORE)) {
  LINES[key as keyof typeof LINES] = [...LINES[key as keyof typeof LINES], ...(extra ?? [])] as never;
}

// Fehler des Gegners: positiv und auf Gelegenheit ausgerichtet
const OPPONENT_ERR: Partial<Record<MoveClassification, Line[]>> = {
  [MoveClassification.Blunder]: [
    () => "That's a gift. Punish it!",
    () => "Your opponent just blundered. Can you find the best reply?",
    () => "Wow, a huge slip from your opponent. Time to strike!",
    () => "That's a big opening for you. Don't let it pass!",
    () => "Your opponent just hung the game. Make it count!",
  ],
  [MoveClassification.Mistake]: [
    () => "Your opponent just left you an opening. Can you find it?",
    () => "A mistake from your opponent. Look for the strongest reply!",
    () => "Your opponent slipped. Time to take advantage!",
    () => "That's a real chance for you. What's the best way to punish it?",
    () => "Nice, your opponent went wrong. Find the punishment!",
  ],
  [MoveClassification.Miss]: [
    () => "Your opponent overlooked something. Is there a tactic for you?",
    () => "They missed their chance. Now look for yours!",
    () => "Your opponent let it slip. Keep the pressure on!",
    () => "That's an opportunity. Can you spot it?",
  ],
  [MoveClassification.Inaccuracy]: [
    () => "Your opponent wasn't precise there. Look for a way to take advantage!",
    () => "A small slip from your opponent. Can you make it hurt?",
    () => "That loosens their position. See what you can do with it!",
    () => "Not the best from your opponent. There may be something for you here.",
  ],
};

// Besondere Züge: bei guten Zügen gern statt des Standardspruchs
const SPECIAL = {
  castle: [
    () => "Castling! King safe, rook in the game.",
    () => "Good call to castle. Safety first.",
    () => "Castled. Your king can relax now.",
  ],
  promotion: [
    (c) => `A new ${c.promoted ?? "queen"}! Promotion is always fun.`,
    () => "The pawn made it all the way. Promotion!",
  ],
  check: [
    () => "Check! Keep the king on the run.",
    () => "Check, and a strong one too.",
    () => "Check! Your opponent has to react.",
  ],
} satisfies Record<string, Line[]>;

// Anhang je nach Stellung nach dem Zug (aus Sicht des Ziehenden, in Bauerneinheiten)
const TAIL_WINNING: Line[] = [
  () => "You're clearly winning now.",
  () => "The position is in your hands.",
  () => "Now convert it!",
];
const TAIL_LOSING: Line[] = [
  () => "Things look difficult now.",
  () => "You'll need to fight to hold this.",
  () => "Your opponent is on top now.",
];

const pick = (pool: Line[], seed: string, ctx: Ctx) =>
  pool[hashString(seed) % pool.length](ctx);

/**
 * Regelbasiert aus Klassifikation + Engine-Linien, mit wechselnden Formulierungen.
 */
export const getCoachComment = ({
  classification,
  lastMove,
  bestMoveSan,
  lineBefore,
  lineAfter,
  opening,
  isCheckmate,
  byOpponent,
}: CoachInput): string => {
  const isWhite = lastMove.color === "w";
  const mateBefore = forMover(lineBefore?.mate, isWhite);
  const mateAfter = forMover(lineAfter?.mate, isWhite);
  const cpAfter = forMover(lineAfter?.cp, isWhite);

  const hadForcedMate = mateBefore !== undefined && mateBefore > 0;
  const keepsMate = mateAfter !== undefined && mateAfter > 0;
  const allowsMate = mateAfter !== undefined && mateAfter < 0;

  const ctx: Ctx = {
    best: bestMoveSan ?? "the engine move",
    // Nur wenn der Gegner nicht direkt zurückschlägt: sonst ist es ein Tausch, kein gewonnenes Stück
    piece:
      lastMove.captured && !isRecaptured(lineAfter, lastMove.to) ? PIECE_NAMES[lastMove.captured] : undefined,
    moved: PIECE_NAMES[lastMove.piece] ?? "piece",
    promoted: lastMove.promotion ? PIECE_NAMES[lastMove.promotion] : undefined,
    mateBefore,
    mateAfter: mateAfter !== undefined ? Math.abs(mateAfter) : undefined,
    opening,
  };
  // Seed: Stellung + Zug -> derselbe Zug bekommt immer denselben Spruch
  const seed = `${lastMove.before}|${lastMove.san}`;
  const say = (pool: Line[]) => pick(pool, seed, ctx);

  if (isCheckmate) return say(LINES.checkmate);

  const oppPool = byOpponent && classification ? OPPONENT_ERR[classification] : undefined;
  if (oppPool) return say(oppPool);

  const base = getBaseComment();
  if (!base) return "";

  // Stellungs-Anhang: nur manchmal, und nur wenn er zur Bewertung passt
  const tailSeed = hashString(`${seed}|tail`);
  const good = [MoveClassification.Brilliant, MoveClassification.Great, MoveClassification.Best, MoveClassification.Excellent].includes(classification as MoveClassification);
  const bad = [MoveClassification.Mistake, MoveClassification.Miss, MoveClassification.Blunder].includes(classification as MoveClassification);
  if (tailSeed % 3 === 0 && cpAfter !== undefined && mateAfter === undefined) {
    if (good && cpAfter >= 300) return `${base} ${pick(TAIL_WINNING, seed, ctx)}`;
    if (bad && cpAfter <= -300) return `${base} ${pick(TAIL_LOSING, seed, ctx)}`;
  }
  return base;

  function getBaseComment(): string {
  const special =
    lastMove.san.startsWith("O-O")
      ? SPECIAL.castle
      : lastMove.promotion
        ? SPECIAL.promotion
        : lastMove.san.includes("+")
          ? SPECIAL.check
          : undefined;
  const isGoodish =
    classification === MoveClassification.Best ||
    classification === MoveClassification.Excellent ||
    classification === MoveClassification.Good;
  if (special && isGoodish && !keepsMate && hashString(`${seed}|special`) % 2 === 0) {
    return say(special);
  }

  switch (classification) {
    case MoveClassification.Book:
      return say(opening ? LINES.book : LINES.bookNoName);
    case MoveClassification.Forced:
      return say(LINES.forced);
    case MoveClassification.Brilliant:
      return say(LINES.brilliant);
    case MoveClassification.Great:
      return say(keepsMate ? LINES.greatMate : LINES.great);
    case MoveClassification.Best:
      if (keepsMate) return say(LINES.bestMate);
      if (ctx.piece) return say(LINES.bestCapture);
      return say(LINES.best);
    case MoveClassification.Excellent:
      return say(ctx.piece ? LINES.excellentCapture : LINES.excellent);
    case MoveClassification.Good:
      return say(LINES.good);
    case MoveClassification.Inaccuracy:
      return say(hadForcedMate && !keepsMate ? LINES.inaccuracyMate : LINES.inaccuracy);
    case MoveClassification.Mistake:
      if (allowsMate) return say(LINES.mistakeAllowsMate);
      if (hadForcedMate && !keepsMate) return say(LINES.mistakeMissedMate);
      return say(LINES.mistake);
    case MoveClassification.Miss:
      return say(hadForcedMate && !keepsMate ? LINES.missMate : LINES.miss);
    case MoveClassification.Blunder:
      if (allowsMate) return say(LINES.blunderAllowsMate);
      if (cpAfter !== undefined && cpAfter < -300 && losesMaterial(lastMove.after, lineAfter, isWhite))
        return say(LINES.blunderMaterial);
      return say(LINES.blunder);
    default:
      return "";
  }
  }
};

/** Schlägt der Gegner in der besten Antwort sofort auf dem Zielfeld zurück? */
const isRecaptured = (line: LineEval | undefined, square: string): boolean =>
  line?.pv?.[0]?.slice(2, 4) === square;

/** Verliert der Ziehende in der besten Folge (Gegner, ich, Gegner) mind. eine Leichtfigur an Material? */
export const losesMaterial = (fenAfter: string, line: LineEval | undefined, isWhite: boolean): boolean => {
  const pv = line?.pv ?? [];
  const plies = pv.length >= 3 ? 3 : pv.length >= 1 ? 1 : 0;
  if (!plies) return false;
  try {
    const game = new Chess(fenAfter);
    const start = getMaterialDifference(fenAfter);
    for (const uci of pv.slice(0, plies)) game.move(uciMoveParams(uci));
    const diff = getMaterialDifference(game.fen()) - start;
    return (isWhite ? diff : -diff) <= -3;
  } catch {
    return false;
  }
};

/** Bewertung anzeigen: "+0.34", "-1.20", "M3", "-M2" */
export const formatEval = (line?: LineEval): string | undefined => {
  if (!line) return undefined;
  // Matt auf dem Brett (keine Folge): Ergebnis statt "M1"
  if (line.mate !== undefined && !line.pv?.length) return line.mate > 0 ? "1-0" : "0-1";
  if (line.mate !== undefined) return `${line.mate < 0 ? "-" : ""}M${Math.abs(line.mate)}`;
  if (line.cp === undefined) return undefined;
  const value = line.cp / 100;
  return `${value > 0 ? "+" : ""}${value.toFixed(2)}`;
};

/** Bewertungsverb: "is best", "is an inaccuracy", ... */
export const CLASSIFICATION_PHRASES: Record<MoveClassification, string> = {
  [MoveClassification.Brilliant]: "is brilliant",
  [MoveClassification.Great]: "is a great move",
  [MoveClassification.Best]: "is best",
  [MoveClassification.Excellent]: "is excellent",
  [MoveClassification.Good]: "is good",
  [MoveClassification.Book]: "is a book move",
  [MoveClassification.Forced]: "is forced",
  [MoveClassification.Inaccuracy]: "is an inaccuracy",
  [MoveClassification.Mistake]: "is a mistake",
  [MoveClassification.Miss]: "is a miss",
  [MoveClassification.Blunder]: "is a blunder",
};
