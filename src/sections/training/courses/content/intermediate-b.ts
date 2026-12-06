import type { Lesson } from "../types";

export const INTERMEDIATE_B: Lesson[] = [
  // ---------------------------------------------------------------- i09
  {
    id: "i09",
    level: "intermediate",
    title: "Pawn structure II: doubled and backward pawns",
    tagline: "Find the weak pawn, find its weak square, and land a piece there.",
    themes: ["advantage","middlegame"],
    weaknessIds: ["struct-doubled","struct-backward"],
    family: "Sicilian Defense",
    steps: [
      {
        kind: "explain",
        title: "Doubled pawns",
        fen: "r2q1rk1/ppp2p1p/2np1p2/8/3NP3/2N5/PPP2PPP/R2QR1K1 w - - 0 1",
        line: ["Nf5"],
        text: `Doubled pawns are two pawns of the same colour on one file. Black's pawns on f6 and f7 are doubled.

They are a weakness for three reasons. The two pawns cannot protect each other. They control fewer squares than two pawns side by side. And the squares in front of them are hard to guard, so a White knight can settle on f5.

But doubled pawns are not always bad. They often come with an open file or the bishop pair. Ask two questions every time: can I attack them, and what did their owner get in return?`,
      },
      {
        kind: "explain",
        title: "The backward pawn",
        fen: "r1bq1rk1/1p2bppp/p1np1n2/4p3/4P3/2N1BN2/PPP1BPPP/R2Q1RK1 w - - 0 1",
        line: ["Nd5"],
        text: `A backward pawn has been left behind by its neighbours and cannot move forward safely, because an enemy pawn controls the square in front of it. Black's pawn on d6 is backward: the c-pawn is gone, the pawn on e5 has moved ahead, and White's pawn on e4 guards d5.

The square d5 is a hole. No Black pawn can ever chase a piece away from it. The d6 pawn also stands on a half-open file, so White's rooks can aim at it.

White's plan is simple: bring a knight to d5 (the route c3-d5 is natural), double rooks on the d-file and keep attacking the pawn.`,
      },
      {
        kind: "explain",
        title: "The freeing break",
        fen: "r1bq1rk1/pp2bppp/2np1n2/4p3/4P3/2N1BN2/PPP1BPPP/R2Q1RK1 b - - 0 1",
        line: ["h6","Qd3","Be6","a3","d5","exd5","Nxd5","Nxd5"],
        text: `How does Black fight back? With the freeing move d6-d5. Once the pawn reaches d5 it is no longer behind, and the hole is closed.

Black does not rush. First a quiet useful move, then d5 when White is not ready. In the line shown, the pawn is exchanged on d5, Black's pieces become active and the position is level.

Timing is everything. If Black pushes d5 too early, the pawn simply drops. A backward pawn is only a weakness while it cannot advance.`,
      },
      {
        kind: "guided",
        title: "Your turn: use the hole",
        fen: "5rk1/ppr1qppp/1b1p4/n3p3/4P3/2N1B3/PPPQ1PPP/2KR3R w - - 0 1",
        solution: "Nd5",
        then: ["Qd8", "Bxb6", "axb6", "Nxc7"],
        wrong: { "Qxd6": "Qxd6 wins a pawn, but Black trades queens and the strong knight fork is gone.", "Bxb6": "Bxb6 takes a bishop, but Black recaptures and your knight never reaches its perfect square." },
        text: `White to move. Black's pawn on d6 is backward, so no pawn can ever attack a knight on d5. Jump in: from d5 the knight attacks the queen on e7, the rook on c7 and the bishop on b6 at once. When the queen steps away, take the bishop on b6 first, then the rook on c7.`,
      },
      { kind: "puzzle", id: "01fes", hint: "Look at which of White's pieces are loose." },
      { kind: "playout", key: "i09-1", fen: "5rk1/pprnqppp/1b1p4/4p3/4P3/2N1B3/PPPQ1PPP/2KR3R w - - 0 1", solution: "Nd5", text: "White to move. Black's pawn on d6 is backward. Use the hole in front of it.", hint: "Which square can no Black pawn guard?" },
      {
        kind: "choice",
        fen: "r4rk1/pp3ppp/2n1pn2/8/3P4/2P1PN2/P1P2PPP/R1B2RK1 w - - 0 1",
        text: "White's c-pawns are doubled, but the b-file is open for White's rooks. How should you judge this?",
        options: ["Doubled pawns are always a weakness and must be fixed at once","They only hurt if they can be attacked and nothing makes up for them; the open file is a plus","Doubled pawns only matter in the opening"],
        correct: 1,
        why: "A doubled pawn is a problem when the opponent can attack it and you get nothing back. Here White has an open file and the pawns help control the centre. The first answer is too general, and the opening has nothing special to do with it.",
      },
      { kind: "playout", key: "i09-1m", fen: "2kr3r/pppq1ppp/2n1b3/4p3/4P3/1B1P4/PPRNQPPP/5RK1 b - - 0 1", solution: "Nd4", text: "Black to move. White's pawn on d3 is backward. Use the hole in front of it.", hint: "A knight on d4 cannot be hit by a pawn." },
      { kind: "puzzle", id: "02CHM", hint: "Which black pieces can the bishop attack with a threat?" },
      {
        kind: "choice",
        fen: "r1bq1rk1/1p2bppp/p1np1n2/4p3/4P3/2N1BN2/PPP1BPPP/R2Q1RK1 w - - 0 1",
        text: "White to move. What is the main long-term target of White's play?",
        options: ["The pawn on d6 and the hole on d5 in front of it","The pawn on h7","The pawn on a6"],
        correct: 0,
        why: "The d6 pawn is backward and cannot be defended by another pawn, and the square in front of it is a hole for White's pieces. The other pawns are protected and easy to defend.",
      },
      { kind: "playout", key: "i09-2", fen: "r4rk1/ppp2ppp/2n5/3q4/8/2PB1b2/PP3PPP/R2Q1RK1 w - - 0 1", solution: "Qxf3", text: "White to move. Black's bishop has just captured on f3. Recapture so that your pawns stay healthy.", hint: "One recapture shatters your kingside pawns." },
      {
        kind: "choice",
        fen: "r1bq1rk1/pp2bppp/2np1n2/4p3/4P3/2N1BN2/PPP1BPPP/R2Q1RK1 b - - 0 1",
        text: "Black to move. How should Black deal with the backward pawn on d6 in the long run?",
        options: ["Hope White never attacks it","Defend it with pieces and never move it","Prepare the break d5 and push it at the right moment"],
        correct: 2,
        why: "Passive defence loses slowly, because White can add attackers one by one. The cure is the freeing break d5, played when it is tactically safe.",
      },
    ],
    remember: [
      "A doubled pawn is weak if it can be attacked and brings nothing back. Look for open files and the bishop pair as compensation.",
      "A backward pawn has a weak square in front of it. Put a piece on that hole and attack the pawn on its open file.",
      "The owner of a backward pawn needs the freeing break. Prepare it, then push it at the right moment.",
    ],
  },

  // ---------------------------------------------------------------- i10
  {
    id: "i10",
    level: "intermediate",
    title: "Passed pawns: create, push, blockade",
    tagline: "Make a passed pawn, push it with support, or stop the other side's.",
    themes: ["advancedPawn","endgame"],
    weaknessIds: ["struct-passed","struct-oppPassed"],
    steps: [
      {
        kind: "explain",
        title: "What is a passed pawn?",
        fen: "6k1/pp3ppp/8/3P4/8/8/PP3PPP/6K1 w - - 0 1",
        line: ["d6","Kf8","Kf1"],
        arrows: [["d5","d8"]],
        text: `A passed pawn has no enemy pawn in front of it on its own file or on the files next to it. White's pawn on d5 is passed: nothing can capture it or block it with a pawn.

A passed pawn is a long-term trump. It ties down enemy pieces, because they must stop it, and in the endgame it often decides the game. Even a small push, like d6, forces Black to react.

Two rules help. Protect your passed pawn and push it when it is safe. And never forget the opponent's passed pawn, because it needs a guard from the first move.`,
      },
      {
        kind: "explain",
        title: "Create one: the breakthrough",
        fen: "6k1/ppp5/8/PPP5/8/8/8/6K1 w - - 0 1",
        line: ["b6","axb6","c6","bxc6","a6"],
        text: `You can sometimes force a passed pawn with a sacrifice. Here White has pawns on a5, b5 and c5 against a7, b7 and c7.

b6! attacks two pawns. If Black takes with axb6, then c6 attacks b7 again, and after bxc6 the pawn on a6 runs free. If Black takes with cxb6, then a6 wins in the same way.

Three pawns against three look blocked, but the pawn in the middle breaks the wall.`,
      },
      {
        kind: "explain",
        title: "Stopping a passed pawn: the blockade",
        fen: "6k1/5p1p/8/4b3/3p4/3N1P2/5KPP/8 w - - 0 1",
        arrows: [["d3","d4"]],
        text: `Black's pawn on d4 is passed. The best defence is the blockade: put a piece on the square directly in front, here d3.

A knight is a fine blockader: it loses little power on the blocking square and still attacks the squares around it. The king is also a good blockader in the endgame.

A blockaded pawn can no longer advance, and the blockading piece stays active. Blockade first, then attack the pawn.`,
      },
      {
        kind: "guided",
        title: "Your turn: king support",
        fen: "8/7p/5K1P/8/5k2/8/8/8 w - - 0 1",
        solution: "Kg7",
        then: ["Ke5", "Kxh7"],
        wrong: { "Kf7": "Kf7 lets the pawn on h7 live, and the h6 pawn stays blocked: the position is only a draw.", "Ke6": "Ke6 goes the wrong way. Black's king keeps the pawn on h7 safe and the game is drawn." },
        text: `White to move. The pawn on h6 is blocked by Black's pawn on h7, and Black's king is far away. Use your king: go to g7, attack the pawn on h7 and clear the road for your own pawn.`,
      },
      { kind: "puzzle", id: "02ICB", hint: "Which pawn can run to the last rank?" },
      { kind: "playout", key: "i10-1", fen: "6k1/ppp5/8/PPP5/8/8/8/6K1 w - - 0 1", solution: "b6", text: "White to move. Three pawns face three. Create a passed pawn with a pawn break.", hint: "Offer a pawn so that one of yours gets through." },
      {
        kind: "choice",
        fen: "6k1/5pp1/8/8/3p4/8/5PPP/4N1K1 w - - 0 1",
        text: "Black has a passed pawn on d4. How should White use the knight?",
        options: ["Move to the kingside to attack the pawns there","Go to d3, stop the pawn and then attack it","Ignore it and push the h-pawn"],
        correct: 1,
        why: "Blockading the pawn keeps it from advancing and keeps your knight near the centre. Running away allows ...d3 and the pawn becomes dangerous.",
      },
      { kind: "puzzle", id: "026rg", hint: "Look at what the pawn on g7 can do." },
      { kind: "playout", key: "i10-2", fen: "8/8/8/6pP/pk2K3/8/8/8 w - - 0 56", solution: "h6", text: "White to move. Both sides have a passed pawn. Push yours: a pawn on the sixth rank forces Black to react.", hint: "Which pawn can make a threat first?" },
      { kind: "puzzle", id: "0Hs2E", hint: "One side to move can win the race." },
      { kind: "playout", key: "i10-3", fen: "8/8/2KP4/2P4p/7P/4k3/8/3r4 w - - 1 53", solution: "d7", text: "White to move. Your pawns on c5 and d6 are far advanced. Push the more advanced one and tie Black's rook down.", hint: "The pawn on the seventh rank is only one step from queening." },
      {
        kind: "choice",
        fen: "3r2k1/5pp1/7p/2P5/8/7P/5PP1/R5K1 w - - 0 1",
        text: "White's rook is on a1 and the c-pawn is passed. Where does the rook work best?",
        options: ["On a5, beside the pawn","On c1, behind the pawn","On a7, far from the pawn"],
        correct: 1,
        why: "Rooks belong behind passed pawns, yours or the opponent's. From behind, the rook supports the pawn all the way and does not get in the way. In front it is blocked by the pawn itself.",
      },
      { kind: "puzzle", id: "0AwdP", hint: "Which capture clears the way for the pawn?" },
    ],
    remember: [
      "A passed pawn has no enemy pawn in front or next to it. Support it and push it when it is safe.",
      "Three pawns against three can still break through: sacrifice one pawn to create a passed pawn.",
      "Stop an enemy passed pawn with a blockade on the square in front, ideally with a knight or the king. Rooks belong behind passed pawns.",
    ],
  },

  // ---------------------------------------------------------------- i11
  {
    id: "i11",
    level: "intermediate",
    title: "Transformation I: extra material into a won endgame",
    tagline: "When you are ahead, trade pieces and let the extra material do the work.",
    themes: ["crushing","endgame"],
    weaknessIds: ["conversion","phase-endgame"],
    steps: [
      {
        kind: "explain",
        title: "Trade pieces, not pawns",
        fen: "r4rk1/ppp2ppp/8/8/8/2N5/PPP2PPP/R4RK1 w - - 0 1",
        line: ["Rfe1","Rfe8","Rxe8+","Rxe8","Rd1"],
        text: `White is a knight up. The extra piece matters most when there are fewer pieces on the board: every trade leaves the opponent with less counterplay and your extra material counts for more.

So the plan is not to attack at any price. Take control of an open file, offer rook trades and keep your pawns together. Here White can play Rfe1 and meet Rfe8 with Rxe8+, Rxe8 and Rd1.

A simple rule: when you are ahead, trade pieces. When you are behind, avoid trades and look for complications.`,
      },
      {
        kind: "explain",
        title: "Aim for a won pawn ending",
        fen: "5k2/8/1r3p2/6K1/6P1/8/8/5R2 w - - 0 61",
        line: ["Rxf6+","Rxf6","Kxf6","Ke8","g5"],
        text: `The most clear-cut kind of conversion is a trade into a pawn ending that you can calculate. White's rook and king are active, and Black's rook defends the pawn on f6.

Rxf6+ trades the rooks. After Rxf6 the king recaptures on f6, and White's king stands in front of its pawn while Black's king is cut off. The g-pawn queens by force.

Always calculate the trade to the end. A trade is only good if the resulting ending is won.`,
      },
      {
        kind: "guided",
        title: "Your turn: cash in and simplify",
        fen: "5rk1/pp4pp/8/1QPp1q1p/3P4/P3P1BP/6P1/5R1K b - - 0 30",
        solution: "Qxf1+",
        then: ["Qxf1", "Rxf1+"],
        wrong: { "Rf7": "Rf7 leaves your queen on f5 attacked by the rook on f1.", "Qe4": "Qe4 runs away, but White takes over the board and your extra material is worth less." },
        text: `Black to move and ahead in material. The rook on f1 is guarded only by White's queen on b5. Take it with check: after the queens come off, Black's rook takes again and Black is a clean rook up.`,
      },
      { kind: "puzzle", id: "00kWx", hint: "Which king move makes the zugzwang?" },
      { kind: "playout", key: "i11-1", fen: "5k2/8/1r3p2/6K1/6P1/8/8/5R2 w - - 0 61", solution: "Rxf6+", text: "White to move. Trade rooks into a pawn ending that you win.", hint: "The capture comes with check." },
      {
        kind: "choice",
        fen: "r2q1rk1/ppp2ppp/8/3p4/3P4/5N2/PPP2PPP/R2Q1RK1 w - - 0 1",
        text: "White is a knight up, with queens on. Which plan fits best?",
        options: ["Open the position and look for checks at once","Offer a queen trade and keep the structure solid","Push pawns on the kingside"],
        correct: 1,
        why: "With extra material, simplify. A queen trade removes Black's counterplay and your extra knight decides. A direct attack is risky when you can win slowly, and pawn pushes only weaken your own king.",
      },
      { kind: "puzzle", id: "01Cjs" },
      { kind: "playout", key: "i11-2", fen: "8/p4pk1/1q3Qp1/1P4P1/8/8/5PK1/8 b - - 2 44", solution: "Qxf6", text: "Black to move. Trade queens into a won king-and-pawn ending.", hint: "Take the queen that attacks your own." },
      { kind: "puzzle", id: "00FVO", hint: "Use checks to trade the rooks." },
      {
        kind: "choice",
        fen: "r3r1k1/ppp2ppp/8/8/8/2N5/PPP2PPP/R3R1K1 w - - 0 1",
        text: "White is a piece up. Which trade rule fits?",
        options: ["Trade pawns and keep the pieces","Avoid every trade","Trade pieces and keep your pawns"],
        correct: 2,
        why: "Pawns are what promote to queens in the endgame, so keep them. Pieces are what the opponent uses to create threats, so trade them. Avoiding all trades gives your opponent time to attack.",
      },
      { kind: "puzzle", id: "0NNzc", hint: "After the rook trade, whose king is closer?" },
      { kind: "playout", key: "i11-3", fen: "8/p4kRr/2p2P2/1p6/8/6K1/P1P5/8 b - - 3 43", solution: "Rxg7+", text: "Black to move. Trade rooks and win the king-and-pawn ending.", hint: "A check starts the trade." },
      { kind: "puzzle", id: "000c8", hint: "Trade queens to cash in your extra material." },
    ],
    remember: [
      "When you are ahead, trade pieces and keep your pawns.",
      "Calculate a trade to the end: it should lead to an ending you can win.",
      "Do not rush an attack when a calm trade wins more safely.",
    ],
  },

  // ---------------------------------------------------------------- i12
  {
    id: "i12",
    level: "intermediate",
    title: "Transformation II: initiative into a lasting edge",
    tagline: "Turn threats into something you keep: a pawn, a piece or a better ending.",
    themes: ["advantage","crushing"],
    weaknessIds: ["conversion","phase-middlegame"],
    steps: [
      {
        kind: "explain",
        title: "What is the initiative?",
        fen: "3r4/1p4k1/1p6/6N1/2P1P2P/6P1/PP6/3n2K1 w - - 1 44",
        line: ["Ne6+","Kf6","Nxd8"],
        text: `The initiative means you make the threats and your opponent can only react. It comes from checks, captures and threats that must be answered.

But an initiative is temporary. If you do not turn it into something lasting, it fades. Lasting means material, a safer king, a better pawn structure or a clearly better ending.

Here White has a knight on g5 and Black's pieces are scattered. Ne6+ checks the king on g7 and attacks the rook on d8 at the same time. Black must move the king, and the rook falls.`,
      },
      {
        kind: "explain",
        title: "Cash in at the right moment",
        fen: "7k/p5p1/1p5p/2p2r2/P1bb4/5BN1/5RPP/6K1 w - - 1 30",
        line: ["Nxf5","Bxf2+","Kxf2","Be6"],
        text: `A good habit: when your forcing moves win something real, take it. Black's rook on f5 looks active, but White's knight on g3 attacks it, and the rook on f2 guards the important squares.

Nxf5 wins the rook. Black can take back with Bxf2+, but after Kxf2 White has won material and Black's pieces are loose. Count it out: you take a piece first, and the trade afterwards leaves you ahead.

Do not wait for something better. A material edge is the most reliable lasting edge.`,
      },
      {
        kind: "guided",
        title: "Your turn: the fork",
        fen: "6k1/1p3pp1/p6p/3p4/3R1n2/1PP5/P5PP/6K1 b - - 5 41",
        solution: "Ne2+",
        then: ["Kf2", "Nxd4"],
        wrong: { "Nxg2": "Nxg2 grabs a pawn, but Kxg2 wins the knight.", "g5": "g5 leaves the knight on f4 hanging to the rook." },
        text: `Black to move. White's king on g1 and the rook on d4 stand on squares that a knight can attack together. Play the knight check that forks them.`,
      },
      { kind: "puzzle", id: "0De0H", hint: "The a3 pawn is dangerous." },
      { kind: "playout", key: "i12-1", fen: "r2r2k1/5p1p/2bRp1p1/8/2P2P2/6KP/6P1/3R4 w - - 0 30", solution: "Rxd8+", text: "White to move. Capture with check and win material.", hint: "The capture removes the defender and comes with a threat." },
      { kind: "puzzle", id: "0NJma" },
      { kind: "playout", key: "i12-2", fen: "4r1k1/1pp3p1/p3rP1p/3p4/1P3P1P/P7/1B6/1R2R1K1 b - - 0 26", solution: "Rxe1+", text: "Black to move. Start with the capture on e1, which comes with check.", hint: "Take the rook with check." },
      { kind: "puzzle", id: "0SXq0", hint: "Which move creates two threats?" },
      {
        kind: "choice",
        fen: "3rr1k1/pp3ppp/8/8/3P4/8/PP3PPP/2R1R1K1 w - - 0 1",
        text: "White has the initiative and an extra pawn on d4. When do you stop attacking and switch to a calm plan?",
        options: ["Never: keep attacking even when the threats have run out","When the threats run out: take the pawn or the better ending they give you","Avoid every trade so the initiative cannot fade"],
        correct: 1,
        why: "Keep attacking while your threats are real. When they run out, grab the advantage that exists, and switch to a calm plan. Blindly continuing a failed attack gives the edge back.",
      },
      { kind: "playout", key: "i12-3", fen: "8/p1rRk1bp/1p2p1p1/5p2/8/2P5/PP3PPP/3R2K1 b - - 6 27", solution: "Rxd7", text: "Black to move. White's rook on d7 is attacked twice and defended once. Win it.", hint: "Which rook can take safely?" },
      { kind: "puzzle", id: "0SN0b" },
    ],
    remember: [
      "An initiative is temporary: turn it into something you can keep.",
      "Forcing moves (checks, captures, threats) win material or a better ending.",
      "When the threats run out, collect the edge and switch to a calm plan.",
    ],
  },

  // ---------------------------------------------------------------- i13
  {
    id: "i13",
    level: "intermediate",
    title: "Continuity: make a plan and keep it",
    tagline: "Pick a target, improve your pieces step by step, and do not drift.",
    themes: ["advantage","endgame"],
    weaknessIds: ["phase-middlegame","phase-endgame"],
    steps: [
      {
        kind: "explain",
        title: "A plan starts with a target",
        fen: "8/6p1/8/1k3p1p/5P1P/2K2P2/8/8 w - - 4 51",
        line: ["Kd4","Kb4","Ke5","g6","Kf6"],
        text: `A plan answers one question: what am I trying to achieve? Find a target, a weakness or a weak square that the opponent cannot easily defend, and then work out how to get there.

In this ending Black's king has run to the queenside, far from Black's pawns on g7, f5 and h5. White's plan is clear: march the king through d4 and e5 to the kingside pawns, while the pawns on f4 and h4 stay safe.

Notice that every move has the same purpose. A good plan does not need long calculation at each step, because the next move follows from the target.`,
      },
      {
        kind: "explain",
        title: "Improve your worst piece first",
        fen: "1r3rk1/pp3ppp/2p5/8/1P6/P1P2N2/5PPP/1R3RK1 w - - 0 1",
        line: ["Rfd1","h6","Kf1","Rbd8","a4","Rfe8","a5","a6"],
        text: `In a quiet middlegame the plan is often built from small steps. White has a healthy queenside, and the d-file is still open. The steps are: put a rook on the d-file, step the king to f1 and then push the a-pawn to fix Black's queenside.

Look at the line: Rfd1, Kf1, a4 and a5. Each move improves White's position and none of them gives Black anything to attack. Black on the other side has to guess where White will strike.

Continuity means you keep making moves that fit the plan, and you change it only when something concrete happens, like a tactic or a new weakness.`,
      },
      {
        kind: "guided",
        title: "Your turn: bring the king",
        fen: "8/4k3/7p/3K2pP/6P1/8/8/8 w - - 0 1",
        solution: "Ke5",
        wrong: { "Kc5": "Kc5 goes the wrong way. The king must head for the kingside pawns, and Black holds the draw.", "Kd4": "Kd4 walks away from the target. Black's king gets time to defend and the position is a draw." },
        text: `White to move. Black's pawns on h6 and g5 are the targets, and both are far from Black's king. Your plan is to go there with the king. Step to e5. The king is heading for f6 and the pawn on h6.`,
      },
      { kind: "puzzle", id: "0MZ6q", hint: "Look at what a pawn push can open." },
      { kind: "playout", key: "i13-1", fen: "8/5k2/8/p2p1K2/P1p5/2P5/8/8 w - - 1 62", solution: "Ke5", text: "White to move. Your target is the pawn on d5. Bring your king there.", hint: "The king is a strong piece in the endgame." },
      {
        kind: "choice",
        fen: "1r3rk1/pp3ppp/2p5/8/1P6/P1P2N2/5PPP/1R3RK1 w - - 0 1",
        text: "White to move. Which plan matches the position?",
        options: ["Play g4 and h4 at once","Shuffle the knight around","Put a rook on the open d-file, then think about a4-a5"],
        correct: 2,
        why: "A plan should use the open file and the queenside space White already has. Pushing g4 and h4 weakens the king without a target, and shuffling does nothing at all.",
      },
      { kind: "playout", key: "i13-2", fen: "8/8/1p2k2p/1P1pP1pP/2p3P1/2P1K3/8/8 w - - 1 45", solution: "Kd4", text: "White to move. Use the king to attack the weak pawns on c4 and d5.", hint: "Which pawns can your king attack?" },
      { kind: "puzzle", id: "00QF0", hint: "Which knight move creates the threat?" },
      {
        kind: "choice",
        fen: "6k1/5p2/6p1/7p/7P/6P1/5PK1/8 w - - 0 1",
        text: "In this king-and-pawn ending, which plan is natural for White?",
        options: ["Bring the king to the centre, for example Kf3-e4","Push the g-pawn at once","Move the king back and forth"],
        correct: 0,
        why: "In the endgame the king is a fighting piece. A central king makes threats and reaches the pawns first. Pushing a pawn without support loses it, and moving to and fro wastes the time that decides.",
      },
      { kind: "playout", key: "i13-3", fen: "8/8/8/p4k1p/PpK4P/1P6/8/8 w - - 2 46", solution: "Kb5", text: "White to move. Your plan is to win the pawn on a5 with the king.", hint: "The king steps toward the target." },
      {
        kind: "choice",
        fen: "1r3rk1/pp3ppp/2p5/8/1P6/P1P2N2/5PPP/1R3RK1 b - - 0 1",
        text: "Your opponent has just defended the weak point you were aiming at. What should you do?",
        options: ["Throw away the plan and play a random move","Look for the next target and keep improving your pieces","Offer a draw"],
        correct: 1,
        why: "A plan can be defended against. Then you look for the next weakness and keep improving your worst piece. A random move wastes time, and offering a draw gives up a good position.",
      },
    ],
    remember: [
      "Choose a target first, such as a weak pawn or a weak square, then decide how to reach it.",
      "Improve your worst piece and keep every move in line with the plan.",
      "Change the plan only when something concrete happens, not because the position feels quiet.",
    ],
  },

  // ---------------------------------------------------------------- i14
  {
    id: "i14",
    level: "intermediate",
    title: "Attacking the castled king",
    tagline: "Count attackers, open lines, and sacrifice when the count says so.",
    themes: ["kingsideAttack","exposedKing"],
    weaknessIds: ["miss-mate","blunder-mate"],
    links: [{"label":"Checkmate lessons","href":"/training?mode=mates"}],
    steps: [
      {
        kind: "explain",
        title: "Count the attackers",
        fen: "rn1q1rk1/p1p2pp1/2pb1n1B/5p2/8/2NP1BQ1/PPP3PP/R4RK1 w - - 1 17",
        line: ["Qxg7#"],
        text: `A castled king is strong only while it is well defended. Before you attack, count attackers and defenders around the king. If you have more pieces near it than the defender has, an attack is likely to work.

Here White's bishop on h6 and queen on g3 both aim at g7. Black has no piece that can cover that square. Qxg7 is checkmate: the bishop guards the queen, so the king cannot take it, and the other squares are covered by the queen or blocked by Black's own rook and pawn.

The bishop on h6 does two jobs: it guards the queen and takes away the king's escape squares. Quiet pieces next to the king are often more important than the check itself.`,
      },
      {
        kind: "explain",
        title: "Lines and sacrifices",
        fen: "r1bq3k/pp1nrQbp/2p3p1/1P2P1N1/2pP4/P1N5/2P2PP1/R3K2R w KQ - 0 19",
        line: ["Rxh7#"],
        text: `Attacks need open lines. The h-file is the classic route to a castled king: once the h-pawn is gone or exchanged, a rook on h1 shoots at h8.

White's queen on f7 covers g8, and Black's own bishop blocks g7, so the king on h8 has no air. Rxh7 is mate: the rook takes the pawn on h7, supported by the knight on g5, and the king has no move.

When a sacrifice opens a line to the king, do not count the pawn you give up, count the lines you open. If the sacrifice leads to mate or wins a lot of material, it is not a sacrifice at all.`,
      },
      {
        kind: "guided",
        title: "Your turn: the mating blow",
        fen: "r2q1rk1/pp2bppp/8/2pnP1N1/3p2b1/2PQ4/PP4PP/RNB2RK1 w - - 1 14",
        solution: "Qxh7#",
        wrong: { "Nxh7": "Nxh7 attacks the rook on f8, but it is only a capture. Black plays ...Kxh7 and the attack has fizzled.", "Qh3": "Qh3 is slower: Black gets time to cover h7." },
        text: `White to move. The queen on d3 aims at h7 and the knight on g5 protects that square. Black's own rook on f8 blocks one flight square and the queen covers h8. Take on h7: it is checkmate.`,
      },
      { kind: "puzzle", id: "08OVu", hint: "Capture with check, then mate." },
      { kind: "playout", key: "i14-1", fen: "r3nr1k/3q1B2/p1np1b1p/1pp1p3/4P3/2PP1PR1/PP1N3P/R5QK w - - 1 21", solution: "Rg8+", moves: 2, text: "White to move. Mate in two. Start with a rook check on the eighth rank.", hint: "The check comes on the eighth rank." },
      {
        kind: "choice",
        fen: "r1bq1rk1/ppp3pp/2n1pb2/3p4/3P3P/3Q1N2/PPP2PP1/R3KB1R w KQ - 0 1",
        text: "White to move. Which move builds the attack on h7?",
        options: ["a3, a quiet pawn move","Ng5, adding a second attacker on h7","Be2, finishing development"],
        correct: 1,
        why: "The queen on d3 already looks at h7. A knight on g5 adds a second attacker, so the threat of Qxh7 is real. The other moves do not add a piece to the attack.",
      },
      { kind: "puzzle", id: "08nlb", hint: "Which rook sacrifice drags the king out?" },
      { kind: "playout", key: "i14-2", fen: "r2q1rk1/p4p2/2p1pbp1/2pp4/8/1P1PP3/PBPKNP1R/7R w - - 0 18", solution: "Rh8+", moves: 2, text: "White to move. Mate in two with a rook check on the h-file.", hint: "Both of White's rooks are on the h-file." },
      { kind: "puzzle", id: "0PU2S", hint: "A sacrifice on h2 opens the king." },
      { kind: "playout", key: "i14-3", fen: "r1b2rk1/ppq2pp1/2nb3p/2p5/3pP1n1/P2P1N1P/1P3PP1/RNBQRBK1 b - - 0 14", solution: "Bh2+", moves: 2, text: "Black to move. Mate in two. Sacrifice the bishop on h2 and follow with the queen.", hint: "Check the king on g1 with a sacrifice on h2." },
      { kind: "puzzle", id: "08pfB", hint: "Which capture removes the defender of the rook?" },
      { kind: "puzzle", id: "0QhL0", hint: "Check, then use the pin." },
    ],
    remember: [
      "Before attacking a castled king, count attackers and defenders. More pieces near the king means the attack can work.",
      "Open lines are the highway: a half-open or open h-file brings rooks and queen to the king.",
      "A sacrifice is sound when it opens lines or removes defenders and leads to mate or big gains.",
    ],
  },

  // ---------------------------------------------------------------- i15
  {
    id: "i15",
    level: "intermediate",
    title: "Rook endgame essentials",
    tagline: "Build the bridge to win, hold the third rank to draw.",
    themes: ["rookEndgame","endgame"],
    weaknessIds: ["endgame-rook"],
    steps: [
      {
        kind: "explain",
        title: "The Lucena bridge",
        fen: "1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1",
        line: ["Rd1+","Ke7","Rd4","Rb2","Kc7"],
        text: `The Lucena position is the most important winning rook ending. White has a pawn on the seventh rank, the king on b8 in front of it, and a rook on c1 that cuts the black king off along the c-file.

The problem: the pawn cannot queen because the king has no place to hide from the rook's checks. The solution is the bridge. Rd1+ drives the king away, and then Rd4 puts the rook on the fourth rank. The rook on the fourth rank can later step in against checks from the side, and that lets the king walk out and shelter the pawn.

Remember it like this: cut the king off, then build a bridge on the fourth rank.`,
      },
      {
        kind: "explain",
        title: "The third-rank defence",
        fen: "4k3/8/r7/3PK3/8/8/8/1R6 b - - 0 1",
        line: ["Rh6"],
        text: `The Philidor defence is the key drawing method. The defender keeps the king in front of the pawn, here on e8, and the rook on the sixth rank, here on a6. It means that White's king cannot step onto the sixth rank, and so can never support the pawn.

Black waits with moves along the sixth rank, such as Rh6. Only when White's pawn reaches the sixth rank does the rook go behind, to the first rank, and give checks from far away. White's king then has no shelter and the game is drawn.

The most common mistake is to leave the sixth rank too early, for example with Ra1 at once, or to go onto the b-file where the rook can be attacked.`,
      },
      {
        kind: "guided",
        title: "Your turn: the bridge",
        fen: "1K6/1P2k3/8/8/8/8/r7/3R4 w - - 0 1",
        solution: "Rd4",
        wrong: { "Rd2": "Rd2 gives the rook away to ...Rxd2, and the pawn alone cannot win.", "Rd8": "Rd8 loses the rook to ...Kxd8, and again the pawn alone cannot win." },
        text: `White to move. Black's king is cut off on e7, but the pawn on b7 cannot move yet. Build the bridge: put the rook on the fourth rank at d4, so it can later block the checks.`,
      },
      { kind: "puzzle", id: "04FLP", hint: "What does the king do to help the pawn?" },
      {
        kind: "choice",
        fen: "4k3/8/r7/3PK3/8/8/8/1R6 b - - 0 1",
        text: "Black to move in the Philidor position. Which move holds the draw?",
        options: ["Ra1, checking from behind at once","Rh6, keeping the rook on the sixth rank","Rb6, offering a rook trade"],
        correct: 1,
        why: "Staying on the sixth rank keeps White's king out. Ra1 and Rb6 both lose: the first lets the king walk forward with the pawn and the second drops the rook.",
      },
      { kind: "playout", key: "i15-1", fen: "8/8/4k2r/3pPp2/R7/6P1/8/6K1 w - - 1 51", solution: "Ra6+", text: "White to move. Check the king from the side and win the rook behind it.", hint: "It is a skewer along the sixth rank." },
      { kind: "puzzle", id: "0OAuP", hint: "Whose rook is more active?" },
      {
        kind: "choice",
        fen: "1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1",
        text: "What does the bridge on the fourth rank do for White?",
        options: ["It protects the rook from being captured","It shields the white king from the checks of the enemy rook","It stops the enemy king from attacking the pawn"],
        correct: 1,
        why: "The bridge puts the rook where it can interpose against the checks, so the king can leave the corner and shelter the pawn. The rook is not in danger, and the king was already cut off.",
      },
      { kind: "puzzle", id: "0JGVg", hint: "Look for a skewer." },
      { kind: "playout", key: "i15-2", fen: "5R2/8/8/3p4/8/r2k4/5K2/8 w - - 5 74", solution: "Rf3+", text: "White to move. Use a check to win the rook behind the king.", hint: "The check must come with a skewer." },
      { kind: "puzzle", id: "0MaZm" },
      {
        kind: "choice",
        fen: "8/5pk1/6p1/8/8/5PK1/r5P1/4R3 w - - 0 1",
        text: "White's rook sits on e1. What is the best approach in such rook endings?",
        options: ["Keep the rook passive, behind pawns","Keep the rook active and look for targets","Trade rooks at any cost"],
        correct: 1,
        why: "Active rooks win and save rook endings. A passive rook lets the opponent's rook take the best squares, and trading at any cost may throw away winning chances.",
      },
    ],
    remember: [
      "Lucena: cut the enemy king off, then build the bridge on the fourth rank (Rd4) to hide your king from checks.",
      "Philidor: keep the defending rook on the sixth rank until the pawn advances, then check from behind.",
      "In rook endings activity beats material: keep your rook active, behind passed pawns.",
    ],
  },
];
