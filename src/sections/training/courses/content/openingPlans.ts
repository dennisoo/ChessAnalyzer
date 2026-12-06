import type { Lesson } from "../types";
import { PLAN_LESSONS_INTERMEDIATE } from "./openingPlansIntermediate";
import { PLAN_LESSONS_ADVANCED } from "./openingPlansAdvanced";

// Middlegame plan drills for the coach repertoire (repertoire/coachRepertoire.ts). Not part of the course levels:
// opened from My repertoire. `family` = the repertoire choice's first family; ids start with "plan-".
// Plan steps are guided steps with `offPlan`: every plan move in solution/also counts (audit: PLAN_MOVE_*).
const BEGINNER: Lesson[] = [
  {
    id: "plan-italian-1",
    level: "beginner",
    title: "Italian: the knight tour",
    tagline: "Reroute the b1 knight to g3 and wait for the right moment for d4.",
    themes: [],
    weaknessIds: [],
    family: "Italian Game",
    steps: [
      {
        kind: "explain",
        title: "The knight has no square yet",
        text: "White to move. The pawns on c3, d3 and e4 hold the center, but the knight on b1 is stuck behind them.\n\nIts route is b1 to d2, then f1, then g3. From g3 it guards the e4 pawn and eyes f5 and h5. The plan is slow, and that is fine: Black has no quick way to punish it.",
        fen: "r1bq1rk1/bpp2ppp/p1np1n2/4p3/4P3/1BPP1N2/PP3PPP/RNBQR1K1 w - - 2 9",
        arrows: [
          [
            "b1",
            "d2"
          ],
          [
            "d2",
            "f1"
          ],
          [
            "f1",
            "g3"
          ]
        ]
      },
      {
        kind: "explain",
        title: "The whole tour",
        text: "Watch the full route. Black waits with ...Re8 and ...h6, and White keeps improving.\n\nNotice what White does not do: it does not rush d4. Black's bishop on a7 and the rook on e8 are just waiting for that pawn to move. The break comes later, when Black's pieces are tied up.",
        fen: "r1bq1rk1/bpp2ppp/p1np1n2/4p3/4P3/1BPP1N2/PP3PPP/RNBQR1K1 w - - 2 9",
        line: [
          "Nbd2",
          "Re8",
          "Nf1",
          "h6",
          "Ng3"
        ]
      },
      {
        kind: "guided",
        title: "Start the tour",
        text: "White to move. Start the knight tour. Which move opens the route?",
        fen: "r1bq1rk1/bpp2ppp/p1np1n2/4p3/4P3/1BPP1N2/PP3PPP/RNBQR1K1 w - - 2 9",
        solution: "Nbd2",
        also: [
          "h3",
          "a4"
        ],
        offPlan: "Playable, but our plan here is the knight tour to g3: start with Nbd2."
      },
      {
        kind: "guided",
        title: "Second stop",
        text: "White to move. Black has put a rook on e8. Keep going with the tour: the knight heads for the kingside.",
        fen: "r1bqr1k1/bpp2ppp/p1np1n2/4p3/4P3/1BPP1N2/PP1N1PPP/R1BQR1K1 w - - 4 10",
        solution: "Nf1",
        also: [
          "h3"
        ],
        offPlan: "Playable, but our plan is the knight tour: the knight goes on to f1."
      },
      {
        kind: "guided",
        title: "Arrive on g3",
        text: "White to move. One more step. Put the knight on its best square.",
        fen: "r1bqr1k1/bpp2pp1/p1np1n1p/4p3/4P3/1BPP1N2/PP3PPP/R1BQRNK1 w - - 0 11",
        solution: "Ng3",
        also: [
          "h3",
          "Be3"
        ],
        offPlan: "Playable, but our plan is the knight tour: finish it with Ng3."
      },
      {
        kind: "guided",
        title: "Now the break",
        text: "White to move. Black's rook is on e6 and the queen on d7: they are awkward. White is fully developed and the knight is on g3. This is the moment for the central break.",
        fen: "r5k1/bppq1pp1/p1nprn1p/4p3/4P3/2PP1NNP/PP3PP1/R1BQR1K1 w - - 2 14",
        solution: "d4",
        also: [
          "Be3"
        ],
        offPlan: "Playable, but the knight tour is done: now we open the center with d4."
      },
      {
        kind: "choice",
        text: "White to move. What is the plan here?",
        fen: "r1bqr1k1/bpp2pp1/p1np1n1p/4p3/4P3/1BPP1N2/PP3PPP/R1BQRNK1 w - - 0 11",
        options: [
          "Push d4 at once to open the center",
          "Finish the knight tour with Ng3 and keep d4 for later",
          "Push the g and h pawns to attack at once"
        ],
        correct: 1,
        why: "Black is ready for an early d4: the bishop on a7 and the rook on e8 both aim at the center. A quiet knight on g3 improves White's worst piece for free. The break comes when Black has to commit."
      }
    ],
    remember: [
      "Bring the b1 knight to g3 by d2 and f1.",
      "Do not play d4 while Black's pieces are ready for it.",
      "Improve your worst piece first, then break."
    ]
  },
  {
    id: "plan-italian-2",
    level: "beginner",
    title: "Italian: a4, the bishop and d4",
    tagline: "Keep the b3 bishop alive, then trade Black's bishop and open the center.",
    themes: [],
    weaknessIds: [],
    family: "Italian Game",
    steps: [
      {
        kind: "explain",
        title: "Take b5 away",
        text: "White to move. Black has played a6 and put the bishop on a7. A later ...b5 would gain space and chase the bishop.\n\nThe pawn move a4 stops that. It also gives the bishop a safe retreat on a2.",
        fen: "r1bqk2r/bpp2ppp/p1np1n2/4p3/4P3/1BPP1N2/PP3PPP/RNBQ1RK1 w kq - 2 8",
        arrows: [
          [
            "a2",
            "a4"
          ],
          [
            "a4",
            "b5",
            "red"
          ]
        ]
      },
      {
        kind: "explain",
        title: "Keep the bishop",
        text: "White to move. Black has jumped a knight to a5 and hits the bishop. Do not give it up for nothing.\n\nRetreat to c2 or a2. The bishop stays on its good diagonal and the knight on a5 is out of play.",
        fen: "r1bqk2r/bpp2ppp/p2p1n2/n3p3/P3P3/1BPP1N2/1P3PPP/RNBQ1RK1 w kq - 1 9",
        arrows: [
          [
            "b3",
            "c2"
          ],
          [
            "b3",
            "a2"
          ]
        ]
      },
      {
        kind: "guided",
        title: "Stop ...b5",
        text: "White to move. Make ...b5 impossible. Which pawn move does it?",
        fen: "r1bqk2r/bpp2ppp/p1np1n2/4p3/4P3/1BPP1N2/PP3PPP/RNBQ1RK1 w kq - 2 8",
        solution: "a4",
        also: [
          "Re1",
          "Nbd2"
        ],
        offPlan: "Playable, but our plan is to take b5 away from Black: start with a4."
      },
      {
        kind: "guided",
        title: "Retreat, keep the diagonal",
        text: "White to move. The knight attacks the bishop. Keep the bishop with a retreat.",
        fen: "r1bqk2r/bpp2ppp/p2p1n2/n3p3/P3P3/1BPP1N2/1P3PPP/RNBQ1RK1 w kq - 1 9",
        solution: "Bc2",
        also: [
          "Ba2"
        ],
        offPlan: "Playable, but our plan is to keep the bishop: retreat it to c2 or a2."
      },
      {
        kind: "guided",
        title: "Trade the a7 bishop",
        text: "White to move. Black's bishop on a7 aims at d4 and stops our central break. Trade it off.",
        fen: "r2q1rk1/bpp3pp/p1nppn2/4p3/P3P3/2PP1N2/1P3PPP/RNBQR1K1 w - - 0 11",
        solution: "Be3",
        then: [
          "Bxe3",
          "Rxe3"
        ],
        also: [
          "Nbd2"
        ],
        offPlan: "Playable, but our plan is to remove the a7 bishop first: play Be3."
      },
      {
        kind: "guided",
        title: "Open the center",
        text: "White to move. The a7 bishop is gone, so d4 no longer runs into it. Now it is time to open the center.",
        fen: "r4rk1/1ppq2pp/p1nppn2/4p3/P3P3/2PPRN2/1P3PPP/RN1Q2K1 w - - 1 13",
        solution: "d4",
        also: [
          "Nbd2"
        ],
        offPlan: "Playable, but the bishop on a7 is gone: now the plan is the central break d4."
      },
      {
        kind: "choice",
        text: "White to move. Black's knight attacks the bishop. What is the plan?",
        fen: "r1bqk2r/bpp2ppp/p2p1n2/n3p3/P3P3/1BPP1N2/1P3PPP/RNBQ1RK1 w kq - 1 9",
        options: [
          "Retreat and keep the bishop on its diagonal",
          "Give it up with Bxf7+ to open lines",
          "Ignore it and push d4 at once"
        ],
        correct: 0,
        why: "The bishop is one of White's best pieces here. A retreat to c2 or a2 keeps it. The sacrifice on f7 fails and an early d4 only helps Black."
      }
    ],
    remember: [
      "a4 stops ...b5 and keeps the bishop safe.",
      "Retreat the bishop to c2 or a2 when it is hit.",
      "Trade the a7 bishop, then play d4."
    ]
  },
  {
    id: "plan-caro-1",
    level: "beginner",
    title: "Caro-Kann: free yourself with ...c5",
    tagline: "Finish development, then hit the center with ...c5.",
    themes: [],
    weaknessIds: [],
    family: "Caro-Kann Defense",
    steps: [
      {
        kind: "explain",
        title: "A solid structure",
        text: "Black to move. Black has no weak pawns, and the light-squared bishops are already traded. That was the hard part.\n\nNow Black only needs to finish development with ...Ngf6 and ...Be7, then free the position with the pawn break ...c5.",
        fen: "r2qkbnr/pp1n1ppp/2p1p3/8/3P4/3Q1NN1/PPP2PPP/R1B2RK1 b kq - 1 9",
        arrows: [
          [
            "g8",
            "f6"
          ],
          [
            "f8",
            "e7"
          ],
          [
            "c6",
            "c5"
          ]
        ]
      },
      {
        kind: "explain",
        title: "The break",
        text: "Black to move. Everything is developed. The pawn move ...c5 hits d4, opens the c-file and gives the pieces room.\n\nBefore this, castling is fine too. But do not wait too long: a passive Black can be squeezed.",
        fen: "r2qk2r/pp1nbppp/2p1pn2/8/3P1B2/3Q1NN1/PPP2PPP/4RRK1 b kq - 5 11",
        arrows: [
          [
            "c6",
            "c5"
          ]
        ]
      },
      {
        kind: "guided",
        title: "Develop the knight",
        text: "Black to move. Finish your development. Which knight goes out?",
        fen: "r2qkbnr/pp1n1ppp/2p1p3/8/3P4/3Q1NN1/PPP2PPP/R1B2RK1 b kq - 1 9",
        solution: "Ngf6",
        offPlan: "Playable, but our plan is to develop first: Ngf6."
      },
      {
        kind: "guided",
        title: "Bishop out",
        text: "Black to move. Get the last minor piece out so you can castle.",
        fen: "r2qkb1r/pp1n1ppp/2p1pn2/8/3P1B2/3Q1NN1/PPP2PPP/R4RK1 b kq - 3 10",
        solution: "Be7",
        offPlan: "Playable, but our plan is to finish development: Be7, then castle or break."
      },
      {
        kind: "guided",
        title: "Strike with ...c5",
        text: "Black to move. All pieces are ready. Free the position with the central break.",
        fen: "r2qk2r/pp1nbppp/2p1pn2/8/3P1B2/3Q1NN1/PPP2PPP/4RRK1 b kq - 5 11",
        solution: "c5",
        also: [
          "O-O"
        ],
        offPlan: "Playable, but our plan is the break: play ...c5."
      },
      {
        kind: "choice",
        text: "Black to move. What is the plan here?",
        fen: "r2qk2r/pp1nbppp/2p1pn2/8/3P1B2/3Q1NN1/PPP2PPP/4RRK1 b kq - 5 11",
        options: [
          "Start a pawn storm with ...h5 and ...h4",
          "Hit the center with ...c5",
          "Trade queens at once and hope for an endgame"
        ],
        correct: 1,
        why: "Black's king is not under attack and the structure has no weaknesses. The healthy plan is to challenge d4 with ...c5. A pawn storm leaves the center alone and trading queens at once loses time."
      }
    ],
    remember: [
      "Finish development first: ...Ngf6 and ...Be7.",
      "...c5 is the freeing break.",
      "Black has no weaknesses: patience is a plan."
    ]
  },
  {
    id: "plan-caro-2",
    level: "beginner",
    title: "Caro-Kann: attack the Advance chain",
    tagline: "Pile up on d4: ...c5, ...Nc6, ...Bg4.",
    themes: [],
    weaknessIds: [],
    family: "Caro-Kann Defense",
    steps: [
      {
        kind: "explain",
        title: "Hit the base",
        text: "Black to move. White's pawns on d4 and e5 form a chain. The base of a chain is its weak point, and here that is d4.\n\nBlack's bishop is already outside the chain. The plan is to add pressure on d4: the c-pawn, the b8 knight and a bishop trade.",
        fen: "rn1qkbnr/pp3ppp/2p1p3/3pPb2/3P4/5N2/PPP1BPPP/RNBQK2R b KQkq - 1 5",
        arrows: [
          [
            "c6",
            "c5"
          ],
          [
            "b8",
            "c6"
          ]
        ]
      },
      {
        kind: "explain",
        title: "Add attackers",
        text: "Black adds one piece after another. The bishop on g4 removes the knight that protects d4.\n\nThe queen move ...Qb6 is for later: first the pieces, then the queen.",
        fen: "rn1qkbnr/pp3ppp/2p1p3/3pPb2/3P4/5N2/PPP1BPPP/RNBQK2R b KQkq - 1 5",
        line: [
          "c5",
          "O-O",
          "Nc6",
          "c3",
          "Bg4"
        ]
      },
      {
        kind: "guided",
        title: "Second attacker",
        text: "Black to move. The c-pawn already hits d4. Put another piece on it.",
        fen: "rn1qkbnr/pp3ppp/4p3/2ppPb2/3P4/5N2/PPP1BPPP/RNBQ1RK1 b kq - 1 6",
        solution: "Nc6",
        also: [
          "Ne7"
        ],
        offPlan: "Playable, but our plan is more pressure on d4: bring the knight with ...Nc6."
      },
      {
        kind: "guided",
        title: "Trade the defender",
        text: "Black to move. The knight on f3 protects d4. Go after it.",
        fen: "r2qkbnr/pp3ppp/2n1p3/2ppPb2/3P4/2P2N2/PP2BPPP/RNBQ1RK1 b kq - 0 7",
        solution: "Bg4",
        also: [
          "Nh6",
          "Bg6"
        ],
        offPlan: "Playable, but our plan is to remove the defender of d4: ...Bg4."
      },
      {
        kind: "guided",
        title: "Keep adding",
        text: "Black to move. Bring the last knight toward the fight.",
        fen: "r2qkbnr/pp3ppp/2n1p3/2ppP3/3P2b1/2P1BN2/PP2BPPP/RN1Q1RK1 b kq - 2 8",
        solution: "Nge7",
        also: [
          "cxd4"
        ],
        offPlan: "Playable, but our plan is more pressure on d4: bring the knight with ...Nge7."
      },
      {
        kind: "choice",
        text: "Black to move. What is the plan here?",
        fen: "r2qkbnr/pp3ppp/2n1p3/2ppPb2/3P4/2P2N2/PP2BPPP/RNBQ1RK1 b kq - 0 7",
        options: [
          "Push ...c4 at once to lock the queenside",
          "Add pressure on d4, for example with ...Bg4",
          "Break with ...f6 before the pieces are out"
        ],
        correct: 1,
        why: "The chain only stands while d4 is well protected. Every extra attacker makes White's life harder. Locking the pawns with ...c4 gives up the pressure."
      }
    ],
    remember: [
      "The base of the chain is the target: d4.",
      "Pieces first: ...Nc6, ...Bg4 or ...Nh6-f5.",
      "The light bishop is already free: keep it active."
    ]
  },
  {
    id: "plan-e5-1",
    level: "beginner",
    title: "1...e5: meet the slow Italian",
    tagline: "Keep the center, trade the b3 bishop and break with ...d5.",
    themes: [],
    weaknessIds: [],
    family: "Italian Game",
    steps: [
      {
        kind: "explain",
        title: "Solid and flexible",
        text: "Black to move. The pawns on e5 and d6 hold the center. White's bishop on b3 is the strongest white piece, and the push d4 would hit Black's bishop on c5.\n\nSo Black first puts the bishop on a7, then looks to trade White's bishop and play ...d5 when ready.",
        fen: "r1bq1rk1/1pp2ppp/p1np1n2/2b1p3/4P3/1BPP1N2/PP3PPP/RNBQR1K1 b - - 1 8",
        arrows: [
          [
            "c5",
            "a7"
          ],
          [
            "d6",
            "d5"
          ]
        ]
      },
      {
        kind: "explain",
        title: "The plan in one line",
        text: "Follow the route: bishop to a7, rook to e8, bishop to e6 for a trade, then the central break ...d5.",
        fen: "r1bq1rk1/1pp2ppp/p1np1n2/2b1p3/4P3/1BPP1N2/PP3PPP/RNBQR1K1 b - - 1 8",
        line: [
          "Ba7",
          "Nbd2",
          "Re8",
          "Nf1",
          "Be6",
          "Bxe6",
          "Rxe6",
          "Ng3",
          "d5"
        ]
      },
      {
        kind: "guided",
        title: "Get out of d4's way",
        text: "Black to move. The bishop on c5 could be hit by d4. Where does it belong?",
        fen: "r1bq1rk1/1pp2ppp/p1np1n2/2b1p3/4P3/1BPP1N2/PP3PPP/RNBQR1K1 b - - 1 8",
        solution: "Ba7",
        also: [
          "h6",
          "Re8",
          "Be6"
        ],
        offPlan: "Playable, but our plan is to keep the bishop safe: retreat it to a7."
      },
      {
        kind: "guided",
        title: "Challenge the bishop",
        text: "Black to move. White's strong bishop on b3 is the one to trade. Which move offers it?",
        fen: "r1bqr1k1/bpp2ppp/p1np1n2/4p3/4P3/1BPP1N2/PP3PPP/R1BQRNK1 b - - 5 10",
        solution: "Be6",
        also: [
          "h6"
        ],
        offPlan: "Playable, but our plan is to trade White's good bishop: ...Be6."
      },
      {
        kind: "guided",
        title: "The break",
        text: "Black to move. The bishops are traded and all pieces are placed. Time for the central break.",
        fen: "r2q2k1/bpp2ppp/p1nprn2/4p3/4P3/2PP1NN1/PP3PPP/R1BQR1K1 b - - 1 12",
        solution: "d5",
        also: [
          "Qd7",
          "h6"
        ],
        offPlan: "Playable, but our plan is the break: play ...d5."
      },
      {
        kind: "choice",
        text: "Black to move. What is the plan here?",
        fen: "r2q2k1/bpp2ppp/p1nprn2/4p3/4P3/2PP1NN1/PP3PPP/R1BQR1K1 b - - 1 12",
        options: [
          "Break the center with ...d5",
          "Push ...b5 and ...Na5 to chase the bishop",
          "Wait with ...Kh8 and do nothing"
        ],
        correct: 0,
        why: "Black has traded White's best bishop and has no weaknesses. The break ...d5 frees the position on equal terms. Pure waiting lets White improve and prepare d4."
      }
    ],
    remember: [
      "...Ba7 keeps the bishop out of reach of d4.",
      "Trade White's good bishop with ...Be6.",
      "Then free the game with ...d5."
    ]
  },
  {
    id: "plan-e5-2",
    level: "beginner",
    title: "1...e5: the closed Ruy Lopez",
    tagline: "Chase the bishop with ...Na5, then play ...c5 on the queenside.",
    themes: [],
    weaknessIds: [],
    family: "Italian Game",
    steps: [
      {
        kind: "explain",
        title: "Why the knight goes to a5",
        text: "Black to move. White's bishop on b3 aims at f7 and the center. The knight on a5 asks it to move or trade.\n\nAfter the bishop retreats, ...c5 takes space and gives the knight a safe base. Black plays on the queenside while White waits.",
        fen: "r1bq1rk1/2p1bppp/p1np1n2/1p2p3/4P3/1BP2N1P/PP1P1PP1/RNBQR1K1 b - - 0 9",
        arrows: [
          [
            "c6",
            "a5"
          ],
          [
            "c7",
            "c5"
          ]
        ]
      },
      {
        kind: "explain",
        title: "The route",
        text: "Follow the plan: the knight to a5, the pawn to c5, the queen to c7, and after the pawns are traded on d4 the knight jumps to c4. That square cannot be kicked by a pawn if White's d-pawn has moved on.",
        fen: "r1bq1rk1/2p1bppp/p1np1n2/1p2p3/4P3/1BP2N1P/PP1P1PP1/RNBQR1K1 b - - 0 9",
        line: [
          "Na5",
          "Bc2",
          "c5",
          "d4",
          "Qc7",
          "Nbd2",
          "cxd4",
          "cxd4",
          "Nc4"
        ]
      },
      {
        kind: "guided",
        title: "Hit the bishop",
        text: "Black to move. Ask White's bishop a question.",
        fen: "r1bq1rk1/2p1bppp/p1np1n2/1p2p3/4P3/1BP2N1P/PP1P1PP1/RNBQR1K1 b - - 0 9",
        solution: "Na5",
        also: [
          "Re8",
          "Bb7"
        ],
        offPlan: "Playable, but our plan is to hit the bishop: play ...Na5."
      },
      {
        kind: "guided",
        title: "Take space",
        text: "Black to move. Gain space on the queenside and back up the knight.",
        fen: "r1bq1rk1/2p1bppp/p2p1n2/np2p3/4P3/2P2N1P/PPBP1PP1/RNBQR1K1 b - - 2 10",
        solution: "c5",
        also: [
          "Re8"
        ],
        offPlan: "Playable, but our plan is queenside space: play ...c5."
      },
      {
        kind: "guided",
        title: "Support the center",
        text: "Black to move. White opens the center. Back up c5 and e5 at once.",
        fen: "r1bq1rk1/4bppp/p2p1n2/npp1p3/3PP3/2P2N1P/PPB2PP1/RNBQR1K1 b - - 0 11",
        solution: "Qc7",
        also: [
          "cxd4",
          "Nc6"
        ],
        offPlan: "Playable, but our plan is to keep the center under pressure: ...Qc7."
      },
      {
        kind: "guided",
        title: "The knight jumps",
        text: "Black to move. The c-pawns are traded and the d-pawn stands on d4. Use the outpost with the knight from a5.",
        fen: "r1b2rk1/2q1bppp/p2p1n2/np2p3/3PP3/5N1P/PPBN1PP1/R1BQR1K1 b - - 0 13",
        solution: "Nc4",
        also: [
          "Nc6",
          "Bb7"
        ],
        offPlan: "Playable, but our plan is the knight jump: ...Nc4."
      },
      {
        kind: "choice",
        text: "Black to move. What is the plan here?",
        fen: "r1bq1rk1/2p1bppp/p2p1n2/np2p3/4P3/2P2N1P/PPBP1PP1/RNBQR1K1 b - - 2 10",
        options: [
          "Grab a pawn with ...Nxe4",
          "Play ...c5 to gain space on the queenside",
          "Play ...Kh8 and ...Rg8 for a kingside attack"
        ],
        correct: 1,
        why: "Taking on e4 just loses a piece: White's pieces defend it. Black's play is on the queenside: ...c5 takes space and supports the knight and the b-pawn."
      }
    ],
    remember: [
      "...Na5 hits the bishop and ...c5 gains space.",
      "The play is on the queenside.",
      "Bring the knight back with ...Nc6 when needed."
    ]
  },
  {
    id: "plan-slav-1",
    level: "beginner",
    title: "Slav: free the game with ...c5",
    tagline: "Castle, then break the center with ...c5.",
    themes: [],
    weaknessIds: [],
    family: "Slav Defense",
    steps: [
      {
        kind: "explain",
        title: "Healthy and active",
        text: "Black to move. Black gave back the pawn but has a sound structure: the bishop sits outside the pawn chain, and the pawns on c6 and e6 are solid.\n\nNow the position needs air. The plan: castle, then break with ...c5.",
        fen: "r2qk2r/pp1n1ppp/2p1pn2/5b2/PbBP4/2N1PN2/1P2QPPP/R1B2RK1 b kq - 4 9",
        arrows: [
          [
            "c6",
            "c5"
          ]
        ]
      },
      {
        kind: "explain",
        title: "The plan",
        text: "Castle first. Then ...c5 hits the center. Once the pawns are traded Black's pieces get lots of room.",
        fen: "r2qk2r/pp1n1ppp/2p1pn2/5b2/PbBP4/2N1PN2/1P2QPPP/R1B2RK1 b kq - 4 9",
        line: [
          "O-O",
          "Bd2",
          "c5",
          "Rfd1",
          "cxd4"
        ]
      },
      {
        kind: "guided",
        title: "Castle",
        text: "Black to move. Get the king safe before anything else.",
        fen: "r2qk2r/pp1n1ppp/2p1pn2/5b2/PbBP4/2N1PN2/1P2QPPP/R1B2RK1 b kq - 4 9",
        solution: "O-O",
        also: [
          "Bg6"
        ],
        offPlan: "Playable, but our plan is to castle first."
      },
      {
        kind: "guided",
        title: "The break",
        text: "Black to move. Break the center now.",
        fen: "r2q1rk1/pp1n1ppp/2p1pn2/5b2/PbBP4/2N1PN2/1P1BQPPP/R4RK1 b - - 6 10",
        solution: "c5",
        also: [
          "a5"
        ],
        offPlan: "Playable, but our plan is the break: play ...c5."
      },
      {
        kind: "guided",
        title: "Open the position",
        text: "Black to move. Take on d4 and open the position.",
        fen: "r2q1rk1/pp1n1ppp/4pn2/2p2b2/PbBP4/2N1PN2/1P1BQPPP/R2R2K1 b - - 1 11",
        solution: "cxd4",
        also: [
          "Bg6"
        ],
        offPlan: "Playable, but our plan is to open the center: ...cxd4."
      },
      {
        kind: "choice",
        text: "Black to move. What is the plan here?",
        fen: "r2q1rk1/pp1n1ppp/2p1pn2/5b2/PbBP4/2N1PN2/1P1BQPPP/R4RK1 b - - 6 10",
        options: [
          "Play ...c5 and open the center",
          "Push ...e5 at once",
          "Push ...h6 and ...g5 to attack"
        ],
        correct: 0,
        why: "...c5 is the break that suits this structure. ...e5 at once is premature and loses material. A pawn storm does not match Black's strengths."
      }
    ],
    remember: [
      "Castle first, then ...c5.",
      "...e5 needs more preparation.",
      "Open the position once the bishops are placed."
    ]
  },
  {
    id: "plan-slav-2",
    level: "beginner",
    title: "Slav Exchange: the c-file and the knight",
    tagline: "Develop with ...e6 and ...Bd6, then use the c-file and ...Na5.",
    themes: [],
    weaknessIds: [],
    family: "Slav Defense",
    steps: [
      {
        kind: "explain",
        title: "Equal and solid",
        text: "Black to move. After the exchange the pawns are symmetrical. White's bishop on f4 is the good piece.\n\nBlack plays ...e6, trades that bishop with ...Bd6, takes the c-file with the rooks and hops the knight to a5.",
        fen: "r2qkb1r/pp2pppp/2n2n2/3p1b2/3P1B2/2N1PN2/PP3PPP/R2QKB1R b KQkq - 0 7",
        arrows: [
          [
            "e7",
            "e6"
          ],
          [
            "f8",
            "d6"
          ]
        ]
      },
      {
        kind: "explain",
        title: "The idea",
        text: "Follow the whole idea. Black trades the dark bishops, castles, puts the rooks on the c-file and finally the knight goes to a5 for the c4 square.",
        fen: "r2qkb1r/pp2pppp/2n2n2/3p1b2/3P1B2/2N1PN2/PP3PPP/R2QKB1R b KQkq - 0 7",
        line: [
          "e6",
          "Bd3",
          "Bxd3",
          "Qxd3",
          "Bd6",
          "Bxd6",
          "Qxd6",
          "O-O",
          "O-O",
          "Rfc1",
          "Na5",
          "Qe2",
          "Nc4"
        ]
      },
      {
        kind: "guided",
        title: "Solid first",
        text: "Black to move. The bishop is out, so support the d5 pawn and the center.",
        fen: "r2qkb1r/pp2pppp/2n2n2/3p1b2/3P1B2/2N1PN2/PP3PPP/R2QKB1R b KQkq - 0 7",
        solution: "e6",
        offPlan: "Playable, but our plan is solid development: ...e6."
      },
      {
        kind: "guided",
        title: "Trade the good bishop",
        text: "Black to move. White's bishop on f4 is the best white piece. Offer a trade.",
        fen: "r2qkb1r/pp3ppp/2n1pn2/3p4/3P1B2/2NQPN2/PP3PPP/R3K2R b KQkq - 0 9",
        solution: "Bd6",
        also: [
          "Be7",
          "Bb4",
          "Rc8"
        ],
        offPlan: "Playable, but our plan is to trade White's good bishop: ...Bd6."
      },
      {
        kind: "guided",
        title: "Use the c-file",
        text: "Black to move. White has taken the c-file. Use the free square: send the knight to a5, eyeing c4.",
        fen: "r4rk1/pp3ppp/2nqpn2/3p4/3P4/2NQPN2/PP3PPP/R1R3K1 b - - 3 12",
        solution: "Na5",
        also: [
          "Rfc8",
          "Rac8",
          "a6"
        ],
        offPlan: "Playable, but our plan is the knight tour: ...Na5 and then c4."
      },
      {
        kind: "guided",
        title: "The knight lands on c4",
        text: "Black to move. The knight on a5 now wants its outpost on c4.",
        fen: "r4rk1/pp3ppp/3qpn2/n2p4/3P4/2N1PN2/PP2QPPP/R1R3K1 b - - 5 13",
        solution: "Nc4",
        also: [
          "Rfc8"
        ],
        offPlan: "Playable, but our plan is the knight route: ...Na5 and then ...Nc4."
      },
      {
        kind: "guided",
        title: "Queenside pawns",
        text: "Black to move. The other idea is a pawn advance on the queenside, in the style of a minority attack. The pawn on a6 prepares it.",
        fen: "r4rk1/1p3ppp/p1nqpn2/3p4/3P4/2N1PN2/PP2QPPP/R1R3K1 b - - 1 13",
        solution: "b5",
        also: [
          "Na5",
          "Rfc8"
        ],
        offPlan: "Playable, but our plan is queenside play: ...b5, and later ...b4."
      },
      {
        kind: "choice",
        text: "Black to move. What is the plan here?",
        fen: "r4rk1/pp3ppp/2nqpn2/3p4/3P4/2NQPN2/PP3PPP/R1R3K1 b - - 3 12",
        options: [
          "Attack the king with ...h6 and ...g5",
          "Contest the c-file and bring the knight to a5 and c4",
          "Push ...d4 at once"
        ],
        correct: 1,
        why: "The position is equal and calm. Pieces on good squares win quiet games: contest the c-file and bring the knight toward c4. Pawn pushes only loosen Black's structure."
      }
    ],
    remember: [
      "Trade White's good bishop with ...Bd6.",
      "The c-file belongs to both sides: fight for it.",
      "Knight to a5 and c4 is a quiet, useful route."
    ]
  },
  {
    id: "plan-stonewall-1",
    level: "beginner",
    title: "Stonewall: the e4 knight and the attack",
    tagline: "Put a knight on e4, bring the queen across and attack.",
    themes: [],
    weaknessIds: [],
    family: "Dutch Defense",
    steps: [
      {
        kind: "explain",
        title: "The wall",
        text: "Black to move. The pawns on c6, d5, e6 and f5 make a wall. Black owns e4, White owns e5.\n\nA knight on e4 is a monster: it cannot be driven away by a pawn. Behind it the queen goes to e8 and h5, and a rook can lift to the kingside.",
        fen: "rnbq1rk1/pp2b1pp/2p1pn2/3p1p2/2PP4/1PN2NP1/P3PPBP/R1BQ1RK1 b - - 1 8",
        arrows: [
          [
            "f6",
            "e4"
          ],
          [
            "d8",
            "e8"
          ],
          [
            "e8",
            "h5"
          ]
        ]
      },
      {
        kind: "explain",
        title: "The set-up",
        text: "Follow the plan: the knight to e4, the queen to e8, and a trade of the knights to keep the pieces active.",
        fen: "rnbq1rk1/pp2b1pp/2p1pn2/3p1p2/2PP4/1PN2NP1/P3PPBP/R1BQ1RK1 b - - 1 8",
        line: [
          "Ne4",
          "Bb2",
          "Qe8",
          "Ne5",
          "Nd7",
          "Nxd7",
          "Bxd7"
        ]
      },
      {
        kind: "guided",
        title: "Take e4",
        text: "Black to move. Put a knight on the outpost.",
        fen: "rnbq1rk1/pp2b1pp/2p1pn2/3p1p2/2PP4/1PN2NP1/P3PPBP/R1BQ1RK1 b - - 1 8",
        solution: "Ne4",
        also: [
          "Nbd7"
        ],
        offPlan: "Playable, but our plan is to take the outpost: ...Ne4."
      },
      {
        kind: "guided",
        title: "Queen across",
        text: "Black to move. Start bringing the queen toward the kingside.",
        fen: "rnbq1rk1/pp2b1pp/2p1p3/3p1p2/2PPn3/1PN2NP1/PB2PPBP/R2Q1RK1 b - - 3 9",
        solution: "Qe8",
        also: [
          "Nd7",
          "Bd6",
          "a5"
        ],
        offPlan: "Playable, but our plan is the attack: bring the queen with ...Qe8."
      },
      {
        kind: "guided",
        title: "Trade the e5 knight",
        text: "Black to move. White's knight sits on e5. Challenge it with the b8 knight.",
        fen: "rnb1qrk1/pp2b1pp/2p1p3/3pNp2/2PPn3/1PN3P1/PB2PPBP/R2Q1RK1 b - - 5 10",
        solution: "Nd7",
        then: [
          "Nxd7",
          "Bxd7"
        ],
        offPlan: "Playable, but our plan is to trade the strong knight on e5: ...Nd7."
      },
      {
        kind: "guided",
        title: "Queen to h5",
        text: "Black to move. The queen is on e8. Swing it to the kingside.",
        fen: "rnb1qrk1/pp2b1pp/2p1p3/3p1p2/2PPn3/1PN2NP1/PBQ1PPBP/R4RK1 b - - 5 10",
        solution: "Qh5",
        also: [
          "Nd7"
        ],
        offPlan: "Playable, but our plan is the attack: bring the queen with ...Qh5."
      },
      {
        kind: "guided",
        title: "Rook lift",
        text: "Black to move. Bring a rook into the attack: it travels along the third rank.",
        fen: "rnb2rk1/pp2b1pp/2p1p3/3p1p1q/2PPn3/1PN2NP1/PBQ1PPBP/R2R2K1 b - - 7 11",
        solution: "Rf6",
        also: [
          "Nd7"
        ],
        then: [
          "Ne1",
          "Rh6"
        ],
        offPlan: "Playable, but our plan is the rook lift: ...Rf6 and then ...Rh6 or ...Rg6."
      },
      {
        kind: "choice",
        text: "Black to move. What is the plan here?",
        fen: "rnbq1rk1/pp2b1pp/2p1p3/3p1p2/2PPn3/1PN2NP1/PB2PPBP/R2Q1RK1 b - - 3 9",
        options: [
          "Trade the knight at once with ...Nxc3",
          "Bring the queen across with ...Qe8 and ...Qh5 and attack the kingside",
          "Push the queenside pawn with ...b5"
        ],
        correct: 1,
        why: "The knight on e4 is the anchor of the attack: do not give it away. The queen and a rook on the kingside create real threats. Pushing ...b5 does nothing for the king attack."
      }
    ],
    remember: [
      "Own the e4 square.",
      "Queen to e8 and h5, rook lift.",
      "Trade White's knight on e5 if it shows up."
    ]
  },
  {
    id: "plan-stonewall-2",
    level: "beginner",
    title: "Stonewall: wake up the bad bishop",
    tagline: "Trade the dark bishops, then bring the c8 bishop out with ...b6 and ...Ba6.",
    themes: [],
    weaknessIds: [],
    family: "Dutch Defense",
    steps: [
      {
        kind: "explain",
        title: "White offers a trade",
        text: "Black to move. White offers a trade on a3. It is fine to accept: Black's dark bishop is a good piece, but the knight that recaptures lands on a bad square.\n\nAfter the trade the queen can hit that knight, and Black gains time.",
        fen: "rnbq1rk1/pp2b1pp/2p1pn2/3p1p2/2PP4/BP3NP1/P3PPBP/RN1Q1RK1 b - - 1 8",
        arrows: [
          [
            "e7",
            "a3"
          ]
        ]
      },
      {
        kind: "explain",
        title: "The plan",
        text: "Black trades, hits the knight, and then plays ...b6 to free the bad bishop on c8. From a6 it can trade itself off against White's light bishop or hit the c4 pawn.",
        fen: "rnbq1rk1/pp2b1pp/2p1pn2/3p1p2/2PP4/BP3NP1/P3PPBP/RN1Q1RK1 b - - 1 8",
        line: [
          "Bxa3",
          "Nxa3",
          "Qe7",
          "Nb1",
          "b6",
          "Nc3",
          "Ba6"
        ]
      },
      {
        kind: "guided",
        title: "Accept the trade",
        text: "Black to move. Take the bishop on a3.",
        fen: "rnbq1rk1/pp2b1pp/2p1pn2/3p1p2/2PP4/BP3NP1/P3PPBP/RN1Q1RK1 b - - 1 8",
        solution: "Bxa3",
        also: [
          "Ne4",
          "b6",
          "Nbd7"
        ],
        offPlan: "Playable, but our plan is to accept the trade: ...Bxa3."
      },
      {
        kind: "guided",
        title: "Hit the knight",
        text: "Black to move. The knight on a3 is misplaced. Attack it.",
        fen: "rnbq1rk1/pp4pp/2p1pn2/3p1p2/2PP4/NP3NP1/P3PPBP/R2Q1RK1 b - - 0 9",
        solution: "Qe7",
        offPlan: "Playable, but our plan is to hit the stray knight: ...Qe7."
      },
      {
        kind: "guided",
        title: "Free the bishop",
        text: "Black to move. Make room for the bad bishop on c8.",
        fen: "rnb2rk1/pp2q1pp/2p1pn2/3p1p2/2PP4/1P3NP1/P3PPBP/RN1Q1RK1 b - - 2 10",
        solution: "b6",
        also: [
          "Ne4",
          "Nbd7"
        ],
        offPlan: "Playable, but our plan is to free the c8 bishop: ...b6."
      },
      {
        kind: "guided",
        title: "Trade it off",
        text: "Black to move. Bring the bishop out where it is useful and offers a trade.",
        fen: "rnb2rk1/p3q1pp/1pp1pn2/3p1p2/2PP4/1PN2NP1/P3PPBP/R2Q1RK1 b - - 1 11",
        solution: "Ba6",
        also: [
          "Nbd7",
          "Ne4"
        ],
        offPlan: "Playable, but our plan is to activate the bad bishop: ...Ba6."
      },
      {
        kind: "choice",
        text: "Black to move. What is the plan here?",
        fen: "rnb2rk1/p3q1pp/1pp1pn2/3p1p2/2PP4/1PN2NP1/P3PPBP/R2Q1RK1 b - - 1 11",
        options: [
          "Free the bishop with ...Ba6 and trade it",
          "Push ...e5 at once",
          "Leave the bishop on c8 and wait"
        ],
        correct: 0,
        why: "The light bishop is Black's problem piece in this structure. ...b6 and ...Ba6 let it trade itself off or hit c4. ...e5 at once breaks Black's own wall."
      }
    ],
    remember: [
      "Accept the bishop trade on a3 and hit the knight with ...Qe7.",
      "...b6 and ...Ba6 wake up the bad bishop.",
      "Keep your wall and avoid ...e5 without a reason."
    ]
  }
];

export const OPENING_PLAN_LESSONS: Lesson[] = [...BEGINNER, ...PLAN_LESSONS_INTERMEDIATE, ...PLAN_LESSONS_ADVANCED];
