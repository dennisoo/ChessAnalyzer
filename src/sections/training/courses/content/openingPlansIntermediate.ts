import type { Lesson } from "../types";

// Intermediate plan drills for the coach repertoire (see openingPlans.ts for the format rules).
export const PLAN_LESSONS_INTERMEDIATE: Lesson[] = [
  {
    id: "plan-int-white-london-1",
    level: "intermediate",
    title: "London: the e5 knight and f4",
    tagline: "Plant a knight on e5, back it with f4 and Bd3, then bring the queen to the kingside.",
    themes: [],
    weaknessIds: [],
    family: "London System",
    steps: [
      {
        kind: "explain",
        title: "The knight wants e5",
        text: "White to move. The London setup is complete: pawns on c3, d4 and e3, the bishop on g3 facing Black's bishop on d6, knights on d2 and f3.\n\nThe f3 knight has a better square: e5. The d4 pawn protects it, and from there it eyes f7 and the black kingside. The pawn on f4 will make it permanent.",
        fen: "r1bq1rk1/pp3ppp/2nbpn2/2pp4/3P4/2P1PNB1/PP1N1PPP/R2QKB1R w KQ - 5 8",
        arrows: [
          [
            "f3",
            "e5"
          ],
          [
            "f2",
            "f4"
          ]
        ]
      },
      {
        kind: "guided",
        title: "Bishop to its diagonal",
        text: "White to move. Before the knight jumps, put the light bishop on its best diagonal. From d3 it aims at the black kingside and guards e4.",
        fen: "r1bq1rk1/pp3ppp/2nbpn2/2pp4/3P4/2P1PNB1/PP1N1PPP/R2QKB1R w KQ - 5 8",
        solution: "Bd3",
        also: [
          "Be2",
          "Qe2"
        ],
        offPlan: "Playable, but our plan starts with the light bishop: put it on d3."
      },
      {
        kind: "guided",
        title: "The outpost",
        text: "White to move. Black has played ...b6. Jump the knight to the outpost, then back it up with the pawn.",
        fen: "r1bq1rk1/p4ppp/1pnbpn2/2pp4/3P4/2PBPNB1/PP1N1PPP/R2QK2R w KQ - 0 9",
        solution: "Ne5",
        then: [
          "Bb7",
          "f4"
        ],
        offPlan: "Playable, but our plan is the knight on e5 followed by f4."
      },
      {
        kind: "guided",
        title: "Queen to the kingside",
        text: "White to move. The e5 knight is firm and f4 is in. Now bring the queen toward the kingside so every piece aims the same way.",
        fen: "2rq1rk1/pb3ppp/1pnbpn2/2ppN3/3P1P2/2PBP1B1/PP1N2PP/R2QK2R w KQ - 1 11",
        solution: "Qf3",
        also: [
          "Bh4",
          "O-O"
        ],
        offPlan: "Playable, but our plan is to swing the queen to f3 behind the f4 pawn."
      },
      {
        kind: "choice",
        text: "White to move. Black has played ...b6. What is the plan?",
        fen: "r1bq1rk1/p4ppp/1pnbpn2/2pp4/3P4/2PBPNB1/PP1N1PPP/R2QK2R w KQ - 0 9",
        options: [
          "Trade on c5 and open the c-file",
          "Jump to e5 and follow with f4",
          "Push e4 at once"
        ],
        correct: 1,
        why: "The d4 pawn makes e5 a safe outpost, and f4 locks it in. Opening the c-file or pushing e4 early gives Black's pieces the freedom the London is built to deny."
      }
    ],
    remember: [
      "The e5 knight is protected by d4; support it with f4.",
      "Bd3 first, then Ne5: pieces before pawns.",
      "Once f4 is in, bring the queen to f3 and aim at the kingside."
    ]
  },
  {
    id: "plan-int-white-london-2",
    level: "intermediate",
    title: "London: against ...c5 and ...Qb6",
    tagline: "Answer the queen with Qb3, keep the structure, and prepare the e4 break.",
    themes: [],
    weaknessIds: [],
    family: "London System",
    steps: [
      {
        kind: "explain",
        title: "The b2 pawn is attacked",
        text: "White to move. Black's queen on b6 hits the b2 pawn, and the c5 pawn presses on d4.\n\nDo not run away with a pawn move. The queen move to b3 defends b2 and offers a trade. If Black trades, White recaptures with a healthy structure; if Black declines, nothing is lost.",
        fen: "r1b1kb1r/pp2pppp/1qn2n2/2pp4/3P1B2/2P1P3/PP1N1PPP/R2QKBNR w KQkq - 3 6",
        arrows: [
          [
            "b3",
            "b6"
          ],
          [
            "b2",
            "b6"
          ]
        ]
      },
      {
        kind: "guided",
        title: "Defend b2",
        text: "White to move. Defend b2 and challenge the queen in one move.",
        fen: "r1b1kb1r/pp2pppp/1qn2n2/2pp4/3P1B2/2P1P3/PP1N1PPP/R2QKBNR w KQkq - 3 6",
        solution: "Qb3",
        then: [
          "e6",
          "Ngf3"
        ],
        offPlan: "Playable, but our plan is the queen move to b3: it defends b2 and offers a trade."
      },
      {
        kind: "guided",
        title: "Develop and castle",
        text: "White to move. Black has kept the queens on and developed the bishop. Put the light bishop on e2 and get the king safe: nothing is hanging, so there is no hurry.",
        fen: "r1b1k2r/pp2bppp/1qn1pn2/2pp4/3P1B2/1QP1PN2/PP1N1PPP/R3KB1R w KQkq - 2 8",
        solution: "Be2",
        then: [
          "O-O",
          "O-O"
        ],
        offPlan: "Playable, but our plan is simple development: the bishop to e2, then castle."
      },
      {
        kind: "guided",
        title: "The last improvement",
        text: "White to move. Everything is developed. Do not rush a break yet: first bring the rook to the e-file, where it supports the central pawn push later.",
        fen: "r4rk1/pp1bbppp/1qn1pn2/2pp4/3P1B2/1QP1PN2/PP1NBPPP/R4RK1 w - - 6 10",
        solution: "Rfe1",
        also: [
          "h3",
          "Qc2"
        ],
        offPlan: "Playable, but our plan is to improve the last piece: the rook to the e-file."
      },
      {
        kind: "choice",
        text: "White to move. The queens are still on. When does the pawn push to e4 make sense?",
        fen: "r4rk1/pp1bbppp/1qn1pn2/2pp4/3P1B2/1QP1PN2/PP1NBPPP/R4RK1 w - - 6 10",
        options: [
          "Right now, before Black reacts",
          "After the rook is on e1 and the queen is safe from tricks",
          "Never: the London avoids e4"
        ],
        correct: 1,
        why: "The e4 break only works when the pieces behind it are ready and Black cannot hit the queen with tempo. Pushed too early it loses a pawn after the trade on e4. First finish development, then break."
      }
    ],
    remember: [
      "Meet ...Qb6 with Qb3; trading queens is fine.",
      "Do not weaken the structure with b3 or a rushed pawn move.",
      "Break with e4 only when the pieces behind it are ready."
    ]
  },
  {
    id: "plan-int-white-open-1",
    level: "intermediate",
    title: "Scotch: the Mieses structure",
    tagline: "Use the e5 space, kick the knight with c4 and go after Black's broken pawns.",
    themes: [],
    weaknessIds: [],
    family: "Scotch Game",
    steps: [
      {
        kind: "explain",
        title: "Space against weaknesses",
        text: "White to move. After the trade on c6 Black has doubled pawns on the c-file, and the e5 pawn gives White space. Black's knight on d5 is well placed but not stable.\n\nThe plan: kick it away with c4, develop smoothly, and use the dark-squared bishop actively.",
        fen: "r1b1kb1r/p1ppqppp/2p5/3nP3/8/8/PPP1QPPP/RNB1KB1R w KQkq - 3 8",
        arrows: [
          [
            "c2",
            "c4"
          ],
          [
            "c4",
            "d5"
          ]
        ]
      },
      {
        kind: "guided",
        title: "Kick the knight",
        text: "White to move. The knight on d5 is Black's best piece. Push the pawn that attacks it.",
        fen: "r1b1kb1r/p1ppqppp/2p5/3nP3/8/8/PPP1QPPP/RNB1KB1R w KQkq - 3 8",
        solution: "c4",
        also: [
          "g3",
          "Nd2"
        ],
        offPlan: "Playable, but our plan is to kick the d5 knight with c4."
      },
      {
        kind: "guided",
        title: "Meet ...Ba6 with b3",
        text: "White to move. Black's bishop on a6 pins the c4 pawn against the queen's file. Support the pawn.",
        fen: "r3kb1r/p1ppqppp/b1p5/3nP3/2P5/8/PP2QPPP/RNB1KB1R w KQkq - 1 9",
        solution: "b3",
        also: [
          "Nd2",
          "g3"
        ],
        offPlan: "Playable, but our plan is to support the c4 pawn with b3."
      },
      {
        kind: "guided",
        title: "The bishop to a3",
        text: "White to move. Black has played ...g6. The dark-squared bishop can hit the queen and the center from a3.",
        fen: "r3kb1r/p1ppqp1p/b1p3p1/3nP3/2P5/1P6/P3QPPP/RNB1KB1R w KQkq - 0 10",
        solution: "Ba3",
        also: [
          "Bb2",
          "Nd2"
        ],
        offPlan: "Playable, but our plan is the bishop to a3, where it attacks Black's queen."
      },
      {
        kind: "guided",
        title: "Development",
        text: "White to move. Black has castled long. Bring the b1 knight into play and keep guard of e5.",
        fen: "r3k2r/p1ppqpbp/b1p3p1/3nP3/2P5/1P6/P2NQPPP/R1B1KB1R w KQkq - 2 11",
        solution: "Bb2",
        also: [
          "Nf3"
        ],
        offPlan: "Playable, but our plan is Bb2: it protects the e5 pawn and uses the long diagonal."
      },
      {
        kind: "choice",
        text: "White to move. Black's knight sits on d5. What is the plan?",
        fen: "r1b1kb1r/p1ppqppp/2p5/3nP3/8/8/PPP1QPPP/RNB1KB1R w KQkq - 3 8",
        options: [
          "Kick it with c4 and keep the space",
          "Trade queens at once",
          "Push the h-pawn to attack the king"
        ],
        correct: 0,
        why: "The c4 pawn takes the best square from Black's knight and keeps the e5 space. Trading queens gives up White's initiative, and a pawn storm is too early."
      }
    ],
    remember: [
      "Kick the d5 knight with c4, then support the pawn.",
      "Keep the e5 pawn protected: Bb2 or the queen on e2.",
      "Black's doubled c-pawns are a long-term target."
    ]
  },
  {
    id: "plan-int-white-open-2",
    level: "intermediate",
    title: "Vienna Gambit: e5, d4 and the f-file",
    tagline: "Hold the e5 pawn with d4 and Bd3, then use the open f-file.",
    themes: [],
    weaknessIds: [],
    family: "Vienna Game",
    steps: [
      {
        kind: "explain",
        title: "The pawn on e5",
        text: "White to move. White has won the e5 pawn with the f-pawn, and Black's knight sits on e4. In return the f-file is half open.\n\nThe plan: build the d4 pawn behind e5, develop the bishop to d3 to challenge the knight, castle, and then play on the f-file against Black's kingside.",
        fen: "rnbqk2r/ppp1bppp/8/3pP3/4n3/2N2N2/PPPP2PP/R1BQKB1R w KQkq - 2 6",
        arrows: [
          [
            "d2",
            "d4"
          ],
          [
            "f1",
            "d3"
          ]
        ]
      },
      {
        kind: "guided",
        title: "Support e5",
        text: "White to move. Build the pawn chain behind e5.",
        fen: "rnbqk2r/ppp1bppp/8/3pP3/4n3/2N2N2/PPPP2PP/R1BQKB1R w KQkq - 2 6",
        solution: "d4",
        also: [
          "d3",
          "Bd3"
        ],
        offPlan: "Playable, but our plan is to support the e5 pawn with d4."
      },
      {
        kind: "guided",
        title: "The bishop on d3",
        text: "White to move. Black has castled. Develop the bishop where it challenges the knight on e4.",
        fen: "rnbq1rk1/ppp1bppp/8/3pP3/3Pn3/2N2N2/PPP3PP/R1BQKB1R w KQ - 1 7",
        solution: "Bd3",
        also: [
          "Be2",
          "Be3"
        ],
        offPlan: "Playable, but our plan is Bd3 to challenge the e4 knight."
      },
      {
        kind: "guided",
        title: "Open the f-file",
        text: "White to move. Black has pushed f5 to hold the e4 knight. Take on f6 and keep the f-file open.",
        fen: "rnbq1rk1/ppp1b1pp/8/3pPp2/3Pn3/2NB1N2/PPP3PP/R1BQK2R w KQ f6 0 8",
        solution: "exf6",
        then: [
          "Bxf6",
          "O-O"
        ],
        offPlan: "Playable, but our plan is exf6, then castle."
      },
      {
        kind: "guided",
        title: "Piece play",
        text: "White to move. The pawns are broken after the trade on c3. Use the f-file and the kingside: bring the knight to the strong square.",
        fen: "rnbq1rk1/pp4pp/5b2/2pp4/3P4/2PB1N2/P1P3PP/R1BQ1RK1 w - - 0 11",
        solution: "Ne5",
        also: [
          "Ba3",
          "Qe1"
        ],
        offPlan: "Playable, but our plan is the knight to e5, where it works with the f-file."
      },
      {
        kind: "choice",
        text: "White to move. Black's knight is on e4 and White's pawn sits on e5. What does White do first?",
        fen: "rnbqk2r/ppp1bppp/8/3pP3/4n3/2N2N2/PPPP2PP/R1BQKB1R w KQkq - 2 6",
        options: [
          "Support the pawn with d4 and develop",
          "Run with the queen to h5",
          "Trade pieces immediately"
        ],
        correct: 0,
        why: "d4 turns the extra pawn into a stable center. Queen sorties and early trades let Black attack the e5 pawn and the f-pawn gap."
      }
    ],
    remember: [
      "Protect e5 with d4 and develop with Bd3.",
      "Castle early so the rook can use the f-file.",
      "Black's best piece is the e4 knight: challenge it."
    ]
  },
  {
    id: "plan-int-vsE4-french-1",
    level: "intermediate",
    title: "French Advance: pressure on d4",
    tagline: "Hit the chain with ...c5, add the queen and the f5 knight, and break with ...f6.",
    themes: [],
    weaknessIds: [],
    family: "French Defense",
    steps: [
      {
        kind: "explain",
        title: "The base of the chain",
        text: "Black to move. After the advance e5 the pawn on d4 is the base of White's chain. Black attacks it again and again: ...c5, ...Nc6, the queen to b6 and the knight to f5.\n\nWhite's e5 pawn is the head. Later ...f6 will chop at it.",
        fen: "rnbqkbnr/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 3",
        arrows: [
          [
            "c7",
            "c5"
          ],
          [
            "b8",
            "c6"
          ],
          [
            "d8",
            "b6"
          ]
        ]
      },
      {
        kind: "guided",
        title: "Strike the base",
        text: "Black to move. Attack the base of the chain with a pawn move.",
        fen: "rnbqkbnr/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 3",
        solution: "c5",
        also: [
          "Bd7",
          "Ne7"
        ],
        offPlan: "Playable, but our plan is to hit d4 straight away with ...c5."
      },
      {
        kind: "guided",
        title: "Add the queen",
        text: "Black to move. White has supported d4 with c3 and developed. Add pressure with the queen.",
        fen: "r1bqkbnr/pp3ppp/2n1p3/2ppP3/3P4/2P2N2/PP3PPP/RNBQKB1R b KQkq - 2 5",
        solution: "Qb6",
        then: [
          "Be2",
          "Nh6"
        ],
        offPlan: "Playable, but our plan is to add the queen to the attack on d4."
      },
      {
        kind: "guided",
        title: "The knight arrives",
        text: "Black to move. The knight on h6 heads to f5, where it attacks d4 and hides from harm.",
        fen: "r1b1kb1r/pp3ppp/1qn1p2n/2ppP3/3P4/1PP2N2/P3BPPP/RNBQK2R b KQkq - 0 7",
        solution: "Nf5",
        also: [
          "Bd7",
          "Be7"
        ],
        offPlan: "Playable, but our plan is to bring the h6 knight to f5, aimed at d4."
      },
      {
        kind: "guided",
        title: "The ...f6 break",
        text: "Black to move. After the pawn trade on d4 the chain is tense. Now chop at the head of the chain with the f-pawn.",
        fen: "r1b1k2r/pp2bppp/1qn1p3/3pPn2/3P4/1P3N2/PB2BPPP/RN1Q1RK1 b kq - 0 10",
        solution: "f6",
        also: [
          "Bd7",
          "O-O"
        ],
        offPlan: "Playable, but our plan is the f-pawn break against the e5 pawn."
      },
      {
        kind: "choice",
        text: "Black to move. What is the long-term plan against the Advance?",
        fen: "rnbqkbnr/ppp2ppp/4p3/3pP3/3P4/8/PPP2PPP/RNBQKBNR b KQkq - 0 3",
        options: [
          "Keep every pawn on its square and wait",
          "Attack d4 with a pawn and pieces, then break with ...f6",
          "Trade the light bishop at once"
        ],
        correct: 1,
        why: "d4 is White's weak point, so pile up on it. The ...f6 break attacks e5 and opens lines for Black's pieces."
      }
    ],
    remember: [
      "Attack the base d4 with ...c5, ...Nc6 and ...Qb6.",
      "The knight goes via h6 to f5 and presses d4.",
      "Break with ...f6 once the chain is under pressure."
    ]
  },
  {
    id: "plan-int-vsE4-french-2",
    level: "intermediate",
    title: "French Classical: ...c5, ...f6 and the bad bishop",
    tagline: "Chop at the e5 chain with ...c5 and ...f6, and find a job for the light bishop.",
    themes: [],
    weaknessIds: [],
    family: "French Defense",
    steps: [
      {
        kind: "explain",
        title: "Strike the chain",
        text: "Black to move. White has traded the dark bishops and built a chain with e5, f4 and d4. Black has two targets: the base on d4 and the head on e5.\n\nThe pawn move ...c5 hits d4. Later ...f6 hits e5. In between, Black must find a job for the light bishop, which sits behind its own pawn on e6.",
        fen: "rnb2rk1/pppnqppp/4p3/3pP3/3P1P2/2N2N2/PPP3PP/R2QKB1R b KQ - 2 8",
        arrows: [
          [
            "c7",
            "c5"
          ],
          [
            "f7",
            "f6"
          ]
        ]
      },
      {
        kind: "guided",
        title: "Hit the base",
        text: "Black to move. Strike at the base of the chain with a pawn move.",
        fen: "rnb2rk1/pppnqppp/4p3/3pP3/3P1P2/2N2N2/PPP3PP/R2QKB1R b KQ - 2 8",
        solution: "c5",
        also: [
          "f6",
          "Rd8"
        ],
        offPlan: "Playable, but our plan is the pawn strike ...c5 against d4."
      },
      {
        kind: "guided",
        title: "The ...f6 break",
        text: "Black to move. The c-pawn has done its job. Now open the position with the second pawn break.",
        fen: "r1b2rk1/pp1nqppp/2n1p3/2ppP3/3P1P2/2N2N2/PPP1B1PP/R2Q1RK1 b - - 3 10",
        solution: "f6",
        also: [
          "a6",
          "cxd4"
        ],
        offPlan: "Playable, but our plan is the second break: ...f6 against the e5 pawn."
      },
      {
        kind: "guided",
        title: "The bishop's route",
        text: "Black to move. White took on f6 and the rook recaptured. The bishop on c8 is still hemmed in by its own pawn on e6. Give it a way out.",
        fen: "r1b3k1/pp1nq1pp/2n1pr2/2pp4/3P1P2/2N2N2/PPP1B1PP/R3QRK1 b - - 1 12",
        solution: "b6",
        also: [
          "a6",
          "Qd8"
        ],
        offPlan: "Playable, but our plan is to free the light bishop, for example with ...b6."
      },
      {
        kind: "choice",
        text: "Black to move. What is the aim of ...f6 in this structure?",
        fen: "r1b2rk1/pp1nqppp/2n1p3/2ppP3/3P1P2/2N2N2/PPP1B1PP/R2Q1RK1 b - - 3 10",
        options: [
          "Undermine the e5 pawn and open lines",
          "Weaken the king for no reason",
          "Stop the knight from reaching d4"
        ],
        correct: 0,
        why: "...f6 attacks the head of White's chain. If White takes, the center opens and Black's pieces, including the light bishop, finally get squares."
      }
    ],
    remember: [
      "Two breaks: ...c5 against d4, ...f6 against e5.",
      "The light bishop needs a plan: ...b6 or ...Bd7.",
      "Strike at the chain before White builds an attack."
    ]
  },
  {
    id: "plan-int-vsE4-scandi-1",
    level: "intermediate",
    title: "Scandinavian: ...Bf5, ...e6 and a safe king",
    tagline: "Develop the bishop before ...e6, pin the knight with ...Bb4, then castle and prepare a break.",
    themes: [],
    weaknessIds: [],
    family: "Scandinavian Defense",
    steps: [
      {
        kind: "explain",
        title: "The standard setup",
        text: "Black to move. The queen on a5 is safe for now and Black's structure is healthy. The plan is simple: the light bishop comes out to f5 first, then ...e6 closes the door, and the knight on b8 goes to d7.\n\nAfter that Black castles short and breaks with ...c5 or ...e5.",
        fen: "rnb1kb1r/pp2pppp/2p2n2/q7/2BP4/2N2N2/PPP2PPP/R1BQK2R b KQkq - 1 6",
        arrows: [
          [
            "c8",
            "f5"
          ],
          [
            "e7",
            "e6"
          ],
          [
            "b8",
            "d7"
          ]
        ]
      },
      {
        kind: "guided",
        title: "Bishop first",
        text: "Black to move. Get the light bishop out before the e-pawn shuts it in.",
        fen: "rnb1kb1r/pp2pppp/2p2n2/q7/2BP4/2N2N2/PPP2PPP/R1BQK2R b KQkq - 1 6",
        solution: "Bf5",
        also: [
          "Bg4",
          "Nbd7"
        ],
        offPlan: "Playable, but our plan is to develop the light bishop first: Bf5 before ...e6."
      },
      {
        kind: "guided",
        title: "Close the door",
        text: "Black to move. White has developed the bishop to d2. Now play the pawn that completes the setup and guards f5.",
        fen: "rn2kb1r/pp2pppp/2p2n2/q4b2/2BP4/2N2N2/PPPB1PPP/R2QK2R b KQkq - 3 7",
        solution: "e6",
        also: [
          "Nbd7",
          "Qb6"
        ],
        offPlan: "Playable, but our plan is to complete the setup with the pawn move ...e6."
      },
      {
        kind: "guided",
        title: "Pin the knight",
        text: "Black to move. The queen on e2 eyes e6, but the bishop move to b4 pins the knight and pressures the center.",
        fen: "rn2kb1r/pp3ppp/2p1pn2/q4b2/2BP4/2N2N2/PPPBQPPP/R3K2R b KQkq - 1 8",
        solution: "Bb4",
        also: [
          "Qc7",
          "Be7"
        ],
        offPlan: "Playable, but our plan is to pin the knight with the bishop move to b4."
      },
      {
        kind: "guided",
        title: "Trade the knight",
        text: "Black to move. White asks the bishop what it wants. Trade it for the knight: White's doubled pawns will be a long-term target.",
        fen: "rn2k2r/pp3ppp/2p1pn2/q4b2/1bBP4/P1N2N2/1PPBQPPP/R3K2R b KQkq - 0 9",
        solution: "Bxc3",
        also: [
          "Nbd7"
        ],
        offPlan: "Playable, but our plan is to trade on c3 and keep the extra development of the bishop on f5."
      },
      {
        kind: "choice",
        text: "Black to move. After castling short, what is the plan?",
        fen: "r4rk1/ppqn1ppp/2p1pn2/8/3P4/P1BQ1N2/1PP2PPP/1K1R3R b - - 4 14",
        options: [
          "Prepare the break ...c5 with the rooks behind it",
          "Attack the king with ...g5 at once",
          "Wait with ...Kh8 and let White choose"
        ],
        correct: 0,
        why: "The c5 break opens the center while Black's king is safe and White's king is on the queenside. A pawn storm without preparation, or waiting, hands White the initiative."
      }
    ],
    remember: [
      "Bishop to f5 before ...e6.",
      "Pin the knight with ...Bb4 and trade on c3.",
      "Castle short, then break with ...c5 or ...e5."
    ]
  },
  {
    id: "plan-int-vsE4-scandi-2",
    level: "intermediate",
    title: "Scandinavian: the queen, the trade and a calm game",
    tagline: "Retreat the queen to c7, trade the active bishop and head for a safe endgame.",
    themes: [],
    weaknessIds: [],
    family: "Scandinavian Defense",
    steps: [
      {
        kind: "explain",
        title: "The queen has to move",
        text: "Black to move. White's bishop on c3 attacks the queen on a5. Black has several squares, but only one keeps everything protected: the queen goes to c7, where it also guards the e5 square.\n\nAfter this the game calms down. Black has the bishop pair for the moment, and a smooth way to equalize.",
        fen: "rn2k2r/pp3ppp/2p1pn2/q4b2/2BP4/P1B2N2/1PP1QPPP/R3K2R b KQkq - 0 10",
        arrows: [
          [
            "c3",
            "a5"
          ],
          [
            "a5",
            "c7"
          ]
        ]
      },
      {
        kind: "guided",
        title: "Queen to c7",
        text: "Black to move. Save the queen with a move that keeps it active.",
        fen: "rn2k2r/pp3ppp/2p1pn2/q4b2/2BP4/P1B2N2/1PP1QPPP/R3K2R b KQkq - 0 10",
        solution: "Qc7",
        then: [
          "Bd3",
          "Bxd3"
        ],
        offPlan: "Playable, but our plan is the queen move to c7, followed by a bishop trade."
      },
      {
        kind: "guided",
        title: "Develop the last knight",
        text: "Black to move. White has recaptured on d3. Finish your development: the last knight comes out, keeping the c-pawn protected.",
        fen: "rn2k2r/ppq2ppp/2p1pn2/8/3P4/P1BQ1N2/1PP2PPP/R3K2R b KQkq - 0 12",
        solution: "Nbd7",
        then: [
          "O-O-O",
          "O-O"
        ],
        offPlan: "Playable, but our plan is to develop the knight to d7 and castle."
      },
      {
        kind: "guided",
        title: "Trade into the endgame",
        text: "Black to move. White has castled long. Trade a pair of knights: with fewer pieces Black's solid structure is an asset.",
        fen: "r4rk1/ppqn1ppp/2p1pn2/8/3P4/P1BQ1N2/1PP2PPP/1K1R3R b - - 4 14",
        solution: "Nd5",
        also: [
          "Rfc8",
          "Rfd8"
        ],
        offPlan: "Playable, but our plan is to trade off pieces: the knight goes to d5."
      },
      {
        kind: "choice",
        text: "Black to move. White has tricks like Bd2 and sudden knight jumps. What is the safest rule?",
        fen: "rn2k2r/pp3ppp/2p1pn2/q4b2/2BP4/P1B2N2/1PP1QPPP/R3K2R b KQkq - 0 10",
        options: [
          "Move the queen to a safe square that guards the center, then trade pieces",
          "Leave the queen and defend with a pawn",
          "Grab a pawn on e4 and ignore the queen"
        ],
        correct: 0,
        why: "A queen on a5 can be hit again and again. Put it on c7, trade the active pieces, and the position becomes solid and nearly equal."
      }
    ],
    remember: [
      "Queen to c7 when the bishop hits a5.",
      "Trade the active white pieces, not your own good ones.",
      "A calm endgame suits the Scandinavian structure."
    ]
  },
  {
    id: "plan-int-vsD4-qgd-1",
    level: "intermediate",
    title: "QGD Orthodox: free the position with ...Ne4",
    tagline: "Trade a pair of pieces with ...Ne4, take on c4 and break with ...e5 or ...c5.",
    themes: [],
    weaknessIds: [],
    family: "Queen's Gambit",
    steps: [
      {
        kind: "explain",
        title: "A cramped but solid position",
        text: "Black to move. Black's pieces are a little tight, and the f6 knight is pinned against the bishop on e7. The classic cure is to trade pieces.\n\nThe move ...Ne4 trades off White's strong dark-squared bishop. Then Black captures on c4 and frees the game with a pawn break.",
        fen: "rnbq1rk1/ppp1bpp1/4pn1p/3p4/2PP3B/2N1PN2/PP3PPP/R2QKB1R b KQ - 1 7",
        arrows: [
          [
            "f6",
            "e4"
          ],
          [
            "e7",
            "h4"
          ]
        ]
      },
      {
        kind: "guided",
        title: "Trade with ...Ne4",
        text: "Black to move. Free the position: jump the knight to e4 and trade the bishops.",
        fen: "rnbq1rk1/ppp1bpp1/4pn1p/3p4/2PP3B/2N1PN2/PP3PPP/R2QKB1R b KQ - 1 7",
        solution: "Ne4",
        then: [
          "Bxe7",
          "Qxe7"
        ],
        offPlan: "Playable, but our plan is to free the position with ...Ne4 and trade the bishops."
      },
      {
        kind: "guided",
        title: "Trade the knights",
        text: "Black to move. White has developed the bishop to d3. Trade the knights again, so White's pieces get in each other's way.",
        fen: "rnb2rk1/pp2qpp1/2p1p2p/3p4/2PPn3/2NBPN2/PP3PPP/2RQK2R b K - 1 10",
        solution: "Nxc3",
        then: [
          "Rxc3",
          "dxc4"
        ],
        offPlan: "Playable, but our plan is to trade on c3 and then take the c4 pawn."
      },
      {
        kind: "guided",
        title: "Free the knight",
        text: "Black to move. The pawn is won back and the bishop is on c4. Develop the last knight, and prepare a central break.",
        fen: "rnb2rk1/pp2qpp1/2p1p2p/8/2BP4/2R1PN2/PP3PPP/3QK2R b K - 0 12",
        solution: "Nd7",
        then: [
          "O-O",
          "e5"
        ],
        offPlan: "Playable, but our plan is to develop the knight to d7 and then break with ...e5."
      },
      {
        kind: "choice",
        text: "Black to move. After the trades, how does Black free the position?",
        fen: "rnb2rk1/pp2qpp1/2p1p2p/8/2BP4/2R1PN2/PP3PPP/3QK2R b K - 0 12",
        options: [
          "Break with ...e5 or ...c5",
          "Push the a-pawn",
          "Play ...f5"
        ],
        correct: 0,
        why: "The central pawn breaks open the position now that the pieces have been traded. ...f5 weakens the king and the a-pawn push is far too slow."
      }
    ],
    remember: [
      "Trade pieces with ...Ne4 when cramped.",
      "Take on c4 once the bishop has left d3 behind.",
      "Break the center with ...e5 or ...c5."
    ]
  },
  {
    id: "plan-int-vsD4-qgd-2",
    level: "intermediate",
    title: "QGD Exchange: the minority attack and ...Nf8-g6",
    tagline: "Reroute the knight to g6 and slow White's queenside pawns with ...a6.",
    themes: [],
    weaknessIds: [],
    family: "Queen's Gambit",
    steps: [
      {
        kind: "explain",
        title: "Know the structure",
        text: "Black to move. White has traded on d5, and the Carlsbad structure is on the board. White's plan is the minority attack: the queenside pawns advance with b4 and b5 to create a weakness on c6.\n\nBlack's plan: put the knight on f8 and then g6, where it eyes e5 and f4, and play on the kingside while White is busy on the other wing.",
        fen: "r1bqr1k1/pppnbppp/5n2/3p2B1/3P4/2NBP3/PPQ1NPPP/R3K2R b KQ - 6 9",
        arrows: [
          [
            "d7",
            "f8"
          ],
          [
            "f8",
            "g6"
          ]
        ]
      },
      {
        kind: "guided",
        title: "Reroute the knight",
        text: "Black to move. The d7 knight has no future there. Bring it to f8, on its way to g6.",
        fen: "r1bqr1k1/pppnbppp/5n2/3p2B1/3P4/2NBP3/PPQ1NPPP/R3K2R b KQ - 6 9",
        solution: "Nf8",
        then: [
          "O-O",
          "c6"
        ],
        offPlan: "Playable, but our plan is the knight tour: Nf8, then g6."
      },
      {
        kind: "guided",
        title: "To g6",
        text: "Black to move. White has prepared the queenside pawns with a rook on b1. Complete the knight reroute.",
        fen: "r1bqrnk1/pp2bppp/2p2n2/3p2B1/3P4/2NBP3/PPQ1NPPP/1R3RK1 b - - 1 11",
        solution: "Ng6",
        then: [
          "b4",
          "a6"
        ],
        offPlan: "Playable, but our plan is to complete the reroute: the knight goes to g6."
      },
      {
        kind: "guided",
        title: "Slow the minority attack",
        text: "Black to move. White's a-pawn is coming. Meet it with a useful move: develop the bishop to d6, ready to strengthen the kingside play.",
        fen: "r1bqr1k1/1p2bppp/p1p2nn1/3p2B1/PP1P4/2NBP3/2Q1NPPP/1R3RK1 b - - 0 13",
        solution: "Bd6",
        also: [
          "Ne4",
          "Bf8"
        ],
        offPlan: "Playable, but our plan is the bishop to d6 and kingside play."
      },
      {
        kind: "choice",
        text: "Black to move. What is Black's plan against White's minority attack?",
        fen: "r1bqr1k1/pppnbppp/5n2/3p2B1/3P4/2NBP3/PPQ1NPPP/R3K2R b KQ - 6 9",
        options: [
          "Bring the knight to g6 and play on the kingside",
          "Push ...b5 straight away",
          "Trade queens and defend"
        ],
        correct: 0,
        why: "White attacks on the queenside, so Black counterattacks where White is weaker. The knight on g6 supports ...Ne4 and ...f5 ideas, and the minority attack has no quick result."
      }
    ],
    remember: [
      "Knight route: d7, f8, g6.",
      "Play on the kingside while White attacks c6.",
      "Slow the minority attack with ...a6 or ...a5."
    ]
  },
  {
    id: "plan-int-vsD4-nimzo-1",
    level: "intermediate",
    title: "Nimzo vs 4.e3: pin, ...c5, ...d5 and the c3 pawns",
    tagline: "Develop with ...O-O, ...d5, ...c5 and trade on c3 when it ruins White's pawns.",
    themes: [],
    weaknessIds: [],
    family: "Nimzo-Indian Defense",
    steps: [
      {
        kind: "explain",
        title: "Fight for e4 and c3",
        text: "Black to move. The bishop on b4 pins the c3 knight, so White cannot easily control e4. Black's plan is to castle, challenge the center with ...d5 and ...c5, and trade the bishop for the knight on c3 when it gives White doubled pawns.\n\nThose pawns on c3 and c4 become targets for the queen on c7, the pawn push to e5 and a pawn trade on c4.",
        fen: "rnbqk2r/pppp1ppp/4pn2/8/1bPP4/2N1P3/PP3PPP/R1BQKBNR b KQkq - 0 4",
        arrows: [
          [
            "b4",
            "c3"
          ],
          [
            "e8",
            "g8"
          ]
        ]
      },
      {
        kind: "guided",
        title: "Castle and develop",
        text: "Black to move. Get the king safe before the center opens.",
        fen: "rnbqk2r/pppp1ppp/4pn2/8/1bPP4/2N1P3/PP3PPP/R1BQKBNR b KQkq - 0 4",
        solution: "O-O",
        then: [
          "Bd3",
          "d5"
        ],
        offPlan: "Playable, but our plan is to castle first, then challenge the center with ...d5."
      },
      {
        kind: "guided",
        title: "Add ...c5",
        text: "Black to move. White has developed the knight to f3. Attack d4 with the second central pawn.",
        fen: "rnbq1rk1/ppp2ppp/4pn2/3p4/1bPP4/2NBPN2/PP3PPP/R1BQK2R b KQ - 1 6",
        solution: "c5",
        then: [
          "O-O",
          "Nc6"
        ],
        offPlan: "Playable, but our plan is the second central break: ...c5."
      },
      {
        kind: "guided",
        title: "Trade on c3",
        text: "Black to move. White has asked the bishop with a3. Trade it for the knight and give White doubled pawns.",
        fen: "r1bq1rk1/pp3ppp/2n1pn2/2pp4/1bPP4/P1NBPN2/1P3PPP/R1BQ1RK1 b - - 0 8",
        solution: "Bxc3",
        then: [
          "bxc3",
          "dxc4"
        ],
        offPlan: "Playable, but our plan is to trade on c3 and win the c4 pawn back."
      },
      {
        kind: "guided",
        title: "Pressure the weaknesses",
        text: "Black to move. White has recovered the pawn with the bishop. Add pressure on c3 and prepare the e-pawn.",
        fen: "r1bq1rk1/pp3ppp/2n1pn2/2p5/2BP4/P1P1PN2/5PPP/R1BQ1RK1 b - - 0 10",
        solution: "Qc7",
        then: [
          "Bd3",
          "e5"
        ],
        offPlan: "Playable, but our plan is Qc7 and ...e5 against the weak c3 pawn."
      },
      {
        kind: "choice",
        text: "Black to move. Why trade the bishop on c3?",
        fen: "r1bq1rk1/pp3ppp/2n1pn2/2pp4/1bPP4/P1NBPN2/1P3PPP/R1BQ1RK1 b - - 0 8",
        options: [
          "Doubled c-pawns give Black targets",
          "To win the exchange",
          "To avoid ...d5"
        ],
        correct: 0,
        why: "After White recaptures on c3 there are two weak pawns on the c-file, and Black's pieces aim at them. The bishop was less useful than a healthy structure."
      }
    ],
    remember: [
      "Castle first, then challenge with ...d5 and ...c5.",
      "Trade on c3 when it doubles the pawns.",
      "Aim at c3 and c4 with ...Qc7, ...e5 and ...Na5."
    ]
  },
  {
    id: "plan-int-vsD4-nimzo-2",
    level: "intermediate",
    title: "Nimzo vs 4.Qc2: ...d5, ...c5 and e4",
    tagline: "Control e4 with ...d5 or ...b6 and ...Bb7, and use the knight jump ...Ne4.",
    themes: [],
    weaknessIds: [],
    family: "Nimzo-Indian Defense",
    steps: [
      {
        kind: "explain",
        title: "White avoids doubled pawns",
        text: "Black to move. With the queen move to c2 White can recapture on c3 with the queen, so the pawn structure stays healthy. Black must use other trumps.\n\nThe fight is for the e4 square. Black can play ...d5, ...c5 and ...Ne4, or the quieter setup with the pawn on b6 and the bishop on b7, where the bishop controls e4 from afar.",
        fen: "rnbqk2r/pppp1ppp/4pn2/8/1bPP4/2N5/PPQ1PPPP/R1B1KBNR b KQkq - 3 4",
        arrows: [
          [
            "d7",
            "d5"
          ],
          [
            "f6",
            "e4"
          ]
        ]
      },
      {
        kind: "guided",
        title: "Challenge the center",
        text: "Black to move. Take space in the center and prepare to meet White's pawn moves.",
        fen: "rnbqk2r/pppp1ppp/4pn2/8/1bPP4/2N5/PPQ1PPPP/R1B1KBNR b KQkq - 3 4",
        solution: "d5",
        then: [
          "a3",
          "Bxc3+",
          "Qxc3",
          "Ne4"
        ],
        offPlan: "Playable, but our plan is the central pawn ...d5, then trade on c3 and jump to e4."
      },
      {
        kind: "guided",
        title: "Hit d4",
        text: "Black to move. The queen has gone back to c2. Attack d4 with the pawn.",
        fen: "rnbqk2r/ppp2ppp/4p3/3p4/2PPn3/P7/1PQ1PPPP/R1B1KBNR b KQkq - 2 7",
        solution: "c5",
        also: [
          "Nc6",
          "Nd6"
        ],
        offPlan: "Playable, but our plan is the pawn strike ...c5 against d4."
      },
      {
        kind: "guided",
        title: "The ...b6 setup",
        text: "Black to move. Prepare to control e4 from a distance: the pawn move gives the bishop a diagonal.",
        fen: "rnbq1rk1/pppp1ppp/4pn2/8/2PP4/P1Q5/1P2PPPP/R1B1KBNR b KQ - 0 6",
        solution: "b6",
        then: [
          "Bg5",
          "Bb7"
        ],
        offPlan: "Playable, but our plan is ...b6 and ...Bb7, aiming at e4."
      },
      {
        kind: "guided",
        title: "Fight on d6",
        text: "Black to move. White has built a big center. Add a supporting pawn to e5 so the position stays flexible.",
        fen: "rn1q1rk1/pbpp1ppp/1p2pn2/6B1/2PP4/P1Q1P3/1P3PPP/R3KBNR b KQ - 0 8",
        solution: "d6",
        then: [
          "f3",
          "Nbd7"
        ],
        offPlan: "Playable, but our plan is to support the center with ...d6 and develop the knight."
      },
      {
        kind: "choice",
        text: "Black to move. White avoids doubled pawns. How does Black compensate?",
        fen: "rnbqk2r/pppp1ppp/4pn2/8/1bPP4/2N5/PPQ1PPPP/R1B1KBNR b KQkq - 3 4",
        options: [
          "Fight for the e4 square with the d-pawn or the b7 bishop",
          "Retreat the bishop to e7",
          "Trade queens at once"
        ],
        correct: 0,
        why: "Black's best idea is to control e4: the pawn on d5 with a knight jump, or a fianchettoed bishop. A passive retreat gives up the central fight."
      }
    ],
    remember: [
      "Control e4: ...d5 and ...Ne4, or ...b6 and ...Bb7.",
      "Trade on c3 when it helps your pieces.",
      "Strike with ...c5 at the right moment."
    ]
  }
];
