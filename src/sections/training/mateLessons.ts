export interface MateLesson {
  id: string;
  name: string;
  short: string;
  /** Fallback goal for lessons without an exact solver */
  goal: number;
  /** Exact distance to mate (full moves, white to move) per start; verified by scripts/check-basic-mates.mjs */
  optimal?: number[];
  advanced?: boolean;
  steps: string[];
  /** White to move; the defending king is central */
  starts: string[];
}

export const MATE_LESSONS: MateLesson[] = [
  {
    id: "kq",
    name: "King + Queen vs King",
    short: "Q + K",
    goal: 11,
    optimal: [7, 9, 7],
    steps: [
      "Use the queen to box the enemy king in, staying a knight's move away from it so it cannot attack her.",
      "Shrink the box one step at a time: every queen move should take away a row or file.",
      "When the king is on the edge, bring your own king closer. Stay two squares apart, a king's move away from the queen's checking square.",
      "Before every move, check that the black king still has a legal move. If not, it is stalemate!",
      "Deliver mate with the queen next to the king, protected by your king.",
    ],
    starts: [
      "8/8/8/4k3/8/8/8/3QK3 w - - 0 1",
      "8/8/3k4/8/8/8/Q7/4K3 w - - 0 1",
      "8/8/8/3k4/8/2K5/7Q/8 w - - 0 1",
    ],
  },
  {
    id: "kr",
    name: "King + Rook vs King",
    short: "R + K",
    goal: 16,
    optimal: [14, 12, 14],
    steps: [
      "Cut the enemy king off with the rook along a rank or file, a safe distance away.",
      "Bring your king up to face the enemy king, with one square between them (opposition).",
      "When the kings face each other, give a rook check from a distance (the other side of the board). The king must step back.",
      "Repeat, and the king is pushed to the edge one row at a time.",
      "On the edge, face the king with your king and mate with the rook along the edge.",
    ],
    starts: [
      "8/8/8/4k3/8/8/8/R3K3 w - - 0 1",
      "8/8/3k4/8/8/4K3/8/7R w - - 0 1",
      "8/8/8/8/3k4/8/R7/4K3 w - - 0 1",
    ],
  },
  {
    id: "2r",
    name: "Two Rooks (the ladder)",
    short: "2R + K",
    goal: 8,
    steps: [
      "Check the king along a rank with one rook. It is cut off from that rank and everything behind it.",
      "Check along the next rank with the other rook, so the rooks leap-frog each other up the board.",
      "Always keep the rooks on different ranks, so they protect each other but cannot be attacked by the king.",
      "Repeat until the king reaches the edge, where the last rook check is mate.",
    ],
    starts: [
      "8/8/8/4k3/8/8/8/R3K2R w - - 0 1",
      "8/8/3k4/8/8/8/R6R/4K3 w - - 0 1",
      "8/8/8/3k4/8/8/1R4R1/4K3 w - - 0 1",
    ],
  },
  {
    id: "2b",
    name: "Two Bishops vs King",
    short: "2B + K",
    goal: 20,
    advanced: true,
    steps: [
      "Put the bishops side by side on adjacent diagonals; together they form a wall the king cannot cross.",
      "Walk the wall forward, one bishop at a time, to push the king towards an edge and then a corner.",
      "Bring your king up to help. It is needed for the final mate.",
      "Drive the king into a corner. Beware of stalemate when it has no moves left.",
      "Finish with a bishop check supported by the other bishop and your king.",
    ],
    starts: [
      "8/8/8/4k3/8/8/8/2B1KB2 w - - 0 1",
      "8/8/3k4/8/8/8/8/2BK1B2 w - - 0 1",
      "8/8/8/3k4/8/2K5/8/2BB4 w - - 0 1",
    ],
  },
  {
    id: "bn",
    name: "Bishop + Knight vs King",
    short: "B + N + K",
    goal: 33,
    advanced: true,
    steps: [
      "The king can only be mated in a corner of the same colour as your bishop. Drive it there.",
      "Use king, bishop and knight together to push the king to the edge and keep it from the wrong corner.",
      "Get the king to the edge, then work it towards the corner that matches your bishop.",
      "Mind the 50-move rule: every pawn move or capture resets it, but you have none, so you have exactly 50 moves.",
      "The final pattern: the knight and bishop take away the corner squares, and your king supports the mate.",
    ],
    starts: [
      "8/8/8/4k3/8/8/8/2B1KN2 w - - 0 1",
      "8/8/3k4/8/8/8/8/2BK1N2 w - - 0 1",
    ],
  },
];

export const MATE_PATTERNS: { theme: string; name: string; text: string }[] = [
  { theme: "mateIn1", name: "Mate in 1", text: "Find the one move that checkmates immediately." },
  { theme: "mateIn2", name: "Mate in 2", text: "Force mate on the second move. Look for checks and forcing moves." },
  { theme: "mateIn3", name: "Mate in 3", text: "Plan a forced three-move mating sequence." },
  { theme: "backRankMate", name: "Back rank mate", text: "A rook or queen checks the king on its back rank while its own pawns block the escape squares." },
  { theme: "smotheredMate", name: "Smothered mate", text: "A knight checks a king that is surrounded by its own pieces and has no square to go to." },
  { theme: "anastasiaMate", name: "Anastasia's mate", text: "A knight and a rook trap the king against the edge of the board and one of its own pieces." },
  { theme: "arabianMate", name: "Arabian mate", text: "A knight and a rook trap the king in the corner. The knight protects the rook that gives mate." },
  { theme: "bodenMate", name: "Boden's mate", text: "Two bishops on crossing diagonals mate a king hemmed in by its own pieces." },
  { theme: "doubleBishopMate", name: "Double bishop mate", text: "Two bishops on adjacent diagonals cover the escape squares and deliver mate." },
  { theme: "dovetailMate", name: "Dovetail mate", text: "A queen checks a king whose escape squares are blocked by its own pieces, protected by a second piece diagonally." },
  { theme: "hookMate", name: "Hook mate", text: "A rook, protected by a knight, mates a king whose escape squares are covered by a pawn." },
  { theme: "killBoxMate", name: "Kill box mate", text: "A rook protected by a queen mates next to the king, and the queen covers all escape squares." },
  { theme: "vukovicMate", name: "Vukovic mate", text: "A rook and a knight team up: the knight covers the escape squares while the rook delivers mate on the edge." },
];

/** Goal margin over the optimal mate for lessons with an exact solver */
export const GOAL_MARGIN = 2;
export const goalFor = (l: MateLesson, startIdx: number) => (l.optimal ? l.optimal[startIdx] + GOAL_MARGIN : l.goal);
