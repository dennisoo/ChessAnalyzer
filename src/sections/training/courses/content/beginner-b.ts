import type { Lesson } from "../types";

export const BEGINNER_B: Lesson[] = [
  // ---------------------------------------------------------------- b09
  {
    id: "b09",
    level: "beginner",
    title: "Double check",
    tagline: "Two checks at once: the only answer is a king move.",
    themes: ["doubleCheck"],
    weaknessIds: ["miss-mate"],
    steps: [
      {
        kind: "explain",
        title: "Two checks at once",
        fen: "4k3/8/7q/8/4N3/8/8/4R1K1 w - - 0 1",
        line: ["Nf6+", "Kf8"],
        arrows: [["e4", "f6"]],
        text: `A double check is a check from two pieces at the same moment. It usually happens when one piece steps out of the way and uncovers a line for another piece, and the piece that moves gives check too.

Here White's knight on e4 stands in front of the rook on e1. Nf6+ checks the king with the knight and opens the e-file, so the rook checks as well.

You cannot answer a double check by capturing or blocking, because the other piece would still be giving check. Black's queen on h6 can reach f6, but taking the knight does not help. The king has to move.`,
      },
      {
        kind: "explain",
        title: "Look for the blocker",
        fen: "r3k3/p4ppp/8/8/4B3/8/8/4R1K1 w - - 0 1",
        line: ["Bc6+", "Kf8", "Bxa8"],
        text: `Double checks are easy to find if you look for a blocker. Your rook, bishop or queen aims at the enemy king, but one of your own pieces stands in the way. If that blocker can move with check, you have a double check.

In this position the bishop on e4 blocks the rook on e1. Bc6+ attacks the king along the line c6-e8 and uncovers the rook at the same time. Black must move the king, and then the bishop takes the rook on a8.

Before you play a discovered check, always ask: can the piece that moves give check as well?`,
      },
      {
        kind: "explain",
        title: "A double check can be mate",
        fen: "3qkb2/5p2/8/8/4B3/8/8/4R1K1 w - - 0 1",
        line: ["Bc6#"],
        text: `A double check is strongest when the king is boxed in. Black's king on e8 has its own queen, bishop and pawn around it.

Bc6 is a double check. The bishop covers d7 and the rook covers e7, so the king has no safe square. Nothing can capture or block both checks, so it is checkmate.

Whenever the enemy king is surrounded by its own pieces, look for a double check.`,
      },
      {
        kind: "guided",
        title: "Your turn: double check mate",
        fen: "3qkb2/5p2/8/8/4N3/8/8/4R1K1 w - - 0 1",
        solution: "Nf6#",
        text: `White to move. The knight on e4 blocks the rook on e1. Find the knight jump that gives a double check and also covers the escape square d7.`,
        wrong: {
          "Nd6+": "Nd6+ is a double check too, but the knight does not cover d7, so Black simply steps to d7.",
          "Ng5+": "That only uncovers the rook, which is a single check. Black answers with ...Kd7.",
        },
      },
      { kind: "puzzle", id: "GWPVr", hint: "Which black piece can capture with a double check on the king's file?" },
      { kind: "puzzle", id: "lJv5r" },
      {
        kind: "playout",
        key: "b09-1",
        fen: "4r1k1/8/8/4b3/8/8/5P2/3QKB2 b - - 0 1",
        solution: "Bc3#",
        moves: 1,
        text: "Black to move. Mate in one with a double check.",
        hint: "The bishop must leave the e-file with check.",
      },
      { kind: "puzzle", id: "YSicN" },
      {
        kind: "choice",
        fen: "4k3/8/5N1q/8/8/8/8/4R1K1 b - - 0 1",
        text: "Black is in double check from the knight and the rook. What can Black do?",
        options: ["Capture the knight with the queen", "Move the king", "Block the rook with ...Qe6"],
        correct: 1,
        why: "Against a double check only a king move helps. Taking the knight would still leave the rook's check, and blocking the e-file would leave the knight's check. That is why a double check is so powerful.",
      },
      {
        kind: "playout",
        key: "b09-2",
        fen: "2bkq3/2p5/8/8/3N4/8/8/3R2K1 w - - 0 1",
        solution: "Nc6#",
        moves: 1,
        text: "White to move. The knight blocks the rook on the d-file. Find the knight move that mates.",
        hint: "Two knight jumps give check, but only one covers the escape square e7.",
      },
      { kind: "puzzle", id: "7A6DC", hint: "Which move gives check with two pieces at once?" },
      {
        kind: "playout",
        key: "b09-3",
        fen: "1r2k3/pp3ppp/8/3q4/4N3/8/PPP2PPP/4R1K1 w - - 0 1",
        solution: "Nf6+",
        text: "White to move. Use a double check to win the queen.",
        hint: "One knight jump checks the king and attacks the queen.",
      },
      {
        kind: "choice",
        fen: "4k3/pp3ppp/8/8/4N3/8/PPP2PPP/4R1K1 w - - 0 1",
        text: "White to move. Which of these moves gives a double check?",
        options: ["Nc3", "Rd1", "Nf6"],
        correct: 2,
        why: "Nf6 checks with the knight and uncovers the rook on the e-file. Nc3 uncovers the rook but the knight gives no check, so it is only a single check. Rd1 gives no check at all.",
      },
      { kind: "puzzle", id: "732v0" },
    ],
    remember: [
      "Look for a piece that blocks the line of another piece. If it can give check itself, you have a double check.",
      "Against a double check the only defence is a king move, so aim at a king with few free squares.",
      "A double check against a boxed-in king is often checkmate.",
    ],
  },

  // ---------------------------------------------------------------- b10
  {
    id: "b10",
    level: "beginner",
    title: "Remove the defender",
    tagline: "A guarded piece falls when you take away its guard.",
    themes: ["capturingDefender"],
    weaknessIds: ["mt-capture"],
    steps: [
      {
        kind: "explain",
        title: "Attack the guard",
        fen: "6k1/5ppp/5n2/3b2B1/8/8/PPP3PP/3R2K1 w - - 0 1",
        line: ["Bxf6", "gxf6", "Rxd5"],
        text: `A piece can look safe because another piece guards it. Then you can attack the guard instead. Remove the defender and the guarded piece falls.

Here Black's bishop on d5 is attacked by the rook on d1. It is guarded only by the knight on f6. White plays Bxf6. If Black retakes with the pawn, gxf6, the bishop on d5 has lost its guard and Rxd5 wins it.

The trade on f6 is equal, but the bishop on d5 is a free gain. Count to the end of the line, not just to the first capture.`,
      },
      {
        kind: "explain",
        title: "Even a queen can be the defender",
        fen: "r1b2rk1/p2qnppp/8/8/Q7/5N2/PP3PPP/R1B1R1K1 w - - 0 1",
        line: ["Qxd7", "Bxd7", "Rxe7"],
        text: `Black's queen on d7 guards the knight on e7, and White's rook on e1 attacks that knight.

Qxd7 takes the guard. If Black retakes with the bishop, Bxd7, the knight on e7 is no longer protected and Rxe7 wins it. Black ends up a piece down.

A queen trade can be the first step of a tactic when the enemy queen is busy guarding something.

Ask yourself three questions before you take a guarded piece:
- Who guards it?
- Can I capture, chase away or trade that guard?
- What is left unprotected afterwards?`,
      },
      {
        kind: "guided",
        title: "Your turn: take the guard",
        fen: "3r2k1/ppp3pp/8/8/3B2b1/5N2/5PPP/6K1 b - - 0 1",
        solution: "Bxf3",
        then: ["gxf3", "Rxd4"],
        text: `Black to move. White's bishop on d4 is attacked by the rook on d8, but the knight on f3 guards it. Which of your pieces can take that knight?`,
        wrong: {
          Rxd4: "That loses the exchange: Nxd4 recaptures and Black has given a rook for a bishop.",
          Rd6: "That keeps the pressure but wins nothing. The knight still guards the bishop, so remove the guard instead.",
        },
      },
      { kind: "puzzle", id: "8XwUf", hint: "Which piece guards the bishop you want to win?" },
      { kind: "puzzle", id: "vXG2q" },
      {
        kind: "playout",
        key: "b10-1",
        fen: "1k5r/1p3p2/p1p2q2/4n3/5QB1/2P3P1/PP2PP2/3R2K1 b - - 2 25",
        solution: "Qxf4",
        text: "Black to move. The bishop on g4 is guarded by the queen on f4. Remove that guard.",
        hint: "Trade queens, then see which white piece is left without a guard.",
      },
      {
        kind: "choice",
        fen: "r4rk1/p2p1ppp/1p3n2/8/1b2q3/3Q1N2/PP1B1PPP/R4RK1 w - - 0 1",
        text: "White to move. Black's queen on e4 is the only guard of the bishop on b4. How does White win material?",
        options: ["Bxb4 at once", "Qb3, avoiding the queen trade", "Qxe4 first, then Bxb4"],
        correct: 2,
        why: "Qxe4 Nxe4 removes the queen that guards the bishop, and then Bxb4 wins a whole piece. Bxb4 at once only trades bishops after ...Qxb4, and Qb3 avoids the trade but wins nothing.",
      },
      { kind: "puzzle", id: "95J4Z" },
      {
        kind: "playout",
        key: "b10-2",
        fen: "5n2/pp1r2kp/3PR3/2pP1P2/2P5/6PP/P6K/8 b - - 4 35",
        solution: "Nxe6",
        text: "Black to move. The pawn on d6 is guarded by the rook on e6. Take the rook.",
        hint: "Which of your pieces attacks the rook that guards the pawn?",
      },
      { kind: "puzzle", id: "IuHqC", hint: "Capture the piece that protects the bishop on h4." },
      {
        kind: "choice",
        fen: "r4rk1/2q1ppb1/nn4pp/1R1P4/4P3/5NP1/P1Q2PKP/2B1R3 w - - 0 1",
        text: "White to move. The rook on b5 attacks the knight on b6. Which black piece is guarding that knight?",
        options: ["The knight on a6", "The queen on c7", "The bishop on g7"],
        correct: 1,
        why: "Only the queen on c7 protects b6. Qxc7 Nxc7 pulls the knight on a6 away from its post and Rxb6 wins the knight. The knight on a6 and the bishop on g7 do not cover b6.",
      },
      { kind: "puzzle", id: "HEXKn" },
    ],
    remember: [
      "Before you take a guarded piece, find the guard: can you capture it, chase it away or trade it?",
      "A trade is good if the piece it leaves unprotected falls right afterwards.",
      "Count to the end of the line. The last capture decides who wins material.",
    ],
  },

  // ---------------------------------------------------------------- b11
  {
    id: "b11",
    level: "beginner",
    title: "Trapped pieces",
    tagline: "A piece with no safe square is as good as lost.",
    themes: ["trappedPiece"],
    weaknessIds: ["miss-hangingPiece", "blunder-hangingPiece"],
    steps: [
      {
        kind: "explain",
        title: "Take away the exits",
        fen: "6k1/5ppp/p3p3/1p4n1/3p4/P2P1P2/1PB2PK1/8 w - - 0 1",
        line: ["f4", "h6", "fxg5", "hxg5"],
        text: `A piece is trapped when it is attacked and every square it can go to is covered or blocked. You do not need to attack it twice. It is enough to take away its escape squares.

Black's knight on g5 is far from home. White plays f4 and attacks it. Look at its exits: e4 is covered by the pawn on d3 and the bishop on c2, f3 and h3 are covered by the king on g2, and e6, f7 and h7 are filled with Black's own pawns.

The knight has nowhere to go. Black can only get a pawn for it, for example with ...h6 fxg5 hxg5.`,
      },
      {
        kind: "explain",
        title: "Pieces on the edge",
        fen: "rn6/p3k3/8/1N6/8/8/8/R3K3 w - - 0 1",
        line: ["Nc7"],
        text: `Pieces on the edge of the board have few squares, and pieces blocked by their own men have even fewer. Black's rook on a8 cannot move at all: a7 holds its own pawn and b8 holds its own knight.

White plays Nc7. The knight attacks the rook, and Black's king on e7 is too far away to capture the knight. Black can try ...Kd7, but then Nxa8 wins the rook for a knight.

Before you play a move, look at your own pieces too. Are any of them short of squares?`,
      },
      {
        kind: "guided",
        title: "Your turn: trap the queen",
        fen: "rnb1kb1r/pp2pppp/2pp4/8/3P4/2q1BN2/P1P2PPP/R1Q1KB1R w KQkq - 0 8",
        solution: "Bd2",
        then: ["Qxa1", "Qxa1"],
        text: `White to move. Black's queen grabbed a pawn on c3 and now sits deep in White's camp. Its way back runs through b4 and a5, and it can also take the rook on a1. Find the move that attacks the queen and watches both b4 and a5.`,
        wrong: {
          Ke2: "That lets the queen slip away with ...Qa5.",
          Nd2: "That does not cover b4 and a5, so the queen escapes with ...Qa5.",
        },
      },
      { kind: "puzzle", id: "iW0xR", hint: "Attack the knight and count the squares it can reach." },
      { kind: "puzzle", id: "CsIMq" },
      {
        kind: "playout",
        key: "b11-1",
        fen: "r4rk1/1ppn1ppp/p2pb3/8/4PP2/P1P1P3/1P1NB2P/R3K2R w KQ - 0 1",
        solution: "f5",
        text: "White to move. Black's bishop on e6 cannot go back to d7 or f7 because its own pieces are there. Attack it with a pawn.",
        hint: "Which pawn push attacks the bishop and takes away its last square?",
      },
      {
        kind: "choice",
        fen: "8/8/8/4k1pp/5p2/7B/6K1/8 b - - 0 1",
        text: "Black to move. White's bishop has just landed on h3. How does Black win it?",
        options: ["...Kf6, walking towards it", "...Ke4, attacking the pawn", "...g4, attacking the bishop"],
        correct: 2,
        why: "After ...g4 the bishop is attacked, and its only diagonal passes through g4 and g2, where its own king stands. It has no safe square. The two king moves do not attack the bishop, so it simply runs away.",
      },
      { kind: "puzzle", id: "QWH6R" },
      {
        kind: "playout",
        key: "b11-2",
        fen: "r3k3/8/8/8/1n6/8/P3K3/RN6 b - - 0 1",
        solution: "Nc2",
        text: "Black to move. White's rook on a1 is boxed in by its own pawn and knight. Attack it where the king cannot help.",
        hint: "The knight goes to a square that attacks the rook and is two files away from the white king.",
      },
      { kind: "puzzle", id: "fITKt", hint: "A pawn push can take the last square away from a bishop." },
      {
        kind: "choice",
        fen: "6k1/p7/2p3p1/2pp1p2/4bR2/2P5/PP3K1P/8 b - - 1 32",
        text: "Black to move. White's rook on f4 has very few safe squares. Which move attacks it and closes the last one?",
        options: ["...g5", "...a5", "...Kg7"],
        correct: 0,
        why: "The rook can only retreat to h4, and ...g5 attacks it there and on f4 at the same time. The pawns on d5 and f5 already guard e4 and g4, and the bishop guards f3. ...a5 and ...Kg7 are waiting moves that let the rook escape.",
      },
      { kind: "puzzle", id: "gSIXm" },
    ],
    remember: [
      "Before you grab material, check the way back: can your piece get home if it is attacked?",
      "To trap a piece, attack it and cover every square it can go to. Pawns are the best attackers, because a piece cannot take them for free.",
      "Pieces on the edge and pieces blocked by their own men have the fewest exits.",
    ],
  },

  // ---------------------------------------------------------------- b12
  {
    id: "b12",
    level: "beginner",
    title: "Mate in one: the patterns",
    tagline: "Learn a handful of mating shapes and you will see them everywhere.",
    themes: ["mateIn1"],
    weaknessIds: ["miss-mate", "blunder-mate"],
    links: [{ label: "Checkmate patterns", href: "/training?mode=mates" }],
    steps: [
      {
        kind: "explain",
        title: "Queen with support",
        fen: "r1bqk2r/pppp1ppp/2n5/2b1p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4",
        line: ["Qxf7#"],
        text: `Checkmate means the king is in check and cannot escape. It cannot move to a safe square, it cannot capture the checking piece and nothing can block the check. There are only a few classic shapes, and knowing them makes mates easy to spot.

Pattern 1: a queen protected by another piece. The queen on h5 and the bishop on c4 both aim at f7. Qxf7 is mate: the bishop protects the queen, so the king cannot take it, and every other square next to the king is covered or blocked.

Whenever your queen can land next to the king with support, check for mate.`,
      },
      {
        kind: "explain",
        title: "The smothered mate",
        fen: "6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1",
        line: ["Nf7#"],
        text: `Pattern 2: the smothered mate. Black's king on h8 is surrounded by its own rook on g8 and its pawns on g7 and h7. It has no squares at all, so any check that cannot be captured is mate.

Nf7 is mate. Knights are the only pieces that give check by jumping, so they can reach a king that is hemmed in by its own men. The knight cannot be taken, and the king is stuck in the corner.`,
      },
      {
        kind: "explain",
        title: "Mate on the edge",
        fen: "k7/8/1K6/8/8/8/8/7R w - - 0 1",
        line: ["Rh8#"],
        text: `Pattern 3: mate on the edge. A lone king on the edge of the board is easy to catch. Here the white king on b6 covers a7 and b7, and the rook on h1 can go to the back row.

Rh8 is mate. The king cannot reach a7 or b7, and nothing can block the check. Remember this idea: the king helps to cover the escape squares and the rook gives the check from far away.`,
      },
      {
        kind: "guided",
        title: "Your turn: queen and king",
        fen: "7k/8/5K2/8/8/8/8/6Q1 w - - 0 1",
        solution: "Qg7#",
        text: `White to move. The black king on h8 can go to g8, h7 or g7. Find the queen move that gives check, is protected by the king on f6 and covers every escape square.`,
        wrong: {
          Qg6: "Careful! Black is not in check and has no legal move. That is stalemate, a draw.",
          "Qg8+": "The king simply takes the queen on g8, because nothing protects it.",
        },
      },
      { kind: "puzzle", id: "0Sa0f", hint: "Which queen capture lands next to the king with support?" },
      { kind: "puzzle", id: "0KtKd" },
      {
        kind: "playout",
        key: "b12-1",
        fen: "5rk1/5ppp/8/8/3Q4/8/1B3PPP/6K1 w - - 0 1",
        solution: "Qxg7#",
        moves: 1,
        text: "White to move. Mate in one with queen and bishop.",
        hint: "Which pawn is protected by the bishop on the long diagonal?",
      },
      { kind: "puzzle", id: "0H2XQ" },
      {
        kind: "choice",
        fen: "7k/8/5KQ1/8/8/8/8/8 b - - 0 1",
        text: "White has just played Qg6. It is Black's move. What is the result?",
        options: ["Checkmate: White wins", "Stalemate: the game is a draw", "Black must pass and play on"],
        correct: 1,
        why: "The black king is not in check, but every square next to it is covered and Black has no other piece to move. That is stalemate, and the game is drawn. Always check that your opponent has a legal move left.",
      },
      {
        kind: "playout",
        key: "b12-2",
        fen: "7k/R7/5N2/8/8/8/8/6K1 w - - 0 1",
        solution: "Rh7#",
        moves: 1,
        text: "White to move. Mate in one. The knight covers g8 and h7 for you.",
        hint: "Put the rook on a square that the knight protects.",
      },
      { kind: "puzzle", id: "0Cnug" },
      {
        kind: "playout",
        key: "b12-3",
        fen: "6k1/8/8/8/8/5n2/r7/7K b - - 0 1",
        solution: "Rh2#",
        moves: 1,
        text: "Black to move. Mate in one. The knight covers g1 and h2 for you.",
        hint: "Put the rook on a square that the knight protects.",
      },
      {
        kind: "choice",
        fen: "k7/8/8/8/8/8/8/K6R w - - 0 1",
        text: "White to move with king and rook against a lone king. What is the best way to make progress?",
        options: [
          "Bring the king closer to help the rook",
          "Check with the rook as often as possible",
          "Wait and hope Black blunders",
        ],
        correct: 0,
        why: "A rook alone cannot force mate: the king has to cover escape squares. Checks without a plan just let the king walk away, and waiting gets you nowhere. Bring your own king up and mate on the edge.",
      },
      { kind: "puzzle", id: "0342j", hint: "The king is smothered by its own pieces. Which piece can give check by jumping?" },
    ],
    remember: [
      "Checkmate is check plus no escape: the king cannot move, capture or block.",
      "Learn the shapes: queen with support, knight against a boxed-in king, rook on the edge with king help.",
      "Before the last move, make sure your opponent still has a legal move, or it is stalemate.",
    ],
  },

  // ---------------------------------------------------------------- b13
  {
    id: "b13",
    level: "beginner",
    title: "The back-rank mate",
    tagline: "The most common mate of all: the king shut in behind its own pawns.",
    themes: ["backRankMate"],
    weaknessIds: ["miss-backRankMate", "blunder-backRankMate"],
    steps: [
      {
        kind: "explain",
        title: "A king behind its pawns",
        fen: "6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1",
        line: ["Re8#"],
        text: `The back-rank mate is the most common mate in chess. A king that stays behind its own pawns on the first or last row has no escape squares. A rook or queen that reaches that row gives check, and it is checkmate.

Black's king on g8 is shut in by the pawns on f7, g7 and h7. Re8 gives check along the back row. The pawns block every escape and nothing can interpose, so it is mate.`,
      },
      {
        kind: "explain",
        title: "Give your king air",
        fen: "6k1/5pp1/7p/8/8/8/5PPP/4R1K1 w - - 0 1",
        line: ["Re8+", "Kh7"],
        text: `You can avoid the back-rank mate by making luft, which just means air: a pawn move that gives the king a square to breathe.

Here Black has played ...h6. Now Re8+ is only a check, because the king steps to h7. Look at your own king too. One pawn move such as h3 or g3 gives your king an escape square, and the danger is gone.

Spend one move on luft before the position gets sharp, and keep an eye on the same weakness in your opponent's camp.`,
      },
      {
        kind: "explain",
        title: "Remove the guard",
        fen: "4qrk1/5ppp/8/8/8/8/4QPPP/4R1K1 w - - 0 1",
        line: ["Qxe8", "Rxe8", "Rxe8#"],
        text: `Sometimes a piece guards the back row. Then you must get rid of it. Black's queen on e8 and rook on f8 guard the back row, and White's queen on e2 and rook on e1 are lined up on the e-file.

Qxe8 takes the queen. If Black retakes with the rook, Rxe8 is mate, because the rook that guarded the back row was pulled away from f8. Forcing a defender to leave its post is called deflection.`,
      },
      {
        kind: "guided",
        title: "Your turn: the queen sacrifice",
        fen: "1r4k1/5ppp/8/3Q4/8/8/5PPP/3R2K1 w - - 0 1",
        solution: "Qd8+",
        then: ["Rxd8", "Rxd8#"],
        text: `White to move. Mate in two. Black's rook on b8 is the only piece guarding the back row, and White's rook on d1 is ready on the d-file. Use the queen on d5 to drag the rook away.`,
        wrong: {
          Qd6: "That is a quiet move. Black replies ...h6 and gives the king air, so the mate is gone.",
        },
      },
      { kind: "puzzle", id: "280w5", hint: "Which rook move reaches the back row with check?" },
      { kind: "puzzle", id: "0ceJw" },
      {
        kind: "playout",
        key: "b13-1",
        fen: "6k1/r4ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1",
        solution: "Re8#",
        moves: 1,
        text: "White to move. Mate in one.",
        hint: "Black's rook is on the seventh row, so it cannot guard the back row.",
      },
      { kind: "puzzle", id: "1HCQ0" },
      {
        kind: "choice",
        fen: "6k1/p4ppp/8/8/8/8/5PPP/4R1K1 b - - 0 1",
        text: "Black to move. White threatens Re8, mate. Which move solves the problem?",
        options: ["...a6", "...h6", "...Kh8"],
        correct: 1,
        why: "...h6 gives the king the escape square h7, so Re8+ is no longer mate. ...a6 does nothing about the threat, and ...Kh8 keeps the king in the corner where Re8 is still mate.",
      },
      {
        kind: "playout",
        key: "b13-2",
        fen: "3r2k1/ppp2ppp/8/8/8/8/PPP2PPP/6K1 b - - 0 1",
        solution: "Rd1#",
        moves: 1,
        text: "Black to move. Mate in one.",
        hint: "White has no piece that can guard the first row.",
      },
      { kind: "puzzle", id: "1UgVj" },
      {
        kind: "playout",
        key: "b13-3",
        fen: "3r2k1/5ppp/8/8/3q4/8/5PPP/1R4K1 b - - 0 1",
        solution: "Qd1+",
        text: "Black to move. Mate in two: sacrifice the queen to drag the rook away.",
        hint: "Force the rook on b1 to capture on d1.",
      },
      { kind: "puzzle", id: "16Tjc" },
    ],
    remember: [
      "Check your own back row too: one pawn move gives the king air.",
      "Look for a rook or queen on an open file or row that leads to the enemy back row.",
      "If a piece guards the back row, deflect it or take it with a sacrifice.",
    ],
  },

  // ---------------------------------------------------------------- b14
  {
    id: "b14",
    level: "beginner",
    title: "Mate in two: checks, captures, threats",
    tagline: "Find the forcing first move, then the mate follows.",
    themes: ["mateIn2"],
    weaknessIds: ["miss-mate", "blunder-mate"],
    steps: [
      {
        kind: "explain",
        title: "A quiet move with a threat",
        fen: "6k1/8/8/8/8/6KR/8/R7 w - - 0 1",
        line: ["Ra7", "Kf8", "Rh8#"],
        text: `In a mate in two you have two moves: a first move that forces matters and a second move that mates. When you look for the first move, go through checks, captures and threats, in that order.

A quiet move can be very strong when it threatens mate and leaves the king no good reply. Here Black's king on g8 is kept away from the h-file by the rook on h3. Ra7 takes away the whole seventh row. The king has only one move, Kf8, and then Rh8 is mate.`,
      },
      {
        kind: "explain",
        title: "Start with a check",
        fen: "r4r1k/6pp/8/8/8/5R2/6PP/5RK1 w - - 0 1",
        line: ["Rxf8+", "Rxf8", "Rxf8#"],
        text: `Checks come first because they leave your opponent almost no choice. White's rooks on f3 and f1 face Black's rook on f8.

Rxf8+ takes a rook with check. Black has to recapture with the other rook, because the king on h8 cannot reach f8. Then the second white rook takes again with Rxf8, and it is mate: the pawns on g7 and h7 block the king. One rook is given up and the other one mates.`,
      },
      {
        kind: "explain",
        title: "A sacrifice that smothers",
        fen: "5r1k/6pp/7N/8/8/1Q6/8/6K1 w - - 0 1",
        line: ["Qg8+", "Rxg8", "Nf7#"],
        text: `Captures and sacrifices can be the key move too. The queen on b3 looks along the diagonal towards g8. Qg8+ is a check that the knight on h6 protects, so the king cannot take the queen.

Black must capture with the rook, Rxg8, and then Nf7 is mate. The king is smothered by its own rook and pawns. The queen sacrifice looked wild, but every black reply was forced.`,
      },
      {
        kind: "guided",
        title: "Your turn: take the seventh row",
        fen: "8/5k2/Q7/1R6/8/8/2K5/8 w - - 0 1",
        solution: "Rb7+",
        then: ["Kg8", "Qa8#"],
        text: `White to move. Mate in two with queen and rook. The queen on a6 already covers the sixth row. Find the check that takes the seventh row away and leaves the king no way back.`,
        wrong: {
          "Qa7+": "That gives up control of the sixth row, and the king escapes there.",
        },
      },
      { kind: "puzzle", id: "0oDuo", hint: "Check first. Which rook sacrifice forces the other rook to recapture?" },
      { kind: "puzzle", id: "0UXlD" },
      {
        kind: "playout",
        key: "b14-1",
        fen: "8/7k/2R5/1Q6/8/1K6/3b4/8 w - - 0 1",
        solution: "Qb7+",
        text: "White to move. Mate in two. A check drives the king to the edge, then the rook mates.",
        hint: "Check along the seventh row, where the king has only one square left.",
      },
      { kind: "puzzle", id: "0TG7q" },
      {
        kind: "choice",
        fen: "8/5Q2/3R4/3K4/8/6k1/8/8 w - - 0 1",
        text: "White to move. There is a mate in two. Which first move works?",
        options: ["Qf3+", "Qg7+", "Rg6+"],
        correct: 2,
        why: "Rg6+ is a check that cuts the king off and leaves it only squares on the h-file, and the queen mates on the next move. Qf3+ simply loses the queen to Kxf3, and after Qg7+ the king slips out towards f2, so the mate takes longer.",
      },
      {
        kind: "playout",
        key: "b14-2",
        fen: "5R2/k7/7K/8/8/8/3R4/8 w - - 0 1",
        solution: "Rb2",
        text: "White to move. Mate in two with a quiet move: cut the king off first.",
        hint: "Cut off the b-file so the king has only one square.",
      },
      { kind: "puzzle", id: "0AI8T" },
      {
        kind: "playout",
        key: "b14-3",
        fen: "8/3r4/8/8/8/7k/K7/5r2 b - - 0 1",
        solution: "Rb7",
        text: "Black to move. Mate in two with a quiet move.",
        hint: "Cut the white king off along the b-file.",
      },
      {
        kind: "choice",
        fen: "8/8/4Q3/2B3b1/8/3K4/8/3k4 w - - 0 1",
        text: "White to move. There is a mate in two. Which first move works?",
        options: ["Qb3+", "Qe2+", "Qa2"],
        correct: 1,
        why: "Qe2+ is protected by the king, so the black king must go to c1, and Qc2 is mate. Qb3+ and Qa2 also give the king a lot of play, and mate takes at least three moves.",
      },
      { kind: "puzzle", id: "05b8z" },
    ],
    remember: [
      "Look at checks first, then captures, then quiet moves that threaten mate.",
      "Think about the last move first: where must the king be, and what covers its squares?",
      "Count the king's replies after your first move. If every reply allows a mate, you have found it.",
    ],
  },

  // ---------------------------------------------------------------- b15
  {
    id: "b15",
    level: "beginner",
    title: "First endgame steps",
    tagline: "King and pawn: the square, the opposition and the key squares.",
    themes: ["pawnEndgame", "promotion"],
    weaknessIds: ["endgame-pawn", "phase-endgame", "conversion"],
    links: [{ label: "Checkmate lessons (K+Q, K+R)", href: "/training?mode=mates" }],
    steps: [
      {
        kind: "explain",
        title: "The square rule",
        fen: "8/8/8/5k2/P7/8/8/7K w - - 0 1",
        line: ["a5", "Ke5", "a6", "Kd6", "a7", "Kc7", "a8=Q"],
        text: `Can a king catch a pawn that runs to promote? You do not need to count moves. Use the square: draw a square from the pawn up to the promotion row. The pawn on a4 needs four moves, so the square reaches from a4 to e4 and up to a8 and e8.

If the enemy king can step into that square when it is his turn, he catches the pawn. If he cannot, the pawn promotes.

Black's king on f5 is just outside the square, and it is White's move. After a5 the square gets smaller, and Black is always one step too late. If it were Black's move, ...Ke5 would walk into the square and catch the pawn.`,
      },
      {
        kind: "explain",
        title: "The opposition",
        fen: "8/8/4k3/8/3K4/4P3/8/8 w - - 0 1",
        line: ["Ke4", "Kf6", "Kd5", "Kg6", "e4"],
        text: `Kings may never touch. When they stand on the same file with one square between them, they face each other. This is called the opposition. The player who has to move must step aside, and that is usually bad.

White to move plays Ke4. Now the kings face each other on e4 and e6, and it is Black's turn: Black has to give way. After ...Kf6 White steps forward with Kd5, and the pawn can follow.

If White had played Kd3 or e4 instead, Black would have taken the opposition and the game would be a draw. In king and pawn endings, the tempo is everything.`,
      },
      {
        kind: "explain",
        title: "Rook pawns draw",
        fen: "7k/8/8/7P/6K1/8/8/8 w - - 0 1",
        line: ["Kg5", "Kg7", "h6+", "Kh7", "Kh5", "Kh8", "Kg6"],
        text: `Pawns on the a-file or h-file are special. The edge of the board takes squares away from the attacking king. If the defender's king reaches the corner in front of the pawn, White cannot win.

Black's king on h8 is already in that corner. White can bring the king close, but the king cannot be driven out. In this line White even runs into stalemate with Kg6.

Remember this before you trade into an ending: a rook pawn plus the king is often only a draw, and a pawn on another file can be a win.`,
      },
      {
        kind: "guided",
        title: "Your turn: the key square",
        fen: "8/6k1/8/3K1P2/8/8/8/8 w - - 0 1",
        solution: "Ke6",
        text: `White to move. The king has to go in front of the pawn. The squares e6, f6 and g6 are key squares for the pawn on f5: if the white king gets to one of them, White wins whoever is to move. Find the king move that reaches a key square.`,
        wrong: {
          Ke5: "Ke5 is next to the pawn but not in front of it. Black plays ...Kf7, gets in front, and it is a draw.",
          Kd4: "That walks away from the key squares. Black gets in front of the pawn with ...Kf6 and holds the draw.",
        },
      },
      { kind: "puzzle", id: "9AphU", hint: "Count the moves each side needs to promote." },
      { kind: "puzzle", id: "G3OYA" },
      {
        kind: "playout",
        key: "b15-1",
        fen: "8/8/8/6k1/1P6/8/8/6K1 w - - 0 1",
        solution: "b5",
        text: "White to move. Use the square rule: can the pawn outrun the black king?",
        hint: "If you wait, the black king steps into the square.",
      },
      {
        kind: "choice",
        fen: "7k/8/8/7P/6K1/8/8/8 w - - 0 1",
        text: "White to move. White has an extra pawn, but it is on the h-file. Can White win?",
        options: [
          "Yes: push the pawn all the way",
          "Yes: walk the king to g6 to force the black king out",
          "No: the black king holds the corner and it is a draw",
        ],
        correct: 2,
        why: "With a rook pawn the edge takes away the squares that the white king needs. The black king stays around h8 and cannot be driven out. Pushing the pawn too early only leads to stalemate. Other pawns are different, because the king can go round them.",
      },
      { kind: "puzzle", id: "KM0Nq" },
      {
        kind: "playout",
        key: "b15-2",
        fen: "8/8/8/4k3/8/3K4/4P3/8 w - - 0 1",
        solution: "Ke3",
        text: "White to move. Take the opposition.",
        hint: "Put your king on the same file as the black king with one square between them.",
      },
      { kind: "puzzle", id: "K7W2z" },
      {
        kind: "choice",
        fen: "8/8/8/5k2/8/P7/8/7K b - - 0 1",
        text: "Black to move. Can the black king stop the a-pawn?",
        options: [
          "Yes: the king is inside the pawn's square",
          "No: the pawn is too fast",
          "Only if White moves the king away",
        ],
        correct: 0,
        why: "The pawn on a3 needs five moves, so its square reaches from a3 to f3 and up to f8 and a8. The king on f5 is inside it and it is Black's move, so the king can run towards the pawn and catch it.",
      },
      {
        kind: "playout",
        key: "b15-3",
        fen: "8/4k3/8/3K4/4P3/8/8/8 w - - 0 1",
        solution: "Ke5",
        text: "White to move. Get the king in front of the pawn.",
        hint: "Step in front of the pawn and face the black king.",
      },
      { kind: "puzzle", id: "7nCuN" },
    ],
    remember: [
      "The square rule: if the defending king cannot step into the pawn's square, the pawn promotes.",
      "Bring your king in front of the pawn, and take the opposition: the side that has to move gives way.",
      "A rook pawn with the defender's king in the corner is only a draw.",
    ],
  },
];
