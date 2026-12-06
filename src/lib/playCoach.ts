import { Chess, Move } from "chess.js";
import type { CoachMood } from "@/sections/analysis/review/coachFace";
import { MoveClassification } from "@/types/enums";

export interface CoachLine {
  text: string;
  mood: CoachMood;
}

type Pool = { moods: CoachMood[]; lines: string[] };

const POOLS = {
  greeting: {
    moods: ["hello"],
    lines: [
      "Let's play! I'll play at about {elo}.",
      "Good luck! My strength is around {elo} today.",
      "Ready when you are. I'm set to roughly {elo}.",
    ],
  },
  blunder: {
    moods: ["amazed", "happy"],
    lines: [
      "Oh, thank you! That one helps me a lot.",
      "Are you sure about that move?",
      "I'll gladly take that gift.",
      "That looked a bit hasty...",
    ],
  },
  praise: {
    moods: ["neutral", "skeptical", "worried"],
    lines: [
      "Hm, that's a good move.",
      "Not bad at all. I need to be careful now.",
      "You see more than I expected.",
      "Well played. That makes things harder for me.",
    ],
  },
  taunt: {
    moods: ["happy"],
    lines: [
      "Now it gets uncomfortable for you.",
      "I think I have the upper hand now.",
      "Let's see how you handle this.",
      "That's a nasty one, isn't it?",
    ],
  },
  userCheck: {
    moods: ["worried", "skeptical"],
    lines: [
      "Check! I have to respond.",
      "Hm, you want to chase my king?",
      "Careful with that king hunt.",
    ],
  },
  userCapture: {
    moods: ["skeptical", "neutral"],
    lines: [
      "You took a piece. Fair enough.",
      "A capture. Let me think about that.",
      "Alright, that trade is on the board.",
    ],
  },
  chat: {
    moods: ["neutral", "skeptical"],
    lines: [
      "Hm, let me think about this one.",
      "Interesting. Your move again.",
      "I see what you're planning.",
      "The position is getting sharper.",
    ],
  },
  drawDeclined: {
    moods: ["skeptical", "happy"],
    lines: [
      "No draw yet. I still see chances.",
      "I'd rather keep playing.",
      "Not this time. Ask me again later.",
    ],
  },
  drawAccepted: {
    moods: ["neutral"],
    lines: [
      "Fair enough, a draw it is.",
      "Deal. The position is balanced anyway.",
    ],
  },
  won: {
    moods: ["happy"],
    lines: [
      "That was my game this time. Want a rematch?",
      "Good fight, but I got there first.",
      "Checkmate is checkmate. Thanks for the game!",
    ],
  },
  lost: {
    moods: ["shocked", "amazed"],
    lines: [
      "Well played, you got me!",
      "I did not see that coming. Congratulations!",
      "You earned that win. Rematch?",
    ],
  },
  draw: {
    moods: ["neutral"],
    lines: ["A draw. Evenly matched.", "Nobody could break through. Not bad!"],
  },
  resign: {
    moods: ["happy", "neutral"],
    lines: [
      "Resigning already? We can always try again.",
      "Fine, I'll take the point. Another game?",
    ],
  },
  timeout: {
    moods: ["happy"],
    lines: [
      "Your clock ran out. Time matters too!",
      "Flag! Think a little faster next time.",
    ],
  },
} satisfies Record<string, Pool>;

export type CoachLineKey = keyof typeof POOLS;

let lastText = "";

const rand = <T>(a: T[]): T => a[Math.floor(Math.random() * a.length)];

/** Random line of a pool, never the same text twice in a row */
export const coachLine = (key: CoachLineKey, elo?: number): CoachLine => {
  const pool: Pool = POOLS[key];
  const text = rand(
    pool.lines.length > 1
      ? pool.lines.filter((l) => l !== lastText)
      : pool.lines
  );
  lastText = text;
  return { text: text.replace("{elo}", `${elo}`), mood: rand(pool.moods) };
};

/** One simple fact about the coach's plans */
const planLine = (game: Chess, coach: "w" | "b"): CoachLine => {
  const rights = game.getCastlingRights(coach);
  const pieces = game
    .fen()
    .split(" ")[0]
    .replace(/[^a-zA-Z]/g, "").length;
  const text =
    pieces <= 12
      ? "I'll bring my king into the game and push my pawns."
      : rights.k || rights.q
        ? "I want to castle and bring my rooks to the center."
        : game.history().length < 24
          ? "I'd like to finish developing my pieces."
          : "I'm looking for a weak spot in your position.";
  lastText = text;
  return { text, mood: "neutral" };
};

export interface MoveFacts {
  /** The user's move just played (game is at the position after it) */
  userMove?: Move;
  /** The coach's reply */
  coachMove?: Move;
  /** Win-percentage change caused by the user's move, from the user's view (undefined: unknown) */
  swing?: number;
  /** User's win percentage after their move */
  userWin?: number;
  /** Coach's win percentage gain from its own move (vs. before it) */
  coachGain?: number;
  planDue: boolean;
  game: Chess;
  coach: "w" | "b";
}

/** At most one line per move pair; undefined = nothing worth saying */
export const commentOnMoves = (f: MoveFacts): CoachLine | undefined => {
  if (f.swing !== undefined && f.swing <= -15) return coachLine("blunder");
  if (
    f.swing !== undefined &&
    (f.swing >= 5 ||
      (f.swing >= -3 && (f.userWin ?? 0) >= 70 && Math.random() < 0.4))
  ) {
    return coachLine("praise");
  }
  if (
    (f.coachGain ?? 0) >= 15 ||
    (f.coachMove?.san.includes("+") && Math.random() < 0.6)
  ) {
    return coachLine("taunt");
  }
  if (f.planDue && Math.random() < 0.35) return planLine(f.game, f.coach);
  if (f.userMove?.san.includes("+") && Math.random() < 0.35)
    return coachLine("userCheck");
  if (f.userMove?.captured && Math.random() < 0.25)
    return coachLine("userCapture");
  if (Math.random() < 0.2) return coachLine("chat");
  return undefined;
};

/** Opening remark on the user's very first move (normal/challenge) */
export const firstMoveLine = (san: string): CoachLine => {
  const lines = [
    `${san}, alright. Let's see where this goes.`,
    `${san}! A fine way to start.`,
    `Opening with ${san}? I know that one.`,
  ];
  const text = rand(lines);
  lastText = text;
  return { text, mood: "neutral" };
};

/** Training: teacher feedback on the user's move. `best` = SAN of the engine move, if different */
export const teacherLine = (
  cls: MoveClassification | undefined,
  played: string,
  best?: string
): CoachLine | undefined => {
  const better = best && best !== played ? best : undefined;
  const pick = (mood: CoachMood, lines: string[]): CoachLine => {
    const text = rand(lines.length > 1 ? lines.filter((l) => l !== lastText) : lines);
    lastText = text;
    return { text, mood };
  };
  switch (cls) {
    case MoveClassification.Brilliant:
      return pick("amazed", [`Brilliant! ${played} is a real find.`, `Wow, ${played}! I didn't expect you to see that.`]);
    case MoveClassification.Great:
      return pick("amazed", [`Great move! ${played} was the only good one here.`, `${played}, exactly right. Well found!`]);
    case MoveClassification.Best:
      return pick("happy", [`Nice, ${played} was the best move.`, `Exactly, ${played} is what I'd play too.`, `Perfect, that's the engine move.`]);
    case MoveClassification.Excellent:
      return pick("happy", [`Excellent, ${played} is almost as good as it gets.`, `Very good move.`]);
    case MoveClassification.Good:
      return pick("neutral", better ? [`Good move. ${better} was a little stronger, though.`, `That's fine. I'd have preferred ${better}.`] : [`Good move.`]);
    case MoveClassification.Book:
      return pick("neutral", [`${played} is a book move. Theory!`, `Straight from the opening book.`]);
    case MoveClassification.Inaccuracy:
      return pick("skeptical", better ? [`Hm, I wouldn't have played that. ${better} was better.`, `A small inaccuracy. Try ${better} next time.`] : [`A small inaccuracy.`]);
    case MoveClassification.Mistake:
      return pick("worried", better ? [`That's a mistake. ${better} was much better.`, `Careful! ${better} would have kept your position.`] : [`That's a mistake.`]);
    case MoveClassification.Miss:
      return pick("skeptical", better ? [`You missed a chance! ${better} was strong here.`] : [`You missed a chance there.`]);
    case MoveClassification.Blunder:
      return pick("shocked", better ? [`Oh no, that's a blunder. ${better} was the move. Want to take it back?`, `Ouch! ${better} was much better. Try a takeback.`] : [`Oh no, that's a blunder.`]);
    default:
      return undefined;
  }
};
