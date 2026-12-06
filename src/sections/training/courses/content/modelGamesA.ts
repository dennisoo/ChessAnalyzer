import type { Lesson } from "../types";

// Model games as stories for the coach repertoire (part A). Ids: "model-<choiceId>". Game scores are facts, all text our own.
// Format: explain chapters with `line` (Back/Next) + guided key moments (the user plays the winner's move).
export const MODEL_GAMES_A: Lesson[] = [
  {
    "id": "model-beg-white-italian",
    "level": "beginner",
    "title": "Model game: Kramnik vs Carlsen, 2017",
    "tagline": "A quiet Italian setup, the d4 break, and a sacrifice that tears open the king.",
    "themes": [],
    "weaknessIds": [],
    "family": "Italian Game",
    "steps": [
      {
        "kind": "explain",
        "title": "The quiet Italian",
        "text": "White to move. Kramnik builds the slow Italian: the bishop on c4, the pawns on c3 and d3, no early d4. Black copies with Bc5 and d6. Nothing is decided in the center yet, and that is the point. White first brings every piece to a good square.",
        "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
        "line": [
          "e4",
          "e5",
          "Nf3",
          "Nc6",
          "Bc4",
          "Bc5",
          "c3",
          "Nf6",
          "d3",
          "d6"
        ]
      },
      {
        "kind": "explain",
        "title": "Castle and wait",
        "text": "White to move. White castles and puts the rook on e1 behind the e4 pawn. Black answers with a6 and the bishop to a7, out of the way of a later d4. Nothing is hanging. This phase is about patience and good squares.",
        "fen": "r1bqk2r/ppp2ppp/2np1n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQK2R w KQkq - 0 6",
        "line": [
          "O-O",
          "a6",
          "Re1",
          "Ba7"
        ]
      },
      {
        "kind": "guided",
        "title": "Take b5 away",
        "text": "White to move. Black's bishop sits on a7 and ...b5 would gain space. A rook-pawn move stops that for good. Play it.",
        "fen": "r1bqk2r/bpp2ppp/p1np1n2/4p3/2B1P3/2PP1N2/PP3PPP/RNBQR1K1 w kq - 2 8",
        "solution": "a4",
        "then": [
          "O-O",
          "h3"
        ],
        "also": [
          "Nbd2",
          "h3"
        ],
        "offPlan": "Playable, but in the game White first took b5 away with a4, a useful waiting move."
      },
      {
        "kind": "guided",
        "title": "The central break",
        "text": "White to move. White is fully developed, the king is safe and the rook backs up e4. Now open the center with the pawn move this whole setup was built for.",
        "fen": "r1bq1rk1/bpp1nppp/p2p1n2/4p3/P1B1P3/2PP1N1P/1P3PP1/RNBQR1K1 w - - 1 10",
        "solution": "d4",
        "then": [
          "Ng6",
          "Nbd2"
        ],
        "also": [
          "Nbd2"
        ],
        "offPlan": "Playable, but in the game White struck at once in the center: everything was ready for d4."
      },
      {
        "kind": "explain",
        "title": "The knight tour and the clamp",
        "text": "White to move. White trades on d4, plays d5 and gains space. The b1 knight travels via f1 toward g3. Black opens the a-file with ...b5 and the rooks come under pressure. Notice that every white piece ends up pointing at the kingside.",
        "fen": "r1bq1rk1/bp3ppp/p1pp1nn1/4p3/P1BPP3/2P2N1P/1P1N1PP1/R1BQR1K1 w - - 0 12",
        "line": [
          "Bd3",
          "Re8",
          "Bc2",
          "h6",
          "Nf1",
          "exd4",
          "cxd4",
          "c5",
          "d5",
          "b5",
          "axb5",
          "axb5"
        ]
      },
      {
        "kind": "guided",
        "title": "Finish the tour",
        "text": "White to move. The knight stands on f1. One more hop puts it on its best square, where it eyes f5 and h5. Play it.",
        "fen": "r1bqr1k1/b4pp1/3p1nnp/1ppP4/4P3/5N1P/1PB2PP1/R1BQRNK1 w - - 0 18",
        "solution": "Ng3",
        "then": [
          "Bd7",
          "Be3"
        ],
        "also": [
          "Be3"
        ],
        "offPlan": "Playable, but in the game White finished the knight tour: look at g3."
      },
      {
        "kind": "explain",
        "title": "Rooks off, queen to the long diagonal",
        "text": "White to move. White trades the a-rooks, then breaks on the queenside with a pawn lever. The queen goes back to a1 and watches the long diagonal toward f6 and the black king. Black's pieces are tied to defense.",
        "fen": "r2qr1k1/3b1pp1/1b1p1nnp/1ppP4/4P3/4BNNP/1PB2PP1/R2QR1K1 w - - 4 20",
        "line": [
          "Rxa8",
          "Qxa8",
          "b4",
          "Qa7",
          "Qa1",
          "Qc7"
        ]
      },
      {
        "kind": "guided",
        "title": "Open the king",
        "text": "White to move. The queen eyes f6 and the bishop on e3 eyes h6. Black's king has fewer defenders than it looks. Find the capture that cracks the pawn cover.",
        "fen": "4r1k1/2qb1pp1/1b1p1nnp/1ppP4/1P2P3/4BNNP/2B2PP1/Q3R1K1 w - - 3 23",
        "solution": "Bxh6",
        "then": [
          "cxb4",
          "Bxg7"
        ],
        "offPlan": "Playable, but in the game White opened the king at once: the bishop takes the pawn on h6."
      },
      {
        "kind": "explain",
        "title": "Reaping the reward",
        "text": "White to move. The queen takes the knight on f6. Black checks on f2, but the white king steps to h2 and is safe. White collects another pawn, and the pawn on d5 is a strong passer. Black has counterplay, but White's king is safer and the pieces are more active.",
        "fen": "4r1k1/3b1pB1/1b1p1nn1/1p1P4/1p2P3/5NNP/2q2PP1/Q3R1K1 w - - 0 25",
        "line": [
          "Qxf6",
          "Qxf2+",
          "Kh2",
          "Bd8",
          "Qxd6",
          "Nh4"
        ]
      },
      {
        "kind": "choice",
        "text": "White to move. Black's knight has just gone to e7 and all the pieces are developed. What is White's plan?",
        "fen": "r1bq1rk1/bpp1nppp/p2p1n2/4p3/P1B1P3/2PP1N1P/1P3PP1/RNBQR1K1 w - - 1 10",
        "options": [
          "Open the center with d4, now that every piece is ready",
          "Push the h-pawn to attack the king at once",
          "Give up the bishop pair on f7 for a pawn"
        ],
        "correct": 0,
        "why": "The Italian setup is slow on purpose. When Black has no good way to punish d4, the break gains space and gives the pieces open lines. Attacking the king with pawns first would leave the center unprepared."
      }
    ],
    "remember": [
      "Build the quiet Italian first: c3, d3, Re1 and a4 before any break.",
      "Play d4 when every piece is ready, then use the extra space.",
      "A sacrifice works when it opens the king in front of your well-placed pieces."
    ]
  },
  {
    "id": "model-beg-vsE4-caro",
    "level": "beginner",
    "title": "Model game: Ivanchuk vs Kortschnoj, 1993",
    "tagline": "Let White storm the kingside, then hit back where White's king lives.",
    "themes": [],
    "weaknessIds": [],
    "family": "Caro-Kann Defense",
    "steps": [
      {
        "kind": "explain",
        "title": "The classical setup",
        "text": "Black to move. Black takes on e4, the knight recaptures and the bishop comes to f5 before ...e6 closes the pawn chain. White's knight kicks the bishop from g3. The bishop is the reason for this line, so it must stay alive.",
        "fen": "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1",
        "line": [
          "c6",
          "d4",
          "d5",
          "Nc3",
          "dxe4",
          "Nxe4",
          "Bf5",
          "Ng3"
        ]
      },
      {
        "kind": "explain",
        "title": "White's h-pawn",
        "text": "Black to move. White pushes the h-pawn to harass the bishop. This is the sharp side of the line. Black stays calm: nothing is hanging and the bishop has a safe retreat.",
        "fen": "rn1qkbnr/pp2pppp/2p5/5b2/3P4/6N1/PPP2PPP/R1BQKBNR b KQkq - 2 5",
        "line": [
          "Bg6",
          "Nf3",
          "Nd7",
          "h4",
          "h6",
          "h5"
        ]
      },
      {
        "kind": "guided",
        "title": "Keep the bishop",
        "text": "Black to move. The bishop on g6 is attacked by a pawn. It must keep its place on the good diagonal. Which square is safe?",
        "fen": "r2qkbnr/pp1nppp1/2p3bp/7P/3P4/5NN1/PPP2PP1/R1BQKB1R b KQkq - 0 8",
        "solution": "Bh7",
        "then": [
          "Bd3",
          "Bxd3"
        ],
        "offPlan": "Playable, but in the game Black kept the bishop alive with a retreat to h7, then traded it off."
      },
      {
        "kind": "explain",
        "title": "Develop and prepare",
        "text": "Black to move. After the trade Black develops with ...Ngf6, ...e6 and ...Be7. White castles long and pushes c4. Both kings will sit on the queenside, but the plans differ: White's pawns head for the kingside, Black will strike at the white king.",
        "fen": "r2qkbnr/pp1nppp1/2p4p/7P/3P4/3Q1NN1/PPP2PP1/R1B1K2R b KQkq - 0 10",
        "line": [
          "Ngf6",
          "Bf4",
          "e6",
          "O-O-O",
          "Be7",
          "c4"
        ]
      },
      {
        "kind": "guided",
        "title": "Counter on the queenside",
        "text": "Black to move. White's king sits on the queenside. Start the counterattack with a pawn move at the white king's side of the board.",
        "fen": "r2qk2r/pp1nbpp1/2p1pn1p/7P/2PP1B2/3Q1NN1/PP3PP1/2KR3R b kq - 0 13",
        "solution": "b5",
        "then": [
          "c5",
          "a5"
        ],
        "offPlan": "Playable, but in the game Black counterattacked at once with a pawn push against the white king."
      },
      {
        "kind": "guided",
        "title": "Keep pushing",
        "text": "Black to move. White's pawn on c5 blocks the b-pawn, but the a-pawn can come. Keep the pawns rolling toward the white king.",
        "fen": "r2qk2r/3nbpp1/2p1pn1p/ppP4P/3P1B2/3Q1N2/PP3PP1/2KR1N1R b kq - 1 15",
        "solution": "a4",
        "then": [
          "Ne3",
          "Qa5"
        ],
        "offPlan": "Playable, but in the game Black kept pushing the a-pawn to cramp the white knight."
      },
      {
        "kind": "explain",
        "title": "Castle long and race",
        "text": "Black to move. Black castles long and the king steps to b7. White has lined up the rooks on the g- and h-files. It is a race, and Black's pawns are closer to their target.",
        "fen": "r3k2r/3nbpp1/2p1pn1p/qpP4P/p2P1BP1/3QNN2/PP3P2/2KR3R b kq - 0 17",
        "line": [
          "O-O-O",
          "Kb1",
          "Kb7",
          "Qc2",
          "Rhe8",
          "Rdg1"
        ]
      },
      {
        "kind": "guided",
        "title": "Open the file",
        "text": "Black to move. The a-pawn stands on a4. A pawn push to a3 opens a file next to the white king. Which move?",
        "fen": "3rr3/1k1nbpp1/2p1pn1p/qpP4P/p2P1BP1/4NN2/PPQ2P2/1K4RR b - - 6 20",
        "solution": "a3",
        "then": [
          "g5",
          "hxg5"
        ],
        "offPlan": "Playable, but in the game Black pushed the pawn on to a3 to tear open the white king."
      },
      {
        "kind": "explain",
        "title": "Both attacks arrive",
        "text": "Black to move. White wins pawns on f7 and g7, but Black's pieces are closer to the king. The bishop takes the rook on g7 and the white king has no pawn cover. White's rook check on c6 is not enough to stop the attack.",
        "fen": "3rr3/1k1nbpp1/2p1pn2/qpP3NP/3P1B2/p3N3/PPQ2P2/1K4RR b - - 0 22",
        "line": [
          "axb2",
          "Nxf7",
          "Ra8",
          "Qxb2",
          "Ne4",
          "Rxg7",
          "Kc8",
          "Rc1",
          "Bf6",
          "Nd6+",
          "Nxd6",
          "cxd6",
          "Bxg7",
          "Rxc6+",
          "Kb8",
          "h6"
        ]
      },
      {
        "kind": "guided",
        "title": "Strike at the king",
        "text": "Black to move. White's h-pawn runs, but the white king is bare. Take a central pawn with the bishop so the queen can check next.",
        "fen": "rk2r3/3n2b1/2RPp2P/qp6/3P1B2/4N3/PQ3P2/1K6 b - - 0 30",
        "solution": "Bxd4",
        "then": [
          "Qxd4",
          "Qxa2+"
        ],
        "offPlan": "Playable, but in the game Black took on d4 with the bishop so that the queen could check."
      },
      {
        "kind": "choice",
        "text": "Black to move. White attacks with the h-pawn and g-pawn on the kingside. What is the best plan?",
        "fen": "r2qk2r/pp1nbpp1/2p1pn1p/7P/2PP1B2/3Q1NN1/PP3PP1/2KR3R b kq - 0 13",
        "options": [
          "Defend passively with every piece on the kingside",
          "Counterattack on the queenside against the white king",
          "Trade queens as soon as possible and head for an endgame"
        ],
        "correct": 1,
        "why": "White's king stands on the queenside, so pawn moves there open lines against it. Passive defense loses the race. Counterattack is Black's faster and safer plan."
      }
    ],
    "remember": [
      "Bring the light-squared bishop out before ...e6, and keep it alive.",
      "If White pushes the h-pawn, stay calm: your pawn center holds.",
      "Counterattack on the wing where the white king stands: ...b5, ...a5-a4, ...a3."
    ]
  },
  {
    "id": "model-beg-vsE4-e5",
    "level": "beginner",
    "title": "Model game: Timman vs Karpov, 1984",
    "tagline": "Meet the Scotch with ...Nf6, hit the pawn on e5 and keep the white king in the center.",
    "themes": [],
    "weaknessIds": [],
    "family": "Italian Game",
    "steps": [
      {
        "kind": "explain",
        "title": "The Scotch, Black's way",
        "text": "Black to move. White opens the center at once. Black takes the pawn, develops the knight to f6 and lets White trade on c6, recapturing with the b-pawn. White then pushes the pawn to e5, attacking the knight. Black's pieces are fine, but the knight needs an answer.",
        "fen": "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1",
        "line": [
          "e5",
          "Nf3",
          "Nc6",
          "d4",
          "exd4",
          "Nxd4",
          "Nf6",
          "Nxc6",
          "bxc6",
          "e5"
        ]
      },
      {
        "kind": "guided",
        "title": "Hit the pawn",
        "text": "Black to move. The knight on f6 is attacked by a pawn. One queen move hits the pawn on e5 and prepares to hop the knight away with tempo. Find it.",
        "fen": "r1bqkb1r/p1pp1ppp/2p2n2/4P3/8/8/PPP2PPP/RNBQKB1R b KQkq - 0 6",
        "solution": "Qe7",
        "then": [
          "Qe2",
          "Nd5"
        ],
        "offPlan": "Playable, but in the game Black hit the pawn on e5 with the queen: look at e7."
      },
      {
        "kind": "guided",
        "title": "The bishop to a6",
        "text": "Black to move. White has pushed c4 to chase the knight, but the queen on e2 is now on the same diagonal as that pawn. Find the bishop move that pins the pawn to its queen.",
        "fen": "r1b1kb1r/p1ppqppp/2p5/3nP3/2P5/8/PP2QPPP/RNB1KB1R b KQkq - 0 8",
        "solution": "Ba6",
        "then": [
          "Qe4",
          "Nb6"
        ],
        "offPlan": "Playable, but in the game Black pinned the pawn on c4 against the queen with a bishop move to a6."
      },
      {
        "kind": "explain",
        "title": "Castle long, win the bishop trade",
        "text": "Black to move. Black castles long, and the rook comes to the open d-file. White pushes the pawn to c5 to chase the knight, but Black first takes the bishop on f1. The bishop then returns to a6 and watches f1, so White can never castle. White has won a pawn on a7, but it is only a target, and the king is stuck in the middle.",
        "fen": "r3kb1r/p1ppqppp/bnp5/4P3/2P1Q3/8/PP1N1PPP/R1B1KB1R b KQkq - 4 10",
        "line": [
          "O-O-O",
          "c5",
          "Bxf1",
          "cxb6",
          "Ba6",
          "bxa7"
        ]
      },
      {
        "kind": "guided",
        "title": "The king steps up",
        "text": "Black to move. The pawn on a7 stands next to Black's king and cannot go further. Step the king to a square that attacks it and frees the rook.",
        "fen": "2kr1b1r/P1ppqppp/b1p5/4P3/4Q3/8/PP1N1PPP/R1B1K2R b KQ - 0 13",
        "solution": "Kb7",
        "then": [
          "Nb3",
          "f6"
        ],
        "offPlan": "Playable, but in the game Black stepped the king to b7, attacking the pawn and clearing the back rank."
      },
      {
        "kind": "explain",
        "title": "Open the f-file",
        "text": "Black to move. Black breaks in the center with the f-pawn, takes on e5 and puts the rook on e8, aiming at the pawn. White develops the bishop to f4, but the king is still in the center and has no shelter.",
        "fen": "3r1b1r/Pkppq1pp/b1p2p2/4P3/4QP2/1N6/PP4PP/R1B1K2R b KQ - 0 15",
        "line": [
          "fxe5",
          "fxe5",
          "Re8",
          "Bf4"
        ]
      },
      {
        "kind": "guided",
        "title": "A tempo check",
        "text": "Black to move. White's bishop on f4 guards e5 but leaves g3 weak. Give a check that gains a tempo and drives a pawn forward.",
        "fen": "4rb1r/Pkppq1pp/b1p5/4P3/4QB2/1N6/PP4PP/R3K2R b KQ - 2 17",
        "solution": "Qh4+",
        "then": [
          "g3",
          "Qh5"
        ],
        "offPlan": "Playable, but in the game Black checked from the queen first, and the pawn had to block on g3."
      },
      {
        "kind": "explain",
        "title": "Pull the king away, open the center",
        "text": "Black to move. Black steps the king to a8, out of the way of any later checks. White pushes the h-pawn. Black opens the center with ...d5 and ...g5, challenging the bishop. White takes on g5, but the black pieces are ready to strike at the king.",
        "fen": "4rb1r/Pkpp2pp/b1p5/4P2q/4QB2/1N4P1/PP5P/2R1K2R b K - 2 19",
        "line": [
          "Ka8",
          "h4",
          "d5",
          "Qe3",
          "g5",
          "Bxg5"
        ]
      },
      {
        "kind": "guided",
        "title": "The deadly check",
        "text": "Black to move. The white king is still in the middle. A check with the bishop forces it to step out, and it opens the file for the rook.",
        "fen": "k3rb1r/P1p4p/b1p5/3pP1Bq/7P/1N2Q1P1/PP6/2R1K2R b K - 0 22",
        "solution": "Bb4+",
        "then": [
          "Kf2",
          "Rhf8+"
        ],
        "offPlan": "Playable, but in the game Black checked with the bishop, and the king had to walk out."
      },
      {
        "kind": "explain",
        "title": "The finish",
        "text": "Black to move. Black gives back the rook to open the king: the rook takes on e5, the queen takes back, then Black checks on f3 and f2. The white king has no safe square and the black pieces keep checking. Karpov won by attacking the king with every piece.",
        "fen": "k3rr2/P1p4p/b1p5/3pP1Bq/1b5P/1N2Q1P1/PP4K1/2R4R b - - 4 24",
        "line": [
          "Rxe5",
          "Qxe5",
          "Qf3+",
          "Kh2",
          "Qf2+"
        ]
      },
      {
        "kind": "choice",
        "text": "Black to move. White has just pushed c4, hitting the knight on d5. What is Black's best idea?",
        "fen": "r1b1kb1r/p1ppqppp/2p5/3nP3/2P5/8/PP2QPPP/RNB1KB1R b KQkq - 0 8",
        "options": [
          "Develop the bishop to a6, where it pins the pawn and keeps White from castling",
          "Retreat the knight to the edge and hope for the best",
          "Push the f-pawn at once without developing"
        ],
        "correct": 0,
        "why": "The bishop on a6 hits the pawn on c4, which cannot be taken because the queen stands behind it. It also prepares to take on f1 and keep White from castling. Karpov used the time to attack the king."
      }
    ],
    "remember": [
      "Meet 3.d4 by taking the pawn and developing the knight to f6.",
      "After the trade on c6, hit the pawn on e5 with the queen.",
      "A bishop on a6 can stop White from castling and win time."
    ]
  },
  {
    "id": "model-beg-vsD4-slav",
    "level": "beginner",
    "title": "Model game: Topalov vs Kramnik, 2006",
    "tagline": "Hold d5 with the c-pawn, get the bishop out, then punish White's big center.",
    "themes": [],
    "weaknessIds": [],
    "family": "Slav Defense",
    "steps": [
      {
        "kind": "explain",
        "title": "The Slav",
        "text": "Black to move. The c-pawn holds d5, so Black can take on c4 without losing the center. White protects the pawn with a4 and develops. The bishop on c8 is the key piece: it must get out before ...e6 closes it in.",
        "fen": "rnbqkbnr/pppppppp/8/8/3P4/8/PPP1PPPP/RNBQKBNR b KQkq - 0 1",
        "line": [
          "d5",
          "c4",
          "c6",
          "Nc3",
          "Nf6",
          "Nf3",
          "dxc4",
          "a4"
        ]
      },
      {
        "kind": "guided",
        "title": "Bishop out first",
        "text": "Black to move. White's pawn on a4 stops ...b5. Black wants the bishop out before the e-pawn closes the diagonal. Which move?",
        "fen": "rnbqkb1r/pp2pppp/2p2n2/8/P1pP4/2N2N2/1P2PPPP/R1BQKB1R b KQkq - 0 5",
        "solution": "Bf5",
        "then": [
          "e3",
          "e6"
        ],
        "also": [
          "Bg4"
        ],
        "offPlan": "Playable, but in the game Black developed the bishop first, then played ...e6: look at f5."
      },
      {
        "kind": "guided",
        "title": "Pin the knight",
        "text": "Black to move. White has taken the pawn on c4 back with the bishop. Black develops with a pin on the knight on c3 and prepares to bring the other knight out.",
        "fen": "rn1qkb1r/pp3ppp/2p1pn2/5b2/P1BP4/2N1PN2/1P3PPP/R1BQK2R b KQkq - 0 7",
        "solution": "Bb4",
        "then": [
          "O-O",
          "Nbd7"
        ],
        "offPlan": "Playable, but in the game Black pinned the knight with the bishop to b4."
      },
      {
        "kind": "explain",
        "title": "A big white center",
        "text": "Black to move. White puts the queen on e2 and plays e4 and e5, a broad center. Black tucks the bishop to g6, castles and swings the bishop to h5. The pawn on e5 attacks the knight on f6, and Black needs a plan.",
        "fen": "r2qk2r/pp1n1ppp/2p1pn2/5b2/PbBP4/2N1PN2/1P2QPPP/R1B2RK1 b kq - 4 9",
        "line": [
          "Bg6",
          "e4",
          "O-O",
          "Bd3",
          "Bh5",
          "e5"
        ]
      },
      {
        "kind": "guided",
        "title": "Challenge the center",
        "text": "Black to move. White's pawn on e5 attacks the knight on f6. Jump into the center: the knight lands on d5 and the c-pawn recaptures after the trade.",
        "fen": "r2q1rk1/pp1n1ppp/2p1pn2/4P2b/Pb1P4/2NB1N2/1P2QPPP/R1B2RK1 b - - 0 12",
        "solution": "Nd5",
        "then": [
          "Nxd5",
          "cxd5"
        ],
        "offPlan": "Playable, but in the game Black jumped to d5 and recaptured with the c-pawn."
      },
      {
        "kind": "explain",
        "title": "The bishop trade",
        "text": "Black to move. White's queen retreats and the knight jumps to g5, hitting e6 and h7. Black puts the rook on e8 and White plays f4, a huge pawn chain. Black trades the light-squared bishops: the bad bishop is gone.",
        "fen": "r2q1rk1/pp1n1ppp/4p3/3pP2b/Pb1P4/3BQN2/1P3PPP/R1B2RK1 b - - 1 14",
        "line": [
          "Bg6",
          "Ng5",
          "Re8",
          "f4",
          "Bxd3",
          "Qxd3"
        ]
      },
      {
        "kind": "guided",
        "title": "Hit the chain",
        "text": "Black to move. White's pawns on e5 and f4 grip the center. Attack them from the side with a pawn move that also fixes the pawn on e5.",
        "fen": "r2qr1k1/pp1n1ppp/4p3/3pP1N1/Pb1P1P2/3Q4/1P4PP/R1B2RK1 b - - 0 17",
        "solution": "f5",
        "then": [
          "Be3",
          "Nf8"
        ],
        "offPlan": "Playable, but in the game Black hit the chain at once with a pawn move on the f-file."
      },
      {
        "kind": "explain",
        "title": "White's pawn storm",
        "text": "Black to move. White pushes the pawn to g4. Black meets it with the rook to c8, the queen to d7 and the bishop to e7. The pieces are ready for a sharp fight, and the g-pawn is both a threat and a weakness.",
        "fen": "r2qrnk1/pp4pp/4p3/3pPpN1/Pb1P1P2/3QB3/1P4PP/R4R1K b - - 3 19",
        "line": [
          "Rc8",
          "g4",
          "Qd7",
          "Rg1",
          "Be7",
          "Nf3"
        ]
      },
      {
        "kind": "guided",
        "title": "The rook swings",
        "text": "Black to move. White's king is on h1 and the pawns have run ahead. Black's rook jumps to the fourth rank to hit the pawn on a4 and prepare to counterattack.",
        "fen": "2r1rnk1/pp1qb1pp/4p3/3pPp2/P2P1PP1/3QBN2/1P5P/R5RK b - - 4 22",
        "solution": "Rc4",
        "then": [
          "Rg2",
          "fxg4"
        ],
        "offPlan": "Playable, but in the game Black swung the rook to the fourth rank to hit the pawn on a4."
      },
      {
        "kind": "explain",
        "title": "Counterattack",
        "text": "Black to move. Black takes the pawn on a4, and White plays for the kingside. White's pawns push forward, but Black has an extra pawn and is ready to hit back at the pawn on b2.",
        "fen": "4rnk1/pp1qb1pp/4p3/3pP3/P1rP1PR1/3QBN2/1P5P/R6K b - - 0 24",
        "line": [
          "Rxa4",
          "Rag1",
          "g6",
          "h4",
          "Rb4",
          "h5"
        ]
      },
      {
        "kind": "choice",
        "text": "Black to move. White's pawn on h5 threatens to break open the kingside. What is Black's best plan?",
        "fen": "4rnk1/pp1qb2p/4p1p1/3pP2P/1r1P1PR1/3QBN2/1P6/6RK b - - 0 27",
        "options": [
          "Counterattack with the queen and the rook against the pawn on b2",
          "Pull every piece back to defend the king",
          "Trade queens immediately and play for a draw"
        ],
        "correct": 0,
        "why": "Attack is the best defense. Black's rook already stands on the fourth rank, and a queen move to b5 keeps pressure on b2 and the king. Black does best by creating threats of his own instead of passive defense."
      }
    ],
    "remember": [
      "Take on c4 and develop the bishop to f5 before ...e6.",
      "Pin the knight on c3 with ...Bb4 and castle quickly.",
      "When White builds a big center with e4 and e5, hit it with ...f5 and ...Rc4."
    ]
  },
  {
    "id": "model-beg-vsD4-stonewall",
    "level": "beginner",
    "title": "Model game: Lengyel vs Spassky, 1971",
    "tagline": "Build the Stonewall wall, hold e4 and push the f-pawn into the white king.",
    "themes": [],
    "weaknessIds": [],
    "family": "Dutch Defense",
    "steps": [
      {
        "kind": "explain",
        "title": "The wall",
        "text": "Black to move. Black builds the Stonewall: pawns on d5, e6 and f5, with the knight on f6 and the bishop on e7. White fianchettoes the bishop on g2 and castles. Black also castles. The square e4 now belongs to Black, and a knight there will be strong.",
        "fen": "rnbqkbnr/pppppppp/8/8/8/5N2/PPPPPPPP/RNBQKB1R b KQkq - 1 1",
        "line": [
          "d5",
          "d4",
          "e6",
          "c4",
          "f5",
          "g3",
          "Nf6",
          "Bg2",
          "Be7",
          "O-O",
          "O-O",
          "Qc2"
        ]
      },
      {
        "kind": "guided",
        "title": "A knight to the center",
        "text": "Black to move. White's queen is on c2. Develop the knight to the square where it hits d4 and eyes e4.",
        "fen": "rnbq1rk1/ppp1b1pp/4pn2/3p1p2/2PP4/5NP1/PPQ1PPBP/RNB2RK1 b - - 6 7",
        "solution": "Nc6",
        "then": [
          "a3",
          "a5"
        ],
        "also": [
          "Nbd7",
          "Ne4"
        ],
        "offPlan": "Playable, but in the game Black developed the knight to c6, watching d4 and the center."
      },
      {
        "kind": "explain",
        "title": "The bad bishop goes to h5",
        "text": "Black to move. The bishop on c8 is behind the pawn on e6. Black reroutes it via d7 and e8 to h5, where it pins down the knight on f3 and supports the plan on the kingside. White takes on d5 in the meantime.",
        "fen": "r1bq1rk1/1pp1b1pp/2n1pn2/p2p1p2/2PP4/PP3NP1/2Q1PPBP/RNB2RK1 b - - 0 9",
        "line": [
          "Bd7",
          "Nc3",
          "Be8",
          "cxd5"
        ]
      },
      {
        "kind": "guided",
        "title": "Recapture with the knight",
        "text": "Black to move. White has taken the pawn on d5. Recapture with the piece that lands in the center and eyes b4, c3 and f4.",
        "fen": "r2qbrk1/1pp1b1pp/2n1pn2/p2P1p2/3P4/PPN2NP1/2Q1PPBP/R1B2RK1 b - - 0 11",
        "solution": "Nxd5",
        "then": [
          "Bb2",
          "Bh5"
        ],
        "offPlan": "Playable, but in the game Black recaptured with the knight, which landed in the center."
      },
      {
        "kind": "explain",
        "title": "The queen leaves",
        "text": "Black to move. Black's queen steps to e8, bound for the kingside. White's knight jumps to c5, hitting the pawn on e6, so Black trades it off with the bishop. White recaptures with the pawn on d4.",
        "fen": "r2q1rk1/1pp1b1pp/2n1p3/p2n1p1b/N2P4/PP3NP1/1BQ1PPBP/R4RK1 b - - 3 13",
        "line": [
          "Qe8",
          "Nc5",
          "Bxc5",
          "dxc5"
        ]
      },
      {
        "kind": "guided",
        "title": "Queen to the kingside",
        "text": "Black to move. The pawn on c5 now blocks the bishop's diagonal. Bring the queen to e7, hitting the pawn on c5 and heading for the attack.",
        "fen": "r3qrk1/1pp3pp/2n1p3/p1Pn1p1b/8/PP3NP1/1BQ1PPBP/R4RK1 b - - 0 15",
        "solution": "Qe7",
        "then": [
          "Ne5",
          "f4"
        ],
        "offPlan": "Playable, but in the game Black put the queen on e7, then prepared the f-pawn push."
      },
      {
        "kind": "explain",
        "title": "Trade the knight, keep pressing",
        "text": "Black to move. White's knight is the best defender of the king. Black trades it, and the queen goes to g5. Rooks double on the f-file behind the f-pawn. White plays on the queenside, but it is a slow plan.",
        "fen": "r4rk1/1pp1q1pp/2n1p3/p1PnN2b/4Bp2/PP4P1/1BQ1PP1P/R4RK1 b - - 1 17",
        "line": [
          "Nxe5",
          "Bxe5",
          "Qg5",
          "Qb2",
          "Rf7",
          "Bg2",
          "Raf8",
          "b4",
          "axb4",
          "axb4"
        ]
      },
      {
        "kind": "guided",
        "title": "Rook to f5, then f3",
        "text": "Black to move. The pawn on f4 is ready to push on. Support it with a rook, and then crash in with the pawn: ...f3 opens the white king.",
        "fen": "5rk1/1pp2rpp/4p3/2PnB1qb/1P3p2/6P1/1Q2PPBP/R4RK1 b - - 0 22",
        "solution": "Rf5",
        "then": [
          "Bd4",
          "f3"
        ],
        "offPlan": "Playable, but in the game Black lifted the rook to f5 first, then pushed the pawn to f3."
      },
      {
        "kind": "explain",
        "title": "The attack arrives",
        "text": "Black to move. White takes the pawn on f3 and Black trades the bishops and takes back with the rook. The black queen and rook aim at the white king. White's queen is overloaded and the white king is the target.",
        "fen": "5rk1/1pp3pp/4p3/2Pn1rqb/1P1B4/5PP1/1Q3PBP/R4RK1 b - - 0 24",
        "line": [
          "Bxf3",
          "Bxf3",
          "Rxf3",
          "Qe2",
          "Qg4",
          "Qe5"
        ]
      },
      {
        "kind": "choice",
        "text": "Black to move. What is the Stonewall's main plan for Black?",
        "fen": "r3qrk1/1pp3pp/2n1p3/p1Pn1p1b/8/PP3NP1/1BQ1PPBP/R4RK1 b - - 0 15",
        "options": [
          "Push the f-pawn to f4 and f3 against the white king",
          "Trade queens and play a quiet endgame",
          "Push the e-pawn forward to open the center"
        ],
        "correct": 0,
        "why": "The Stonewall wall gives Black a firm grip on e4. The way to use it is to attack the white king with the f-pawn and the pieces behind it."
      }
    ],
    "remember": [
      "The pawns on d5, e6 and f5 give Black a firm hold on e4.",
      "Bring the bad bishop around to h5 and the queen to the kingside.",
      "Push the f-pawn to f4 and f3 when White's pieces cannot stop it."
    ]
  },
  {
    "id": "model-int-white-london",
    "level": "intermediate",
    "title": "Model game: Carlsen vs Caruana, 2017",
    "tagline": "Build the London triangle, recapture toward the kingside and break open the queenside.",
    "themes": [],
    "weaknessIds": [],
    "family": "London System",
    "steps": [
      {
        "kind": "explain",
        "title": "The London",
        "text": "White to move. Carlsen develops the bishop to f4 before closing the pawn chain with e3, and brings the knight to f3. Black meets the setup with ...c5, hitting the pawn on d4.",
        "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
        "line": [
          "d4",
          "d5",
          "Bf4",
          "Nf6",
          "e3",
          "e6",
          "Nf3",
          "c5"
        ]
      },
      {
        "kind": "guided",
        "title": "Support d4",
        "text": "White to move. Black's pawn hits d4. Support it with a pawn move and build the London triangle d4-e3-c3.",
        "fen": "rnbqkb1r/pp3ppp/4pn2/2pp4/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq - 0 5",
        "solution": "c3",
        "then": [
          "Nc6",
          "Nbd2"
        ],
        "offPlan": "Playable, but in the game White supported d4 with the c-pawn to complete the triangle."
      },
      {
        "kind": "guided",
        "title": "Keep the bishop",
        "text": "White to move. Black's bishop attacks the bishop on f4. Retreat it to the safe square where it still eyes the kingside.",
        "fen": "r1bqk2r/pp3ppp/2nbpn2/2pp4/3P1B2/2P1PN2/PP1N1PPP/R2QKB1R w KQkq - 3 7",
        "solution": "Bg3",
        "then": [
          "O-O",
          "Bb5"
        ],
        "offPlan": "Playable, but in the game White kept the bishop with a retreat to g3."
      },
      {
        "kind": "explain",
        "title": "Half-open file, space on the queenside",
        "text": "White to move. Black trades on g3 and White recaptures with the h-pawn, opening the h-file toward the king. Black's queen goes to b6, and White gains space with a4 and a5, castles and brings the bishop to e2. The pieces are placed, and the queenside is the next target.",
        "fen": "r1bq1rk1/pp3ppp/2n1pn2/1Bpp4/3P4/2P1PNb1/PP1N1PPP/R2QK2R w KQ - 0 9",
        "line": [
          "hxg3",
          "Qb6",
          "a4",
          "h6",
          "O-O",
          "Ne7",
          "Qb3",
          "Qc7",
          "a5",
          "Bd7",
          "Be2",
          "Ng6"
        ]
      },
      {
        "kind": "guided",
        "title": "Prepare the break",
        "text": "White to move. White puts the queen on a3 to make the queenside break work. After Black's pawn push, a pawn move opens lines.",
        "fen": "r4rk1/ppqb1pp1/4pnnp/P1pp4/3P4/1QP1PNP1/1P1NBPP1/R4RK1 w - - 3 15",
        "solution": "Qa3",
        "then": [
          "c4",
          "b3"
        ],
        "offPlan": "Playable, but in the game White put the queen on a3 so that the pawn break worked."
      },
      {
        "kind": "explain",
        "title": "Recapture and develop",
        "text": "White to move. White recaptures with the knight, Black puts a knight on e4 and the bishop on c6. White's rook goes to the c-file, where the action is.",
        "fen": "r4rk1/ppqb1pp1/4pnnp/P2p4/3P4/QpP1PNP1/3NBPP1/R4RK1 w - - 0 17",
        "line": [
          "Nxb3",
          "Ne4",
          "Rfc1",
          "Bc6"
        ]
      },
      {
        "kind": "guided",
        "title": "The central break",
        "text": "White to move. Everything is placed: now open the center with a pawn move that attacks d5.",
        "fen": "r4rk1/ppq2pp1/2b1p1np/P2p4/3Pn3/QNP1PNP1/4BPP1/R1R3K1 w - - 3 19",
        "solution": "c4",
        "then": [
          "dxc4",
          "Rxc4"
        ],
        "offPlan": "Playable, but in the game White broke open the center with the c-pawn."
      },
      {
        "kind": "explain",
        "title": "A knight jumps in",
        "text": "White to move. The knight jumps to c5, Black's knight drops back and White lines up a rook on c2. White brings the bishop to d3. White's pieces are all placed for the break.",
        "fen": "r2q1rk1/pp3pp1/2b1p1np/P7/2RPn3/QN2PNP1/4BPP1/R5K1 w - - 1 21",
        "line": [
          "Nc5",
          "Nd6",
          "Rc2",
          "Bd5",
          "Bd3",
          "b6"
        ]
      },
      {
        "kind": "guided",
        "title": "Open the center",
        "text": "White to move. Black has just kicked the knight on c5 with a pawn, and a bishop sits on d5. Open the center with a pawn move that hits that bishop.",
        "fen": "r2q1rk1/p4pp1/1p1np1np/P1Nb4/3P4/Q2BPNP1/2R2PP1/R5K1 w - - 0 24",
        "solution": "e4",
        "then": [
          "bxc5",
          "exd5"
        ],
        "offPlan": "Playable, but in the game White opened the center with e4, and the trade on c5 followed."
      },
      {
        "kind": "explain",
        "title": "The passed pawn",
        "text": "White to move. White takes on c5 and pushes the pawn to c6, a strong passed pawn. White's queen invades on b7 and the rook comes to b1. Black takes on a5, but White's pawn on c6 and the invading queen decide.",
        "fen": "r2q1rk1/p4pp1/3n2np/P1pp4/3P4/Q2B1NP1/2R2PP1/R5K1 w - - 0 26",
        "line": [
          "dxc5",
          "Ne4",
          "c6",
          "Qc7",
          "Qb3",
          "Rfd8",
          "Qb7",
          "Rac8",
          "Rb1",
          "Qxa5"
        ]
      },
      {
        "kind": "choice",
        "text": "White to move. Black has pushed c5, hitting the pawn on d4. How does White continue?",
        "fen": "rnbqkb1r/pp3ppp/4pn2/2pp4/3P1B2/4PN2/PPP2PPP/RN1QKB1R w KQkq - 0 5",
        "options": [
          "Support d4 with c3 and keep the triangle",
          "Take on c5 and give up the center",
          "Push the e-pawn forward at once"
        ],
        "correct": 0,
        "why": "The London answer is always the same: build the triangle d4-e3-c3 and get the pieces out. Black's c-pawn can then do nothing to the center."
      }
    ],
    "remember": [
      "Play Bf4 early, then e3, Nf3 and c3: the triangle d4-e3-c3 is solid.",
      "Keep the bishop with Bg3 and accept the half-open h-file.",
      "Break with c4 once the pieces are placed, and open the position for the better-placed army."
    ]
  },
  {
    "id": "model-int-white-open",
    "level": "intermediate",
    "title": "Model game: Kasparov vs Adams, 1999",
    "tagline": "Open the center at once, push e5 and let the active pieces do the work.",
    "themes": [],
    "weaknessIds": [],
    "family": "Scotch Game",
    "steps": [
      {
        "kind": "explain",
        "title": "The Scotch",
        "text": "White to move. Kasparov opens the center at once. After the exchanges on d4 and c6, Black has doubled c-pawns. This is the Mieses structure: the pawns are weak, but Black gets the bishop pair and open lines.",
        "fen": "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
        "line": [
          "e4",
          "e5",
          "Nf3",
          "Nc6",
          "d4",
          "exd4",
          "Nxd4",
          "Nf6",
          "Nxc6",
          "bxc6"
        ]
      },
      {
        "kind": "guided",
        "title": "Gain space with tempo",
        "text": "White to move. Black's knight on f6 is facing a pawn push that gains space and attacks it. Find the move.",
        "fen": "r1bqkb1r/p1pp1ppp/2p2n2/8/4P3/8/PPP2PPP/RNBQKB1R w KQkq - 0 6",
        "solution": "e5",
        "then": [
          "Qe7",
          "Qe2"
        ],
        "offPlan": "Playable, but in the game White gained space and hit the knight with a pawn push to e5."
      },
      {
        "kind": "guided",
        "title": "Kick the knight",
        "text": "White to move. Black's knight on d5 is annoying but not protected well. Hit it with a pawn move that takes space.",
        "fen": "r1b1kb1r/p1ppqppp/2p5/3nP3/8/8/PPP1QPPP/RNB1KB1R w KQkq - 3 8",
        "solution": "c4",
        "then": [
          "Nb6",
          "Nc3"
        ],
        "offPlan": "Playable, but in the game White kicked the knight at once with c4."
      },
      {
        "kind": "explain",
        "title": "The queen in the center",
        "text": "White to move. White's queen steps to e4, aiming at the pawn on c6 and the black kingside. Black develops the bishop to b4, pinning the knight, and the other bishop to a6, which hits the pawn on c4.",
        "fen": "r1b1kb1r/p1pp1ppp/1np1q3/4P3/2P5/2N5/PP2QPPP/R1B1KB1R w KQkq - 3 10",
        "line": [
          "Qe4",
          "Bb4",
          "Bd2",
          "Ba6"
        ]
      },
      {
        "kind": "guided",
        "title": "Defend and restrain",
        "text": "White to move. The bishop on a6 hits the pawn on c4. Protect it with a solid pawn move.",
        "fen": "r3k2r/p1pp1ppp/bnp1q3/4P3/1bP1Q3/2N5/PP1B1PPP/R3KB1R w KQkq - 7 12",
        "solution": "b3",
        "then": [
          "Bxc3",
          "Bxc3"
        ],
        "offPlan": "Playable, but in the game White supported the pawn on c4 with a pawn move to b3."
      },
      {
        "kind": "guided",
        "title": "A queen swing",
        "text": "White to move. Black has pushed d5, attacking the queen. Swing it to the fourth rank, where it eyes the pawn on c4 along the rank. Which move?",
        "fen": "r3k2r/p1p2ppp/bnp1q3/3pP3/2P1Q3/1PB5/P4PPP/R3KB1R w KQkq d6 0 14",
        "solution": "Qh4",
        "then": [
          "dxc4",
          "Be2"
        ],
        "offPlan": "Playable, but in the game White swung the queen along the fourth rank to h4."
      },
      {
        "kind": "explain",
        "title": "Piece activity over pawns",
        "text": "White to move. White's bishop goes to d4 and Black challenges it with a pawn push. White takes that pawn, Black's knight jumps to c3, White takes on c4 and Black grabs the pawn on e5 with check. The pawns have changed hands, but White's pieces stay active.",
        "fen": "r3k2r/p1p2ppp/b1p1q3/3nP3/2p4Q/1PB5/P3BPPP/R3K2R w KQkq - 2 16",
        "line": [
          "Bd4",
          "c5",
          "Bxc5",
          "Nc3",
          "Bxc4",
          "Qxe5+"
        ]
      },
      {
        "kind": "explain",
        "title": "Consolidate",
        "text": "White to move. White develops the bishop to e3, castles and trades bishops. Black castles too. White's pawn on f3 kicks the knight on e4 and the bishop retreats to f2. White's pieces are active and Black's king is under pressure.",
        "fen": "r3k2r/p1p2ppp/b7/2B1q3/2B4Q/1Pn5/P4PPP/R3K2R w KQkq - 0 19",
        "line": [
          "Be3",
          "Ne4",
          "O-O",
          "Bxc4",
          "bxc4",
          "O-O",
          "Rfe1",
          "Rfe8",
          "f3",
          "Nd6"
        ]
      },
      {
        "kind": "choice",
        "text": "White to move. Black has doubled c-pawns. What is the best way to use it?",
        "fen": "r1bqkb1r/p1pp1ppp/2p2n2/8/4P3/8/PPP2PPP/RNBQKB1R w KQkq - 0 6",
        "options": [
          "Push e5 to gain space and attack the knight",
          "Trade queens immediately",
          "Castle and wait quietly"
        ],
        "correct": 0,
        "why": "The pawn on e5 gains space and hits the knight with tempo. Black's doubled pawns will be weak in the long run, and White's pieces get more room."
      }
    ],
    "remember": [
      "Meet ...Nf6 in the Scotch with Nxc6 and e5: it gains space and time.",
      "Black's doubled c-pawns are a long-term weakness.",
      "Open lines with c4 and b3, then swing the queen to where the action is."
    ]
  },
  {
    "id": "model-int-vsE4-french",
    "level": "intermediate",
    "title": "Model game: Van der Sterren vs Korchnoi, 1984",
    "tagline": "Strike the chain with ...c5 and ...f6, then pile up on the open files.",
    "themes": [],
    "weaknessIds": [],
    "family": "French Defense",
    "steps": [
      {
        "kind": "explain",
        "title": "The Classical French",
        "text": "Black to move. Black builds the French pawn chain with ...e6 and ...d5. White develops the bishop to g5 and Black the bishop to e7. White pushes the pawn to e5, closing the center and attacking the knight on f6.",
        "fen": "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1",
        "line": [
          "e6",
          "d4",
          "d5",
          "Nc3",
          "Nf6",
          "Bg5",
          "Be7",
          "e5"
        ]
      },
      {
        "kind": "guided",
        "title": "Retreat and trade",
        "text": "Black to move. White's pawn on e5 attacks the knight on f6. Retreat it to the square where it hits e5 and prepares a bishop trade.",
        "fen": "rnbqk2r/ppp1bppp/4pn2/3pP1B1/3P4/2N5/PPP2PPP/R2QKBNR b KQkq - 0 5",
        "solution": "Nfd7",
        "then": [
          "Bxe7",
          "Qxe7"
        ],
        "offPlan": "Playable, but in the game Black retreated the knight to d7, where it attacks the pawn on e5."
      },
      {
        "kind": "guided",
        "title": "Castle, then strike",
        "text": "Black to move. White has built a big center. Black's king needs to be safe before the central strike. Which move?",
        "fen": "rnb1k2r/pppnqppp/4p3/3pP3/3P1P2/2N5/PPP3PP/R2QKBNR b KQkq - 0 7",
        "solution": "O-O",
        "then": [
          "Nf3",
          "c5"
        ],
        "offPlan": "Playable, but in the game Black castled and then hit the base of the white chain with ...c5."
      },
      {
        "kind": "explain",
        "title": "The center opens",
        "text": "Black to move. Black recaptures on c5 with the queen. White's queen goes to d2 and the knight jumps to b5, eyeing d6 and c7. Black retreats a knight to b6 and develops the other to c6, and White supports d4 with the c-pawn.",
        "fen": "rnb2rk1/pp1nqppp/4p3/2PpP3/5P2/2N2N2/PPP3PP/R2QKB1R b KQ - 0 9",
        "line": [
          "Qxc5",
          "Qd2",
          "Nb6",
          "Nb5",
          "Nc6",
          "c3"
        ]
      },
      {
        "kind": "guided",
        "title": "The second blow",
        "text": "Black to move. Now hit the head of the chain: the pawn on e5 is attacked a second time. Which pawn move?",
        "fen": "r1b2rk1/pp3ppp/1nn1p3/1NqpP3/5P2/2P2N2/PP1Q2PP/R3KB1R b KQ - 0 12",
        "solution": "f6",
        "then": [
          "exf6",
          "Rxf6"
        ],
        "offPlan": "Playable, but in the game Black attacked the head of the chain with the f-pawn."
      },
      {
        "kind": "explain",
        "title": "Trade the good bishop",
        "text": "Black to move. Black's knight jumps to c4 to trade White's good bishop. White recaptures, Black takes with the queen and brings the bishop to d7. After more trades the rooks come to the f-file.",
        "fen": "r1b3k1/pp4pp/1nn1pr2/1Nqp4/5P2/2PB1N2/PP1Q2PP/R3K2R b KQ - 1 14",
        "line": [
          "Nc4",
          "Bxc4",
          "Qxc4",
          "Nbd4",
          "Bd7",
          "b3",
          "Qa6",
          "O-O-O",
          "Nxd4",
          "Nxd4",
          "Raf8",
          "g3"
        ]
      },
      {
        "kind": "guided",
        "title": "Free the position",
        "text": "Black to move. The pawn on e5 can come now. Push the central pawns forward to open lines for the bishop and rooks.",
        "fen": "5rk1/pp1b2pp/q3pr2/3p4/3N1P2/1PP3P1/P2Q3P/2KR3R b - - 0 20",
        "solution": "e5",
        "then": [
          "Ne2",
          "d4"
        ],
        "offPlan": "Playable, but in the game Black pushed the e-pawn, then the d-pawn."
      },
      {
        "kind": "explain",
        "title": "The pressure builds",
        "text": "Black to move. Black's bishop goes to g4 and the rook checks on c6. White's king steps to b2 and Black doubles on the c-file. White's knight is stuck on c1. White's queen raids e7, but Black's queen on a5 is faster.",
        "fen": "5rk1/pp1b2pp/q4r2/4p3/3P1P2/1P4P1/P2QN2P/2KR3R b - - 0 22",
        "line": [
          "Bg4",
          "Rde1",
          "Rc6+",
          "Kb2",
          "Rfc8",
          "Nc1",
          "Bf5",
          "Qb4",
          "Rb6",
          "Qe7",
          "Qa5",
          "a4"
        ]
      },
      {
        "kind": "guided",
        "title": "Take the pawn",
        "text": "Black to move. White has pushed the a-pawn to attack the queen. Take it: the queen hits the pawn on b3 and the white king.",
        "fen": "2r3k1/pp2Q1pp/1r6/q3pb2/P2P1P2/1P4P1/1K5P/2N1R2R b - - 0 28",
        "solution": "Qxa4",
        "offPlan": "Playable, but in the game Black took the a-pawn, which wins decisive material."
      },
      {
        "kind": "choice",
        "text": "Black to move. White has built a big center. Which strategy does Black choose?",
        "fen": "rnb2rk1/pppnqppp/4p3/3pP3/3P1P2/2N2N2/PPP3PP/R2QKB1R b KQ - 2 8",
        "options": [
          "Hit the base of the chain with ...c5",
          "Play ...a6 and wait",
          "Trade pieces and head for the endgame"
        ],
        "correct": 0,
        "why": "In the French the white chain is attacked at its base with ...c5 and at its head with ...f6. Black opens the position when the center is overextended."
      }
    ],
    "remember": [
      "Hit the base of the white chain with ...c5, the head with ...f6.",
      "Trade White's good bishop and take over the dark squares.",
      "After the center opens, push ...e5 and ...d4 to free your pieces."
    ]
  }
];
