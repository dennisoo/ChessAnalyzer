import type { Lesson } from "../types";

// Advanced course, lessons a01-a08. Pure data.
export const ADVANCED_A: Lesson[] = [
  {
    "id": "a01",
    "level": "advanced",
    "title": "Prophylaxis I: what does my opponent want?",
    "tagline": "Before you play your plan, ask what your opponent would play if it were their move.",
    "themes": [
      "quietMove",
      "defensiveMove"
    ],
    "weaknessIds": [
      "cause-threat",
      "tunnel-vision",
      "mt-quiet",
      "phase-middlegame"
    ],
    "steps": [
      {
        "kind": "explain",
        "title": "Ask: if it were their move?",
        "fen": "4r1k1/p4pp1/1p1R4/5q1p/4p1n1/2N1B1PK/PP3P2/3Q4 b - - 0 30",
        "line": [
          "Nxf2+",
          "Kg2",
          "Nxd1",
          "Rxd1"
        ],
        "text": "Prophylaxis means stopping your opponent's plan before it starts. The habit behind it is simple: before you move, pass in your head and ask what the other side would play.\n\nHere it is Black's turn, as if White had passed. Black's knight on g4 stands between the queen on f5 and the white king on h3. Nxf2+ is a double check: the knight attacks both the king and the queen on d1, and the queen on f5 gives check too. Only the king can move. After Kg2 the knight takes the queen on d1, and Black wins the queen for a knight.\n\nNow go back to the real game. With White to move, the right answer is Kg2: it takes the king off the diagonal and the double check is gone. A natural move like Rd5, attacking the queen, runs straight into Nxf2+."
      },
      {
        "kind": "explain",
        "title": "The rook that wants e2",
        "fen": "4rr1k/pp4pp/1q1p1b2/3B4/2Pn1P2/1P4P1/P4Q1P/1RB2RK1 w - - 0 25",
        "line": [
          "Bb2",
          "Re2",
          "Qxe2",
          "Nxe2+"
        ],
        "text": "White to move. Black's rook on e8 wants to jump to e2, and the knight on d4 guards that square.\n\nSuppose White ignores it and plays Bb2, a natural move that attacks the knight. Re2 attacks the queen on f2. Qxe2 looks like it wins a rook, but Nxe2+ takes the queen with check. White has given the queen for a rook.\n\nThe quiet Kh1 is better. The king steps off the g1 square, so after Re2 the queen can retreat to g1 and nothing is lost. It is not a pretty move, but it is the one that keeps the position safe."
      },
      {
        "kind": "guided",
        "title": "Find their double check",
        "fen": "1k1r3r/pp3pp1/1q1bp3/3p4/3n1P2/2BB2P1/PP5N/2R1QRK1 w - - 0 24",
        "solution": "Kg2",
        "text": "White to move. Black's knight on d4 stands in front of the queen on b6, and the diagonal b6-g1 leads straight to White's king.\n\nImagine Black to move: Nf3+ would be a double check and the knight would also attack the queen on e1. That is the threat. Step off the diagonal first.",
        "wrong": {
          "Bxd4": "Bxd4 takes the knight, but Qxd4+ recaptures with check and the queen then wins the bishop on d3."
        }
      },
      {
        "kind": "puzzle",
        "id": "0jaQp",
        "hint": "Do not attack. Find the quiet move that answers the threat."
      },
      {
        "kind": "playout",
        "key": "a01-1",
        "fen": "7k/1p2q1pp/pb6/3B2N1/3p1P2/P7/P1r4P/4RR1K b - - 0 28",
        "solution": "Qd7",
        "moves": 1,
        "text": "Black to move. Your queen on e7 faces White's rook on e1, and the white knight on g5 has threats of its own. Find the queen move that answers both.",
        "hint": "Your queen is on the e-file, in front of a rook."
      },
      {
        "kind": "choice",
        "text": "Black to move. White's bishop on e4 stands between its rook on e1 and your king on e6. What does Black do?",
        "fen": "rnb1r3/ppp3pp/4k2n/6B1/1b2B3/2N5/PPP2PPP/2KRR3 b - - 2 13",
        "options": [
          "Bxc3",
          "Kf7",
          "Nd7"
        ],
        "correct": 1,
        "why": "Any move of White's bishop now uncovers a check from the rook on e1, and Bg6 would even be mate. Kf7 takes the king off the e-file. Bxc3 wins a knight, but Bd5+ comes with check and the rook on e8 falls. Nd7 does not move the king, so Bg6+ still hits."
      },
      {
        "kind": "puzzle",
        "id": "07bhT",
        "hint": "Your opponent has a threat. Answer it before you look for your own."
      },
      {
        "kind": "playout",
        "key": "a01-2",
        "fen": "r6r/pb1k4/2p3pq/5p2/3bpPP1/BP4P1/P1Q2RB1/R5K1 w - - 0 25",
        "solution": "Qc4",
        "moves": 1,
        "text": "White to move. Black wants Qh2+ and then Ba6+ on the long diagonal. Put a piece on that diagonal first.",
        "hint": "The diagonal runs from a6 to f1."
      },
      {
        "kind": "puzzle",
        "id": "0mv9m",
        "hint": "Defend first. Find the move that stops the strongest threat."
      },
      {
        "kind": "choice",
        "text": "White to move. Black threatens Ra1 mate. Which move meets it?",
        "fen": "1n4k1/5pp1/2p2p1p/1p1p1P2/1p1P4/1P3N2/rN2rPPP/2KR3R w - - 0 18",
        "options": [
          "Nd2",
          "Rd2",
          "Kb1"
        ],
        "correct": 0,
        "why": "Nd2 blocks the rook on e2. After Ra1+ the king gets the square c2 and the knight can block on b1. Rd2 allows Ra1+ and then Black wins the rook on h1. Kb1 loses a knight to Raxb2+."
      },
      {
        "kind": "playout",
        "key": "a01-3",
        "fen": "r4rk1/pp1q1ppp/1b2b1n1/6B1/QPNn4/5N2/P3BPPP/2R2RK1 w - - 0 18",
        "solution": "Qd1",
        "moves": 1,
        "text": "White to move. Black attacks your queen on a4 and also threatens Nxe2+. Find the move that deals with both.",
        "hint": "One move can save the queen and guard the bishop."
      }
    ],
    "remember": [
      "Before every move, pass in your head: what would your opponent play now?",
      "A move that stops a threat and also improves your position is the best kind of prophylaxis.",
      "Do not play the natural attacking move until you have checked their checks, captures and double attacks."
    ]
  },
  {
    "id": "a02",
    "level": "advanced",
    "title": "Prophylaxis II: restrict pieces and pawn breaks",
    "tagline": "Take squares away from the opponent's best piece, and win the race to the pawn break.",
    "themes": [
      "quietMove",
      "defensiveMove"
    ],
    "weaknessIds": [
      "cause-threat",
      "cause-quiet",
      "mt-quiet",
      "phase-middlegame"
    ],
    "steps": [
      {
        "kind": "explain",
        "title": "Kick the piece that does the work",
        "fen": "1r1q2r1/p1b2k1p/3ppp2/P3p3/QP2Pn2/3P1N2/5PPP/RN1R2K1 w - - 5 21",
        "line": [
          "g3",
          "Qe8"
        ],
        "text": "White to move. Black's knight on f4 and rook on g8 both aim at g2. If it were Black's move, Rxg2+ would win a pawn with a strong attack, because the knight protects the rook.\n\nWhite could defend with the king, but g3 is much better. The pawn attacks the knight on f4, so the knight loses its comfortable post and the pressure on g2 disappears. The pawn on g3 is protected by the pawn on f2.\n\nThis is restriction: you do not defend against the threat, you take away the piece that makes it. Look for the enemy piece that is doing the most work and ask how you can drive it off or block it."
      },
      {
        "kind": "explain",
        "title": "Defend with tempo",
        "fen": "5rk1/5ppn/1r1p1b1p/1N1P1P1P/1qB2P2/R7/1PP5/2K3QR w - - 0 30",
        "line": [
          "Rb3",
          "Qa4",
          "Kb1"
        ],
        "text": "White to move. Black's bishop on f6 aims at b2, and the queen on b4 stands next to it. If it were Black's move, Bxb2+ would be very strong.\n\nRb3 is a defensive move with a point. The rook guards the pawn on b2 and attacks the queen on b4 at the same time, so Black has to move the queen first. After Qa4 the king can step to b1 and the danger is over.\n\nThe best prophylactic moves are the ones that also ask your opponent a question."
      },
      {
        "kind": "guided",
        "title": "Move the bishop with a threat",
        "fen": "2b5/Q5bk/4p1pp/p2nq3/8/2p1B1P1/P5BP/4R2K w - - 6 35",
        "solution": "Bf2",
        "text": "White to move. Black's knight on d5 attacks the bishop on e3, and the rook on e1 is its only guard. If the bishop falls, the pawn on c3 and the queen on e5 become dangerous.\n\nPlay Bf2. The bishop steps away from the knight, and the rook on e1 now attacks the queen on e5. White is safe again.",
        "wrong": {
          "Qxa5": "Qxa5 grabs a pawn, but Nxe3 wins the bishop and the pawn on c3 is ready to run."
        }
      },
      {
        "kind": "puzzle",
        "id": "0kEnB",
        "hint": "A pawn push creates a dangerous passed pawn."
      },
      {
        "kind": "playout",
        "key": "a02-1",
        "fen": "2kn1b1r/p1p1p1p1/1p1qp1p1/7n/8/2N1BP1P/PPP1Q1P1/3R2K1 b - - 0 18",
        "solution": "Qe5",
        "moves": 1,
        "text": "Black to move. The rook on d1 attacks your queen on d6, and White also wants Qa6+. Find the queen move that keeps everything together.",
        "hint": "Look for a central square where the queen is safe and attacks something."
      },
      {
        "kind": "puzzle",
        "id": "0eesQ",
        "hint": "Support your advanced pawns with a pawn move."
      },
      {
        "kind": "choice",
        "text": "White to move. Black's pawn on e5 attacks your knight on d4 and the queen on g5 supports it. What is best?",
        "fen": "1n1r2k1/3r1ppp/p2b2b1/4p1q1/3N4/1P2PQPP/PB3PB1/R4RK1 w - - 0 19",
        "options": [
          "Rad1",
          "a4",
          "h4"
        ],
        "correct": 2,
        "why": "h4 attacks the queen, so Black has no time for exd4. After Qf6 White can continue with h5 and keep the initiative. Rad1 and a4 are quiet, but they allow exd4 and the knight is lost."
      },
      {
        "kind": "puzzle",
        "id": "0Wz34",
        "hint": "Do not hurry. Check what Black would play next."
      },
      {
        "kind": "playout",
        "key": "a02-2",
        "fen": "4r1k1/p2Q1bp1/2R1Nr2/1p6/1P1PR3/5Pq1/P5Bb/5K2 w - - 6 35",
        "solution": "Ng5",
        "moves": 1,
        "text": "White to move. Black threatens Rxf3+. Find the knight move that covers the square and keeps the attack alive.",
        "hint": "Which square next to the pawn on f3 can the knight reach?"
      },
      {
        "kind": "puzzle",
        "id": "0mEZx",
        "hint": "Think about where the white king and queen are tied together."
      },
      {
        "kind": "playout",
        "key": "a02-3",
        "fen": "r4r1k/pppn1pp1/3b3p/8/3P4/2N1Bq2/PPPQBPRP/7K b - - 1 18",
        "solution": "Qf6",
        "moves": 1,
        "text": "Black to move. Your queen on f3 is attacked by the bishop on e2. Retreat it to the square that keeps your position together.",
        "hint": "The queen can go back along the f-file."
      }
    ],
    "remember": [
      "Ask which enemy piece is doing the most work, and drive it off or block it.",
      "Prefer a defensive move that also attacks something. It costs you no time.",
      "Before the opponent plays their pawn break, count who is ready first."
    ]
  },
  {
    "id": "a03",
    "level": "advanced",
    "title": "Quiet moves in the attack",
    "tagline": "The strongest move in an attack is often not a check and not a capture.",
    "themes": [
      "quietMove"
    ],
    "weaknessIds": [
      "mt-quiet",
      "cause-quiet",
      "miss-mate",
      "tunnel-vision"
    ],
    "steps": [
      {
        "kind": "explain",
        "title": "The quiet move that threatens mate",
        "fen": "r6k/2pq3p/1p1ppp2/3P4/8/p1PbPP1Q/3N3P/B1K3R1 b - - 0 27",
        "line": [
          "Qa4",
          "Nb3",
          "Qxb3",
          "Rg2",
          "Qb1+",
          "Kd2"
        ],
        "text": "Black to move. White's king on c1 looks safe behind the knight on d2, and Black has no check that works. Most players would look for captures. Look for a threat instead.\n\nQa4 is a quiet move. It aims at c2, where the bishop on d3 guards the queen. The threat is Qc2 mate.\n\nWhite has to answer with Nb3 to block the diagonal. Now Qxb3 brings the queen close to the king. White cannot hold: after Rg2 the queen checks on b1, and the king is dragged to d2.\n\nThe lesson: in an attack, ask what you threaten, not only what you can take. A quiet move that brings one more piece into play is often stronger than a check."
      },
      {
        "kind": "explain",
        "title": "The rook lift",
        "fen": "6r1/1b3qrk/4p3/pp1pQ3/2pP3N/P3P1P1/1P4R1/6K1 w - - 7 40",
        "line": [
          "Rh2",
          "Rg4",
          "Nf5+",
          "Kg6",
          "Rh6+",
          "Kg5"
        ],
        "text": "White to move. Black's king on h7 has rooks on g7 and g8 beside it. White's knight on h4 stands on the h-file, so a direct check does not exist yet.\n\nRh2 is quiet. It puts the rook on the h-file behind the knight. Now any knight move will uncover a check from h2.\n\nBlack tries Rg4 to hit the knight. White answers Nf5+, a discovered check from the rook on h2. After Kg6 the rook comes to h6 with check, and the king is chased onto the open board.\n\nQuiet attacking moves often bring a rook to the open file or prepare a discovery. Ask: which piece of mine is doing nothing, and where would it hurt the most?"
      },
      {
        "kind": "guided",
        "title": "Aim the queen at g3",
        "fen": "5r2/1k6/pqn4p/1p6/3PQ1Pb/N1P1B2P/PP4K1/R7 b - - 2 28",
        "solution": "Qc7",
        "text": "Black to move. White has a queen on e4, a bishop on e3 and the king on g2, with a knight on a3. Black's bishop on h4 already watches the square g3.\n\nPlay Qc7. The queen swings to the long diagonal and aims at g3. The bishop on h4 supports that square, so the threat is Qg3. Do not look for a capture here. The point is the threat.",
        "wrong": {
          "Qa7": "Qa7 moves the queen away from the diagonal that leads to g3, so White's king has no worries.",
          "Rf4": "Rf4 runs into Bxf4. The rook is not needed for this attack yet."
        }
      },
      {
        "kind": "puzzle",
        "id": "5QhCb",
        "hint": "Your rook can go to a square where it takes away the king's last flight squares."
      },
      {
        "kind": "playout",
        "key": "a03-1",
        "fen": "2r5/1b4k1/p3p1Pr/1p1pNp2/3PnP2/4P1P1/PP6/R3Q1K1 b - - 6 36",
        "solution": "Rch8",
        "moves": 2,
        "text": "Black to move. White's queen on e1 and king on g1 are tied together on the first rank. Bring the other rook to the h-file with a quiet move.",
        "hint": "Which rook is not yet on the h-file?"
      },
      {
        "kind": "puzzle",
        "id": "0ZRCk",
        "hint": "A quiet rook lift prepares a check on the first rank."
      },
      {
        "kind": "playout",
        "key": "a03-2",
        "fen": "r3kb1r/1b1q2pp/pQ1p1p2/1ppPn3/P3P3/1BN1R3/1P3PPP/R1B3K1 b kq - 0 20",
        "solution": "Be7",
        "moves": 2,
        "text": "Black to move. White's queen has gone deep to b6. Find the quiet bishop move that takes away its squares.",
        "hint": "Where can the white queen go if the bishop reaches d8?"
      },
      {
        "kind": "puzzle",
        "id": "1x9KQ",
        "hint": "Your rook can swing to the side where Black's king is weak."
      },
      {
        "kind": "playout",
        "key": "a03-3",
        "fen": "5r2/2kn2q1/4Qp1r/1ppBp2p/p3P2P/P2P1R2/1PP3P1/5RK1 b - - 6 30",
        "solution": "f5",
        "moves": 2,
        "text": "Black to move. White's queen is far from home on e6. A pawn move opens a line against it.",
        "hint": "Which black rook looks at the queen once the f-pawn steps aside?"
      },
      {
        "kind": "puzzle",
        "id": "0swuU",
        "hint": "Counterattack with a quiet queen move that threatens mate."
      },
      {
        "kind": "puzzle",
        "id": "0vuAk",
        "hint": "Look for the quiet move that creates two threats."
      }
    ],
    "remember": [
      "Before you check or capture, ask what a quiet move would threaten next.",
      "Bring the unused piece into the attack: a rook lift, a queen swing or a bishop retreat on the right diagonal.",
      "A quiet move works when your opponent has no good way to meet the threat, so check their best defence first."
    ]
  },
  {
    "id": "a04",
    "level": "advanced",
    "title": "The positional exchange sacrifice",
    "tagline": "Give a rook for a minor piece when the pieces or the pawn structure you get are worth more.",
    "themes": [
      "advantage",
      "sacrifice"
    ],
    "weaknessIds": [
      "cause-sac",
      "phase-middlegame",
      "mt-capture"
    ],
    "steps": [
      {
        "kind": "explain",
        "title": "Take away the defender",
        "fen": "r6r/p3kp1p/2p2p2/1pn1pP2/3bN3/8/PPP1BPPP/2KR1R2 w - - 3 16",
        "line": [
          "Rxd4",
          "exd4",
          "Nxc5"
        ],
        "text": "White to move. Black's bishop on d4 looks strong, but it also guards the knight on c5, which White's knight on e4 attacks.\n\nRxd4 gives up the rook for the bishop. After exd4 the guard has been replaced by a pawn that cannot protect c5, and Nxc5 wins the knight.\n\nThis is the simplest kind of exchange sacrifice. A rook is worth about five points and a minor piece three, so you must win back at least two more: here a second piece and a lasting grip on the position.\n\nBefore you give the exchange, name what you get: material, a king attack, a dominant piece or a ruined pawn structure."
      },
      {
        "kind": "explain",
        "title": "Give the exchange to win material back at once",
        "fen": "2r3k1/1pp5/3p1n1b/3Pp3/1PP5/2N1PN2/3B1rPP/1R4K1 b - - 5 25",
        "line": [
          "Rxd2",
          "Nxd2",
          "Bxe3+",
          "Kf1",
          "Bxd2"
        ],
        "text": "Black to move. Black's rook on f2 attacks the bishop on d2, and Black's bishop on h6 aims at the pawn on e3.\n\nRxd2 gives the rook for the bishop. After Nxd2 the knight has left f3, and Bxe3 is check. The king must move, and the bishop takes on d2 as well.\n\nCount the trade: Black gave a rook (5) and got a bishop, a pawn and a knight (7). Sometimes an exchange sacrifice is simply a combination that ends one point ahead. Check every capture and every check before you decide it is a positional sacrifice."
      },
      {
        "kind": "guided",
        "title": "Open the e-file for the queen",
        "fen": "r4rk1/pp3ppp/1qnbp3/3p4/B3n3/2PQ3P/PP3PP1/R1B1RNK1 w - - 1 15",
        "solution": "Rxe4",
        "then": ["dxe4", "Qxd6"],
        "text": "White to move. Black's knight on e4 holds the position together: it guards the bishop on d6 and the pawn structure around d5.\n\nPlay Rxe4. After dxe4 the pawn leaves d5 and the bishop on d6 is no longer protected, so Qxd6 wins a piece back at once. White gave the exchange and gets two pieces for it.",
        "wrong": {
          "Qxd5": "Qxd5 runs into exd5 and White has lost a queen for a pawn.",
          "Qe3": "Qe3 is too passive. It does not remove the strong knight on e4."
        }
      },
      {
        "kind": "puzzle",
        "id": "1vhr3",
        "hint": "Take the bishop on e4 and see what happens to the knight on f5."
      },
      {
        "kind": "playout",
        "key": "a04-1",
        "fen": "r4r2/p1k4p/2p1b1p1/1pN1p2B/4Pn2/1P6/P1P3PP/2KR1R2 w - - 0 21",
        "solution": "Rxf4",
        "moves": 2,
        "text": "White to move. Black's knight on f4 is strong. Give the exchange so that the pawn must take back, and a fork follows.",
        "hint": "Which black pawn will recapture, and what does that open?"
      },
      {
        "kind": "puzzle",
        "id": "0orV8",
        "hint": "A rook trade that pulls the black king forward."
      },
      {
        "kind": "playout",
        "key": "a04-2",
        "fen": "1r2r1k1/2p2ppp/2Bq4/p3Nbb1/3P1p2/P1P4P/1P3PP1/R2Q1RK1 b - - 2 20",
        "solution": "Rxe5",
        "moves": 2,
        "text": "Black to move. White's knight on e5 is strong and guarded by the pawn on d4. Give the exchange and win material at once.",
        "hint": "Which white piece becomes loose after the pawn takes back on e5?"
      },
      {
        "kind": "puzzle",
        "id": "1Ev8G",
        "hint": "The knight on c3 is the key defender. Remove it with your rook."
      },
      {
        "kind": "playout",
        "key": "a04-3",
        "fen": "2r5/pp1k1ppp/4pn2/3p4/3P4/5B1P/PBr2PP1/1RR3K1 b - - 4 21",
        "solution": "Rxb2",
        "moves": 2,
        "text": "Black to move. Black's rook on c2 attacks the bishop on b2, and the other black rook looks down the c-file at White's rook on c1. Give your rook for the bishop and use the c-file.",
        "hint": "After the white rook takes back, which black rook gets to give check?"
      },
      {
        "kind": "puzzle",
        "id": "20JDL",
        "hint": "Your rook takes a bishop so that the queen wins the rook on c7."
      },
      {
        "kind": "puzzle",
        "id": "1IYXk",
        "hint": "Take the bishop on e4 and look for a check with the bishop afterwards."
      }
    ],
    "remember": [
      "An exchange sacrifice costs about two points. Name what you win: material, a king attack, a dominant piece or a broken pawn structure.",
      "Look for a key defender or a strong piece that you can remove with the rook: the sacrifice is often the quickest way.",
      "Calculate the recapture and the next two forcing moves before you give the rook. Compare the material at the end."
    ]
  },
  {
    "id": "a05",
    "level": "advanced",
    "title": "Pawn sacrifices for time and space",
    "tagline": "A pawn is cheap if it buys open lines, a lead in development or a won piece.",
    "themes": [
      "sacrifice",
      "advantage"
    ],
    "weaknessIds": [
      "cause-sac",
      "phase-middlegame",
      "mt-quiet"
    ],
    "steps": [
      {
        "kind": "explain",
        "title": "The pawn that cuts a defender's line",
        "fen": "2rqk2r/3nbppp/p2pb3/N2Np1P1/2p1P3/4B3/PPPQ1P1P/1K1R2R1 b k - 1 16",
        "line": [
          "c3",
          "Nxc3",
          "Qxa5"
        ],
        "text": "Black to move. White's knight on a5 is guarded only by the queen on d2, along the diagonal d2-c3-b4-a5.\n\nc4-c3 puts a pawn on that diagonal and attacks the queen. If White takes with Nxc3, the knight itself stands on the diagonal and blocks the queen's line. Then Qxa5 wins the knight for a pawn.\n\nThis is the first reason for a pawn sacrifice: it wins time and cuts a line. The pawn is a tool. It does not need to survive if it does its job on the board."
      },
      {
        "kind": "explain",
        "title": "The pawn that blocks a guard",
        "fen": "2k4r/pp1qppb1/n1p3p1/3pP3/3N2n1/P2P1NPQ/1PP2PK1/R1B5 w - - 4 18",
        "line": [
          "e6",
          "fxe6",
          "Qxg4"
        ],
        "text": "White to move. Black's knight on g4 is guarded only by the queen on d7, along the diagonal d7-e6-f5-g4. White's queen on h3 attacks g4.\n\ne6 sacrifices the pawn. If Black takes with fxe6, the black pawn lands on e6, right on the diagonal between the queen and the knight. Now the knight has lost its guard, and Qxg4 wins it.\n\nThis is the second reason: a pawn can block your opponent's own pieces. Ask which piece guards the target, and whether a pawn can stand in its way."
      },
      {
        "kind": "guided",
        "title": "Offer a pawn to trap a bishop",
        "fen": "r3r1k1/1pqn1p1p/p1pb1pp1/7b/P2P4/2P1BN1P/1PB2PP1/R2QR1K1 w - - 0 15",
        "solution": "g4",
        "then": ["Bxg4", "hxg4"],
        "text": "White to move. Black's bishop on h5 has only the squares g4 and f3: its own pawn on g6 blocks the way back. White's knight stands on f3.\n\nPlay g4. The pawn attacks the bishop. If Bxg4 hxg4, White is a bishop up for a pawn. Black has no way out that does not lose material.",
        "wrong": {
          "c4": "c4 is slow. It does nothing about the bishop and gives Black time to untangle.",
          "Nh2": "Nh2 steps away and the bishop on h5 can breathe again."
        }
      },
      {
        "kind": "puzzle",
        "id": "3nLMO",
        "hint": "Attack the queen with a pawn that also cuts the guard of a knight."
      },
      {
        "kind": "playout",
        "key": "a05-1",
        "fen": "2r2nk1/5pb1/p2qb1p1/3p1pP1/1RpP1N2/5B2/P2QN1K1/2R5 b - - 4 37",
        "solution": "c3",
        "moves": 2,
        "text": "Black to move. White's rook on b4 is guarded only by the queen on d2. A pawn move attacks the queen and cuts that guard.",
        "hint": "Which diagonal links the white queen with the rook on b4?"
      },
      {
        "kind": "puzzle",
        "id": "1V8Gq",
        "hint": "A pawn push attacks the queen and cuts its defence of the rook on a2."
      },
      {
        "kind": "playout",
        "key": "a05-2",
        "fen": "rn3rk1/5ppp/1qP1b3/pP2p3/3pn3/P4P2/2QB2PP/2R1KBNR b K - 2 19",
        "solution": "d3",
        "moves": 2,
        "text": "Black to move. Black's own pawn on d4 blocks the diagonal from the queen on b6 to the white king. Push it with a threat.",
        "hint": "Which white piece does the pawn attack when it advances?"
      },
      {
        "kind": "puzzle",
        "id": "5Y95l",
        "hint": "Push the pawn to attack the queen and open the diagonal for your bishop."
      },
      {
        "kind": "playout",
        "key": "a05-3",
        "fen": "r4rk1/p4p1p/bpn3p1/2Ppp1q1/2P5/PP1BP1P1/2Q1NP1P/R4RK1 b - - 0 16",
        "solution": "e4",
        "moves": 2,
        "text": "Black to move. A pawn push attacks the bishop on d3. Look at what each White reply allows.",
        "hint": "Which pawn can attack the bishop on d3?"
      },
      {
        "kind": "puzzle",
        "id": "0mgqS",
        "hint": "A pawn move can attack two pieces at once."
      },
      {
        "kind": "playout",
        "key": "a05-4",
        "fen": "r4rk1/pp3p2/3Q3p/4n1p1/2P2p2/2N3P1/PP3PBq/R3RK2 b - - 0 25",
        "solution": "f3",
        "moves": 2,
        "text": "Black to move. Black's queen on h2 stands next to the white king on f1. Push a pawn at the bishop on g2 and threaten mate.",
        "hint": "If the bishop on g2 goes, Qxg2 is mate."
      }
    ],
    "remember": [
      "A pawn sacrifice buys time, space or a line. Name what you get before you give it.",
      "Look for a pawn that cuts a defender's line or blocks its guard: it often wins a piece.",
      "Calculate the line to the end: a pawn sacrifice is only good if the follow-up is forcing."
    ]
  },
  {
    "id": "a06",
    "level": "advanced",
    "title": "Piece sacrifices against the king",
    "tagline": "Give a piece when the king loses more than you do.",
    "themes": [
      "sacrifice",
      "kingsideAttack"
    ],
    "weaknessIds": [
      "cause-sac",
      "miss-mate",
      "blunder-mate"
    ],
    "steps": [
      {
        "kind": "explain",
        "title": "The classic bishop sacrifice on h7",
        "fen": "r2q1rk1/pp3ppp/1np1pb2/8/3P1B2/2PBRQ2/PP3PPP/R5K1 w - - 6 14",
        "line": [
          "Bxh7+",
          "Kxh7",
          "Qh5+",
          "Kg8",
          "Rh3"
        ],
        "text": "White to move. White's pieces all aim at the king: the bishop on d3 looks at h7, the queen on f3 can swing to h5 and the rook on e3 can come to h3.\n\nBxh7+ gives up the bishop. After Kxh7 the king has been pulled forward. Qh5+ checks, Kg8 is forced, and Rh3 brings the rook into the attack. Black has no defender near the king and White is winning.\n\nA piece sacrifice against the king is sound when three things are true. The king cannot run away. You have more attackers than the defender has defenders. Your follow-up checks are not optional: you must see them before you give the piece."
      },
      {
        "kind": "explain",
        "title": "The knight sacrifice that opens the h-file",
        "fen": "3r1rk1/p3qpb1/2p3p1/4p2N/4P3/4p2Q/PPP2PK1/R6R w - - 0 26",
        "line": [
          "Nf6+",
          "Bxf6",
          "Qh7#"
        ],
        "text": "White to move. White's knight on h5 and queen on h3 both point at the king on g8, and the rook on h1 stands behind the queen.\n\nNf6+ moves the knight off the h-file with check, so the queen on h3 suddenly looks at h7. Black can take the knight with the bishop or with the queen, but either way Qh7 is mate: the rook on h1 guards the queen, and the rook on f8 takes away the king's last square.\n\nThe knight does its work by moving away with check. Before you give a piece, ask: which of my own pieces is in the way, and can it step aside with a threat the opponent must answer?"
      },
      {
        "kind": "guided",
        "title": "Open the king with a bishop",
        "fen": "r4rk1/pb1nbppp/1q2p3/2ppP3/5P2/1P1B1R2/PBPN2PP/R2Q2K1 w - - 2 14",
        "solution": "Bxh7+",
        "then": ["Kxh7", "Rh3+", "Kg8", "Qh5"],
        "text": "White to move. Black has castled short and its knight on d7 and bishop on e7 do not guard the h-pawn. White's bishop on d3 looks at h7, and the rook on f3 can swing to h3.\n\nPlay Bxh7+. After Kxh7, Rh3+ brings the rook in with check, and the queen joins with Qh5. Count the attackers before you play: bishop, rook and queen against a king with almost no defenders.",
        "wrong": {
          "Kh1": "Kh1 is too slow. Black plays g6 and the chance to open the king is gone.",
          "c4": "c4 does not help the attack. Black answers d4 and the attack is over."
        }
      },
      {
        "kind": "puzzle",
        "id": "0vEr0",
        "hint": "The bishop can give itself up on the square in front of the king."
      },
      {
        "kind": "playout",
        "key": "a06-1",
        "fen": "r1b2rk1/ppbp1ppp/3qpn2/1N2n3/1P6/P1P1P2P/4BPP1/RNBQ1RK1 b - - 4 12",
        "solution": "Nf3+",
        "moves": 1,
        "text": "Black to move. White's king on g1 has pawns on f2, g2 and h3 in front of it. A knight check forces a capture that opens a line. Find it and finish the attack.",
        "hint": "A check that cannot be ignored and opens the file to the queen."
      },
      {
        "kind": "puzzle",
        "id": "0nqk0",
        "hint": "The bishop gives itself up on f7 to pull the rook away."
      },
      {
        "kind": "playout",
        "key": "a06-2",
        "fen": "5rk1/pbq2p2/1p2pbN1/2p4p/2Pr3P/P2Q4/1PB2PP1/R3R1K1 w - - 0 1",
        "solution": "Ne7+",
        "moves": 2,
        "text": "White to move. The knight on g6 blocks the diagonal from the queen on d3 and the bishop on c2 to h7. Move it with check and finish the job.",
        "hint": "Black's king on g8 is boxed in by its own rook on f8."
      },
      {
        "kind": "puzzle",
        "id": "0g7Id",
        "hint": "A knight check pulls the king into the open."
      },
      {
        "kind": "puzzle",
        "id": "1Lwfh",
        "hint": "Give the rook on d7 to tear open the king's cover."
      },
      {
        "kind": "puzzle",
        "id": "23L9g",
        "hint": "A rook sacrifice on the h-file brings the king out."
      },
      {
        "kind": "choice",
        "fen": "r4r2/pb1nbppk/1q2p3/2ppP3/5P2/1P3R2/PBPN2PP/R2Q2K1 w - - 0 15",
        "text": "White has given the bishop and Black has taken it with the king on h7. Which move keeps the attack going?",
        "options": [
          "Rg3",
          "Rh3+",
          "f5"
        ],
        "correct": 1,
        "why": "Rh3+ is a check, so Black has no time for anything else, and the queen follows with Qh5. Rg3 is slow: Black plays g6 and the king gets air. f5 opens the e-file, but it is not a check and gives Black time to organise a defence."
      }
    ],
    "remember": [
      "A sacrifice against the king needs a plan: the king must be unable to escape, and your follow-up checks must be calculated before you give the piece.",
      "Count attackers and defenders near the king. If you have more, a sacrifice often works; if not, keep the piece.",
      "Look for the one defender that guards the key square. A check that drags it away often decides the game."
    ]
  },
  {
    "id": "a07",
    "level": "advanced",
    "title": "Zugzwang",
    "tagline": "Sometimes the best move is the one that leaves your opponent without a good move.",
    "themes": [
      "zugzwang"
    ],
    "weaknessIds": [
      "endgame-pawn",
      "phase-endgame",
      "conversion"
    ],
    "steps": [
      {
        "kind": "explain",
        "title": "When moving is the problem",
        "fen": "8/8/1p6/2k5/K7/2P5/8/8 b - - 6 62",
        "line": [
          "Kc4",
          "Ka3",
          "Kxc3"
        ],
        "text": "Black to move. White's king on a4 is far from its pawn on c3, and Black's king on c5 wants to attack it.\n\nKc4 attacks the pawn and takes the squares b3 and b4 away from the white king. Now it is White's turn, and every White move loses the pawn. After Ka3 Black simply plays Kxc3.\n\nThat is zugzwang: a position where the side to move would be happy to pass, but must make a move that hurts. If Black could pass instead of playing Kc4, the position would be a draw. The extra tempo is the whole point.\n\nIn zugzwang positions you do not need a threat. You only need to leave the opponent with no safe move."
      },
      {
        "kind": "explain",
        "title": "Take the opposition",
        "fen": "8/5kp1/7p/5P1P/5K2/8/8/8 b - - 4 62",
        "line": [
          "Kf6",
          "Ke4",
          "Kg5",
          "Ke5",
          "Kxh5"
        ],
        "text": "Black to move. White's pawns on f5 and h5 are guarded only by the king on f4. Black's king on f7 has pawns on g7 and h6.\n\nKf6 puts the kings face to face with one square between them. This is the opposition, and here it is a zugzwang: whoever must move gives way. It is White's turn. If Ke4 the black king slips round with Kg5, and the h5 pawn falls after Kxh5.\n\nOpposition, outflanking and mutual zugzwang are all the same idea. Count who has spare moves. A pawn move is a spare move, and a king move that keeps the opposition is another."
      },
      {
        "kind": "guided",
        "title": "Make a waiting move that is not a waiting move",
        "fen": "8/8/7p/7k/5Kp1/8/6PP/8 w - - 6 49",
        "solution": "g3",
        "text": "White to move. Black's king on h5 and pawns on h6 and g4 are almost out of moves. If Black had to move now, the king would have to give up the g4 pawn.\n\nPlay g3. The pawn takes the square h4 from the black king, and now Black is in zugzwang: any king move leaves the g4 pawn to be captured.",
        "wrong": {
          "h3": "h3 allows gxh3 and the position opens up. Black gets free moves again, and the zugzwang is gone."
        }
      },
      {
        "kind": "puzzle",
        "id": "1PoTa",
        "hint": "Do not push a pawn. Put your king where Black has to move."
      },
      {
        "kind": "playout",
        "key": "a07-1",
        "fen": "8/3k1p2/6p1/4P1P1/4K3/8/8/8 b - - 6 57",
        "solution": "Ke6",
        "moves": 2,
        "text": "Black to move. Win a pawn by putting White in zugzwang: White cannot keep both pawns.",
        "hint": "Which king move attacks the e5 pawn and faces the white king?"
      },
      {
        "kind": "puzzle",
        "id": "0eeit",
        "hint": "A king step puts White on the move in a position where every move loses ground."
      },
      {
        "kind": "playout",
        "key": "a07-2",
        "fen": "8/8/pp6/2k5/P1P5/2K5/8/8 b - - 2 57",
        "solution": "a5",
        "moves": 2,
        "text": "Black to move. A pawn move leaves White in zugzwang: whatever the king does, a pawn falls.",
        "hint": "Think about which square the white king needs."
      },
      {
        "kind": "puzzle",
        "id": "0RLYg",
        "hint": "Find the pawn move that keeps your king's route open."
      },
      {
        "kind": "playout",
        "key": "a07-3",
        "fen": "8/7k/8/7p/5PK1/8/8/8 w - - 0 64",
        "solution": "Kxh5",
        "moves": 2,
        "text": "White to move. Win the h-pawn and use the opposition so that Black's king runs out of squares.",
        "hint": "Take the pawn first. The f-pawn will do the rest."
      },
      {
        "kind": "puzzle",
        "id": "0pBWw",
        "hint": "A pawn move puts Black in zugzwang."
      },
      {
        "kind": "puzzle",
        "id": "1S8gZ",
        "hint": "Choose the king move that takes away the key square."
      }
    ],
    "remember": [
      "Zugzwang means the side to move would rather pass. In pawn endings, count spare moves and use the opposition.",
      "You do not need a threat. A quiet move that leaves the opponent without a safe move is enough.",
      "Before you move your own king or push a pawn, check that you are not giving your opponent the tempo they need."
    ]
  },
  {
    "id": "a08",
    "level": "advanced",
    "title": "Stubborn defence and fortresses",
    "tagline": "When you are worse, make it hard: find the only move, or build a position that cannot be broken.",
    "themes": [
      "defensiveMove",
      "endgame"
    ],
    "weaknessIds": [
      "defense",
      "phase-endgame",
      "endgame-pawn",
      "conversion"
    ],
    "steps": [
      {
        "kind": "explain",
        "title": "A fortress: the wrong bishop",
        "fen": "7k/8/5K1P/8/8/8/8/5B2 b - - 0 60",
        "line": [
          "Kg8",
          "Kg6",
          "Kh8",
          "Bd3",
          "Kg8",
          "Bc4+",
          "Kh8"
        ],
        "text": "Black to move. White has a bishop and a pawn on h6 against a bare king, and still cannot win. This is a fortress.\n\nThe pawn will queen on h8, a dark square. White's bishop on f1 moves on light squares only, so it can never attack h8. Black's king simply shuffles between h8 and g8. When the bishop checks the king on g8, it goes back to h8, a square the bishop cannot touch.\n\nIf White pushes the pawn to h7 while the king stands on g6, Black on h8 has no legal move and the game is a stalemate. The engine finds no way for White to make progress either.\n\nA fortress is a position where the stronger side has material but no way in. When you are worse, look for one before you resign yourself to a long defence."
      },
      {
        "kind": "explain",
        "title": "Hold the opposition",
        "fen": "8/8/4k1p1/6P1/4K3/8/8/8 b - - 4 52",
        "line": [
          "Kd6",
          "Kd4",
          "Ke6",
          "Ke4"
        ],
        "text": "Black to move. Both kings face each other on the e-file, with one square between them, and the pawns on g5 and g6 block each other. Black has to move, so Black cannot keep the opposition. The question is how to give it up safely.\n\nKd6 is the only move that holds. After Kd4 the black king steps back to e6 and the kings face each other again. Nothing has changed, and neither king can get past.\n\nThe other king moves lose. Kf7 and Kd7 let the white king step forward to d5, and Ke7 lets it reach e5. From there it walks round the pawns.\n\nStubborn defence in a pawn ending means keeping your king in front of the enemy king and stepping sideways, not backwards."
      },
      {
        "kind": "guided",
        "title": "Attack the pawn you can reach",
        "fen": "8/5pK1/4k1p1/8/7P/2P5/8/8 w - - 3 50",
        "solution": "Kh6",
        "text": "White to move. Black has two pawns on f7 and g6 and its king on e6. White has the king on g7 and pawns on h4 and c3. White is not better here, and only one move holds the draw.\n\nPlay Kh6. The king attacks the pawn on g6 and heads for g5, so Black cannot just push its f-pawn forward.",
        "wrong": {
          "Kh7": "Kh7 puts the king in the corner. After f5 Black's passed pawn on the f-file decides the game.",
          "Kf8": "Kf8 steps back from the pawns. After f5 Black's pawns run and White cannot stop them."
        }
      },
      {
        "kind": "puzzle",
        "id": "3I5T2",
        "hint": "A rook check changes the whole position."
      },
      {
        "kind": "playout",
        "key": "a08-1",
        "fen": "8/8/7p/1p2k3/1Pp5/2P1K2P/8/8 w - - 2 44",
        "solution": "Kf3",
        "moves": 1,
        "text": "White to move. This pawn ending is drawn, but only if you find the one move that holds. Every other move loses.",
        "hint": "The right move is a king move."
      },
      {
        "kind": "choice",
        "text": "Black to move. White's bishop and h-pawn cannot win, even though White is a piece up. Why?",
        "fen": "7k/8/5K1P/8/8/8/8/5B2 b - - 0 60",
        "options": [
          "The bishop on f1 cannot control the corner h8, and a pawn push to h7 would leave Black stalemated.",
          "A bishop and one pawn can never beat a bare king.",
          "Black's king can pick up the pawn on h6 in two moves."
        ],
        "correct": 0,
        "why": "The bishop moves on light squares and the queening square h8 is dark, so the king in the corner cannot be driven out. A bishop and a pawn do win in other positions, when the bishop matches the colour of the queening square. And the king on f6 guards the area, so Black cannot capture the pawn."
      },
      {
        "kind": "puzzle",
        "id": "0qq5d",
        "hint": "A bishop check lines up the king with a rook."
      },
      {
        "kind": "playout",
        "key": "a08-2",
        "fen": "8/8/6p1/1p4k1/2p3P1/2P2K2/1P6/8 b - - 2 36",
        "solution": "Kf6",
        "moves": 1,
        "text": "Black to move. The position is balanced, but only one move keeps it that way.",
        "hint": "The right move is a king move."
      },
      {
        "kind": "puzzle",
        "id": "0Zn7Z",
        "hint": "Count the pawn breaks before you move your king."
      },
      {
        "kind": "choice",
        "text": "White to move. Black has pawns on f7 and h7, and its king on g4 attacks the pawn on g5. What holds the draw?",
        "fen": "8/5p1p/5K2/6P1/6k1/8/5P2/8 w - - 2 50",
        "options": [
          "g6",
          "f3+",
          "Kg7"
        ],
        "correct": 2,
        "why": "Kg7 attacks both pawns. After Kxg5, White takes the pawn on h7 and the position stays balanced. g6 and f3+ both lose by force: Black takes the pawn on g6 or the king walks in."
      },
      {
        "kind": "playout",
        "key": "a08-3",
        "fen": "8/4k1p1/7p/4KP1P/8/8/8/8 w - - 1 44",
        "solution": "Ke4",
        "moves": 1,
        "text": "White to move. The kings are close and one pawn push would be a serious mistake. Only one move keeps the draw.",
        "hint": "The right move is a king move."
      },
      {
        "kind": "puzzle",
        "id": "2nnjT",
        "hint": "A pawn move uncovers a check from the rook."
      }
    ],
    "remember": [
      "When you are worse, ask whether a fortress exists: a position the stronger side cannot break into.",
      "A bishop and a rook pawn draw when the bishop is the wrong colour for the queening square.",
      "In pawn endings, look for the one king move that holds, and do not start a pawn race you cannot win."
    ]
  }
];
