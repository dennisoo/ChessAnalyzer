import type { Lesson } from "../types";

// Model games as stories for the coach repertoire (part B). Ids: "model-<choiceId>". Real master games, all text our own.
// Format: explain chapters with `line` (Back/Next) + guided key moments (user plays the winner's move). Winner's side to move in every step.
export const MODEL_GAMES_B: Lesson[] = [
  {
    "id": "model-int-vsE4-scandi",
    "level": "intermediate",
    "title": "Model game: Karpov vs Larsen, 1979",
    "tagline": "Trade the light-squared bishop, build a compact pawn chain, then hit back when White overreaches.",
    "themes": [],
    "weaknessIds": [],
    "family": "Scandinavian Defense",
    "steps": [
      {
        "kind": "explain",
        "title": "The Scandinavian in one minute",
        "text": "Black to move after the king's pawn went forward. Black hits it at once with the d-pawn, White takes, and Black takes back with the queen. The queen is out early and White will gain a few tempi by attacking it, but Black's structure has no weaknesses. Larsen used this idea against the world number two in 1979 (Montreal): queen to a5, knight to f6, and White calmly develops the bishop to d2.",
        "fen": "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1",
        "line": [
          "d5",
          "exd5",
          "Qxd5",
          "Nc3",
          "Qa5",
          "d4",
          "Nf6",
          "Bd2"
        ]
      },
      {
        "kind": "guided",
        "title": "Trade the bishop",
        "text": "Black to move. The light-squared bishop is the piece the Scandinavian player is most worried about, so get it out before closing the center with e6. Where does it go?",
        "fen": "rnb1kb1r/ppp1pppp/5n2/q7/3P4/2N5/PPPB1PPP/R2QKBNR b KQkq - 2 5",
        "solution": "Bg4",
        "then": [
          "Be2",
          "Bxe2"
        ],
        "also": [
          "c6",
          "Nbd7"
        ],
        "offPlan": "Playable, but Larsen's idea is to develop the light-squared bishop to g4 before it gets shut in, and trade it off."
      },
      {
        "kind": "explain",
        "title": "A compact setup",
        "text": "Black has traded off the bishop that was most likely to be stuck behind the pawns. Now the pieces come out in a simple order: the queen steps to b6, the queen's knight goes to d7, and the pawn goes to e6 to open the way for the dark-squared bishop. White grabs space with c4 and b4, which looks scary but also leaves holes behind the pawns.",
        "fen": "rn2kb1r/ppp1pppp/5n2/q7/3P4/8/PPPBNPPP/R2QK1NR b KQkq - 0 7",
        "line": [
          "Qb6",
          "Nf3",
          "Nbd7",
          "O-O",
          "e6",
          "c4",
          "Be7",
          "b4",
          "O-O",
          "a4"
        ]
      },
      {
        "kind": "guided",
        "title": "Build the wall",
        "text": "Black to move. White has gained space with b4 and a4. Black wants a solid pawn chain that supports a knight on d5 and blocks the c-file.",
        "fen": "r4rk1/pppnbppp/1q2pn2/8/PPPP4/5N2/3BNPPP/R2Q1RK1 b - - 0 12",
        "solution": "c6",
        "also": [
          "Rfd8"
        ],
        "offPlan": "Playable, but the plan is a solid chain: play c6 to support d5 and keep the queenside shut."
      },
      {
        "kind": "explain",
        "title": "White gains space, Black waits",
        "text": "White pushes the a-pawn all the way to a6 and then c5, cramping the queenside. Black does not fight the clamp. The pawns on b5 and c6 hold, the knight settles on d5 and the rooks stand ready. Cramped is not the same as lost: all the space needs defending, and Black waits for the moment White's own plan runs out.",
        "fen": "r4rk1/pp1nbppp/1qp1pn2/8/PPPP4/5N2/2QBNPPP/R4RK1 b - - 1 13",
        "line": [
          "Qc7",
          "Rfe1",
          "b6",
          "a5",
          "Rfb8",
          "a6",
          "b5",
          "c5",
          "Nd5",
          "Nc1",
          "Re8",
          "Nd3",
          "Rad8",
          "g3"
        ]
      },
      {
        "kind": "guided",
        "title": "Aim at the center",
        "text": "Black to move. The bishop wants a better diagonal and the knight needs a route to the kingside. Start with the bishop.",
        "fen": "3rr1k1/p1qnbppp/P1p1p3/1pPn4/1P1P4/3N1NP1/2QB1P1P/R3R1K1 b - - 0 20",
        "solution": "Bf6",
        "then": [
          "Re4",
          "Nf8"
        ],
        "also": [
          "Nf8"
        ],
        "offPlan": "Playable, but our plan is to bring the pieces toward the center and kingside: bishop to f6, then knight to f8."
      },
      {
        "kind": "explain",
        "title": "White starts a kingside storm",
        "text": "With the queenside locked, White turns to the other wing with the h- and g-pawns. This is the moment a Scandinavian player has to keep calm. The bishop on f6 retreats to d8, and Black keeps every piece near the king. White's pawns are far from their own king, so a counter-strike is coming.",
        "fen": "3rrnk1/p1q2ppp/P1p1pb2/1pPn4/1P1PR2P/3N1NP1/2QB1P2/R5K1 b - - 0 22",
        "line": [
          "Rd7",
          "Kg2",
          "Red8",
          "g4",
          "Re8",
          "g5",
          "Bd8",
          "Nfe5",
          "Rde7",
          "Bf4",
          "Qc8",
          "Bg3"
        ]
      },
      {
        "kind": "guided",
        "title": "The break",
        "text": "Black to move. White's pawns on g5 and h4 have left the king exposed. Strike at the pawn chain with a pawn move.",
        "fen": "2qbrnk1/p3rppp/P1p1p3/1pPnN1P1/1P1PR2P/3N2B1/2Q2PK1/R7 b - - 6 28",
        "solution": "f6",
        "offPlan": "Playable, but the key idea is to break the pawn chain with f6 and open the f-file."
      },
      {
        "kind": "explain",
        "title": "The counter-strike",
        "text": "Now Black breaks with f6 and takes on g5, opening the f-file against White's advanced pieces. White's pawn chain on the kingside has lost its support, the knights get chased away and the rook on f3 becomes the star: it wins a pawn by force. The long-term space was not worth much once Black's pieces became active.",
        "fen": "2qbrnk1/p3r1pp/P1p1pp2/1pPn2P1/1P1PR2P/3N1NB1/2Q2PK1/R7 b - - 1 29",
        "line": [
          "Rf7",
          "Qd2",
          "fxg5",
          "Nxg5",
          "Rf5",
          "Ra3",
          "Ng6",
          "Nf3",
          "Ref8",
          "Nfe5",
          "Nxe5",
          "Rxe5",
          "Rf3",
          "Ra1"
        ]
      },
      {
        "kind": "guided",
        "title": "Take what is offered",
        "text": "Black to move. The rook on f3 has deflected White's pieces, and a pawn on h4 is loose. Pick it up with the bishop.",
        "fen": "2qb1rk1/p5pp/P1p1p3/1pPnR3/1P1P3P/3N1rB1/3Q1PK1/R7 b - - 2 36",
        "solution": "Bxh4",
        "then": [
          "Qe2",
          "Bxg3"
        ],
        "offPlan": "Playable, but the pieces are all working: take the loose h4 pawn with the bishop."
      },
      {
        "kind": "explain",
        "title": "Cashing in",
        "text": "After the exchanges on g3 and f3 Black is a clean pawn ahead and the queen is dominating the board, taking the d4 pawn as well. The game was long, but the plan was simple: trade the bad bishop, keep a solid structure, and counterattack when the opponent's space turned into weaknesses.",
        "fen": "2q2rk1/p5pp/P1p1p3/1pPnR3/1P1P4/3N1rP1/4Q1K1/R7 b - - 0 38",
        "line": [
          "Qd7",
          "Qxf3",
          "Rxf3",
          "Kxf3",
          "Nxb4",
          "Rd1",
          "Qxd4"
        ]
      },
      {
        "kind": "choice",
        "text": "Black to move. The knights are out and White has only three pawns in the center. What is Black's setup idea here?",
        "fen": "r3kb1r/pppnpppp/1q3n2/8/3P4/5N2/PPPBNPPP/R2Q1RK1 b kq - 4 9",
        "options": [
          "Close the center with e6 and c6, then keep a compact chain and wait",
          "Push e5 at once to open lines",
          "Attack the queenside with the a- and b-pawns"
        ],
        "correct": 0,
        "why": "The Scandinavian is a structure opening. A pawn on e6 together with c6 gives Black a chain without weaknesses and lets all the pieces stay behind it. Space grabs by White then become targets later."
      }
    ],
    "remember": [
      "Trade the light-squared bishop before closing in with e6.",
      "A compact pawn chain (c6, e6, b6) beats a cramped position if the pieces stay flexible.",
      "When the opponent advances the pawns, look for the break (f6) that opens lines against them."
    ]
  },
  {
    "id": "model-int-vsD4-qgd",
    "level": "intermediate",
    "title": "Model game: Topalov vs Anand, 2010",
    "tagline": "The Orthodox Queen's Gambit: trade pieces with ...Ne4, free the game with ...c5, and strike with ...e5.",
    "themes": [],
    "weaknessIds": [],
    "family": "Queen's Gambit",
    "steps": [
      {
        "kind": "explain",
        "title": "The Orthodox setup",
        "text": "Black to move. This is the Queen's Gambit Declined at the highest level, the world championship game in Sofia in 2010. Black builds the classical center with d5 and e6, develops the knight and the bishop, and castles. White pins the knight with the bishop on g5 and the classical battle begins.",
        "fen": "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq - 0 1",
        "line": [
          "d5",
          "c4",
          "e6",
          "Nf3",
          "Nf6",
          "Nc3",
          "Be7",
          "Bg5",
          "h6",
          "Bh4",
          "O-O",
          "e3"
        ]
      },
      {
        "kind": "guided",
        "title": "Free the position",
        "text": "Black to move. The knight on f6 is pinned and Black is a bit cramped. The classic way to fix that: trade pieces. Which move?",
        "fen": "rnbq1rk1/ppp1bpp1/4pn1p/3p4/2PP3B/2N1PN2/PP3PPP/R2QKB1R b KQ - 0 7",
        "solution": "Ne4",
        "then": [
          "Bxe7",
          "Qxe7"
        ],
        "also": [
          "c6"
        ],
        "offPlan": "Playable, but the Queen's Gambit player's key idea is to ease the cramp with ...Ne4 and trade pieces."
      },
      {
        "kind": "explain",
        "title": "Easing the cramp",
        "text": "The knight trade has relieved Black's cramped position. One more piece comes off on c3, and Black has a free hand for the usual pawn break. The pawn on c6 is a useful helper: it supports the d5 pawn and makes room for the knight.",
        "fen": "rnb2rk1/ppp1qpp1/4p2p/3p4/2PPn3/2N1PN2/PP3PPP/2RQKB1R b K - 1 9",
        "line": [
          "c6",
          "Be2",
          "Nxc3",
          "Rxc3"
        ]
      },
      {
        "kind": "guided",
        "title": "Release the tension",
        "text": "Black to move. The knights are gone, and the pawn tension in the center can be resolved. Which capture makes sense?",
        "fen": "rnb2rk1/pp2qpp1/2p1p2p/3p4/2PP4/2R1PN2/PP2BPPP/3QK2R b K - 0 11",
        "solution": "dxc4",
        "then": [
          "Bxc4",
          "Nd7"
        ],
        "offPlan": "Playable, but the plan is to take on c4 and then develop with the knight to d7."
      },
      {
        "kind": "explain",
        "title": "The queenside plan",
        "text": "Black plays the pawn to b6 so the other bishop can go to b7. White has pieces aimed at the kingside, but the structure is balanced. White's bishop on d3 prepares the central push.",
        "fen": "r1b2rk1/pp1nqpp1/2p1p2p/8/2BP4/2R1PN2/PP3PPP/3Q1RK1 b - - 2 13",
        "line": [
          "b6",
          "Bd3"
        ]
      },
      {
        "kind": "guided",
        "title": "The freeing break",
        "text": "Black to move. The standard liberating push in the Queen's Gambit: attack the center from the side.",
        "fen": "r1b2rk1/p2nqpp1/1pp1p2p/8/3P4/2RBPN2/PP3PPP/3Q1RK1 b - - 1 14",
        "solution": "c5",
        "then": [
          "Be4",
          "Rb8"
        ],
        "offPlan": "Playable, but this is the moment of the c5 break, the freeing move in this structure."
      },
      {
        "kind": "explain",
        "title": "A long maneuvering game",
        "text": "Black trades the knight for the bishop on e4 and recaptures with the b-pawn. That opens the b-file and the d-file for the rooks, and the bishop jumps to a6 to chase the rook off f1. White's pieces stay passive and both sides shuffle for a long time. Nothing is decided, but Black has everything under control.",
        "fen": "1rb2rk1/p2nqpp1/1p2p2p/2p5/3PB3/2R1PN2/PPQ2PPP/5RK1 b - - 3 16",
        "line": [
          "Nf6",
          "dxc5",
          "Nxe4",
          "Qxe4",
          "bxc5",
          "Qc2",
          "Bb7",
          "Nd2",
          "Rfd8",
          "f3",
          "Ba6",
          "Rf2",
          "Rd7",
          "g3",
          "Rbd8",
          "Kg2",
          "Bd3",
          "Qc1",
          "Ba6",
          "Ra3",
          "Bb7",
          "Nb3",
          "Rc7",
          "Na5",
          "Ba8",
          "Nc4"
        ]
      },
      {
        "kind": "guided",
        "title": "Strike in the center",
        "text": "Black to move. All the pieces are placed and White has been pushed back. The central pawn break is the big idea.",
        "fen": "b2r2k1/p1r1qpp1/4p2p/2p5/2N5/R3PPP1/PP3RKP/2Q5 b - - 12 29",
        "solution": "e5",
        "then": [
          "e4",
          "f5"
        ],
        "offPlan": "Playable, but all the pieces are ready: the e5 break is the main idea."
      },
      {
        "kind": "explain",
        "title": "The center breaks open",
        "text": "Black pushes the pawn to e4 and White takes it, but the queen recaptures with check and the white king is pulled to h3. Black's rooks and queen are now much more active than White's scattered pieces. The pawn break that looked like a simple equalizer has turned into a winning attack.",
        "fen": "b2r2k1/p1r1q1p1/7p/2p1pP2/2N5/R4PP1/PP3RKP/2Q5 b - - 0 31",
        "line": [
          "e4",
          "fxe4",
          "Qxe4+",
          "Kh3",
          "Rd4",
          "Ne3",
          "Qe8",
          "g4",
          "h5",
          "Kh4",
          "g5+",
          "fxg6",
          "Qxg6",
          "Qf1"
        ]
      },
      {
        "kind": "guided",
        "title": "Take the pawn with check",
        "text": "Black to move. White's king is exposed. Capture with check.",
        "fen": "b5k1/p1r5/6q1/2p4p/3r2PK/R3N3/PP3R1P/5Q2 b - - 1 38",
        "solution": "Rxg4+",
        "then": [
          "Kh3",
          "Re7"
        ],
        "offPlan": "Playable, but the white king is exposed and the pawn on g4 falls with check."
      },
      {
        "kind": "explain",
        "title": "Finishing off",
        "text": "White gives a few checks of its own, but they run out of steam. Black trades a pair of rooks, then gives up the rook and bishop for the queen, and the white king is left with no cover. The long game shows how solid Black's structure was while White was losing the thread.",
        "fen": "b4Rk1/p3r3/6q1/2p4p/6r1/R3N2K/PP5P/5Q2 b - - 3 40",
        "line": [
          "Kg7",
          "Nf5+",
          "Kh7",
          "Rg3",
          "Rxg3+",
          "hxg3",
          "Qg4+",
          "Kh2",
          "Re2+",
          "Kg1",
          "Rg2+",
          "Qxg2",
          "Bxg2",
          "Kxg2",
          "Qe2+",
          "Kh3"
        ]
      },
      {
        "kind": "choice",
        "text": "Black to move. The pin on f6 is unpleasant and Black has less space. What is the usual plan?",
        "fen": "rnbq1rk1/ppp1bpp1/4pn1p/3p4/2PP3B/2N1PN2/PP3PPP/R2QKB1R b KQ - 0 7",
        "options": [
          "Trade pieces with the knight move to e4, then free the game with c6 and the breaks",
          "Push the h-pawn to attack the bishop",
          "Give up the center with dxc4 and b5"
        ],
        "correct": 0,
        "why": "A cramped side wants fewer pieces. Trading a pair of pieces makes room, and the solid center on d5 and e6 stays untouched. The freeing breaks come afterwards."
      }
    ],
    "remember": [
      "When cramped in the Queen's Gambit, trade pieces first.",
      "The central breaks (c5 and e5) are what free Black's game.",
      "Wait patiently: a solid structure punishes a hasty attack."
    ]
  },
  {
    "id": "model-int-vsD4-nimzo",
    "level": "intermediate",
    "title": "Model game: Seirawan vs Andersson, 1983",
    "tagline": "Give up the bishop for doubled c-pawns, lock the center, then storm the white king.",
    "themes": [],
    "weaknessIds": [],
    "family": "Nimzo-Indian Defense",
    "steps": [
      {
        "kind": "explain",
        "title": "Pin the knight",
        "text": "Black to move. The Nimzo-Indian pins the knight on c3 to fight for the e4 square. In this game (Indonesia, 1983) White chose the f3 setup to build a big pawn center. Black hits the center with the c-pawn, and White shuts the position with d5.",
        "fen": "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq - 0 1",
        "line": [
          "Nf6",
          "c4",
          "e6",
          "Nc3",
          "Bb4",
          "f3",
          "c5",
          "d5"
        ]
      },
      {
        "kind": "guided",
        "title": "Take on c3",
        "text": "Black to move. The center is closed. Take on c3 to give White doubled c-pawns that cannot move.",
        "fen": "rnbqk2r/pp1p1ppp/4pn2/2pP4/1bP5/2N2P2/PP2P1PP/R1BQKBNR b KQkq - 0 5",
        "solution": "Bxc3+",
        "then": [
          "bxc3",
          "d6"
        ],
        "offPlan": "Playable, but this is the Nimzo trade: give up the bishop on c3 to double White's pawns."
      },
      {
        "kind": "explain",
        "title": "A locked center",
        "text": "White has the bishop pair and a broad center, but the pawns on c3 and c4 are doubled and the center is blocked. In closed positions bishops lose their power. Black locks the center with e5 and heads with the knight for f8, getting ready for a kingside plan.",
        "fen": "rnbqk2r/pp3ppp/3ppn2/2pP4/2P1P3/2P2P2/P5PP/R1BQKBNR b KQkq - 0 7",
        "line": [
          "e5",
          "Bd3",
          "Nbd7",
          "Ne2",
          "h6",
          "Ng3",
          "Nf8",
          "Rb1"
        ]
      },
      {
        "kind": "guided",
        "title": "Prepare the storm",
        "text": "Black to move. The center is locked, so Black can start a pawn storm against the white king. The queen goes to c7 first, so that the g-pawn is ready to advance.",
        "fen": "r1bqkn1r/pp3pp1/3p1n1p/2pPp3/2P1P3/2PB1PN1/P5PP/1RBQK2R b Kkq - 3 11",
        "solution": "Qc7",
        "then": [
          "O-O",
          "g5"
        ],
        "also": [
          "Ng6"
        ],
        "offPlan": "Playable, but the plan is the kingside storm: queen to c7, then the g-pawn."
      },
      {
        "kind": "explain",
        "title": "White overreaches",
        "text": "Black has pushed the g-pawn and White answered with the h-pawn, which drops a pawn. Black takes it, trades the bishop for White's knight, and the black knight returns to the game. The pawn on h4 is now a thorn in White's side.",
        "fen": "r1b1kn1r/ppq2p2/3p1n1p/2pPp1p1/2P1P2P/2PB1PN1/P5P1/1RBQ1RK1 b kq - 0 13",
        "line": [
          "gxh4",
          "Nf5",
          "Bxf5",
          "exf5",
          "N8d7",
          "Qe1"
        ]
      },
      {
        "kind": "guided",
        "title": "Open the g-file",
        "text": "Black to move. The h-pawn can rip open the cover of the white king.",
        "fen": "r3k2r/ppqn1p2/3p1n1p/2pPpP2/2P4p/2PB1P2/P5P1/1RB1QRK1 b kq - 2 16",
        "solution": "h3",
        "then": [
          "gxh3",
          "O-O-O"
        ],
        "offPlan": "Playable, but the idea is to open the g-file by pushing the h-pawn."
      },
      {
        "kind": "explain",
        "title": "Everything on the g-file",
        "text": "Black has castled queenside, away from the storm. The knight and rooks swing to the g-file next to White's king. White's rooks go after the b7 pawn on the other wing, but Black's pieces are much closer to the enemy king. The rook on g3 is protected by the knight on h5 and cannot be driven away.",
        "fen": "2kr3r/ppqn1p2/3p1n1p/2pPpP2/2P5/2PB1P1P/P4R2/1RB1Q1K1 b - - 2 18",
        "line": [
          "Nh5",
          "Rfb2",
          "Rdg8+",
          "Kh2",
          "Rg3",
          "Qe2",
          "Qd8",
          "Qe4",
          "Rhg8",
          "Bf1"
        ]
      },
      {
        "kind": "guided",
        "title": "Bring the queen across",
        "text": "Black to move. The queen belongs on the long diagonal and the g-file. Start with the queen.",
        "fen": "2kq2r1/pp1n1p2/3p3p/2pPpP1n/2P1Q3/2P2PrP/PR5K/1RB2B2 b - - 12 23",
        "solution": "Qf6",
        "then": [
          "Rxb7",
          "Qg7"
        ],
        "offPlan": "Playable, but the plan is to use the queen on the kingside: first f6, then g7."
      },
      {
        "kind": "explain",
        "title": "Queen for a rook",
        "text": "White's queen steps to g4 and Black takes it with the rook. The pawn push to e4 opens the diagonal for the queen with check, and the knight comes back into the game. White's rook eats pawns on the queenside, but Black's extra pieces decide the game on the other side.",
        "fen": "2k3r1/pR1n1pq1/3p3p/2pPpP1n/2P3Q1/2P2PrP/P6K/1RB2B2 b - - 2 25",
        "line": [
          "Rxg4",
          "fxg4",
          "e4",
          "Rxa7",
          "Qe5+",
          "Kg1",
          "Nhf6",
          "Bxh6"
        ]
      },
      {
        "kind": "guided",
        "title": "Keep attacking",
        "text": "Black to move. White has grabbed pawns on the queenside. Take on g4 with the knight and stay in the attack.",
        "fen": "2k3r1/R2n1p2/3p1n1B/2pPqP2/2P1p1P1/2P4P/P7/1R3BK1 b - - 0 29",
        "solution": "Nxg4",
        "then": [
          "Ra8+",
          "Kc7"
        ],
        "offPlan": "Playable, but keep the initiative: take on g4 with the knight."
      },
      {
        "kind": "explain",
        "title": "The hunt ends",
        "text": "White's rook checks run out. Black checks on g4 and brings the queen to g3 with mating threats. The black king steps out to g6 and is safe, while White's pieces are everywhere except near their own king.",
        "fen": "6r1/R1kn1p2/3p3B/2pPqP2/2P1p1n1/2P4P/P7/1R3BK1 b - - 3 31",
        "line": [
          "Kd8",
          "hxg4",
          "Rxg4+",
          "Bg2",
          "Qg3",
          "Ra8+",
          "Ke7",
          "f6+",
          "Kxf6",
          "Rf1+",
          "Kg6"
        ]
      },
      {
        "kind": "choice",
        "text": "Black to move. The center is locked and White has the bishop pair. What is Black's plan?",
        "fen": "r1b1kn1r/ppq2pp1/3p1n1p/2pPp3/2P1P3/2PB1PN1/P5PP/1RBQ1RK1 b kq - 5 12",
        "options": [
          "Attack the white king with a pawn storm on the kingside",
          "Open the center with a pawn break on c4 and d4",
          "Trade queens and play for an endgame"
        ],
        "correct": 0,
        "why": "With the center closed, the bishops are blocked and White's king is the target. The doubled c-pawns cannot help in defense, so Black's pawns, rooks and knights go after the kingside."
      }
    ],
    "remember": [
      "Take on c3 when White's pawns become doubled.",
      "In a closed center the bishop pair matters little.",
      "When the center is blocked, go after the king."
    ]
  },
  {
    "id": "model-adv-white-qg",
    "level": "advanced",
    "title": "Model game: Kasparov vs Korchnoi, 1983",
    "tagline": "The Open Catalan: win the pawn back with a nagging bishop, then use the open lines.",
    "themes": [],
    "weaknessIds": [],
    "family": "Queen's Gambit",
    "steps": [
      {
        "kind": "explain",
        "title": "The Catalan",
        "text": "White to move. This was a Candidates semifinal game in London, 1983. The Catalan puts the bishop on g2, where it looks down the long diagonal at b7 and the center. Black takes the c4 pawn, but White does not rush to take it back: the pressure on the queenside means the pawn will return.",
        "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
        "line": [
          "d4",
          "Nf6",
          "c4",
          "e6",
          "g3",
          "d5",
          "Bg2",
          "dxc4"
        ]
      },
      {
        "kind": "guided",
        "title": "Develop and castle",
        "text": "White to move. Black took on c4. Develop the knight and castle; the pawn will come back later.",
        "fen": "rnbqkb1r/ppp2ppp/4pn2/8/2pP4/6P1/PP2PPBP/RNBQK1NR w KQkq - 0 5",
        "solution": "Nf3",
        "then": [
          "Nbd7",
          "O-O"
        ],
        "also": [
          "Qa4+"
        ],
        "offPlan": "Playable, but the Catalan plan is to develop calmly and castle; the pawn on c4 will come back."
      },
      {
        "kind": "explain",
        "title": "Stop b5, win the pawn back",
        "text": "Black has put a rook on b8 to support the push ...b5, which would keep the extra pawn. White stops it with the a-pawn. Black replies with b6, then White's knight steps to d2, ready to take on c4. Black strikes the center with the e-pawn.",
        "fen": "1rbqkb1r/pppn1ppp/4pn2/8/2pP4/5NP1/PP2PPBP/RNBQ1RK1 w k - 4 7",
        "line": [
          "a4",
          "b6",
          "Nfd2",
          "e5"
        ]
      },
      {
        "kind": "guided",
        "title": "Win the pawn back",
        "text": "White to move. Black pushed the pawn to e5. The knight can finally take on c4.",
        "fen": "1rbqkb1r/p1pn1ppp/1p3n2/4p3/P1pP4/6P1/1P1NPPBP/RNBQ1RK1 w k - 0 9",
        "solution": "Nxc4",
        "then": [
          "exd4",
          "Qxd4"
        ],
        "offPlan": "Playable, but the plan is to win back the c4 pawn with the knight and keep the center under control."
      },
      {
        "kind": "explain",
        "title": "A central trade",
        "text": "White's pawn on c4 is won back and the queen retreats to d3, away from the black bishop. Black castles, White brings the knight to c3, and the bishops are traded on b7, so Black's rook ends up on the long diagonal, facing White's queen.",
        "fen": "1rbqk2r/p1pn1ppp/1p3n2/2b5/P1NQ4/6P1/1P2PPBP/RNB2RK1 w k - 1 11",
        "line": [
          "Qd3",
          "O-O",
          "Nc3",
          "Bb7",
          "Bxb7",
          "Rxb7"
        ]
      },
      {
        "kind": "guided",
        "title": "Use the long diagonal",
        "text": "White to move. The rook on b7 is on the diagonal of the queen. Put the queen on that diagonal.",
        "fen": "3q1rk1/prpn1ppp/1p3n2/2b5/P1N5/2NQ2P1/1P2PP1P/R1B2RK1 w - - 0 14",
        "solution": "Qf3",
        "then": [
          "Qa8",
          "Bf4"
        ],
        "offPlan": "Playable, but the idea is to use the open long diagonal: the queen goes to f3."
      },
      {
        "kind": "explain",
        "title": "Take the center",
        "text": "White takes the center with the e-pawn and the black rook has to retreat to a7. The black pieces are now a bit awkward, and a white knight can jump to d5.",
        "fen": "q4rk1/1rpn1ppp/pp3n2/2b5/P1N2B2/2N2QP1/1P2PP1P/R4RK1 w - - 0 16",
        "line": [
          "e4",
          "Ra7"
        ]
      },
      {
        "kind": "guided",
        "title": "Jump to the center",
        "text": "White to move. The knight can land on a powerful central square.",
        "fen": "q4rk1/r1pn1ppp/pp3n2/2b5/P1N1PB2/2N2QP1/1P3P1P/R4RK1 w - - 1 17",
        "solution": "Nd5",
        "then": [
          "b5",
          "Na5"
        ],
        "offPlan": "Playable, but the plan is the knight on d5, the strongest square in the center."
      },
      {
        "kind": "explain",
        "title": "The pieces pour in",
        "text": "Black has taken a pawn on a4, but White's rook comes to the c-file. The black bishop grabs the pawn on b2, then the knight check on e7 deflects the black queen. White's rook retakes the bishop, and the black queen ends up on e7 with the rook on a7 still hanging.",
        "fen": "q4rk1/r1pn1ppp/p4n2/N1bN4/p3PB2/5QP1/1P3P1P/R4RK1 w - - 0 19",
        "line": [
          "Rfc1",
          "Bd4",
          "Rxa4",
          "Bxb2",
          "Ne7+",
          "Kh8",
          "Rc2",
          "Qe8",
          "Rxb2",
          "Qxe7"
        ]
      },
      {
        "kind": "guided",
        "title": "The fork",
        "text": "White to move. A knight move attacks two pieces at once.",
        "fen": "5r1k/r1pnqppp/p4n2/N7/R3PB2/5QP1/1R3P1P/6K1 w - - 0 24",
        "solution": "Nc6",
        "then": [
          "Qc5",
          "Nxa7"
        ],
        "offPlan": "Playable, but look for the knight fork: the queen and the rook on a7 are both attacked."
      },
      {
        "kind": "explain",
        "title": "Converting",
        "text": "White is far ahead in material. The pawn on e5 pushes the knight back, the queens come off and White finishes with calm moves. Black gave up soon afterwards.",
        "fen": "5r1k/q1pn1ppp/p4n2/8/R3PB2/5QP1/1R3P1P/6K1 w - - 0 26",
        "line": [
          "e5",
          "Ng8",
          "Be3",
          "Qa8",
          "Qxa8",
          "Rxa8",
          "f4",
          "Ne7",
          "Rd2"
        ]
      },
      {
        "kind": "choice",
        "text": "White to move. Black has taken the c4 pawn. What is the Catalan idea?",
        "fen": "rnbqkb1r/ppp2ppp/4pn2/8/2pP4/6P1/PP2PPBP/RNBQK1NR w KQkq - 0 5",
        "options": [
          "Develop and castle; the pawn comes back later while the bishop on g2 keeps up the pressure",
          "Defend the pawn with the b-pawn at once",
          "Push e4 at once to build a big center"
        ],
        "correct": 0,
        "why": "In the Catalan, the bishop on g2 and the pressure on the queenside make sure the pawn returns, usually with a better position. White develops first."
      }
    ],
    "remember": [
      "The Catalan bishop on g2 works against the queenside, so the pawn on c4 returns.",
      "Stop ...b5 with a2-a4.",
      "Develop first: win the pawn when it costs nothing."
    ]
  },
  {
    "id": "model-adv-white-ruy",
    "level": "advanced",
    "title": "Model game: Karpov vs Hort, 1982",
    "tagline": "The Closed Ruy Lopez: build the d4 center, maneuver patiently, and strike when Black's pieces are tied up.",
    "themes": [],
    "weaknessIds": [],
    "family": "Ruy Lopez",
    "steps": [
      {
        "kind": "explain",
        "title": "The Ruy Lopez",
        "text": "White to move. This game was played at the Lucerne Olympiad in 1982. The bishop on b5 pressures the knight that guards e5. After the retreat to a4 and castling, Black chooses the closed Ruy Lopez, with the bishop on e7 and a solid setup.",
        "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
        "line": [
          "e4",
          "e5",
          "Nf3",
          "Nc6",
          "Bb5",
          "a6",
          "Ba4",
          "Nf6",
          "O-O",
          "Be7"
        ]
      },
      {
        "kind": "guided",
        "title": "Protect e4",
        "text": "White to move. Black has not taken e4 yet. A rook move protects the e4 pawn and keeps a pressure on e5.",
        "fen": "r1bqk2r/1pppbppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQ1RK1 w kq - 4 6",
        "solution": "Re1",
        "then": [
          "b5",
          "Bb3"
        ],
        "also": [
          "d3"
        ],
        "offPlan": "Playable, but the plan is to protect the e4 pawn with the rook so the center can be built."
      },
      {
        "kind": "explain",
        "title": "The Chigorin setup",
        "text": "White's c3 prepares the central push d4, and h3 takes the g4 square away from Black's pieces. Black's knight goes to a5 to hit the bishop, which retreats to c2 and keeps its diagonal toward the kingside. Black fights for the center with c5. This is the Chigorin setup.",
        "fen": "r1bqk2r/2p1bppp/p1np1n2/1p2p3/4P3/1B3N2/PPPP1PPP/RNBQR1K1 w kq - 0 8",
        "line": [
          "c3",
          "O-O",
          "h3",
          "Na5",
          "Bc2",
          "c5"
        ]
      },
      {
        "kind": "guided",
        "title": "The central break",
        "text": "White to move. The knight on a5 has gone to the edge. Time for the central push.",
        "fen": "r1bq1rk1/4bppp/p2p1n2/npp1p3/4P3/2P2N1P/PPBP1PP1/RNBQR1K1 w - - 0 11",
        "solution": "d4",
        "then": [
          "Qc7",
          "Nbd2"
        ],
        "offPlan": "Playable, but the plan is the central break with the pawn on d4, supported by c3."
      },
      {
        "kind": "explain",
        "title": "Maneuvering",
        "text": "The center is now open: White has pawns on d4 and e4, Black a knight on c6. Both sides regroup. White's knight goes to b3 and Black kicks it back with the a-pawn, the bishops go to b1 and d3 and the pawn on a3 pushes the black knight away. These are small moves, but White keeps a slight edge.",
        "fen": "r1b2rk1/2q1bppp/p2p1n2/np2p3/3pP3/2P2N1P/PPBN1PP1/R1BQR1K1 w - - 0 13",
        "line": [
          "cxd4",
          "Nc6",
          "Nb3",
          "a5",
          "Be3",
          "a4",
          "Nbd2",
          "Nb4",
          "Bb1",
          "Bd7",
          "a3",
          "Nc6",
          "Qe2",
          "Qb7",
          "Bd3",
          "Rfe8"
        ]
      },
      {
        "kind": "guided",
        "title": "Take the open file",
        "text": "White to move. The c-file is open. Put a rook on it.",
        "fen": "r3r1k1/1q1bbppp/2np1n2/1p2p3/p2PP3/P2BBN1P/1P1NQPP1/R3R1K1 w - - 5 21",
        "solution": "Rac1",
        "then": [
          "Rab8",
          "dxe5"
        ],
        "offPlan": "Playable, but the plan is to take the open c-file with the rook."
      },
      {
        "kind": "explain",
        "title": "Rerouting",
        "text": "The central pawns are traded and the d-file opens. White's knight returns to b1 to find a better route, and the rook goes to the c-file. Black pushes the b-pawn forward and the queenside gets tense.",
        "fen": "1r2r1k1/1q1bbppp/2n2n2/1p2p3/p3P3/P2BBN1P/1P1NQPP1/2R1R1K1 w - - 0 23",
        "line": [
          "Nb1",
          "Bd8",
          "Rc5",
          "b4",
          "Rb5",
          "Qa8",
          "Rc1",
          "Ba5"
        ]
      },
      {
        "kind": "guided",
        "title": "Pin the knight",
        "text": "White to move. The bishop can put pressure on the knight that guards the center.",
        "fen": "qr2r1k1/3b1ppp/2n2n2/bR2p3/pp2P3/P2BBN1P/1P2QPP1/1NR3K1 w - - 4 27",
        "solution": "Bg5",
        "then": [
          "Rec8",
          "Nbd2"
        ],
        "also": [
          "Nbd2"
        ],
        "offPlan": "Playable, but the idea is to pin the knight on f6 with the bishop."
      },
      {
        "kind": "explain",
        "title": "Rooks come off",
        "text": "The queenside opens up and rooks are traded. Black's knight lands on d4 and White trades it off. The pawn on d4 and the bishop on c3 look active for Black, but White's pieces are better placed and the black king has few defenders.",
        "fen": "qrr3k1/3b1ppp/2n2n2/bR2p1B1/p3P3/p2B1N1P/1P1NQPP1/2R3K1 w - - 0 29",
        "line": [
          "bxa3",
          "Rxb5",
          "Bxb5",
          "Nd4",
          "Rxc8+",
          "Qxc8",
          "Nxd4",
          "exd4",
          "Nf3",
          "Bc3"
        ]
      },
      {
        "kind": "guided",
        "title": "Wreck the structure",
        "text": "White to move. Take the knight and damage the pawns around the king.",
        "fen": "2q3k1/3b1ppp/5n2/1B4B1/p2pP3/P1b2N1P/4QPP1/6K1 w - - 2 34",
        "solution": "Bxf6",
        "then": [
          "gxf6",
          "e5"
        ],
        "offPlan": "Playable, but the key idea is to take the knight and wreck the black kingside pawns."
      },
      {
        "kind": "explain",
        "title": "The attack",
        "text": "Black's kingside pawns have been wrecked and White's pieces swarm toward the king. The pawn push to e6 opens the way, the bishop takes on f5 and the queen comes in with check. Black's passed pawn on d3 is too slow, and Black resigned.",
        "fen": "2q3k1/3b1p1p/8/1B2Pp2/p2p4/P1b2N1P/4QPP1/6K1 w - - 0 36",
        "line": [
          "Bd3",
          "Qc5",
          "Ng5",
          "h6",
          "e6",
          "fxe6",
          "Nxe6",
          "Qd6",
          "Bxf5",
          "d3",
          "Qg4+",
          "Kf7",
          "Qg6+"
        ]
      },
      {
        "kind": "choice",
        "text": "White to move. Black has castled in the Closed Ruy Lopez. What does the h-pawn do here?",
        "fen": "r1bq1rk1/2p1bppp/p1np1n2/1p2p3/4P3/1BP2N2/PP1P1PPP/RNBQR1K1 w - - 1 9",
        "options": [
          "It stops pieces from landing on g4 and prepares the central break",
          "It starts a kingside pawn storm",
          "It prepares to trade the bishop on e7"
        ],
        "correct": 0,
        "why": "In the closed Ruy Lopez, the move h3 takes g4 away from Black's knight and bishop, and quietly prepares the central break with d4 later on. White does not attack: White improves first."
      }
    ],
    "remember": [
      "The Closed Ruy is slow; improve your pieces before you break the center.",
      "The setup c3, h3, Bc2 and d4 is the backbone for White.",
      "Pin the knight and damage the pawns when the moment is ripe."
    ]
  },
  {
    "id": "model-adv-vsE4-petrov",
    "level": "advanced",
    "title": "Model game: Karpov vs Larsen, 1980",
    "tagline": "Trade the central knights, develop with tempo, and use the g- and h-pawns against a king that has castled.",
    "themes": [],
    "weaknessIds": [],
    "family": "Petrov's Defense",
    "steps": [
      {
        "kind": "explain",
        "title": "The Petrov against 3.d4",
        "text": "Black to move. The Petrov Defense starts with the knight on f6, mirroring White. Here White chose the pawn to d4, and Black took on e4 and put a pawn on d5 to support the knight. White now takes the pawn on e5. This game was played at Tilburg in 1980.",
        "fen": "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1",
        "line": [
          "e5",
          "Nf3",
          "Nf6",
          "d4",
          "Nxe4",
          "Bd3",
          "d5",
          "Nxe5"
        ]
      },
      {
        "kind": "guided",
        "title": "Trade the strong knight",
        "text": "Black to move. White's knight on e5 is strong. Challenge it with a developing move.",
        "fen": "rnbqkb1r/ppp2ppp/8/3pN3/3Pn3/3B4/PPP2PPP/RNBQK2R b KQkq - 0 5",
        "solution": "Nd7",
        "then": [
          "Qe2",
          "Nxe5"
        ],
        "offPlan": "Playable, but the idea is to challenge the knight on e5 by developing the knight to d7."
      },
      {
        "kind": "explain",
        "title": "A pawn down, but the pieces come out",
        "text": "After the trades, White has an extra pawn but the white queen is far out in front. Black develops with tempo: the bishop goes to e6, the queen to d7, and the king castles long, away from the center and ready for the attack.",
        "fen": "r1bqkb1r/ppp2ppp/8/3pn3/3PB3/8/PPP1QPPP/RNB1K2R b KQkq - 0 7",
        "line": [
          "dxe4",
          "Qxe4",
          "Be6",
          "Qxe5",
          "Qd7",
          "O-O",
          "O-O-O",
          "Be3"
        ]
      },
      {
        "kind": "guided",
        "title": "Hit the queen",
        "text": "Black to move. White has a pawn extra but the queen on e5 is in the middle of everything. Develop with a pin.",
        "fen": "2kr1b1r/pppq1ppp/4b3/4Q3/3P4/4B3/PPP2PPP/RN3RK1 b - - 4 11",
        "solution": "Bb4",
        "then": [
          "Nc3",
          "f6"
        ],
        "offPlan": "Playable, but the plan is to develop with tempo: bishop to b4, then hit the queen with f6."
      },
      {
        "kind": "explain",
        "title": "Storm on the kingside",
        "text": "Black hits the queen with f6 and then gives up the bishop to double White's pawns. Next come the pawns on the right wing: h5, g5 and g4. White has few defenders around the king, and the black rooks aim at the g-file.",
        "fen": "2kr3r/pppq2pp/4bp2/8/1b1P4/2N1B1Q1/PPP2PPP/R4RK1 b - - 1 13",
        "line": [
          "Bxc3",
          "bxc3",
          "h5",
          "h4",
          "g5",
          "f3",
          "Rdg8",
          "Rf2",
          "Qc6",
          "Bd2"
        ]
      },
      {
        "kind": "guided",
        "title": "Storm the king",
        "text": "Black to move. The h- and g-pawns have a target. Push on.",
        "fen": "2k3rr/ppp5/2q1bp2/6pp/3P3P/2P2PQ1/P1PB1RP1/R5K1 b - - 4 18",
        "solution": "g4",
        "then": [
          "f4",
          "Bc4"
        ],
        "offPlan": "Playable, but the plan is the pawn storm: the g-pawn goes forward."
      },
      {
        "kind": "explain",
        "title": "White overextends",
        "text": "White's push d5 looks active, but Black simply takes the pawn, winning back the extra one. The black rooks take over the e-file, the white pawn on f5 is cut off and the white king runs to h2.",
        "fen": "2k3rr/ppp5/2q2p2/3P3p/2b2PpP/2P3Q1/P1PB1RP1/R5K1 b - - 0 20",
        "line": [
          "Bxd5",
          "f5",
          "Re8",
          "a3",
          "Re4",
          "Re1",
          "Rhe8",
          "Rxe4",
          "Rxe4",
          "Kh2",
          "Qc5",
          "Bf4"
        ]
      },
      {
        "kind": "guided",
        "title": "Invade",
        "text": "Black to move. The white bishop left the first rank open. Put the rook on the open file.",
        "fen": "2k5/ppp5/5p2/2qb1P1p/4rBpP/P1P3Q1/2P2RPK/8 b - - 3 26",
        "solution": "Re1",
        "offPlan": "Playable, but use the open e-file: the rook invades on e1."
      },
      {
        "kind": "explain",
        "title": "Queens come off",
        "text": "Black's rook invades the first rank and the bishop wins the pawn on c4. After the queens are traded, Black picks up the loose pawn on a3 as well and is two pawns up.",
        "fen": "2k5/ppp5/5p2/2qb1P1p/6pP/P1P3Q1/2PB1RPK/4r3 b - - 5 27",
        "line": [
          "Ra1",
          "Qe3",
          "Qd6+",
          "Rf4",
          "b6",
          "c4",
          "Bxc4",
          "Qd4",
          "Qxd4",
          "Rxd4",
          "Bb5",
          "Bh6"
        ]
      },
      {
        "kind": "guided",
        "title": "Take the loose pawn",
        "text": "Black to move. A pawn on a3 is loose. Take it.",
        "fen": "2k5/p1p5/1p3p1B/1b3P1p/3R2pP/P7/2P3PK/r7 b - - 2 33",
        "solution": "Rxa3",
        "then": [
          "Bg7",
          "Bd7"
        ],
        "offPlan": "Playable, but pick up the loose pawn on a3 with the rook."
      },
      {
        "kind": "explain",
        "title": "Finishing",
        "text": "White tries to activate the bishop and rook, but Black's rooks and bishop are far more active. The pawn on f5 falls and the rook takes on g2, with the white king in trouble.",
        "fen": "2k5/p1pb2B1/1p3p2/5P1p/5RpP/r7/2P3PK/8 b - - 3 35",
        "line": [
          "Ra5",
          "Bxf6",
          "Bxf5",
          "c3",
          "Be6",
          "Kg3",
          "Rd5",
          "Re4",
          "Kd7",
          "Be5",
          "Rd2",
          "Kf4",
          "Rxg2"
        ]
      },
      {
        "kind": "choice",
        "text": "Black to move. White has won an extra pawn, but the queen is out early. What is Black's plan?",
        "fen": "r2qkb1r/ppp2ppp/4b3/4Q3/3P4/8/PPP2PPP/RNB1K2R b KQkq - 0 9",
        "options": [
          "Castle long, bring the bishop to b4 and use the open lines against the white queen",
          "Win the pawn back at once with the queen",
          "Keep the position closed and defend"
        ],
        "correct": 0,
        "why": "A pawn down but better developed: that is a fair trade in the Petrov. Black uses tempo moves and open lines against the white queen and king."
      }
    ],
    "remember": [
      "In the Petrov, trade the central pieces and avoid early weaknesses.",
      "A pawn is worth less than quick development and open lines.",
      "When the opponent castles short, pawn storms with h5 and g5 can be strong."
    ]
  },
  {
    "id": "model-adv-vsE4-sicilian",
    "level": "advanced",
    "title": "Model game: Karpov vs Kasparov, 1985",
    "tagline": "The Najdorf with the e6 setup: wait, trade the right pieces, and strike with f5 when White commits.",
    "themes": [],
    "weaknessIds": [],
    "family": "Sicilian Defense",
    "steps": [
      {
        "kind": "explain",
        "title": "The Najdorf move order",
        "text": "Black to move. This was the last game of the 1985 world championship match in Moscow, and a win would make Kasparov the champion. Black plays the Sicilian with a6, the Najdorf. White chooses the quiet bishop move to e2.",
        "fen": "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1",
        "line": [
          "c5",
          "Nf3",
          "d6",
          "d4",
          "cxd4",
          "Nxd4",
          "Nf6",
          "Nc3",
          "a6",
          "Be2"
        ]
      },
      {
        "kind": "guided",
        "title": "Flexible setup",
        "text": "Black to move. White has played the quiet bishop. Black chooses a flexible setup with a pawn move that keeps the center solid.",
        "fen": "rnbqkb1r/1p2pppp/p2p1n2/8/3NP3/2N5/PPP1BPPP/R1BQK2R b KQkq - 1 6",
        "solution": "e6",
        "then": [
          "O-O",
          "Be7"
        ],
        "also": [
          "e5"
        ],
        "offPlan": "Playable, but the plan is the flexible e6 setup that keeps the center solid."
      },
      {
        "kind": "explain",
        "title": "White builds, Black prepares",
        "text": "White sets up the usual attack with f4, the king on h1 and the queen on d2. Black castles, puts the queen on c7 and the rooks on e8 and b8. White's a4 stops the b5 break, so Black prepares the pawn move to b6 instead.",
        "fen": "rnbqk2r/1p2bppp/p2ppn2/8/3NPP2/2N5/PPP1B1PP/R1BQ1RK1 b kq - 0 8",
        "line": [
          "O-O",
          "Kh1",
          "Qc7",
          "a4",
          "Nc6",
          "Be3",
          "Re8",
          "Bf3",
          "Rb8",
          "Qd2",
          "Bd7",
          "Nb3"
        ]
      },
      {
        "kind": "guided",
        "title": "Queenside space",
        "text": "Black to move. White's pawn on a4 stops the b-pawn. Black prepares a bishop move with a pawn move.",
        "fen": "1r2r1k1/1pqbbppp/p1nppn2/8/P3PP2/1NN1BB2/1PPQ2PP/R4R1K b - - 8 14",
        "solution": "b6",
        "then": [
          "g4",
          "Bc8"
        ],
        "offPlan": "Playable, but the plan is to prepare the bishop with the pawn on b6."
      },
      {
        "kind": "explain",
        "title": "White pushes the g-pawn",
        "text": "White pushes the g-pawn to g5 to cramp Black's pieces. Black keeps calm: the knight to d7, bishop to f8 and then b7, and the pawn to g6. The white rook comes across the third rank.",
        "fen": "1rb1r1k1/2q1bppp/ppnppn2/6P1/P3PP2/1NN1BB2/1PPQ3P/R4R1K b - - 0 16",
        "line": [
          "Nd7",
          "Qf2",
          "Bf8",
          "Bg2",
          "Bb7",
          "Rad1",
          "g6",
          "Bc1",
          "Rbc8",
          "Rd3"
        ]
      },
      {
        "kind": "guided",
        "title": "Hit the rook",
        "text": "Black to move. The knight can attack the rook and the bishop at once.",
        "fen": "2r1rbk1/1bqn1p1p/ppnpp1p1/6P1/P3PP2/1NNR4/1PP2QBP/2B2R1K b - - 3 21",
        "solution": "Nb4",
        "then": [
          "Rh3",
          "Bg7"
        ],
        "offPlan": "Playable, but the knight jump to b4 hits the rook and the pawn on c2."
      },
      {
        "kind": "explain",
        "title": "Doubling on the e-file",
        "text": "Black places the rooks on the e-file, ready to open the position with f5 at the right moment.",
        "fen": "2r1r1k1/1bqn1pbp/pp1pp1p1/6P1/Pn2PP2/1NN1B2R/1PP2QBP/5R1K b - - 7 23",
        "line": [
          "Re7",
          "Kg1",
          "Rce8",
          "Rd1"
        ]
      },
      {
        "kind": "guided",
        "title": "The central break",
        "text": "Black to move. White has used the g-pawn. Break in the center.",
        "fen": "4r1k1/1bqnrpbp/pp1pp1p1/6P1/Pn2PP2/1NN1B2R/1PP2QBP/3R2K1 b - - 11 25",
        "solution": "f5",
        "then": [
          "gxf6",
          "Nxf6"
        ],
        "offPlan": "Playable, but this is the moment of the f5 break."
      },
      {
        "kind": "explain",
        "title": "White grabs a pawn",
        "text": "White wins the pawn on b6, but loses time. The bishops and rooks have been moved around, and Black opens the kingside with the pawn on g5, leaving White's king exposed.",
        "fen": "4r1k1/1bq1r1bp/pp1ppnp1/8/Pn2PP2/1NN1B1R1/1PP2QBP/3R2K1 b - - 1 27",
        "line": [
          "Rf7",
          "Bxb6",
          "Qb8",
          "Be3",
          "Nh5",
          "Rg4",
          "Nf6",
          "Rh4",
          "g5",
          "fxg5"
        ]
      },
      {
        "kind": "guided",
        "title": "Trade the bishop",
        "text": "Black to move. The knight can come to g4 to trade the strong bishop.",
        "fen": "1q2r1k1/1b3rbp/p2ppn2/6P1/Pn2P2R/1NN1B3/1PP2QBP/3R2K1 b - - 0 32",
        "solution": "Ng4",
        "then": [
          "Qd2",
          "Nxe3"
        ],
        "offPlan": "Playable, but the idea is to trade the bishop on e3 with the knight from g4."
      },
      {
        "kind": "explain",
        "title": "The collapse",
        "text": "White grabs pawns with the queen and rook, but Black's rooks take the knight on b3 and the pawn on b2, the queen checks on a7, and the bishop takes on g2 with check. The final knight move uncovers the rook on b2 with check, and Black wins.",
        "fen": "1q2r1k1/1b3rbp/p2pp3/6P1/Pn2P2R/1NN1Q3/1PP3BP/3R2K1 b - - 0 34",
        "line": [
          "Nxc2",
          "Qb6",
          "Ba8",
          "Rxd6",
          "Rb7",
          "Qxa6",
          "Rxb3",
          "Rxe6",
          "Rxb2",
          "Qc4",
          "Kh8",
          "e5",
          "Qa7+",
          "Kh1",
          "Bxg2+",
          "Kxg2",
          "Nd4+"
        ]
      },
      {
        "kind": "choice",
        "text": "Black to move. Both rooks are lined up on the e-file. What is the plan?",
        "fen": "2r3k1/1bqnrpbp/pp1pp1p1/6P1/Pn2PP2/1NN1B2R/1PP2QBP/5RK1 b - - 9 24",
        "options": [
          "Break with the f-pawn to open the center while White's pieces are tied to the kingside",
          "Push the queenside pawns to attack at once",
          "Trade queens and play a quiet endgame"
        ],
        "correct": 0,
        "why": "In the Sicilian, Black needs counterplay. The f5 break strikes at the center when White's pawns have run forward, and the rooks on the e-file are ready to join."
      }
    ],
    "remember": [
      "In the Najdorf, make a solid setup first, then strike with a pawn break.",
      "When White storms with g4-g5, the center is usually the target.",
      "A wait-and-see game punishes pawn grabs far from the king."
    ]
  },
  {
    "id": "model-adv-vsD4-nimzoqid",
    "level": "advanced",
    "title": "Model game: Spassky vs Karpov, 1979",
    "tagline": "Control e4 with the bishop on b7, trade White's active bishop, and let the central pawns break through.",
    "themes": [],
    "weaknessIds": [],
    "family": "Nimzo-Indian Defense",
    "steps": [
      {
        "kind": "explain",
        "title": "The Queen's Indian",
        "text": "Black to move. This game was played in Montreal in 1979. Black avoids the Nimzo pin and plays the Queen's Indian: b6 and a bishop on b7, which will watch the e4 square. White develops the bishop to f4, an active but slightly early move.",
        "fen": "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq - 0 1",
        "line": [
          "Nf6",
          "c4",
          "e6",
          "Nf3",
          "b6",
          "Bf4"
        ]
      },
      {
        "kind": "guided",
        "title": "Fianchetto the bishop",
        "text": "Black to move. The bishop goes to b7 to control e4.",
        "fen": "rnbqkb1r/p1pp1ppp/1p2pn2/8/2PP1B2/5N2/PP2PPPP/RN1QKB1R b KQkq - 1 4",
        "solution": "Bb7",
        "then": [
          "e3",
          "Be7"
        ],
        "offPlan": "Playable, but the Queen's Indian idea is the bishop on b7 to control e4."
      },
      {
        "kind": "explain",
        "title": "Challenge the bishop",
        "text": "Black hits the bishop with the knight from h5 and, after the bishop retreats, builds a tight setup with d6, the knight on d7 and g6. White's pieces stand fine, but Black's setup is very solid.",
        "fen": "rn1qk2r/pbppbppp/1p2pn2/8/2PP1B2/2N1PN2/PP3PPP/R2QKB1R b KQkq - 2 6",
        "line": [
          "Nh5",
          "Bg3",
          "d6",
          "Bd3",
          "Nd7",
          "O-O",
          "g6",
          "h3"
        ]
      },
      {
        "kind": "guided",
        "title": "Trade the bishop",
        "text": "Black to move. The white bishop on g3 is a strong piece. Trade it.",
        "fen": "r2qk2r/pbpnbp1p/1p1pp1p1/7n/2PP4/2NBPNBP/PP3PP1/R2Q1RK1 b kq - 0 10",
        "solution": "Nxg3",
        "then": [
          "fxg3",
          "O-O"
        ],
        "offPlan": "Playable, but the plan is to trade White's strong bishop on g3 with the knight."
      },
      {
        "kind": "explain",
        "title": "Waiting",
        "text": "White shifts his rooks to the f-file and moves the king to h2. Black's bishop goes to f6 and back to g7, and Black calmly prepares the central pawn moves. Nothing happens on the board, but Black's plan is clear.",
        "fen": "r2q1rk1/pbpnbp1p/1p1pp1p1/8/2PP4/2NBPNPP/PP4P1/2RQ1RK1 b - - 2 12",
        "line": [
          "Bf6",
          "Rc2",
          "Bg7",
          "Rcf2",
          "Qe7",
          "Kh2",
          "a6",
          "Qe2",
          "Rae8",
          "Bb1"
        ]
      },
      {
        "kind": "guided",
        "title": "Prepare f5",
        "text": "Black to move. Black wants to push the f-pawn. First, prepare it with a pawn move.",
        "fen": "4rrk1/1bpnqpbp/pp1pp1p1/8/2PP4/2N1PNPP/PP2QRPK/1B3R2 b - - 3 17",
        "solution": "c6",
        "then": [
          "a3",
          "f5"
        ],
        "offPlan": "Playable, but the idea is to prepare the f5 push with a pawn on c6."
      },
      {
        "kind": "explain",
        "title": "The center opens",
        "text": "Black pushes the f-pawn and then the c-pawn. White opens the center with the e-pawn, the queens come off and Black's bishop on g7 is the best piece on the board.",
        "fen": "4rrk1/1b1nq1bp/ppppp1p1/5p2/2PPP3/P1N2NPP/1P2QRPK/1B3R2 b - - 0 19",
        "line": [
          "c5",
          "exf5",
          "exf5",
          "Qxe7",
          "Rxe7",
          "dxc5",
          "bxc5",
          "Rd1"
        ]
      },
      {
        "kind": "guided",
        "title": "Double the pawns",
        "text": "Black to move. Take the knight on c3 and give White doubled pawns.",
        "fen": "5rk1/1b1nr1bp/p2p2p1/2p2p2/2P5/P1N2NPP/1P3RPK/1B1R4 b - - 1 23",
        "solution": "Bxc3",
        "then": [
          "bxc3",
          "Rf6"
        ],
        "offPlan": "Playable, but the plan is to take the knight and double White's pawns."
      },
      {
        "kind": "explain",
        "title": "Doubled pawns",
        "text": "The black bishop takes the knight on c3 and White has doubled c-pawns. Black's rook invades on e3. White wins the pawn on d6, but its rook is driven back and Black's pieces become very active.",
        "fen": "6k1/1b1nr2p/p2p1rp1/2p2p2/2P5/P1P2NPP/3R2PK/1B1R4 b - - 2 25",
        "line": [
          "Re3",
          "Ng1",
          "Kf7",
          "Rxd6",
          "Rxd6",
          "Rxd6",
          "Ke7",
          "Rd3"
        ]
      },
      {
        "kind": "guided",
        "title": "Invade",
        "text": "Black to move. The rook can invade the first rank.",
        "fen": "8/1b1nk2p/p5p1/2p2p2/2P5/P1PRr1PP/6PK/1B4N1 b - - 2 29",
        "solution": "Re1",
        "then": [
          "Ba2",
          "Rc1"
        ],
        "offPlan": "Playable, but the plan is to invade with the rook on the first rank."
      },
      {
        "kind": "explain",
        "title": "The c-pawns fall",
        "text": "Black trades the bishop for the knight, and the other knight wins the pawn on c4. The rook takes the pawn on c3 as well, and Black's passed c-pawns decide the game.",
        "fen": "8/1b1nk2p/p5p1/2p2p2/2P5/P1PR1NPP/B5PK/2r5 b - - 6 31",
        "line": [
          "Bxf3",
          "Rxf3",
          "Ne5",
          "Re3",
          "Kf6",
          "Bb3",
          "a5",
          "Ba4",
          "Nxc4",
          "Re8",
          "Rxc3",
          "Rc8",
          "Ne3",
          "Bb5",
          "c4",
          "Kg1",
          "Rc2",
          "Bc6",
          "c3",
          "Bf3",
          "g5",
          "g4",
          "f4"
        ]
      },
      {
        "kind": "choice",
        "text": "Black to move. White has castled and the bishop on g3 is eyeing the center. What is Black's aim?",
        "fen": "r2qk2r/pbpnbppp/1p1pp3/7n/2PP4/2NBPNB1/PP3PPP/R2Q1RK1 b kq - 3 9",
        "options": [
          "Control e4 and trade White's active bishop",
          "Play for a big center with e5",
          "Attack with the h-pawn"
        ],
        "correct": 0,
        "why": "In the Queen's Indian, Black does not fight with pawns in the center but controls e4 with pieces. Trading White's good bishop, and then using the f5 break, is the natural plan."
      }
    ],
    "remember": [
      "Control e4 with the bishop on b7.",
      "Trade White's active bishop.",
      "Break with ...f5 or ...c5 when the time is right."
    ]
  },
  {
    "id": "model-adv-vsD4-kid",
    "level": "advanced",
    "title": "Model game: Beliavsky vs Kasparov, 1983",
    "tagline": "Let White take a pawn, develop with tempo, and break open the center for a decisive attack.",
    "themes": [],
    "weaknessIds": [],
    "family": "King's Indian Defense",
    "steps": [
      {
        "kind": "explain",
        "title": "King's Indian, Samisch",
        "text": "Black to move. The King's Indian lets White take the center and plans to attack it from the side. This game was played at the Candidates quarterfinal in Moscow, 1983. White plays the Samisch, supporting e4 with f3.",
        "fen": "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq - 0 1",
        "line": [
          "Nf6",
          "c4",
          "g6",
          "Nc3",
          "Bg7",
          "e4",
          "d6",
          "f3"
        ]
      },
      {
        "kind": "guided",
        "title": "Castle and wait",
        "text": "Black to move. White has built a big center. Castle first.",
        "fen": "rnbqk2r/ppp1ppbp/3p1np1/8/2PPP3/2N2P2/PP4PP/R1BQKBNR b KQkq - 0 5",
        "solution": "O-O",
        "then": [
          "Be3",
          "a6"
        ],
        "offPlan": "Playable, but the plan is to castle first and prepare the central break."
      },
      {
        "kind": "explain",
        "title": "Strike at the center",
        "text": "Black hits the center at once with c5, the standard counter in the King's Indian. After the pawn trades White's bishop takes the pawn on c5, so Black is a pawn down, but White's pieces are not yet developed.",
        "fen": "rnbq1rk1/1pp1ppbp/p2p1np1/8/2PPP3/2NBBP2/PP4PP/R2QK1NR b KQ - 1 7",
        "line": [
          "c5",
          "dxc5",
          "dxc5",
          "Bxc5"
        ]
      },
      {
        "kind": "guided",
        "title": "Develop with tempo",
        "text": "Black to move. White's bishop is out on c5. Develop with a threat.",
        "fen": "rnbq1rk1/1p2ppbp/p4np1/2B5/2P1P3/2NB1P2/PP4PP/R2QK1NR b KQ - 0 9",
        "solution": "Nc6",
        "then": [
          "Nge2",
          "Nd7"
        ],
        "offPlan": "Playable, but the idea is to develop with a threat on the white bishop."
      },
      {
        "kind": "explain",
        "title": "Active pieces",
        "text": "Black's knights jump forward: the knight lands on e5 with a tempo, the bishop heads for h6 and White's knight retreats to c1. White's other knight lands on d5, and Black has a plan to deal with it.",
        "fen": "r1bq1rk1/1p1nppbp/p1n3p1/8/2P1P3/2NB1P2/PP2NBPP/R2QK2R b KQ - 4 11",
        "line": [
          "Nde5",
          "Nc1",
          "Bh6",
          "Nd5"
        ]
      },
      {
        "kind": "guided",
        "title": "Open the position",
        "text": "Black to move. The white knight on d5 is strong. Challenge it with a pawn move.",
        "fen": "r1bq1rk1/1p2pp1p/p1n3pb/3Nn3/2P1P3/3B1P2/PP3BPP/R1NQK2R b KQ - 8 13",
        "solution": "e6",
        "then": [
          "Bb6",
          "Qg5"
        ],
        "offPlan": "Playable, but the plan is to kick the knight on d5 with e6."
      },
      {
        "kind": "explain",
        "title": "A bold knight capture",
        "text": "White castles and Black takes the knight on d5. The queen is chased by f4 to h4, and White takes the knight on e5, so the material is level again, but the white king is exposed.",
        "fen": "r1b2rk1/1p3p1p/pBn1p1pb/3Nn1q1/2P1P3/3B1P2/PP4PP/R1NQ1RK1 b - - 3 15",
        "line": [
          "exd5",
          "f4",
          "Qh4",
          "fxe5"
        ]
      },
      {
        "kind": "guided",
        "title": "Cut off the bishop",
        "text": "Black to move. The pawn on d4 takes space and cuts off the white pieces.",
        "fen": "r1b2rk1/1p3p1p/pBn3pb/3pP3/2P1P2q/3B4/PP4PP/R1NQ1RK1 b - - 0 17",
        "solution": "d4",
        "then": [
          "Ne2",
          "Be3+"
        ],
        "offPlan": "Playable, but the plan is to cut off the white pieces with d4."
      },
      {
        "kind": "explain",
        "title": "The pieces dominate",
        "text": "After the exchanges on e5, the black pieces are dominant: the bishop on e3 and the pawn on d4 cut White's position in half, and the queen takes the strong central post. White offers a queen trade.",
        "fen": "r1b2rk1/1p3p1p/pBn3p1/4P3/2PpP2q/3Bb3/PP2N1PP/R2Q1R1K b - - 3 19",
        "line": [
          "Nxe5",
          "Bc7",
          "Qe7",
          "Bxe5",
          "Qxe5",
          "Qe1",
          "Bd7",
          "Qg3",
          "Rae8",
          "Nf4",
          "Bc6",
          "Nd5"
        ]
      },
      {
        "kind": "guided",
        "title": "Trade queens",
        "text": "Black to move. Black has a better endgame. Trade queens.",
        "fen": "4rrk1/1p3p1p/p1b3p1/3Nq3/2PpP3/3Bb1Q1/PP4PP/R4R1K b - - 7 25",
        "solution": "Qxg3",
        "then": [
          "hxg3",
          "Re5"
        ],
        "offPlan": "Playable, but the plan is to trade queens and use the better endgame."
      },
      {
        "kind": "explain",
        "title": "Breaking through",
        "text": "Black pushes the pawns on the right, opens the h-file and picks up material. The passed pawn on e3 and the connected pieces are decisive in the end.",
        "fen": "5rk1/1p3p1p/p1b3p1/3Nr3/2PpP1P1/3Bb3/PP4P1/R4R1K b - - 0 27",
        "line": [
          "h5",
          "Nf6+",
          "Kg7",
          "gxh5",
          "Rh8",
          "g3",
          "Rexh5+",
          "Nxh5+",
          "Rxh5+",
          "Kg2",
          "f5",
          "Rae1",
          "fxe4",
          "Bb1",
          "Rc5",
          "b3",
          "b5",
          "Rxe3",
          "dxe3",
          "Re1",
          "bxc4",
          "bxc4",
          "Rxc4"
        ]
      },
      {
        "kind": "choice",
        "text": "Black to move. White has taken a pawn and the knight sits on c1. What is the plan?",
        "fen": "r1bq1rk1/1p2ppbp/p1n3p1/4n3/2P1P3/2NB1P2/PP3BPP/R1NQK2R b KQ - 6 12",
        "options": [
          "Use the pieces actively and attack the white center before White consolidates",
          "Win the pawn back at once",
          "Play passively and hope for a draw"
        ],
        "correct": 0,
        "why": "In the King's Indian, activity is worth more than a pawn. Black's pieces get strong posts and the open lines lead to an attack on the center."
      }
    ],
    "remember": [
      "Strike the center with c5 or e5 at the right moment.",
      "A pawn is cheap if your pieces get active.",
      "Open the position when White's king and pieces are behind."
    ]
  }
];
