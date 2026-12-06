// Move-order lessons: "Which opening is this?" (from transpositions.generated.ts, scripts/build-transpositions.mjs),
// reaching the d4 setups against 1.c4 / 1.Nf3, and move-order slips (options checked with Stockfish, depth 18).
import { Chess } from "chess.js";
import type { CourseStep, Lesson } from "../courses/types";
import { GENERATED_TRANSPOSITIONS } from "./transpositions.generated";

const fenAfter = (line: string) => {
  const g = new Chess();
  if (line) line.split(" ").forEach((m) => g.move(m));
  return g.fen();
};
const base = (name: string) => name.split(":")[0];

// gambits and sub-sub-variations make the names too close to each other for a quiz
const QUIZ = GENERATED_TRANSPOSITIONS.filter((t) => !/Gambit|,/.test(t.name));

const quizSteps: CourseStep[] = [
  {
    kind: "explain",
    title: "Same position, other road",
    text: "Many openings can be reached by more than one move order. What counts is the position on the board, not the order the moves came in. In this quiz each position was reached by an unusual order: name the opening anyway.",
    fen: fenAfter(""),
  },
  ...QUIZ.flatMap((t, k): CourseStep[] => {
    const others = QUIZ.filter((o) => base(o.name) !== base(t.name));
    const wrong = [others[k % others.length].name, others[(k + 1) % others.length].name];
    const at = k % 3;
    return [
      { kind: "explain", title: `Position ${k + 1}`, text: "Step through this move order with Next. Which opening do you end up in?", fen: fenAfter(""), line: t.orders[0] },
      {
        kind: "choice",
        text: "Which opening is on the board?",
        fen: t.fen,
        options: [...wrong.slice(0, at), t.name, ...wrong.slice(at)] as [string, string, string],
        correct: at as 0 | 1 | 2,
        why: `It is the ${t.name}. The position is exactly the same as after the usual move order, so the same plans apply.`,
      },
      { kind: "explain", title: "The usual road", text: `This is the usual move order of the ${t.name}. It ends in the very same position.`, fen: fenAfter(""), line: t.orders[t.orders.length - 1] },
    ];
  }),
];

const setup = (title: string, start: string, rest: string, text: string): CourseStep => {
  const [solution, ...then] = rest.split(" ");
  return { kind: "guided", title, text, fen: fenAfter(start), solution, then, offPlan: "Playable, but it leaves your usual setup. Steer back to the position you know." };
};

const setupSteps: CourseStep[] = [
  {
    kind: "explain",
    title: "Your d4 setup against 1.c4 and 1.Nf3",
    text: "Against 1.c4 or 1.Nf3 you do not need a new opening. Most players soon push d4 anyway, and with the right order you land in the same position as after 1.d4. Play Black's moves; White's answers are the most common ones.",
    fen: fenAfter("c4"),
  },
  setup("Slav against 1.c4", "c4", "c6 d4 d5", "Slav players answer 1.c4 with ...c6. After d4 and ...d5 you are in a normal Slav."),
  setup("Slav against 1.Nf3", "Nf3", "d5 c4 c6 d4 Nf6", "Against the knight opening start with ...d5. If White plays c4, support the centre with ...c6, and after d4 the Slav is on the board."),
  setup("Queen's Gambit Declined against 1.c4", "c4", "e6 Nc3 d5 d4 Nf6", "...e6 and ...d5 build the Queen's Gambit Declined centre. Once White plays d4 it is the same position as after 1.d4."),
  setup("Nimzo-Indian against 1.c4", "c4", "Nf6 Nc3 e6 d4 Bb4", "Start with ...Nf6 and ...e6. When White plays Nc3 and d4, the pin ...Bb4 gives you the Nimzo-Indian. If White plays e4 instead of d4, you are in a different opening: keep developing and fight for the centre with ...d5 or ...c5."),
  setup("King's Indian against 1.Nf3", "Nf3", "Nf6 c4 g6 Nc3 Bg7 d4 O-O", "The King's Indian setup works against almost anything: knight, fianchetto, castle. After d4 it is a normal King's Indian, and ...d6 with ...e5 comes next."),
];

const slip = (line: string, options: [string, string, string], correct: 0 | 1 | 2, text: string, why: string): CourseStep => ({
  kind: "choice",
  text,
  fen: fenAfter(line),
  options,
  correct,
  why,
});

const slipSteps: CourseStep[] = [
  {
    kind: "explain",
    title: "When the order matters",
    text: "A move can be good in one order and bad one move earlier. These positions come from real repertoire lines: find the move that gets the order wrong.",
    fen: fenAfter("d4 d5 c4 c6 Nf3 Nf6 Nc3"),
  },
  slip(
    "d4 d5 c4 c6 Nf3 Nf6 Nc3",
    ["dxc4", "Bf5", "e6"],
    1,
    "Slav: one of these moves is the classic move-order slip. Which one?",
    "...Bf5 at once lets White play cxd5 and Qb3, hitting b7 and d5 together, and White keeps an easy edge. Taking on c4 first (or ...e6) avoids it; the bishop comes out later."
  ),
  slip(
    "e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4 cxd4",
    ["Bd7", "Nge7", "Nxd4"],
    2,
    "French Advance: d4 looks loose. Which move walks into a trick?",
    "...Nxd4? Nxd4 Qxd4 and Bb5+ wins the queen, because the king is in check and the queen hangs on d4. First ...Bd7 covers b5; then the d4 pawn really is a target."
  ),
  slip(
    "d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5",
    ["Nxd5", "e3", "Nf3"],
    0,
    "Queen's Gambit Declined, White to move: d5 seems to hang because the f6 knight is pinned. Which move falls for the trap?",
    "Nxd5? is the old trap: ...Nxd5! Bxd8 Bb4+ and Black takes the queen back with more. The pin is not real because Black gives up the queen with check. e3 or Nf3 keep the normal game."
  ),
  slip(
    "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Qe2",
    ["Ndf6", "e6", "Ngf6"],
    2,
    "Caro-Kann: the queen on e2 sets a trap. Which knight move is a disaster?",
    "...Ngf6?? walks into Nd6 mate: the e7 pawn cannot move because the queen pins it to the king. ...Ndf6 develops safely; ...e6 is also fine."
  ),
];

const lesson = (id: string, title: string, tagline: string, family: string | undefined, steps: CourseStep[], remember: string[]): Lesson => ({
  id,
  level: "intermediate",
  title,
  tagline,
  themes: [],
  weaknessIds: [],
  family,
  steps,
  remember,
});

export const TRANSPOSITION_LESSONS: Lesson[] = [
  lesson("trans-which-opening", "Which opening is this?", "Name the opening after an unusual move order", undefined, quizSteps, [
    "The position decides the opening, not the move order.",
    "Know the plans of your position and you can play it from any road.",
  ]),
  lesson("trans-d4-setup", "Your setup against 1.c4 and 1.Nf3", "Reach your 1.d4 defence from the flank openings", undefined, setupSteps, [
    "Against 1.c4 and 1.Nf3 pick the moves that keep your 1.d4 setup possible.",
    "Most flank openings turn into d4 positions within a few moves.",
  ]),
  lesson("trans-move-order", "Move-order slips", "One move too early can cost a pawn or the queen", undefined, slipSteps, [
    "Before an active move, check what the opponent's next check or capture does.",
    "Bring the bishop out only when the pawn it leaves behind is covered.",
  ]),
];
