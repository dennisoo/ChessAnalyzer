// One concrete habit per finding: a rule the player can apply at the board, in a few words.

const HABITS: Record<string, string> = {
  "phase-opening": "Know your first ten moves in your main openings; when the book ends, ask what the last move changed.",
  "phase-middlegame": "Before every move, ask what your opponent's last move threatens and which of your pieces is loose.",
  "phase-endgame": "In the endgame, bring your king first: count tempi before you push a pawn.",
  "piece-p": "Before a pawn move, look at the squares it stops guarding: pawns never move back.",
  "piece-n": "Before a knight move, check what the knight was guarding and whether its new square is safe.",
  "piece-b": "Before a bishop move, check that the diagonal it leaves is not the one your king needed.",
  "piece-r": "Before a rook move, check your back rank: who guards it once the rook is gone?",
  "piece-q": "Before a queen move, count the enemy pieces that can attack her on the new square.",
  "piece-k": "Before a king move, look at every check your opponent has afterwards.",
  "mt-capture": "Before you capture, count attackers and defenders and ask what the captured piece was holding.",
  "mt-check": "Give a check only if you know what you do after the king moves.",
  "mt-quiet": "On a quiet move, run the blunder check: their threat, my loose pieces, their checks and captures.",
  "struct-doubled": "With doubled pawns, use the open file they gave you instead of defending the weak pawn.",
  "struct-isolated": "With an isolated pawn, keep pieces on and play actively; against it, blockade the square in front.",
  "struct-backward": "A backward pawn needs its break: prepare the push that frees it before it becomes a target.",
  "struct-passed": "Push your passed pawn only with support: king and rook behind it.",
  "struct-oppPassed": "Blockade an enemy passed pawn with a piece in front of it, then attack it from the side.",
  "struct-oppositeCastling": "With opposite-side castling, count tempi: attack first, defend only when you must.",
  "endgame-pawn": "In pawn endings, count every tempo and know the opposition before you move the king.",
  "endgame-rook": "In rook endings, keep your rook active and behind passed pawns; cut the enemy king off.",
  "endgame-minor": "In minor-piece endings, improve the king first and keep pawns on the right colour.",
  "endgame-queen": "In queen endings, keep your king safe from checks before you push a pawn.",
  "endgame-mixed": "Trade the pieces that help your opponent most and keep your most active one.",
  "time-trouble": "Keep a fifth of your clock for the middlegame: play the opening moves you know quickly.",
  "tunnel-vision": "After their capture or check, rescan the whole board before you recapture.",
  defense: "When worse, look for the move that makes your opponent's life hardest, not the safest-looking one.",
  "miss-mate": "When the enemy king is short of squares, list every check before a quiet move.",
  "blunder-mate": "Before each move, look at every check your opponent has next and keep a flight square.",
  "miss-backRankMate": "Look at the enemy back rank: blocked by its own pawns means a rook or queen may land there.",
  "blunder-backRankMate": "Make luft early (h3 or g3) and never leave your back rank guarded by one piece only.",
  "miss-fork": "Scan the squares your knights and queen can reach: does one of them hit two targets?",
  "blunder-fork": "Before you move, check which enemy knight or queen jump would hit two of your pieces.",
  "miss-pin": "Look along your bishops' and rooks' lines for a piece with something bigger behind it.",
  "blunder-pin": "Do not line up your king or queen behind a piece on an open line.",
  "miss-skewer": "On open lines, look for a big piece in front of a smaller one: check it and take what is behind.",
  "blunder-skewer": "Keep king and queen off the same open line as your other pieces.",
  "miss-hangingPiece": "At the start of your turn, ask which enemy piece is undefended.",
  "blunder-hangingPiece": "After choosing a move, check every piece it stopped protecting.",
  conversion: "When you are winning, trade pieces and stop counterplay instead of hunting a fast finish.",
  "cause-threat": "Before you move, ask what your opponent's last move wants.",
  "cause-greedy": "Before you capture, look at their best reply after the capture.",
  "cause-sac": "Sacrifice only when you can see two forcing moves that win more back.",
  "cause-quiet": "In quiet positions, find your worst piece and improve it.",
  rushed: "When only one move holds, sit on your hands for ten seconds.",
  critical: "When the position gets tense, check every forcing move of your opponent before you choose.",
  "tilt-game": "After a mistake, take one full breath and read the board again.",
  "tilt-session": "Stop after two losses in a row.",
  "session-long": "Your best games are the first five: take a real break after that.",
};

/** Habit for a finding id; prefixes cover openings, traps and repeated positions */
export const habitOf = (id: string): string =>
  HABITS[id] ??
  (id.startsWith("opening-")
    ? "Replay your games in this opening and learn the move where they went wrong."
    : id.startsWith("trap-")
      ? "Learn this trap's key move so you see it one move earlier."
      : id.startsWith("repeat-")
        ? "Learn the right move in this position once: it keeps coming back."
        : "Before every move: their threat, your loose pieces, their checks and captures.");
