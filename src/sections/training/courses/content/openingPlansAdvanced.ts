import type { Lesson } from "../types";

// Advanced plan drills for the coach repertoire (see openingPlans.ts for the format rules).
export const PLAN_LESSONS_ADVANCED: Lesson[] = [
  {
    "id": "plan-adv-white-qg-1",
    "level": "advanced",
    "title": "Carlsbad: the minority attack",
    "tagline": "Push the b-pawn against c6 and leave Black with a weak pawn to defend.",
    "themes": [],
    "weaknessIds": [],
    "family": "Queen's Gambit",
    "steps": [
      {
        "kind": "explain",
        "title": "The Carlsbad structure",
        "text": "White to move. After the exchange on d5, White has two queenside pawns (a and b) against Black's three (a, b and c). A majority in the center is not available, but a small army can still attack: the b-pawn goes to b5 and hits c6.\n\nIf the c6 pawn is traded or fixed, Black is left with a weak pawn on c6 or a weakened d5. This plan is called the minority attack.",
        "fen": "r1bqrnk1/pp2bppp/2p2n2/3p2B1/3P4/2NBPN2/PPQ2PPP/R4RK1 w - - 8 11",
        "arrows": [
          [
            "b2",
            "b4"
          ],
          [
            "b4",
            "b5"
          ],
          [
            "b5",
            "c6",
            "red"
          ]
        ]
      },
      {
        "kind": "explain",
        "title": "The whole plan",
        "text": "Watch the plan unfold. The rook goes to b1 so the b-pawn has support, then come b4, a4 and b5.\n\nBlack has no fast counterplay: the knight on g6 and the pieces on the kingside are slow. White improves one step at a time.",
        "fen": "r1bqrnk1/pp2bppp/2p2n2/3p2B1/3P4/2NBPN2/PPQ2PPP/R4RK1 w - - 8 11",
        "line": [
          "Rab1",
          "Ng6",
          "b4",
          "a6",
          "a4",
          "Bd6",
          "b5"
        ]
      },
      {
        "kind": "guided",
        "title": "The rook behind the pawn",
        "text": "White to move. The b-pawn needs the b-file behind it. Put the rook on the right square.",
        "fen": "r1bqrnk1/pp2bppp/2p2n2/3p2B1/3P4/2NBPN2/PPQ2PPP/R4RK1 w - - 8 11",
        "solution": "Rab1",
        "also": [
          "a3"
        ],
        "offPlan": "Playable, but our plan is the minority attack: start by putting a rook on b1."
      },
      {
        "kind": "guided",
        "title": "Start the pawn push",
        "text": "White to move. The rook is on b1. Now start the pawn push on the queenside.",
        "fen": "r1bqr1k1/pp2bppp/2p2nn1/3p2B1/3P4/2NBPN2/PPQ2PPP/1R3RK1 w - - 10 12",
        "solution": "b4",
        "also": [
          "a3"
        ],
        "offPlan": "Playable, but our plan is the minority attack: push the b-pawn."
      },
      {
        "kind": "guided",
        "title": "Hit c6",
        "text": "White to move. The a-pawn has done its job. Now strike at the c6 pawn.",
        "fen": "r1bqr1k1/1p3ppp/p1pb1nn1/3p2B1/PP1P4/2NBPN2/2Q2PPP/1R3RK1 w - - 1 14",
        "solution": "b5",
        "offPlan": "Playable, but our plan is the minority attack: the b-pawn goes on to b5."
      },
      {
        "kind": "choice",
        "text": "White to move. What is the plan in this Carlsbad structure?",
        "fen": "r1bqr1k1/1p2bppp/p1p2nn1/3p2B1/1P1P4/2NBPN2/P1Q2PPP/1R3RK1 w - - 0 13",
        "options": [
          "Push e4 at once to open the center",
          "Play on the queenside with a4 and b5 to weaken c6",
          "Attack on the kingside with h4 and g4"
        ],
        "correct": 1,
        "why": "The pawns on d4 and e3 are not ready for a central break while Black's pieces are well placed. The minority attack creates a real weakness on c6 and makes d5 harder to hold."
      }
    ],
    "remember": [
      "Put a rook on b1, then push b4, a4 and b5.",
      "The aim is a weak pawn on c6, not a quick win of material.",
      "Do not hurry e4 while Black's pieces are ready for it."
    ]
  },
  {
    "id": "plan-adv-white-qg-2",
    "level": "advanced",
    "title": "Catalan: win back the pawn and press",
    "tagline": "Regain c4 with the queen, then use the long diagonal and the c-file.",
    "themes": [],
    "weaknessIds": [],
    "family": "Queen's Gambit",
    "steps": [
      {
        "kind": "explain",
        "title": "The pawn is only borrowed",
        "text": "White to move. Black has taken on c4. White does not hurry to take it back: the bishop on g2 already hits the b7 and a8 corner, so Black cannot keep the pawn for long.\n\nThe queen goes to c2 or a4 and wins the pawn back. Then White keeps the better structure and all the pressure.",
        "fen": "rnbq1rk1/ppp1bppp/4pn2/8/2pP4/5NP1/PP2PPBP/RNBQ1RK1 w - - 0 7",
        "arrows": [
          [
            "d1",
            "c2"
          ],
          [
            "c2",
            "c4"
          ],
          [
            "g2",
            "a8",
            "red"
          ]
        ]
      },
      {
        "kind": "guided",
        "title": "Aim at c4",
        "text": "White to move. Put the queen on a square where it will take the pawn back next.",
        "fen": "rnbq1rk1/ppp1bppp/4pn2/8/2pP4/5NP1/PP2PPBP/RNBQ1RK1 w - - 0 7",
        "solution": "Qc2",
        "also": [
          "Qa4"
        ],
        "offPlan": "Playable, but our plan is to win the c4 pawn back at once: the queen heads for c2 or a4."
      },
      {
        "kind": "guided",
        "title": "Keep ...b5 away",
        "text": "White to move. Black wants to defend the pawn with ...b5. Take that square away.",
        "fen": "rnbq1rk1/1pp1bppp/p3pn2/8/2pP4/5NP1/PPQ1PPBP/RNB2RK1 w - - 0 8",
        "solution": "a4",
        "also": [
          "Qxc4"
        ],
        "offPlan": "Playable, but our plan is to stop ...b5 so the pawn on c4 cannot be kept: play a4."
      },
      {
        "kind": "guided",
        "title": "Take it back",
        "text": "White to move. Black's bishop on d7 has blocked the defense of c4. Take the pawn.",
        "fen": "rn1q1rk1/1ppbbppp/p3pn2/8/P1pP4/5NP1/1PQ1PPBP/RNB2RK1 w - - 1 9",
        "solution": "Qxc4",
        "offPlan": "Playable, but there is nothing better than regaining the pawn: take on c4."
      },
      {
        "kind": "guided",
        "title": "Develop with pressure",
        "text": "White to move. The queen is back on c4. Black's bishop on c6 is stuck in the long-diagonal fire. Bring a piece into play with a threat.",
        "fen": "rn1q1rk1/1pp1bppp/p1b1pn2/8/P1QP4/5NP1/1P2PPBP/RNB2RK1 w - - 1 10",
        "solution": "Bg5",
        "also": [
          "Nc3",
          "Bf4"
        ],
        "offPlan": "Playable, but our plan is to develop with pressure on the center: play Bg5, eyeing the knight on f6."
      },
      {
        "kind": "choice",
        "text": "White to move. How does White continue the Catalan plan?",
        "fen": "rn1q1rk1/1pp1bppp/p1b1pn2/8/P1QP4/5NP1/1P2PPBP/RNB2RK1 w - - 1 10",
        "options": [
          "Close the long diagonal with e3 and play slowly",
          "Bring the knight to c3, a rook to c1 or d1, and prepare the e4 break",
          "Trade the g2 bishop for the bishop on c6 at once"
        ],
        "correct": 1,
        "why": "The g2 bishop is the soul of the Catalan, so it stays. White puts the pieces on the c- and d-files and later plays e4 to open the position while Black is still short of space."
      }
    ],
    "remember": [
      "Win c4 back with the queen: Qc2 or Qa4, helped by a4.",
      "Keep the bishop on g2: it is the key piece.",
      "Develop with pressure on the c- and d-files, then think about e4."
    ]
  },
  {
    "id": "plan-adv-white-ruy-1",
    "level": "advanced",
    "title": "Closed Ruy: the knight tour and d4",
    "tagline": "Reroute the b1 knight to g3 and play on the kingside.",
    "themes": [],
    "weaknessIds": [],
    "family": "Ruy Lopez",
    "steps": [
      {
        "kind": "explain",
        "title": "The b1 knight needs a route",
        "text": "White to move. The center is set (pawns on c3 and d4, e4 held by the knight on f3) and the knight on b1 has no good square yet.\n\nIts route is d2, then f1, then g3. From g3 it guards e4 and eyes f5 and h5, and White can play on the kingside while Black waits.",
        "fen": "r1bq1rk1/2pnbppp/p2p1n2/1p2p3/3PP3/1BP2N1P/PP3PP1/RNBQR1K1 w - - 1 11",
        "arrows": [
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
        "kind": "explain",
        "title": "The whole tour",
        "text": "Watch the route. White also puts the bishop on c2, behind the e4 pawn, and keeps the center closed.\n\nBlack shuffles with ...Re8 and ...Bf8, but cannot do anything about the tour.",
        "fen": "r1bq1rk1/2pnbppp/p2p1n2/1p2p3/3PP3/1BP2N1P/PP3PP1/RNBQR1K1 w - - 1 11",
        "line": [
          "Nbd2",
          "Bb7",
          "Bc2",
          "Re8",
          "Nf1",
          "Bf8",
          "Ng3"
        ]
      },
      {
        "kind": "guided",
        "title": "Open the route",
        "text": "White to move. Start the knight tour. Which move opens the road?",
        "fen": "r1bq1rk1/2pnbppp/p2p1n2/1p2p3/3PP3/1BP2N1P/PP3PP1/RNBQR1K1 w - - 1 11",
        "solution": "Nbd2",
        "offPlan": "Playable, but our plan is the knight tour to g3: start with Nbd2."
      },
      {
        "kind": "guided",
        "title": "Second stop",
        "text": "White to move. The bishop is on c2 and Black has moved a rook to the e-file. Keep the tour going.",
        "fen": "r2qr1k1/1bpnbppp/p2p1n2/1p2p3/3PP3/2P2N1P/PPBN1PP1/R1BQR1K1 w - - 5 13",
        "solution": "Nf1",
        "also": [
          "a4"
        ],
        "offPlan": "Playable, but our plan is the knight tour: the knight goes on to f1."
      },
      {
        "kind": "guided",
        "title": "Arrive on g3",
        "text": "White to move. One more step. Put the knight on its best square.",
        "fen": "r2qrbk1/1bpn1ppp/p2p1n2/1p2p3/3PP3/2P2N1P/PPB2PP1/R1BQRNK1 w - - 7 14",
        "solution": "Ng3",
        "also": [
          "a4"
        ],
        "offPlan": "Playable, but our plan is the knight tour: finish it with Ng3."
      },
      {
        "kind": "guided",
        "title": "Add kingside play",
        "text": "White to move. The knight is on g3. Add pressure on the kingside: the bishop on c1 can be brought out with a pin.",
        "fen": "r2qrbk1/1bpn1p1p/p2p1np1/1p2p3/3PP3/2P2NNP/PPB2PP1/R1BQR1K1 w - - 0 15",
        "solution": "Bg5",
        "also": [
          "a4"
        ],
        "offPlan": "Playable, but our plan is to add kingside play: the c1 bishop comes out with Bg5."
      },
      {
        "kind": "choice",
        "text": "White to move. The knight is on f1. What is the plan?",
        "fen": "r2qrbk1/1bpn1ppp/p2p1n2/1p2p3/3PP3/2P2N1P/PPB2PP1/R1BQRNK1 w - - 7 14",
        "options": [
          "Play Ng3 to guard e4 and aim at f5 and h5",
          "Play Ne3 and attack the pawn on c5 at once",
          "Trade queens with Qd3 and head for an endgame"
        ],
        "correct": 0,
        "why": "From g3 the knight holds e4 and watches f5 and h5, which are the key squares for kingside play. There is no need to hurry: the closed center makes Black wait."
      }
    ],
    "remember": [
      "Nbd2-f1-g3: the knight tour brings the worst piece into play.",
      "The bishop belongs on c2 behind the e4 pawn.",
      "Kingside play (Bg5, Qd2) is helped by the knight on g3."
    ]
  },
  {
    "id": "plan-adv-white-ruy-2",
    "level": "advanced",
    "title": "Closed Ruy: the a4 lever and d5",
    "tagline": "Challenge ...b5 with a4, then gain space with d5 when Black's center is fixed.",
    "themes": [],
    "weaknessIds": [],
    "family": "Ruy Lopez",
    "steps": [
      {
        "kind": "explain",
        "title": "Hit the b5 pawn",
        "text": "White to move. Black's pawn on b5 gave him queenside space. The pawn move a4 puts a question to it: if Black takes on a4 or leaves it, the a-file and the queenside open for White.\n\nSo the a4 lever is the main queenside plan in the closed Ruy.",
        "fen": "r2qr1k1/1bpn1pb1/p2p1npp/1p2p3/3PP3/2P2NNP/PPBB1PP1/R2QR1K1 w - - 2 17",
        "arrows": [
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
        "kind": "guided",
        "title": "The lever",
        "text": "White to move. Challenge the b5 pawn with a pawn move.",
        "fen": "r2qr1k1/1bpn1pb1/p2p1npp/1p2p3/3PP3/2P2NNP/PPBB1PP1/R2QR1K1 w - - 2 17",
        "solution": "a4",
        "offPlan": "Playable, but our plan is the a4 lever against b5: push a4."
      },
      {
        "kind": "guided",
        "title": "Gain space with d5",
        "text": "White to move. Black has played ...c5: now the center is fixed on both sides. Close it and take space with a pawn move.",
        "fen": "r2qr1k1/1b1n1pb1/p2p1npp/1pp1p3/P2PP3/2P2NNP/1PBB1PP1/R2QR1K1 w - - 0 18",
        "solution": "d5",
        "also": [
          "dxc5"
        ],
        "offPlan": "Playable, but our plan is to gain space while Black's center is fixed: push d5."
      },
      {
        "kind": "guided",
        "title": "Open the a-file",
        "text": "White to move. Black's pawn has gone to c4 and the b5 pawn is attacked. Open the a-file to use it.",
        "fen": "r2qr1k1/1b1n1pb1/p2p1npp/1p1Pp3/P1p1P3/2P2NNP/1PBB1PP1/R2QR1K1 w - - 0 19",
        "solution": "axb5",
        "offPlan": "Playable, but our plan is the a4 lever: take on b5 and open the a-file."
      },
      {
        "kind": "choice",
        "text": "White to move. Black has played ...c5. What now?",
        "fen": "r2qr1k1/1b1n1pb1/p2p1npp/1pp1p3/P2PP3/2P2NNP/1PBB1PP1/R2QR1K1 w - - 0 18",
        "options": [
          "Push d5, fix the center and gain space",
          "Take on c5 and open the d-file",
          "Ignore it and play Bg5 again"
        ],
        "correct": 0,
        "why": "With the pawn on d5 the center is closed, Black's bishop on b7 is blunted and White's knight can use e3 and the pieces get a long, safe space advantage. Taking on c5 would release Black's tension."
      }
    ],
    "remember": [
      "a4 puts the question to the b5 pawn and opens the a-file.",
      "When Black plays ...c5, close the center with d5.",
      "A fixed center is good for the side with more space."
    ]
  },
  {
    "id": "plan-adv-vsE4-petrov-1",
    "level": "advanced",
    "title": "Petrov: symmetrical center",
    "tagline": "Develop the knight and bishop around the e4 knight and keep everything protected.",
    "themes": [],
    "weaknessIds": [],
    "family": "Petrov's Defense",
    "steps": [
      {
        "kind": "explain",
        "title": "A symmetrical center",
        "text": "Black to move. After White's bishop comes to d3 the position is symmetrical: both sides have a pawn on d4/d5. The knight on e4 is strong but attacked, and the d5 pawn holds it up.\n\nBlack's plan is simple: develop with the knight to c6 and the bishop to e7, castle, bring the other bishop to f5 or g4 and put a rook on the e-file. The knight on e4 retreats when it is attacked and cannot be defended.",
        "fen": "rnbqkb1r/ppp2ppp/8/3p4/3Pn3/3B1N2/PPP2PPP/RNBQK2R b KQkq - 1 6",
        "arrows": [
          [
            "b8",
            "c6"
          ],
          [
            "c8",
            "f5"
          ],
          [
            "f8",
            "e7"
          ]
        ]
      },
      {
        "kind": "guided",
        "title": "Develop with tempo",
        "text": "Black to move. Bring the queenside knight out so that the pieces help the e4 knight.",
        "fen": "rnbqkb1r/ppp2ppp/8/3p4/3Pn3/3B1N2/PPP2PPP/RNBQK2R b KQkq - 1 6",
        "solution": "Nc6",
        "also": [
          "Be7",
          "Bd6"
        ],
        "offPlan": "Playable, but our plan is to develop the queenside: ...Nc6."
      },
      {
        "kind": "guided",
        "title": "Support the knight",
        "text": "Black to move. White attacks the e4 knight with Nc3. Defend it and develop at once with the bishop.",
        "fen": "r1bq1rk1/ppp1bppp/8/3p4/1nPPn3/2N2N2/PP2BPPP/R1BQ1RK1 b - - 4 10",
        "solution": "Bf5",
        "also": [
          "Nxc3"
        ],
        "offPlan": "Playable, but our plan is to support the e4 knight with development: ...Bf5."
      },
      {
        "kind": "guided",
        "title": "Trade it off",
        "text": "Black to move. White has played a3, hitting the knight on b4, and the knights on e4 and c3 face each other. Time to trade and simplify.",
        "fen": "r2q1rk1/ppp1bppp/8/3p1b2/1nPPn3/P1N2N2/1P2BPPP/R1BQ1RK1 b - - 0 11",
        "solution": "Nxc3",
        "offPlan": "Playable, but our plan is to trade the knight on e4: ...Nxc3."
      },
      {
        "kind": "guided",
        "title": "Rook to the open file",
        "text": "Black to move. Black has traded knights and put the c6 knight in front of the pawns. Take the open file.",
        "fen": "r2q1rk1/ppp1bppp/2n5/3p1b2/2PP4/P1P2N2/4BPPP/R1BQR1K1 b - - 2 13",
        "solution": "Re8",
        "also": [
          "Qd7"
        ],
        "offPlan": "Playable, but our plan is to take the open e-file with the rook: ...Re8."
      },
      {
        "kind": "choice",
        "text": "Black to move. White attacks the e4 knight with Nc3. What is the plan?",
        "fen": "r1bq1rk1/ppp1bppp/8/3p4/1nPPn3/2N2N2/PP2BPPP/R1BQ1RK1 b - - 4 10",
        "options": [
          "Take on c3 at once and give White the bishop pair",
          "Support the knight with ...Bf5 and trade it when White commits",
          "Retreat the knight to f6 and give up the center"
        ],
        "correct": 1,
        "why": "The bishop supports the knight and develops Black's last minor piece. The trade on c3 comes when White spends time on a3: then the doubled c-pawns are a permanent weakness for White."
      }
    ],
    "remember": [
      "The e4 knight is supported by d5; trade it when White attacks it with Nc3 and a3.",
      "Develop the bishops to f5/g4 and e7, castle, and use the e-file.",
      "Do not retreat the knight without a reason: keep the pieces together."
    ]
  },
  {
    "id": "plan-adv-vsE4-petrov-2",
    "level": "advanced",
    "title": "Petrov: the early queen trade",
    "tagline": "Meet the early Qe2 with ...Qe7 and play for a solid endgame.",
    "themes": [],
    "weaknessIds": [],
    "family": "Petrov's Defense",
    "steps": [
      {
        "kind": "explain",
        "title": "Accept the trade",
        "text": "Black to move. White's bishop on g5 pins the f6 knight to the queen's line. The queens are on the same file and Black can simply trade them.\n\nThe resulting position is an endgame in the middlegame: kings stay in the center, the pawn structure is healthy and the good minor piece decides.",
        "fen": "rnb1kb1r/ppp1qppp/3p1n2/6B1/8/3P1N2/PPP1QPPP/RN2KB1R b KQkq - 2 7",
        "arrows": [
          [
            "e7",
            "e2"
          ],
          [
            "g5",
            "f6",
            "red"
          ]
        ]
      },
      {
        "kind": "guided",
        "title": "Trade queens",
        "text": "Black to move. Trade the queens: the endgame is comfortable for Black.",
        "fen": "rnb1kb1r/ppp1qppp/3p1n2/6B1/8/3P1N2/PPP1QPPP/RN2KB1R b KQkq - 2 7",
        "solution": "Qxe2+",
        "offPlan": "Playable, but our plan is the simplified endgame: trade queens."
      },
      {
        "kind": "guided",
        "title": "Unpin and develop",
        "text": "Black to move. White's bishop on g5 is attacking the knight. Break the pin by developing the bishop.",
        "fen": "rnb1kb1r/ppp2ppp/3p1n2/6B1/8/3P1N2/PPP1BPPP/RN2K2R b KQkq - 0 8",
        "solution": "Be7",
        "also": [
          "Nbd7"
        ],
        "offPlan": "Playable, but our plan is to break the pin and develop: ...Be7."
      },
      {
        "kind": "guided",
        "title": "Take space",
        "text": "Black to move. Make a small pawn move that gives the queenside knight a square and covers d5.",
        "fen": "rnb1k2r/ppp1bppp/3p1n2/6B1/8/2NP1N2/PPP1BPPP/R3K2R b KQkq - 2 9",
        "solution": "c6",
        "also": [
          "Nbd7"
        ],
        "offPlan": "Playable, but our plan is to take space and cover d5: play ...c6."
      },
      {
        "kind": "guided",
        "title": "Finish development",
        "text": "Black to move. White has castled long and the kings are both in the center. Develop the last knight.",
        "fen": "rnb1k2r/pp2bppp/2pp1n2/6B1/8/2NP1N2/PPP1BPPP/2KR3R b kq - 1 10",
        "solution": "Nbd7",
        "also": [
          "O-O"
        ],
        "offPlan": "Playable, but our plan is to finish development with the knight: ...Nbd7."
      },
      {
        "kind": "choice",
        "text": "Black to move. The queens are off. What is Black's plan?",
        "fen": "rnb1k2r/pp2bppp/2pp1n2/6B1/8/2NP1N2/PPP1BPPP/2KR3R b kq - 1 10",
        "options": [
          "Hurry a kingside attack",
          "Finish development, trade pieces and keep the better minor piece",
          "Push ...f5 and ...g5"
        ],
        "correct": 1,
        "why": "Without queens there is little to attack. Black wants a calm position: finish development, trade pieces if needed and use the better minor piece and the healthier pawn structure."
      }
    ],
    "remember": [
      "Accept the queen trade when White pins the f6 knight with Bg5.",
      "King centralisation matters in the endgame: do not rush to castle.",
      "Trade pieces and keep the minor piece that works best."
    ]
  },
  {
    "id": "plan-adv-vsE4-sicilian-1",
    "level": "advanced",
    "title": "Najdorf: the ...e5 structure",
    "tagline": "Control d5 and the c-file and prepare ...d5 or ...b5.",
    "themes": [],
    "weaknessIds": [],
    "family": "Sicilian Defense",
    "steps": [
      {
        "kind": "explain",
        "title": "The hole on d5",
        "text": "Black to move. After ...e5 the pawn on d6 is solid but d5 is a hole: a white knight there would be strong. Black's answer is to cover d5 with a bishop on e6 and to keep a piece on the d5 square.\n\nThe bishop on e6, the knight on d7 and the rook on c8 are the standard setup. The break ...d5 comes when White has weakened himself with f3.",
        "fen": "rnbqkb1r/1p3ppp/p2p1n2/4p3/4P3/1NN1B3/PPP2PPP/R2QKB1R b KQkq - 1 7",
        "arrows": [
          [
            "c8",
            "e6"
          ],
          [
            "e6",
            "d5",
            "red"
          ]
        ]
      },
      {
        "kind": "guided",
        "title": "Cover d5",
        "text": "Black to move. Put the bishop on the square that watches d5 and the queenside.",
        "fen": "rnbqkb1r/1p3ppp/p2p1n2/4p3/4P3/1NN1B3/PPP2PPP/R2QKB1R b KQkq - 1 7",
        "solution": "Be6",
        "offPlan": "Playable, but our plan is to control d5: ...Be6."
      },
      {
        "kind": "guided",
        "title": "The right knight",
        "text": "Black to move. White has played f3. Develop the queenside knight to a good square where it supports ...b5 and ...d5.",
        "fen": "rn1qkb1r/1p3ppp/p2pbn2/4p3/4P3/1NN1BP2/PPP3PP/R2QKB1R b KQkq - 0 8",
        "solution": "Nbd7",
        "offPlan": "Playable, but our plan is the standard setup: develop the knight with ...Nbd7."
      },
      {
        "kind": "guided",
        "title": "A rook for the c-file",
        "text": "Black to move. White has put the queen on d2. Place a rook on the half-open c-file.",
        "fen": "r2qkb1r/1p1n1ppp/p2pbn2/4p3/4P3/1NN1BP2/PPPQ2PP/R3KB1R b KQkq - 2 9",
        "solution": "Rc8",
        "also": [
          "Be7"
        ],
        "offPlan": "Playable, but our plan is to use the c-file: put a rook on c8."
      },
      {
        "kind": "guided",
        "title": "Counter with ...b5",
        "text": "Black to move. White has started g4. Counter on the queenside with a pawn push.",
        "fen": "2rq1rk1/1p1nbppp/p2pbn2/4p3/4P1P1/1NN1BP2/PPPQ3P/1K1R1B1R b - - 0 12",
        "solution": "b5",
        "offPlan": "Playable, but our plan is to counterattack on the queenside: ...b5."
      },
      {
        "kind": "choice",
        "text": "Black to move. White has castled long. What is Black's plan?",
        "fen": "2rqkb1r/1p1n1ppp/p2pbn2/4p3/4P3/1NN1BP2/PPPQ2PP/2KR1B1R b k - 4 10",
        "options": [
          "Close with ...d5 straight away",
          "Complete development, then prepare ...b5 and the ...d5 break",
          "Trade queens on the d-file"
        ],
        "correct": 1,
        "why": "The ...d5 break only works when Black is fully developed and White has weakened the kingside with f3. Black first completes development and creates queenside counterplay."
      }
    ],
    "remember": [
      "Cover d5 with ...Be6 and ...Nbd7, and put a rook on c8.",
      "Counterplay is ...b5 and the c-file.",
      "The ...d5 break is for the right moment, not for every move."
    ]
  },
  {
    "id": "plan-adv-vsE4-sicilian-2",
    "level": "advanced",
    "title": "Najdorf: against the English Attack",
    "tagline": "Storm the queenside with ...b5-b4 and use the c-file.",
    "themes": [],
    "weaknessIds": [],
    "family": "Sicilian Defense",
    "steps": [
      {
        "kind": "explain",
        "title": "Two attacks",
        "text": "Black to move. White has built the English Attack: f3, g4 and the queen on d2, castling long. He will push the kingside pawns. Black has the same plan on the other side: the pawn storm against the king on c1.\n\nIt is a race. Black moves the queenside pawns and uses the c-file, and he has to be faster.",
        "fen": "rnbqkb1r/1p3ppp/p2ppn2/8/3NP3/2N1BP2/PPP3PP/R2QKB1R b KQkq - 0 7",
        "arrows": [
          [
            "b7",
            "b5"
          ],
          [
            "b5",
            "b4"
          ]
        ]
      },
      {
        "kind": "guided",
        "title": "Start the storm",
        "text": "Black to move. Push the pawn that begins the queenside attack.",
        "fen": "rnbqkb1r/1p3ppp/p2ppn2/8/3NP3/2N1BP2/PPP3PP/R2QKB1R b KQkq - 0 7",
        "solution": "b5",
        "offPlan": "Playable, but our plan is the queenside pawn storm: start with ...b5."
      },
      {
        "kind": "guided",
        "title": "The right knight",
        "text": "Black to move. Develop the queenside knight to the square from which it supports b5 and c5.",
        "fen": "rnbqkb1r/5pp1/p2ppn1p/1p6/3NP1P1/2N1BP2/PPPQ3P/R3KB1R b KQkq - 1 9",
        "solution": "Nbd7",
        "offPlan": "Playable, but our plan is to support the storm: ...Nbd7."
      },
      {
        "kind": "guided",
        "title": "Drive the knight away",
        "text": "Black to move. The knight on c3 is the key defender of White's king. Attack it with a pawn.",
        "fen": "r2qkb1r/1b1n1pp1/p2ppn1p/1p6/3NP1PP/2N1BP2/PPPQ4/2KR1B1R b kq - 0 11",
        "solution": "b4",
        "offPlan": "Playable, but our plan is to attack the c3 knight: ...b4."
      },
      {
        "kind": "guided",
        "title": "Hit the knight on a4",
        "text": "Black to move. The knight has jumped to a4. Use the queen to pressure the king and the knight.",
        "fen": "r2qkb1r/1b1n1pp1/p2ppn1p/8/Np1NP1PP/4BP2/PPPQ4/2KR1B1R b kq - 1 12",
        "solution": "Qa5",
        "also": [
          "Rc8"
        ],
        "offPlan": "Playable, but our plan is to put the queen on the queenside: ...Qa5."
      },
      {
        "kind": "guided",
        "title": "The c-file",
        "text": "Black to move. White has played b3 to hold the position. Use the open c-file.",
        "fen": "r3kb1r/1b1n1pp1/p2ppn1p/q7/Np1NP1PP/1P2BP2/P1PQ4/2KR1B1R b kq - 0 13",
        "solution": "Rc8",
        "also": [
          "Nc5"
        ],
        "offPlan": "Playable, but our plan is to use the c-file with the rook: ...Rc8."
      },
      {
        "kind": "choice",
        "text": "Black to move. White is storming the kingside. What is Black's answer?",
        "fen": "r2qkb1r/1b1n1pp1/p2ppn1p/1p6/3NP1PP/2N1BP2/PPPQ4/2KR1B1R b kq - 0 11",
        "options": [
          "Defend passively with ...g6",
          "Counterattack at once with ...b4 and the c-file",
          "Trade queens"
        ],
        "correct": 1,
        "why": "In opposite-side attack positions the side that is faster wins. ...b4 kicks the main defender and opens lines against the king on c1."
      }
    ],
    "remember": [
      "Counter the English Attack with a queenside storm, not defense.",
      "...b5-b4 hits the knight on c3 and opens lines.",
      "Use the c-file with ...Rc8 and the queen on a5."
    ]
  },
  {
    "id": "plan-adv-vsD4-nimzoqid-1",
    "level": "advanced",
    "title": "Queen's Indian: control e4",
    "tagline": "Hold e4 with the bishop and the knight and free the position with ...c5.",
    "themes": [],
    "weaknessIds": [],
    "family": "Nimzo-Indian Defense",
    "steps": [
      {
        "kind": "explain",
        "title": "A bishop on the long diagonal",
        "text": "Black to move. White has played g3 to put a bishop on g2. Black answers with ...Bb7: the bishop watches e4 and the long diagonal, and Black does not need a pawn on d5.\n\nThe idea of the Queen's Indian is to control e4 with pieces: the b7 bishop and a knight on e4.",
        "fen": "rnbqkb1r/p1pp1ppp/1p2pn2/8/2PP4/5NP1/PP2PP1P/RNBQKB1R b KQkq - 0 4",
        "arrows": [
          [
            "c8",
            "b7"
          ],
          [
            "b7",
            "e4",
            "red"
          ]
        ]
      },
      {
        "kind": "guided",
        "title": "Bishop on the long diagonal",
        "text": "Black to move. Put the bishop on the square from which it watches e4.",
        "fen": "rnbqkb1r/p1pp1ppp/1p2pn2/8/2PP4/5NP1/PP2PP1P/RNBQKB1R b KQkq - 0 4",
        "solution": "Bb7",
        "offPlan": "Playable, but our plan is to control e4: ...Bb7."
      },
      {
        "kind": "guided",
        "title": "Occupy e4",
        "text": "Black to move. White has played Nc3. Put the knight on the square it can never be driven from easily.",
        "fen": "rn1q1rk1/pbppbppp/1p2pn2/8/2PP4/2N2NP1/PP2PPBP/R1BQ1RK1 b - - 6 7",
        "solution": "Ne4",
        "offPlan": "Playable, but our plan is to take e4 with the knight: ...Ne4."
      },
      {
        "kind": "guided",
        "title": "Free the position",
        "text": "Black to move. The knights are traded and the queen is on c3. Free the position with the central pawn break.",
        "fen": "rn1q1rk1/pbppbppp/1p2p3/8/2PP4/2Q2NP1/PP2PPBP/R1B2RK1 b - - 0 9",
        "solution": "c5",
        "offPlan": "Playable, but our plan is the central break: ...c5."
      },
      {
        "kind": "guided",
        "title": "The ...d5 break",
        "text": "Black to move. Against the quiet a3 the bishop on b7 is already on the long diagonal. Take the center with a pawn.",
        "fen": "rn1qkb1r/pbpp1ppp/1p2pn2/8/2PP4/P1N2N2/1P2PPPP/R1BQKB1R b KQkq - 2 5",
        "solution": "d5",
        "offPlan": "Playable, but our plan is to take the center now: ...d5."
      },
      {
        "kind": "choice",
        "text": "Black to move. The queen has gone to c2. What is the plan?",
        "fen": "rn1q1rk1/pbppbppp/1p2p3/8/2PPn3/2N2NP1/PPQ1PPBP/R1B2RK1 b - - 8 8",
        "options": [
          "Trade the knights on c3 and break with ...c5",
          "Retreat the knight to f6 and wait",
          "Push ...f5 to hold e4"
        ],
        "correct": 0,
        "why": "Trading on c3 takes away White's central piece. After White recaptures with the queen, ...c5 challenges d4 at once."
      }
    ],
    "remember": [
      "Control e4 with ...Bb7 and ...Ne4 rather than a pawn on d5.",
      "Trade the c3 knight and free the game with ...c5.",
      "When White plays a3 first, ...d5 is the answer."
    ]
  },
  {
    "id": "plan-adv-vsD4-nimzoqid-2",
    "level": "advanced",
    "title": "Nimzo: the Samisch c-pawns",
    "tagline": "Blockade with ...c5 and ...d6, then attack the weak c4 pawn.",
    "themes": [],
    "weaknessIds": [],
    "family": "Nimzo-Indian Defense",
    "steps": [
      {
        "kind": "explain",
        "title": "Doubled pawns on the c-file",
        "text": "Black to move. White has taken on c3 with the b-pawn and now has doubled c-pawns and the bishop pair. Black has given up the bishop but fixed White's pawn structure.\n\nBlack's plan is to blockade and attack: ...c5 hits d4, the knight goes to a5 or the bishop goes to a6, and the c4 pawn becomes a target.",
        "fen": "rnbqk2r/pppp1ppp/4pn2/8/2PP4/P1P5/4PPPP/R1BQKBNR b KQkq - 0 5",
        "arrows": [
          [
            "c7",
            "c5"
          ],
          [
            "f6",
            "e8"
          ],
          [
            "c8",
            "a6"
          ],
          [
            "a6",
            "c4",
            "red"
          ]
        ]
      },
      {
        "kind": "guided",
        "title": "Hit the center",
        "text": "Black to move. Attack the d4 pawn and fix the doubled pawns.",
        "fen": "rnbqk2r/pppp1ppp/4pn2/8/2PP4/P1P5/4PPPP/R1BQKBNR b KQkq - 0 5",
        "solution": "c5",
        "offPlan": "Playable, but our plan is to fix the c-pawns: ...c5."
      },
      {
        "kind": "guided",
        "title": "Prepare ...Ba6",
        "text": "Black to move. Black needs the bishop on a6 against the c4 pawn. Open the diagonal.",
        "fen": "r1bq1rk1/pp1p1ppp/2n1pn2/2p5/2PP4/P1PBP3/4NPPP/R1BQK2R b KQ - 4 8",
        "solution": "b6",
        "also": [
          "d6"
        ],
        "offPlan": "Playable, but our plan is to open the diagonal for the bishop: ...b6."
      },
      {
        "kind": "guided",
        "title": "Bishop against c4",
        "text": "Black to move. White has castled and the e4 pawn blocks the center. Put the bishop on the square from which it hits c4.",
        "fen": "r1bqnrk1/p2p1ppp/1pn1p3/2p5/2PPP3/P1PB4/4NPPP/R1BQ1RK1 b - - 2 10",
        "solution": "Ba6",
        "offPlan": "Playable, but our plan is to attack c4 with the bishop: ...Ba6."
      },
      {
        "kind": "guided",
        "title": "Knight against c4",
        "text": "Black to move. Add a second attacker against the c4 pawn.",
        "fen": "r2qnrk1/p2p1ppp/bpn1p3/2p5/2PPP3/P1PB2N1/5PPP/R1BQ1RK1 b - - 4 11",
        "solution": "Na5",
        "offPlan": "Playable, but our plan is to attack c4 with the knight: ...Na5."
      },
      {
        "kind": "choice",
        "text": "Black to move. White has pushed e4. Where should the knight go?",
        "fen": "r1bq1rk1/p2p1ppp/1pn1pn2/2p5/2PPP3/P1PB4/4NPPP/R1BQK2R b KQ - 0 9",
        "options": [
          "Take the pawn with ...Nxe4",
          "Retreat the knight to e8 and cover the bishop and d6",
          "Move the knight to h5"
        ],
        "correct": 1,
        "why": "The knight on e8 keeps c7 and d6 safe and clears the f6 square. From there Black can follow with ...Ba6, ...Na5 and ...d6, keeping the pawns solid while the c4 pawn is attacked."
      }
    ],
    "remember": [
      "Fix the doubled pawns with ...c5, then attack the pawn on c4.",
      "...Ba6, ...Na5 and ...d6 are the standard pieces.",
      "Block the center, then use the extra piece activity."
    ]
  },
  {
    "id": "plan-adv-vsD4-kid-1",
    "level": "advanced",
    "title": "KID: the kingside pawn storm",
    "tagline": "Push ...f5-f4 and ...g5-g4 against the white king after the closed center.",
    "themes": [],
    "weaknessIds": [],
    "family": "King's Indian Defense",
    "steps": [
      {
        "kind": "explain",
        "title": "The race",
        "text": "Black to move. The center is closed. White has space on the queenside and plays c4-c5. Black has the kingside: a plan with pawns on f5, f4 and g5.\n\nBlack's knight on e7 supports ...f5, and the knight on d7 gets out of the way. Both sides attack on opposite wings, so speed matters.",
        "fen": "r1bq1rk1/ppp1npbp/3p1np1/3Pp3/2P1P3/2N5/PP2BPPP/R1BQNRK1 b - - 2 9",
        "arrows": [
          [
            "f7",
            "f5"
          ],
          [
            "f5",
            "f4"
          ],
          [
            "g6",
            "g5"
          ]
        ]
      },
      {
        "kind": "guided",
        "title": "Clear the f-pawn",
        "text": "Black to move. Move the knight out of the way so that f5 can be played with support.",
        "fen": "r1bq1rk1/ppp1npbp/3p1np1/3Pp3/2P1P3/2N5/PP2BPPP/R1BQNRK1 b - - 2 9",
        "solution": "Nd7",
        "also": [
          "Ne8"
        ],
        "offPlan": "Playable, but our plan is the kingside pawn storm: clear the way for ...f5 with ...Nd7."
      },
      {
        "kind": "guided",
        "title": "The thematic push",
        "text": "Black to move. The knight is ready. Start the pawn storm.",
        "fen": "r1bq1rk1/pppnnpbp/3p2p1/3Pp3/2P1P3/2NN4/PP2BPPP/R1BQ1RK1 b - - 4 10",
        "solution": "f5",
        "offPlan": "Playable, but our plan is the kingside pawn storm: ...f5."
      },
      {
        "kind": "guided",
        "title": "Gain space",
        "text": "Black to move. White's f3 has left the f4 pawn free to advance. Take the space and fix White's pieces.",
        "fen": "r1bq1rk1/ppp1n1bp/3p1np1/3Ppp2/2P1P3/2NN1P2/PP1BB1PP/R2Q1RK1 b - - 0 12",
        "solution": "f4",
        "offPlan": "Playable, but our plan is to push ...f4 and lock the kingside: the pawn goes on."
      },
      {
        "kind": "guided",
        "title": "Open the g-file",
        "text": "Black to move. White has played c5. Follow with the second pawn of the storm.",
        "fen": "r1bq1rk1/ppp1n1bp/3p1np1/2PPp3/4Pp2/2NN1P2/PP1BB1PP/R2Q1RK1 b - - 0 13",
        "solution": "g5",
        "offPlan": "Playable, but our plan is the pawn storm: ...g5, then ...g4."
      },
      {
        "kind": "choice",
        "text": "Black to move. The structure is ready: pawns on f4 and g5. What is the plan?",
        "fen": "r1bq1rk1/pp2n1bp/3p1n2/3Pp1p1/4Pp2/2NN1P2/PP1BB1PP/2RQ1RK1 b - - 1 15",
        "options": [
          "Play ...g4 and open files against the king",
          "Retreat everything and trade pieces",
          "Play ...a6 and ...b5 on the queenside"
        ],
        "correct": 0,
        "why": "The pawn storm only works if you keep pushing. The g-pawn comes to g4, and Black opens files in front of the white king while White's queenside play is still slow."
      }
    ],
    "remember": [
      "The plan is ...f5-f4 and ...g5-g4 on the kingside.",
      "Clear the way with ...Nd7 first, and keep ...Ng6 for later.",
      "In a race, speed matters: do not stop halfway."
    ]
  },
  {
    "id": "plan-adv-vsD4-kid-2",
    "level": "advanced",
    "title": "KID: against the fianchetto",
    "tagline": "Play ...e5, trade on d4 and use ...c6 and ...Qb6 against the center.",
    "themes": [],
    "weaknessIds": [],
    "family": "King's Indian Defense",
    "steps": [
      {
        "kind": "explain",
        "title": "No big center",
        "text": "Black to move. White has fianchettoed the bishop instead of playing e4. Black's usual plan is the same: a knight to d7, a pawn to e5 and a solid c6.\n\nThe queen goes to b6 to hit the d4 pawn and the b2 pawn. Black can trade pawns on d4 and use the e-file.",
        "fen": "r1bq1rk1/pppnppbp/3p1np1/8/2PP4/2N2NP1/PP2PPBP/R1BQ1RK1 b - - 3 7",
        "arrows": [
          [
            "e7",
            "e5"
          ],
          [
            "d8",
            "b6"
          ]
        ]
      },
      {
        "kind": "guided",
        "title": "Break in the center",
        "text": "Black to move. Challenge White's center with a pawn.",
        "fen": "r1bq1rk1/pppnppbp/3p1np1/8/2PP4/2N2NP1/PP2PPBP/R1BQ1RK1 b - - 3 7",
        "solution": "e5",
        "offPlan": "Playable, but our plan is the central break: ...e5."
      },
      {
        "kind": "guided",
        "title": "Solid support",
        "text": "Black to move. White has pushed e4. Support d5 and prepare the queen with a pawn move.",
        "fen": "r1bq1rk1/pppn1pbp/3p1np1/4p3/2PPP3/2N2NP1/PP3PBP/R1BQ1RK1 b - - 0 8",
        "solution": "c6",
        "offPlan": "Playable, but our plan is to support d5 and open b6 for the queen: ...c6."
      },
      {
        "kind": "guided",
        "title": "Queen to b6",
        "text": "Black to move. Aim at d4 and b2.",
        "fen": "r1bq1rk1/pp1n1pbp/2pp1np1/4p3/2PPP3/2N2NPP/PP3PB1/R1BQ1RK1 b - - 0 9",
        "solution": "Qb6",
        "also": [
          "exd4"
        ],
        "offPlan": "Playable, but our plan is to pressure the d4 pawn with the queen: ...Qb6."
      },
      {
        "kind": "guided",
        "title": "Trade the pawn",
        "text": "Black to move. The d4 pawn is attacked twice. Open the e-file.",
        "fen": "r1b2rk1/pp1n1pbp/1qpp1np1/4p3/2PPP3/2N2NPP/PP3PB1/R1BQR1K1 b - - 2 10",
        "solution": "exd4",
        "offPlan": "Playable, but our plan is to open the e-file by trading the d4 pawn: ...exd4."
      },
      {
        "kind": "choice",
        "text": "Black to move. The e-file is open. What is the plan?",
        "fen": "r1b2rk1/pp1n1pbp/1qpp1np1/8/2PNP3/2N3PP/PP3PB1/R1BQR1K1 b - - 0 11",
        "options": [
          "Put a rook on e8 and play against the e4 pawn",
          "Castle long and attack the queenside",
          "Push ...h5 at once"
        ],
        "correct": 0,
        "why": "The rook on e8 puts pressure on the e4 pawn, and ...Nc5 adds a second attacker. The center is now the target and Black has no weak points."
      }
    ],
    "remember": [
      "...e5 and ...c6 give a solid center.",
      "The queen on b6 hits d4 and b2.",
      "After ...exd4 use the e-file to attack the e4 pawn."
    ]
  }
];
