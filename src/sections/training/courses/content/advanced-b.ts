import type { Lesson } from "../types";

export const ADVANCED_B: Lesson[] = [
  // ---------------------------------------------------------------- a09
  {
    id: "a09",
    level: "advanced",
    title: "Opposite-coloured bishops and bishop endgames",
    tagline: "Know when an extra pawn is worthless and when far-apart passed pawns win the game.",
    themes: ["bishopEndgame","endgame"],
    weaknessIds: ["endgame-minor","phase-endgame"],
    steps: [
      {
        kind: "explain",
        title: "Opposite bishops: the drawing weapon",
        fen: "8/5k2/8/5p2/2b5/6P1/5K1P/4B3 w - - 0 1",
        text: `In an opposite-coloured bishop ending each side has one bishop, and the two bishops live on different colours. White's bishop on e1 travels on dark squares, Black's bishop on c4 on light squares. They can never trade and never block each other.

White is a pawn up, with pawns on g3 and h2 against the pawn on f5, and still the position is a draw. Black's king stands in front of the pawns and his bishop controls light squares that White's bishop can never attack, so nothing can drive the defender away.

Remember this: in a pure opposite-bishop ending, one extra pawn usually does not win. Even two connected pawns are often not enough.`,
      },
      {
        kind: "explain",
        title: "Two far-apart passed pawns win",
        fen: "8/5k2/8/P7/6P1/5K2/8/2B2b2 w - - 0 1",
        line: ["Ke4","Ke6","Bf4","Be2","g5","Bb5"],
        text: `Now White has two passed pawns on a5 and g4, five files apart. Black's king on f7 is near the kingside but far from the a-pawn, and his bishop on f1 has to do the work alone on the other wing.

The defender needs the king on one side and the bishop on the other, but one wing always breaks. White's king and bishop help the pawns, and Black's bishop cannot do two jobs. White wins this position: the king walks to e4, the bishop goes to f4, and the g-pawn advances.

The rule flips: with two passed pawns far apart, and the defending king on the wrong side, opposite bishops win.`,
      },
      {
        kind: "explain",
        title: "The wrong bishop and the rook pawn",
        fen: "8/7k/5K2/7P/8/8/8/5B2 w - - 0 1",
        text: `A rook pawn needs the right bishop. White's pawn on h5 will queen on h8, a dark square, but the bishop on f1 is a light-squared bishop and can never control h8.

Black only has to keep his king on h7, h8 or g8. White cannot drive him out of the corner, and a careless move even allows stalemate. The position is a draw, although an engine may still show a small edge for White.

So before you head for a bishop ending with a rook pawn, check the colour of the corner square against the colour of your bishop.`,
      },
      {
        kind: "guided",
        title: "Your turn: bring the king",
        fen: "8/5k2/b7/P7/6P1/5K2/8/2B5 w - - 0 1",
        solution: "Ke4",
        wrong: { "g5": "g5 pushes too early. Black's king and bishop can set up a blockade and the game is drawn." },
        text: `White to move. The pawns on a5 and g4 are far apart and Black's king is on f7, a long way from the a-pawn. Do not rush the pawns. Improve your king first: Ke4 heads for the centre, where it supports the g-pawn and keeps Black's king busy.`,
      },
      { kind: "puzzle", id: "0ny11", hint: "Two passed pawns, and the bishop can only watch one of them." },
      { kind: "playout", key: "a09-1", fen: "8/1B4b1/8/P7/1k5P/6K1/8/8 w - - 0 1", solution: "a6", text: "White to move. Opposite bishops: push the right pawn and win.", hint: "Which square can the black bishop never attack?" },
      {
        kind: "choice",
        fen: "8/7k/5K2/7P/8/8/8/5B2 w - - 0 1",
        text: "White to move with a bishop and the h-pawn against a bare king. What is the verdict?",
        options: ["White wins: push the pawn and use the king to drive Black out of the corner","Draw: the bishop cannot control h8, so the black king holds the corner","White wins, but only after the bishop goes to g2"],
        correct: 1,
        why: "The pawn queens on h8, a dark square, while White's bishop on f1 is light-squared. Black's king sits on h8, g8 or h7 and cannot be driven out. You would need a dark-squared bishop for this pawn.",
      },
      { kind: "puzzle", id: "0z9u2", hint: "Look for a sacrifice that drags a defender off its post." },
      { kind: "playout", key: "a09-2", fen: "4B3/2b5/8/kPK5/5P2/8/8/8 w - - 0 1", solution: "f5", text: "White to move. Opposite bishops and two pawns: find the only winning move.", hint: "Which pawn can be pushed to a square the black bishop cannot guard?" },
      { kind: "puzzle", id: "18ZAk", hint: "The black king can walk in: count how fast." },
      {
        kind: "choice",
        fen: "8/4k3/8/8/6PP/4K3/8/2B2b2 w - - 0 1",
        text: "White to move. Opposite bishops, and White has two connected passed pawns on g4 and h4. What is the realistic result?",
        options: ["White wins: connected pawns are enough with the king's help","White wins by zugzwang: Black's king runs out of moves","Draw: the black king and bishop blockade, and the bishops can never meet"],
        correct: 2,
        why: "With the pawns close together the defender needs no second front. His king and bishop blockade the pawns and White's bishop can never challenge Black's. It is only different when the pawns are far apart.",
      },
      { kind: "playout", key: "a09-3", fen: "8/5K2/1p6/1kpBp3/8/8/8/8 b - - 0 1", solution: "c4", text: "Black to move. White has a bishop, Black has three pawns. Find the move that keeps the win.", hint: "A pawn move supported by the king." },
      { kind: "puzzle", id: "17saj", hint: "Check what happens if White promotes." },
      { kind: "puzzle", id: "1ukjP", hint: "Pawns and the king against a lone bishop." },
    ],
    remember: [
      "Opposite bishops draw easily: one extra pawn, or two connected ones, is rarely enough.",
      "They win when you have two passed pawns far apart and the defending king is on the wrong side.",
      "A rook pawn with the wrong-coloured bishop is a draw if the defending king reaches the corner.",
    ],
  },

  // ---------------------------------------------------------------- a10
  {
    id: "a10",
    level: "advanced",
    title: "Knight against bishop",
    tagline: "Open boards with pawns on both wings favour the bishop; closed ones with outposts favour the knight.",
    themes: ["knightEndgame","endgame"],
    weaknessIds: ["endgame-minor","phase-endgame"],
    steps: [
      {
        kind: "explain",
        title: "The knight loves closed positions",
        fen: "8/3b2k1/2p1p1p1/2Pp1p2/3P1P2/4P1P1/5K2/3N4 w - - 0 1",
        line: ["Nb2","Be8","Ke2","Kf8","Kd2","Ke7","Nd3"],
        text: `Count the colours. Black's pawns on c6, d5, e6, f5 and g6 all stand on light squares, the same colour as his bishop on d7. The bishop has nothing to attack and is shut in by its own pawns. That is a bad bishop.

White's knight, on the other hand, does not care about colours. Its dream square is e5. No black pawn can ever attack it, because Black's pawns on d5 and f5 have already passed d6 and f6, and the pawns on d4 and f4 support it. The bishop cannot take it either, because e5 is a dark square.

White's plan is slow but sure: bring the knight to e5 via b2 and d3, and then work on the weak squares in Black's camp.`,
      },
      {
        kind: "explain",
        title: "The bishop loves open boards",
        fen: "8/p4pk1/1p2n1p1/8/P4P2/1P2BKP1/8/8 w - - 0 1",
        line: ["Ke4","Kf6","Kd5","Nd8"],
        text: `Now the pawns are on both wings and the board is open. Material is equal, yet White is much better.

The bishop on e3 attacks the pawn on b6 from the other side of the board and still guards the kingside. Black's knight on e6 is a short-range piece: it needs many moves to get from one wing to the other.

White's king takes the chance to walk in with Ke4 and Kd5. Black's king cannot follow, because he has to watch the kingside pawns. When you have the bishop, keep pawns on both wings and open the position. When you have the knight, close it.`,
      },
      {
        kind: "guided",
        title: "Your turn: land on the outpost",
        fen: "4b3/6k1/2p1p1p1/2Pp1p2/3P1P2/3NP1P1/5K2/8 w - - 0 1",
        solution: "Ne5",
        wrong: { "g4": "g4 opens the position, which is exactly what Black's bad bishop needs. Keep it closed." },
        text: `White to move. Black's pawns on c6, d5, e6, f5 and g6 are all on light squares, and his bishop on e8 is shut in. The knight on d3 can jump to e5, the one square no black pawn can ever attack.`,
      },
      { kind: "puzzle", id: "0uhN4", hint: "A knight check can gain the tempo you need." },
      { kind: "playout", key: "a10-1", fen: "8/8/2k3P1/K7/2n5/8/8/8 w - - 0 1", solution: "Ka6", text: "White to move. The knight has just checked. Find the only king move that keeps the win.", hint: "Which way does the king step so the pawn still runs?" },
      {
        kind: "choice",
        fen: "8/p4pk1/1p2n1p1/8/P4P2/1P2BKP1/8/8 w - - 0 1",
        text: "Pawns on both wings, no passed pawns yet. Which minor piece is better here, and why?",
        options: ["The knight: it can jump over pawns","The bishop: it reaches both wings quickly and attacks the pawn on b6","Neither: with equal material the position is level"],
        correct: 1,
        why: "With pawns on both wings the long-range bishop covers the whole board, while the knight needs several moves to change wings. The bishop here attacks b6 and the white king can invade. Pieces are not worth the same in every position, and this one is clearly better for White.",
      },
      { kind: "puzzle", id: "1ZsMG", hint: "The knight is short of squares: use the king." },
      { kind: "playout", key: "a10-2", fen: "8/5k2/8/3N1p2/8/1K3p2/8/8 b - - 0 1", solution: "f4", text: "Black to move. Black has two far-advanced pawns and White has a knight. Find the key move.", hint: "A pawn push that creates a second threat." },
      { kind: "puzzle", id: "30T4A", hint: "Two connected passed pawns are hard for a lone knight to stop." },
      {
        kind: "choice",
        fen: "8/3b2k1/2p1p1p1/2Pp1p2/3P1P2/4P1P1/5K2/3N4 w - - 0 1",
        text: "Why is Black's bishop on d7 a bad piece here?",
        options: ["It is attacked by White's knight","It is on the wrong wing","Its own pawns stand on the same colour of squares as the bishop"],
        correct: 2,
        why: "A bishop is bad when its pawns are fixed on its own colour. Black's pawns on c6, d5, e6, f5 and g6 are all on light squares, so the light-squared bishop bites on them and cannot get out. The knight on d1 does not attack it, and the wing does not matter.",
      },
      { kind: "playout", key: "a10-3", fen: "5n2/3k4/8/6K1/7P/8/6P1/8 w - - 0 1", solution: "Kf6", text: "White to move. King and pawns against a knight: find the move that keeps the winning chances.", hint: "Use the king to take squares from the knight." },
      { kind: "puzzle", id: "22cVo", hint: "A quiet knight move can set up a fork on the pawn." },
      { kind: "puzzle", id: "36V6C", hint: "Where can the bishop go? Count its squares." },
    ],
    remember: [
      "The bishop wants an open board and pawns on both wings; the knight wants a closed position and an outpost.",
      "A bishop whose pawns stand on its own colour is bad. Fix the opponent's pawns on that colour.",
      "A knight is slow: it cannot change wings in time, so passed pawns far from it are dangerous.",
    ],
  },

  // ---------------------------------------------------------------- a11
  {
    id: "a11",
    level: "advanced",
    title: "Queen endgames",
    tagline: "Checks, king shelter and the passed pawn: in queen endings activity beats material.",
    themes: ["queenEndgame","endgame"],
    weaknessIds: ["endgame-queen","phase-endgame"],
    steps: [
      {
        kind: "explain",
        title: "Queen against a pawn on the seventh",
        fen: "8/8/8/8/5K2/6Q1/1p6/2k5 w - - 0 1",
        line: ["Qc3+","Kb1","Ke3"],
        text: `Black's pawn on b2 is one step from queening, and his king on c1 stands next to it. The queen alone cannot stop a pawn that is supported by its king, so White needs his own king.

The method is to check, force the black king in front of his own pawn, and use the tempo to bring the king closer. Here Qc3+ forces Kb1, which blocks the pawn. Then Ke3 walks nearer. With best play it is a forced mate in seven.

This technique wins against a knight pawn and against centre pawns when your king is close enough.`,
      },
      {
        kind: "explain",
        title: "The exceptions: bishop and rook pawns",
        fen: "8/8/8/5K2/8/6Q1/2p5/3k4 w - - 0 1",
        text: `Now Black's pawn stands on c2, a bishop pawn, with the king on d1. White's king is on f5, far from the action.

This is only a draw. With a bishop pawn or a rook pawn, Black's king sits in the corner beside the pawn, and every queen check can end in stalemate or in a quick queening. Bringing the king closer takes too long.

So when you have a queen against a pawn on the seventh, check the file first. Knight and centre pawns lose, bishop and rook pawns draw unless your king is already near.`,
      },
      {
        kind: "explain",
        title: "A passed pawn and a safe king",
        fen: "6k1/5p2/6p1/7p/3P4/8/q4PPP/3Q2K1 w - - 0 1",
        line: ["d5","Kf8","d6","Ke8","Qc1","Qe6"],
        text: `In queen endings the side with the safer king wins. White has a passed pawn on d4, and his king on g1 is covered by the pawns on f2, g2 and h2, so Black has few checks to annoy him.

White pushes the pawn: d5, then d6, tying the black king and queen to it. Black cannot stop the pawn without giving up his activity.

Before you push a passed pawn, check your own king's shelter. If the king is open, the opponent's queen will give perpetual check.`,
      },
      {
        kind: "guided",
        title: "Your turn: check first",
        fen: "8/8/8/8/5K2/6Q1/1p6/2k5 w - - 0 1",
        solution: "Qc3+",
        text: `White to move. The pawn on b2 is supported by the king on c1. Start with a check that drives the king in front of its pawn: Qc3+.`,
      },
      { kind: "puzzle", id: "1N5bp", hint: "Trade queens and count the pawn ending." },
      { kind: "playout", key: "a11-1", fen: "8/2p5/2Q5/1KP2q2/8/1k6/8/8 b - - 0 1", solution: "Qf1+", text: "Black to move. Find the check that starts a forced mate.", hint: "Keep checking until the king runs out of squares." },
      {
        kind: "choice",
        fen: "8/8/8/5K2/8/6Q1/2p5/3k4 w - - 0 1",
        text: "White to move with a queen against a pawn on c2, and the king far away. What is the realistic result?",
        options: ["White wins easily: a queen beats a pawn","Draw: Black's bishop pawn and king can hold with stalemate tricks","White wins, but only after bringing the king close"],
        correct: 1,
        why: "With a bishop pawn on the seventh and the white king far away, Black's king and pawn hold by stalemate tricks. A queen beats a knight pawn or centre pawn, but not this one.",
      },
      { kind: "puzzle", id: "0cBil", hint: "Trade queens into a pawn ending where the pawns race." },
      { kind: "playout", key: "a11-2", fen: "8/8/7p/6qk/4Q3/8/6PK/8 w - - 0 1", solution: "Kh3", text: "White to move. A quiet king move wins. Find it.", hint: "Look for a king move that creates a deadly threat." },
      { kind: "puzzle", id: "28Cp8", hint: "Give up the queen to reach a pawn ending." },
      {
        kind: "choice",
        fen: "6k1/5p2/6p1/7p/3P4/8/q4PPP/3Q2K1 w - - 0 1",
        text: "White to move. His king is sheltered and the d-pawn is passed. Which move keeps the advantage?",
        options: ["Qd3","d5","f4"],
        correct: 1,
        why: "d5 pushes the passed pawn while the king is safe, and Black's queen has to watch it. Qd3 only defends: it gives Black time to bring the queen to d5 and blockade the pawn. f4 weakens the white king and lets Black's checks start.",
      },
      { kind: "playout", key: "a11-3", fen: "5K2/4Q3/2q5/3k4/p7/P7/8/8 b - - 0 1", solution: "Qc5", text: "Black to move. Trade queens into a pawn ending that Black wins.", hint: "Offer the trade on a square the king cannot avoid." },
      { kind: "puzzle", id: "1URKN", hint: "The queen checks run along the king." },
      { kind: "puzzle", id: "25DyK", hint: "A trade of queens leaves a won king and pawn ending." },
    ],
    remember: [
      "Queen against a pawn on the seventh: wins against knight and centre pawns, but bishop and rook pawns draw if your king is far away.",
      "Before you push a passed pawn, check your king's shelter. An open king means perpetual check.",
      "A queen trade can be a winning weapon: count the pawn ending first.",
    ],
  },

  // ---------------------------------------------------------------- a12
  {
    id: "a12",
    level: "advanced",
    title: "Active rooks and cutting off the king",
    tagline: "A rook that cuts the enemy king off from the action is worth more than a pawn.",
    themes: ["rookEndgame","endgame"],
    weaknessIds: ["endgame-rook","phase-endgame"],
    steps: [
      {
        kind: "explain",
        title: "Cutting off the king",
        fen: "r7/6k1/8/3P4/3K4/8/8/4R3 w - - 0 1",
        line: ["d6","Kf7","Kc5","Ra2","d7"],
        text: `White's rook on e1 controls the whole e-file. Black's king on g7 is on the wrong side of it: he cannot cross the file to stop the pawn on d5, and his rook on a8 has to do all the work alone.

That is called cutting off the king. It is worth more than any pawn, because the cut-off king is out of the game. White now pushes the pawn with d6 and brings his own king to c5 to help it forward.

Also notice what White did not do. He did not put the rook behind the pawn or on a passive square. The rook sits where it takes away squares from the enemy king.`,
      },
      {
        kind: "explain",
        title: "Active rooks, passive rooks",
        fen: "r7/5k2/8/3P4/3K4/8/8/4R3 w - - 0 1",
        text: `The same idea with Black's king on f7. White to move wins, but only with the right moves. The pawn push d6 and the king move Kc5 both win. Rook moves that leave the e-file, like Rb1 or Rd1, let the black king cross and the game is drawn.

In rook endings the rule is simple: keep the rook active. Active means it cuts the king off, checks from behind or the side, or attacks pawns. A rook that only defends is usually a rook that loses.

And when you are the defender, do the same: put your rook behind the passed pawn or to the side, and give checks from a distance.`,
      },
      {
        kind: "guided",
        title: "Your turn: cut the king off",
        fen: "r7/6k1/8/2P5/2K5/8/8/4R3 w - - 0 1",
        solution: "Rf1",
        wrong: { "Ra1": "Ra1 offers a trade, but Black simply takes with Rxa1 and you have lost a rook." },
        text: `White to move. Black's king is on g7 and the pawn is on c5. Before you push, use the rook to cut the king off: Rf1 takes the f-file away, so the king cannot come across to the pawn.`,
      },
      { kind: "puzzle", id: "0rGip", hint: "Check with the rook, then push the pawn with another check." },
      { kind: "playout", key: "a12-1", fen: "8/5R2/r1k5/p7/5K2/P3R3/8/1r6 w - - 0 1", solution: "Rf6+", text: "White to move. Two rooks against two rooks. Find the check that wins material.", hint: "A check along the sixth rank hits the king and the rook behind it." },
      {
        kind: "choice",
        fen: "r7/6k1/8/3P4/3K4/8/8/7R w - - 0 1",
        text: "White to move. Black's king is on g7 and White's rook is on h1. Which move keeps the win?",
        options: ["Rb1","Rf1","Rh7+"],
        correct: 1,
        why: "Rf1 cuts the black king off along the f-file, and then the pawn marches. Rb1 gives Black time to bring the king to the pawn, and Rh7+ loses the rook to the king, so the game is lost.",
      },
      { kind: "puzzle", id: "0fRER", hint: "The rook belongs behind the passed pawn." },
      { kind: "playout", key: "a12-2", fen: "8/8/8/5p2/4k3/5RK1/6P1/5r2 b - - 0 1", solution: "f4+", text: "Black to move. Find the winning pawn check.", hint: "The pawn can give check." },
      { kind: "puzzle", id: "1LgGz", hint: "A check on the h-file wins the rook behind the king." },
      {
        kind: "choice",
        fen: "r7/6k1/8/3P4/3K4/8/8/4R3 w - - 0 1",
        text: "Why is White's rook on e1 so strong in this position?",
        options: ["It cuts the black king off along the e-file","It attacks the black rook","It protects the pawn from behind"],
        correct: 0,
        why: "The rook controls the e-file, so Black's king cannot come across to stop the pawn. It does not attack the rook on a8, and it is not behind the pawn on d5, so the other two answers describe something that is not on the board.",
      },
      { kind: "playout", key: "a12-3", fen: "8/8/1R6/4k3/pKP5/8/8/r7 b - - 0 1", solution: "Rb1+", text: "Black to move. A rook check starts a forcing line.", hint: "The rook can check along a file." },
      { kind: "puzzle", id: "2bSqR", hint: "Push the pawn with tempo and count the checks." },
      { kind: "puzzle", id: "1E1wT", hint: "Push the pawn and see which White move is forced." },
    ],
    remember: [
      "Cut the enemy king off with your rook along a file or a rank, and the pawn will walk.",
      "Keep the rook active: check from behind or from the side, and never sit passively in front of the pawn.",
      "The defender should also stay active: rook behind or beside the passed pawn, checks from a distance.",
    ],
  },

  // ---------------------------------------------------------------- a13
  {
    id: "a13",
    level: "advanced",
    title: "Pawn endgames: triangulation, outside passer, breakthrough",
    tagline: "Win a tempo with the king, decoy the king with a far pawn, or break through with a sacrifice.",
    themes: ["pawnEndgame","endgame"],
    weaknessIds: ["endgame-pawn","phase-endgame"],
    steps: [
      {
        kind: "explain",
        title: "Triangulation: lose a tempo",
        fen: "8/8/8/2k3p1/6P1/3K4/8/8 w - - 0 1",
        line: ["Ke4","Kd6","Kf5","Kd7","Kf6","Ke8","Kxg5"],
        text: `The pawns on g4 and g5 are locked, so only the kings matter. White to move wins, but only with Ke4. Any other king move, such as Ke3 or Kc3, lets Black take the opposition and hold the draw. After Ke4 Black's king has to give way, and White's king marches to f5 and wins the pawn on g5.

Look at what decides this: whose move it is. If the same position stood with Black to move, Black would draw. That is the reason triangulation exists. When a position is won only if the other side were to move, the attacking king walks a triangle of three squares to come back to where it started, while the defender's king can only shuffle between two squares. The tempo has changed hands and the position is the same one, but now with the defender to move.

Use it when your king cannot take the opposition directly and the defender has no triangle of his own.`,
      },
      {
        kind: "explain",
        title: "The outside passed pawn",
        fen: "8/5p2/4k1p1/8/P2K4/8/5P2/8 w - - 0 1",
        line: ["a5","Kd6","a6","Kc7","Ke5","Kb6","f4"],
        text: `White has a passed pawn on a4, and Black has no pawn on that wing. The pawns on f2, f7 and g6 are on the kingside. The a-pawn is an outside passed pawn: it stands far from the other pawns.

White pushes it with a5. Black's king must go and stop it, for example with Kd6, and then it is far from the kingside. White's king walks over to the kingside pawns and wins them, while the passed pawn keeps Black's king busy.

Treat an outside passed pawn like an extra piece. It decoys the enemy king, and your own king takes everything else. Before you trade into a pawn ending, ask who has the outside passer.`,
      },
      {
        kind: "explain",
        title: "Breakthrough: a sacrifice makes a passer",
        fen: "6k1/ppp5/8/PPP5/8/8/8/6K1 w - - 0 1",
        line: ["b6","axb6","c6","bxc6","a6"],
        text: `Three pawns against three pawns on neighbouring files look blocked, but a sacrifice can crack them. White to move, and the kings are far away, so only the pawns count.

White plays b6. If Black takes with axb6, then c6! bxc6 and the a-pawn runs: a6 and a7 cannot be stopped. If Black takes with cxb6, then a6! does the same on the other side. In both cases the sacrificed pawns remove the guards and one pawn is left free.

The pattern needs your three pawns on the fifth rank facing three pawns on the seventh. Look for it whenever both sides have pawns on three neighbouring files.`,
      },
      {
        kind: "guided",
        title: "Your turn: the breakthrough",
        fen: "8/ppp3k1/8/PPP5/8/8/6K1/8 w - - 0 1",
        solution: "b6",
        then: ["axb6", "c6", "bxc6", "a6"],
        wrong: { "a6": "a6 lets Black take with bxa6 and the pawns are blocked, so you simply lose a pawn.", "c6": "c6 lets Black answer bxc6 and Black's pawns stay solid while you have lost a pawn." },
        text: `White to move. Black's king is on g7, far from the queenside, and the pawns face each other. A quiet move gets nowhere. Sacrifice with b6: after axb6 or cxb6 one of your pawns will break through.`,
      },
      { kind: "puzzle", id: "14vNW", hint: "A pawn is hanging: take it, then check who has the opposition." },
      { kind: "playout", key: "a13-1", fen: "8/ppp3k1/8/PPP5/8/8/6K1/8 b - - 0 1", solution: "Kf6", text: "Black to move. Both sides can break through, so the king that arrives first wins. Find the winning move.", hint: "A king move toward the centre." },
      {
        kind: "choice",
        fen: "8/5p2/4k1p1/8/P2K4/8/5P2/8 w - - 0 1",
        text: "White to move. White has a passed a-pawn, Black has two pawns against one on the kingside. Who is better?",
        options: ["White: the passed a-pawn is an outside passer that decoys Black's king","Black: two pawns against one on the kingside are an advantage","Equal: both kings are active and the pawns balance"],
        correct: 0,
        why: "The a-pawn is far from every other pawn. Black's king has to go to stop it, and then White's king eats the kingside pawns. The kingside majority is slow and needs the king. A far-away passed pawn is much more valuable.",
      },
      { kind: "puzzle", id: "1ETI8", hint: "A quiet pawn move fixes the target before the king moves." },
      { kind: "playout", key: "a13-2", fen: "8/4k3/5p2/5P2/6K1/8/8/8 w - - 0 1", solution: "Kh5", text: "White to move. The pawns on f5 and f6 are locked, so the kings decide. Find the only winning king move.", hint: "Go around the pawn." },
      { kind: "puzzle", id: "2Mfwc", hint: "Count who reaches the pawns first." },
      {
        kind: "choice",
        fen: "7k/1ppp4/8/1PPP4/8/8/8/6K1 w - - 0 1",
        text: "Three pawns face three pawns and the kings are far away. Which move wins?",
        options: ["b6","c6","d6"],
        correct: 1,
        why: "The central sacrifice c6! wins: after dxc6, b6! cxb6 and the c-pawn runs to c8, and after bxc6, d6! cracks the other side in the same way. The sacrifices b6 and d6 only lose a pawn, because Black can take and stay solid.",
      },
      { kind: "playout", key: "a13-3", fen: "8/8/8/6p1/3k2P1/1K6/5P2/8 b - - 0 1", solution: "Ke4", text: "Black to move. Black's king is nearer to the kingside pawns. Find the winning move.", hint: "Go toward the pawns that can be attacked." },
      { kind: "puzzle", id: "1jKl3", hint: "Trade pawns first, then the kings decide." },
      { kind: "puzzle", id: "1G5Fe", hint: "A far-advanced pawn race: count who queens first." },
    ],
    remember: [
      "Triangulation loses a tempo with the king. Use it when the position would be won if only it were the other side's turn.",
      "An outside passed pawn is like an extra piece: it decoys the king while your king takes the other pawns.",
      "With pawns facing each other on three neighbouring files, look for a sacrifice that creates a passed pawn.",
    ],
  },

  // ---------------------------------------------------------------- a14
  {
    id: "a14",
    level: "advanced",
    title: "The second weakness and slow conversion",
    tagline: "One target gets defended. Create a second one, and do not hurry to cash in.",
    themes: ["advantage","endgame"],
    weaknessIds: ["conversion","phase-endgame"],
    steps: [
      {
        kind: "explain",
        title: "Two targets are better than one",
        fen: "r5k1/pp3pp1/4p2p/8/8/P3P1P1/1P3PKP/2R5 w - - 0 1",
        line: ["Rc7","b5","Kf3","g5","Ke4","Kg7","Kd4"],
        text: `White is a little better: his rook is more active and his pawns are healthier. But there is no direct win. A single weakness is easy to defend, because the defender can put his rook and king on guard.

The rook goes to the seventh rank with Rc7. Now it attacks the pawns on b7 and f7 at the same time. Black saves b7 with b5, but then the rook hits a7, which is only guarded by the rook on a8. Black's rook and king are both tied down.

White does not hurry. He brings his king to the centre with Kf3, Ke4 and Kd4, and the defender has no way to meet the second wave. That is the plan: create a second weakness, keep both under pressure and improve your worst piece before you cash in.`,
      },
      {
        kind: "explain",
        title: "A quiet move that keeps everything",
        fen: "3r4/Rpr1p1k1/5pp1/3P4/3nP3/8/P3BPP1/1R3K2 b - - 2 24",
        line: ["Rh8","g3","Rh1+","Kg2","Rxb1"],
        text: `In a better position you do not always need a check or a capture. Black to move. Instead of looking for a capture, Black plays the quiet rook move Rh8.

It threatens Rh1+. The white king on f1 and the rook on b1 stand on the same rank, so after the check the king must step off and the rook falls. White cannot cover the h-file in time, and even g3 does not help.

The lesson is the same as with slow conversion: look for the move that creates a decisive threat without giving the opponent any counterplay.`,
      },
      {
        kind: "guided",
        title: "Your turn: a quiet deflection",
        fen: "5k2/ppq3pQ/2p4p/2Pp2b1/3P2P1/3B3P/PP4K1/8 w - - 6 32",
        solution: "Bg6",
        wrong: { "Qxg7+": "Qxg7+ takes a pawn, but the black queen simply recaptures with Qxg7 and you have lost your queen." },
        text: `White to move. Your queen is on h7, and the pawn on g7 is guarded by the black queen on c7. Do not grab anything. Bg6 is a quiet move that threatens Qh8+, and Black runs out of good defences.`,
      },
      { kind: "puzzle", id: "1fPoj", hint: "Count the pawns and find the safe capture." },
      { kind: "playout", key: "a14-1", fen: "5r1k/3q1pp1/Q1p3rp/P3n3/3pPB2/1P1P3P/2P2PP1/R3R2K b - - 4 27", solution: "c5", text: "Black to move. White's queen is deep in your camp. Find the quiet move that traps it.", hint: "A pawn move, not a check." },
      {
        kind: "choice",
        fen: "r5k1/pp3pp1/4p2p/8/8/P3P1P1/1P3PKP/2R5 w - - 0 1",
        text: "White to move. Which idea does the rook move Rc7 express?",
        options: ["It attacks b7 and f7 at the same time, so the defender cannot hold everything","It threatens mate on the back rank","It wins the pawn on a7 at once"],
        correct: 0,
        why: "The rook on the seventh attacks two pawns at once, and each defender is tied to one of them. It does not threaten mate, because Black's king has room, and Rc7 does not win a7 by force, because b7 stands in the way and the rook on a8 guards a7.",
      },
      { kind: "puzzle", id: "4OIRO", hint: "A quiet queen move leaves the white pieces loose." },
      { kind: "playout", key: "a14-2", fen: "r2r3k/pq1bNppp/3Q3n/2p3N1/8/8/PPPR1PPP/5RK1 b - - 10 19", solution: "Be8", text: "Black to move. Find the quiet bishop move that wins material.", hint: "The bishop gets out of the way." },
      { kind: "puzzle", id: "49eDW", hint: "Calculate the knight move and the rook that follows." },
      {
        kind: "choice",
        fen: "r5k1/p1R2pp1/4p2p/1p6/8/P3P1P1/1P3PKP/8 w - - 0 1",
        text: "White to move. The rook on c7 is active. What is the best attitude?",
        options: ["Rxa7, grabbing a pawn at once","Kf3, bringing the king while both targets stay","b4, fixing the queenside at once"],
        correct: 1,
        why: "Rxa7 loses the rook to Rxa7. b4 is playable but commits a pawn early and gives Black squares to work with. The king is the piece that is not yet working, so improve it first.",
      },
      { kind: "playout", key: "a14-3", fen: "1k1r2r1/1pp2Qb1/3p3p/4p1p1/4P3/P1R2N1P/2P5/2K1Bq2 w - - 0 1", solution: "Qxc7+", text: "White to move. Find the check that keeps the attack alive.", hint: "The queen takes with check." },
      { kind: "puzzle", id: "2HAHl", hint: "Find the quiet pawn move." },
      { kind: "puzzle", id: "1DWuD", hint: "Find the quiet rook move, then calculate the queen check." },
    ],
    remember: [
      "A single weakness is easy to defend. Create a second one on the other wing and keep both under pressure.",
      "When you are better, improve your worst piece first. Do not rush to cash in.",
      "The best move in a won position is often a quiet one that stops all counterplay.",
    ],
  },

  // ---------------------------------------------------------------- a15
  {
    id: "a15",
    level: "advanced",
    title: "Calculation: candidates, forcing lines, long combinations",
    tagline: "List every check, capture and threat, then follow the forcing line until the position is quiet.",
    themes: ["crushing","middlegame"],
    weaknessIds: ["tunnel-vision","critical"],
    steps: [
      {
        kind: "explain",
        title: "Candidates: checks, captures, threats",
        fen: "4k3/1p1b1rp1/p5q1/2Bp4/6PQ/1PP2r2/P7/5RK1 w - - 0 1",
        line: ["Qh8+","Rf8","Qxf8+","Rxf8","Rxf8#"],
        text: `Good calculation starts with a list. Write down your candidate moves, and begin with the forcing ones, because they leave the opponent the fewest answers: checks first, then captures, then threats.

White to move. The checks are Qe7+, Qd8+, Qh8+, Qe1+ and Re1+. Look at the replies. After Qe7+ Black simply takes the queen with Rxe7, and after Qd8+ the king takes it. The checks on e1 let Black block with Be6 or Re7.

Qh8+ is different. Black has exactly one legal answer, Rf8. When the reply is forced, you can calculate deep, because the tree has no branches. Here it ends in mate: Qxf8+ Rxf8 Rxf8#.`,
      },
      {
        kind: "explain",
        title: "Follow the forcing line to the end",
        fen: "6r1/3Pk3/7p/1p1pP3/1P1r2q1/8/1Q5P/1BB2R1K b - - 0 1",
        line: ["Qf3+","Rxf3","Rd1+","Rf1","Rxf1#"],
        text: `Black to move. Every move of this combination is a check, so White has almost no choice and you can see the whole line before you play the first move.

Black starts with Qf3+. If White blocks with Qg2, then Qxg2 is mate, because the rook on g8 guards the queen. So White must take: Rxf3.

Now the rook has left f1. Black plays Rd1+, and White's only answer is Rf1. Then Rxf1 is mate: the rook on g8 covers g2, so the king on h1 has no square.

Notice the habit: at every step ask "what are all the legal replies?" If there is only one, keep going.`,
      },
      {
        kind: "explain",
        title: "Long combinations: stop and count",
        fen: "3r2k1/1r3ppp/1bp1P3/5P2/1n2P1PP/q1N4Q/3NK2B/R4R2 b - - 0 1",
        line: ["Rxd2+","Kxd2","Qb2+","Kd1","Qxa1+"],
        text: `A long combination is only as good as the position at its end. Keep calculating until the position is quiet, with no checks or captures left, and then count material and look at both kings.

Black to move. Black plays Rxd2+, giving a rook for a knight. After Kxd2 there is Qb2+, and White's best is Kd1. Now Qxa1+ takes the rook on a1 with check.

Count at the end: Black gave a rook for a knight and then won a rook, so he is about a knight up, and the white king is still exposed. If you had stopped after Kxd2 you would only have seen a sacrifice. The final count is what shows that it works.`,
      },
      {
        kind: "guided",
        title: "Your turn: the forcing check",
        fen: "6k1/R3p2p/6pb/2P5/3BP1q1/2P3N1/2Qn1KPP/1r6 b - - 0 1",
        solution: "Rf1+",
        then: ["Nxf1", "Qf4+", "Ke2", "Qxf1#"],
        wrong: { "Qf4+": "Qf4+ is a check, but White simply answers Ke2 and the king runs away from the net.", "e6": "e6 is too slow. Black has a forced attack right now, and a quiet move gives White time to defend." },
        text: `Black to move. List the checks first: Rf1+ is one of them, and Qf4+ is another. White's king on f2 is short of squares.

Try the rook check. The knight on d2 protects the rook, so the king cannot take it, and White's only move is Nxf1. Then Qf4+ leads to a forced mate.`,
      },
      { kind: "puzzle", id: "0peK4", hint: "Start with the checks and captures, and see what a sacrifice on c2 opens." },
      { kind: "playout", key: "a15-1", fen: "1r4k1/5pp1/4p2p/p7/4Nq2/3Q4/KbB2P1P/3R4 w - - 0 1", solution: "Qd8+", text: "White to move. There is a forced mate in three. Start with a check that gives up the queen.", hint: "Which check forces the rook to capture?" },
      { kind: "puzzle", id: "1PVsn", hint: "After the sacrifice, keep giving checks and see where the king ends up." },
      {
        kind: "choice",
        fen: "r6k/pp4pp/5br1/2PQ4/1P6/6qP/P5P1/3R1RK1 w - - 0 1",
        text: "White to move. Black's queen and rooks are aimed at your king. Which move does calculation justify?",
        options: ["Rxf6","Qd8+","Qxb7"],
        correct: 1,
        why: "Qd8+ is a queen sacrifice that forces a mate: Rxd8, Rxd8+, Bxd8 and Rf8#, because the pawns on g7 and h7 block the black king. Rxf6 and Qxb7 look natural, but they are slow, and Black's queen and rooks decide the game.",
      },
      { kind: "playout", key: "a15-2", fen: "r4rk1/p2q1ppp/1b2p3/2p5/7P/P1B5/2K5/Q5R1 w - - 0 1", solution: "Rxg7+", text: "White to move. Mate in three, starting with a rook sacrifice.", hint: "A check on g7 pulls the king to the corner." },
      { kind: "puzzle", id: "0pOyt", hint: "A sacrifice on d5 opens a line. Calculate the checks that follow." },
      {
        kind: "choice",
        fen: "1k1r4/pp5p/q7/3pN3/4n1Q1/1n3P2/P1R3PP/6K1 w - - 0 1",
        text: "White to move. Black has two knights loose in your camp. Which move wins?",
        options: ["fxe4","Qxe4","Qc8+"],
        correct: 2,
        why: "Qc8+ forces Rxc8, because the king cannot take a queen protected by the rook on c2. Then Nd7+ is answered only by Ka8, and Rxc8 is mate. The pawn capture fxe4 only regains a knight and the game stays balanced. Qxe4 loses the queen to dxe4.",
      },
      { kind: "playout", key: "a15-3", fen: "6k1/5ppp/1p1n2q1/p2Qn3/8/6P1/PBr2PKP/3R4 w - - 0 1", solution: "Qa8+", text: "White to move. Mate in three, and the first move is a check.", hint: "The back rank is the target." },
      { kind: "puzzle", id: "1gv8B", hint: "Count the checks after the rook sacrifice: where can the king and the bishop go?" },
      { kind: "puzzle", id: "1mPZt", hint: "Two sacrifices in a row: count what is left of the black king's cover at the end." },
    ],
    remember: [
      "Make a list of candidates and start with the forcing ones: checks, captures, threats.",
      "If the opponent has only one legal reply, follow it. Calculate every branch to the end, not just the first move.",
      "Stop when the position is quiet, then count material and king safety before you commit.",
    ],
  },
];
