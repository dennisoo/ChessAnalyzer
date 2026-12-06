// Extra teaching data for the openings trainer: trap metadata, more traps, pawn structures.
// Pure data, no imports (also checked directly with Node: scripts/check-opening-traps.mjs).
// `family` matches OpeningLine.family.

export type Side = "white" | "black";

/** Who falls for the trap ("both" = a sharp line where both sides must know the theory). */
export const TRAP_FALLS: Record<string, Side | "both"> = {
  "Poisoned Pawn": "black",
  "Poisoned pawn in the Winawer": "white",
  "Smothered mate": "black",
  "Legal's mate": "black",
  "Blackburne Shilling Gambit": "white",
  "Fried Liver idea": "black",
  "Noah's Ark trap": "white",
  "Elephant trap": "white",
  "Qe2 trap": "black",
  "Bg5 mating trap": "black",
};

export interface ExtraTrap {
  family: string;
  name: string;
  /** SAN from the start position */
  moves: string;
  falls: Side | "both";
  explanation: string;
}

export const EXTRA_TRAPS: ExtraTrap[] = [
  {
    family: "Bishop's Opening",
    name: "Legal's mate (Bishop's Opening)",
    moves: "e4 e5 Bc4 d6 Nf3 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#",
    falls: "black",
    explanation: "The same famous pattern arises by transposition: Black pins the f3-knight and greedily takes the queen, but the pinned knight takes e5 and the bishop and knights mate on d5.",
  },
  {
    family: "Ruy Lopez",
    name: "Greedy 5.Nxe5 in the Exchange",
    moves: "e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 Nxe5 Qd4 Nf3 Qxe4+ Qe2 Qxe2+ Kxe2",
    falls: "white",
    explanation: "After the Exchange, grabbing e5 looks free, but ...Qd4 forks the knight and the e4-pawn. Black regains the pawn with check and White's extra pawn is gone.",
  },
  {
    family: "Vienna Game",
    name: "Frankenstein-Dracula",
    moves: "e4 e5 Nc3 Nf6 Bc4 Nxe4 Qh5 Nd6 Bb3 Nc6 Nb5 g6 Qf3 f5 Qd5 Qe7 Nxc7+ Kd8 Nxa8 b6",
    falls: "both",
    explanation: "A wild mutual-attack line: both sides grab material and chase kings, and one slip decides it. Know it well before you step in as either color.",
  },
];

export interface Structure {
  family: string;
  name: string;
  fen: string;
  white: string[];
  black: string[];
  /** One sentence for the coach */
  coach: string;
}

export const STRUCTURES: Structure[] = [
  {
    family: "King's Indian Defense",
    name: "Classical center (d5 vs e5)",
    fen: "r1bq1rk1/ppp1npbp/3p1np1/3Pp3/2P1P3/2N2N2/PP2BPPP/R1BQ1RK1 w - - 1 9",
    white: ["Play on the queenside with c5 or b4: that is where White has the space.", "Keep the knight on f3 and the bishop on e2 solid against ...f5."],
    black: ["Attack the kingside with ...f5 and ...g5: the pawn storm is the plan.", "The bishop on g7 is blocked by e5 for now, so use ...Nh5 and ...f5 to free it."],
    coach: "Both sides race on opposite wings: White on the queenside, Black with ...f5 on the kingside.",
  },
  {
    family: "Sicilian Defense",
    name: "Najdorf with ...e5 (hole on d5)",
    fen: "rn1qkb1r/1p3ppp/p2pbn2/4p3/4P3/1NN1B3/PPP2PPP/R2QKB1R w KQkq - 2 8",
    white: ["Aim a knight at d5; it is a permanent outpost.", "Castle long and play on the queenside, or attack with g4-g5."],
    black: ["Trade the knight that lands on d5 whenever possible, ...Bxd5.", "Break with ...d5 once your pieces are ready, or play ...b5 to gain space."],
    coach: "The d5 square is the heart of this structure: whoever controls it is happier.",
  },
  {
    family: "Sicilian Defense",
    name: "Scheveningen (d6 + e6)",
    fen: "rnbq1rk1/pp2bppp/3ppn2/8/3NP3/2N5/PPP1BPPP/R1BQ1RK1 w - - 4 8",
    white: ["Expand on the kingside with f4, Kh1, Bf3 and sometimes g4-g5.", "The knight on d4 is strong; trade pieces only if it helps the attack."],
    black: ["Stay compact and wait, then strike with ...d5 or ...b5 and ...Bb7.", "Use the half-open c-file: ...Qc7, ...Rc8 and ...Nbd7-e5."],
    coach: "Black looks passive but is a coiled spring: ...d5 or ...b5 at the right moment changes everything.",
  },
  {
    family: "French Defense",
    name: "Advance chain (e5 vs d5)",
    fen: "r1b1kbnr/pp3ppp/1qn1p3/2ppP3/3P4/2P2N2/PP3PPP/RNBQKB1R w KQkq - 3 6",
    white: ["Defend the d4-pawn (c3, Nf3, Be2, Nbd2) and keep the space advantage.", "Prepare f4 and a kingside attack if Black stays passive."],
    black: ["Attack the base of the chain on d4 with ...c5, ...Nc6, ...Qb6.", "Free the bad bishop on c8 via ...Bd7-b5 or ...Bd7-a4, or strike with ...f6."],
    coach: "Always attack the base of the pawn chain: here that means d4.",
  },
  {
    family: "Caro-Kann Defense",
    name: "Classical (open d-file, e6/c6)",
    fen: "r2qkbnr/pp1n1ppp/2p1p3/8/3P4/3Q1NN1/PPP2PPP/R1B1K2R w KQkq - 0 9",
    white: ["Use the extra central space and active pieces; Bf4 and Ne5 are typical ideas.", "Castle long and push the h-pawn if Black castles short."],
    black: ["Solid structure with no weak pawns: complete development with ...Ngf6 and ...Be7.", "Strike with ...c5 to free the position, or play ...Qa5+ to gain tempi."],
    coach: "Black has no weaknesses and a healthy bishop outside the chain, so patience is Black's friend.",
  },
  {
    family: "Ruy Lopez",
    name: "Closed Ruy: Chigorin center",
    fen: "r1b2rk1/2q1bppp/p2p1n2/npp1p3/3PP3/2P2N1P/PPB2PP1/RNBQR1K1 w - - 1 12",
    white: ["Keep the center tense and aim for d4-d5 to gain space on the queenside.", "Reroute the knight with Nbd2-f1-g3 and attack the kingside."],
    black: ["Pressure d4 with ...c5, ...Nc6 and ...Qc7, and meet d5 with ...c4.", "Use the knight on a5 and the b4-b3 ideas to harass the Bc2."],
    coach: "This is the classic closed Ruy Lopez fight: White's space against Black's flexible, solid center.",
  },
  {
    family: "Queen's Gambit",
    name: "Carlsbad structure",
    fen: "r1bqrnk1/ppp1bppp/5n2/3p2B1/3P4/2NBPN2/PPQ2PPP/R3K2R w KQ - 7 10",
    white: ["Launch the minority attack: b4-b5 to create a weak c6/c7 pawn.", "Or break in the center with e4 when the pieces are ready."],
    black: ["Play on the kingside with ...Ne4, ...f5 and ...Ng6-f4.", "Trade the light-squared bishops to take pressure off the queenside."],
    coach: "Minority attack for White, kingside play for Black: remember these two plans and you know the Carlsbad.",
  },
  {
    family: "Dutch Defense",
    name: "Stonewall (pawns on c6, d5, e6, f5)",
    fen: "rnbq1rk1/pp4pp/2p1pn2/3p1p2/2PP4/NP3NP1/P3PPBP/R2Q1RK1 b - - 0 9",
    white: ["The e5-square is weak for Black: put a knight there when possible.", "Attack the light-square weaknesses with c5 and the b4-b5 break."],
    black: ["Use the e4-square for a knight and push for a kingside attack.", "Trade the bad light bishop only if it fits the plan; watch for Ne5."],
    coach: "Whoever owns e4 and e5 wins the Stonewall: Black wants the first, White the second.",
  },
  {
    family: "Grunfeld Defense",
    name: "Big center vs ...c5 and ...Bg7",
    fen: "rnbqk2r/pp2ppbp/6p1/2p5/3PP3/2P2N2/P4PPP/R1BQKB1R w KQkq - 0 8",
    white: ["Keep the d4-pawn strong and use the central space to attack.", "Be ready to push d5 or e5 when Black's pieces are on the wrong squares."],
    black: ["Hit the center with ...c5, ...Nc6, ...Bg4 and ...Qa5.", "The long diagonal and ...Rd8/...Rc8 turn the big center into a target."],
    coach: "A big center is only an asset if you can hold it: Black's whole game is to attack it.",
  },
  {
    family: "Italian Game",
    name: "Slow Italian (Giuoco Pianissimo)",
    fen: "r1bq1rk1/bpp2ppp/p1np1n2/4p3/4P3/1BPP1N2/PP3PPP/RNBQR1K1 w - - 2 9",
    white: ["Play Nbd2-f1-g3 and prepare d4 or a kingside attack.", "Keep the bishop on b3 pointed at f7 and play a4 to restrain ...b5."],
    black: ["Hold e5 and aim for the ...d5 break to free your game.", "Place the bishop on a7 and the knight on e6 for active play."],
    coach: "A maneuvering game: whoever breaks in the center first with d4 or ...d5 gets the better version.",
  },
  {
    family: "London System",
    name: "Classic London setup",
    fen: "r1bq1rk1/pp3ppp/2nbpn2/2pp4/3P4/2PBPNB1/PP1N1PPP/R2QK2R b KQ - 2 8",
    white: ["Aim for Ne5 and f4, or the e4 break to open lines.", "Castle and bring the queen to e2 or c2 for the attack."],
    black: ["Challenge with ...c5 and ...Bd6: trade the London bishop if you can.", "Free your game with ...Ne4 or ...dxc4 depending on the setup."],
    coach: "The London is a plan more than a theory: set up the pieces, then find Ne5 and e4.",
  },
  {
    family: "Catalan Opening",
    name: "Open Catalan (c-pawn gone)",
    fen: "rn1q1rk1/1pp1bppp/p1b1pn2/8/P1QP4/5NP1/1P2PPBP/RNB2RK1 w - - 1 10",
    white: ["Use the long diagonal: the Bg2 hits b7 and the queen on c4 helps.", "Pressure the queenside and use the extra space in the center."],
    black: ["Equalize with ...c5 or ...b5 to challenge the queen on c4.", "Develop the knight to d7 and play ...Rc8 for activity."],
    coach: "White gets pressure for the pawn it gave back, but Black is solid if it handles the long diagonal.",
  },
  {
    family: "Nimzo-Indian Defense",
    name: "Doubled c-pawns (Samisch-like)",
    fen: "r1bq1rk1/p2p1ppp/1pn1pn2/2p5/2PP4/P1PBP3/4NPPP/R1BQK2R w KQ - 0 9",
    white: ["Use the bishop pair and push e4 to build a strong center.", "Attack on the kingside before the doubled pawns start to matter in the endgame."],
    black: ["Blockade the c4-pawn and the weak c3-pawn, ...Na5 or ...Ne4.", "Aim for ...Qc7 and ...Ba6 to pressure c4, and aim for an endgame."],
    coach: "White's doubled pawns are a long-term weakness, so trade queens if Black has the choice.",
  },
  {
    family: "Pirc Defense",
    name: "Pirc/Modern setup (c6, d6, g6)",
    fen: "rnbq1rk1/pp2ppbp/2pp1np1/8/3PP3/2N2N2/PPP1BPPP/R1BQ1RK1 w - - 0 7",
    white: ["Use the central space: e5 or Bf4 and Qd2 to attack.", "Be careful not to overextend: Black's hypermodern play punishes loose pawns."],
    black: ["Prepare ...Nbd7, ...e5 or ...b5 and ...Bb7 to hit the center.", "Hold the long diagonal with the g7 bishop and wait for White's pawns to move."],
    coach: "Black lets White build a center on purpose and then hits it from the sides.",
  },
  {
    family: "Philidor Defense",
    name: "Philidor setup (d6 + e5)",
    fen: "r1bq1rk1/pp1nbppp/2pp1n2/4p3/P1BPP3/2N2N2/1PP2PPP/R1BQR1K1 b - - 0 8",
    white: ["Use the extra space and aim for d5 or dxe5 to create a lead.", "Pressure f7 with Bc4 and use Ng5 ideas."],
    black: ["Stay solid with ...Nb6 or ...a5 and wait for the right moment for ...exd4 or ...d5.", "Develop the bishop to e7 and the knight to d7, then break with ...exd4."],
    coach: "The Philidor is a compact fortress: Black waits and counterattacks when White overreaches.",
  },
  {
    family: "English Opening",
    name: "Reversed Sicilian",
    fen: "r1bq1rk1/ppp1bppp/1nn5/4p3/8/2NP1NP1/PP2PPBP/R1BQ1RK1 w - - 1 9",
    white: ["Play a Sicilian with an extra tempo: Be3, Rc1 and a4-a5 hit the queenside.", "Control d5 and prepare b4 or d4 to open the position."],
    black: ["Hold the center with ...e5 and ...Nd4/...Nb4 jumps.", "Break with ...f5 or ...d5 depending on White's setup."],
    coach: "It is the Sicilian with colors reversed, so White is the one who gets to play on the queenside.",
  },
  {
    family: "Scandinavian Defense",
    name: "Qd5-a5 setup with ...c6 and ...e6",
    fen: "rn2k2r/pp3ppp/2p1pn2/q4b2/1bBP4/2N2N2/PPPBQPPP/R3K2R w KQkq - 2 9",
    white: ["Castle long and push the kingside pawns, or use the lead in development.", "Watch the pin on c3: Bd2 and Qe2 keep the knight protected."],
    black: ["Keep the structure solid and finish development with ...Nbd7 and ...O-O.", "Break with ...c5 or ...e5 once the king is safe."],
    coach: "Black has no weaknesses but is a move or two behind, so White should open lines before Black catches up.",
  },
  {
    family: "Slav Defense",
    name: "Slav with ...Bf5 and ...e6 (c4 regained)",
    fen: "r2q1rk1/pp1n1ppp/2p1pn2/5b2/PbBP4/2N1PN2/1P2QPPP/R1B2RK1 w - - 5 10",
    white: ["Use the extra space with e4 once Black's bishop and knight are placed.", "Play Ne5 or Bd2 and Rfd1 to pressure the center."],
    black: ["Strike with ...c5 or ...e5 to free the game.", "Keep the c8-bishop active outside the chain and trade the b4-bishop for a knight if needed."],
    coach: "Black gave the pawn back for a healthy structure, so the plan is to free the position with ...e5 or ...c5.",
  },
  {
    family: "Scotch Game",
    name: "Mieses structure (doubled c-pawns, e5 pawn)",
    fen: "r3k2r/p1ppqpbp/b1p3p1/3nP3/2P5/1P6/PB2QPPP/RN2KB1R w KQkq - 2 11",
    white: ["Use the pawn on e5 to cramp Black and aim the bishop at g7.", "Develop Nd2, Nc3 and castle long, or play for f4."],
    black: ["Attack the e5-pawn and the center with ...d6 or ...f6.", "Use the bishop pair and the open b-file against White's king."],
    coach: "Black has doubled c-pawns but active pieces, so the fight is about who handles the e5-pawn better.",
  },
  {
    family: "Petrov's Defense",
    name: "Symmetrical center after the trades",
    fen: "r2q1rk1/pp1b1ppp/2pb4/8/2BP4/2P5/P4PPP/R1BQ1RK1 w - - 1 12",
    white: ["Use the bishop pair and the open b-file; Qb3 hits b7 and f7.", "Play Re1 and Bg5 to build pressure on the kingside."],
    black: ["Trade a pair of pieces and keep solid; ...Re8 and ...Qc7 are natural.", "Aim for a safe endgame: Black has no pawn weaknesses."],
    coach: "A symmetrical fight with almost no weaknesses: precision in small moves decides the game.",
  },
  {
    family: "Alekhine's Defense",
    name: "Modern with ...Bg4 and ...e6 (space for White)",
    fen: "rn1q1rk1/ppp1bppp/1n2p3/3pP2b/2PP4/2N1BN1P/PP2BPP1/R2Q1RK1 w - - 0 11",
    white: ["Keep the space and protect the d4-pawn with Be3, Nc3 and Qd2.", "Prepare a kingside attack with Ng5 ideas and f4."],
    black: ["Undermine the center with ...c5 or ...f6.", "Trade pieces with ...Bxf3 and ...Nc6 to ease the cramp."],
    coach: "White's big center is a target: Black's whole game is to hit it from the sides.",
  },
  {
    family: "Four Knights Game",
    name: "Spanish Four Knights (doubled c-pawns)",
    fen: "r1bq1rk1/ppp2ppp/3p1nn1/1B2p1B1/4P3/2PP4/P1P2PPP/R2QNRK1 w - - 4 10",
    white: ["Reroute Ne1-g3-f5 and play f4 when ready.", "Use the bishop pair and aim at the kingside."],
    black: ["Keep the center closed and defend the kingside with ...h6.", "Prepare ...Nf4 and ...c6 to free the position."],
    coach: "White has the bishop pair but doubled pawns; the plan is a kingside attack before the pawns become a long-term issue.",
  },
  {
    family: "King's Gambit",
    name: "Kieseritzky: open h-file, wild kingside",
    fen: "rnbqk2r/ppp2p1p/3b4/3PN2n/2BP1ppP/8/PPP3P1/RNBQ1RK1 b kq - 2 9",
    white: ["Use the lead in development and the open f-file.", "Aim at f7 with Bc4 and Ne5, and open the center with c3."],
    black: ["Take the central pawn back and keep the king safe.", "Use the extra pawns and the strong knight on h5."],
    coach: "Both kings are exposed: whoever calculates the tactics more accurately wins.",
  },
  {
    family: "Queen's Pawn Opening",
    name: "Colle-Zukertort (Bb2, e4 break)",
    fen: "r1bq1rk1/p4ppp/1pnbpn2/2pp4/3P4/1P1BPN2/PBPN1PPP/R2Q1RK1 w - - 0 9",
    white: ["Prepare the e4 break with Qe2, Rfe1 and e4 at the right moment.", "Aim both bishops at the kingside."],
    black: ["Fight for e5 and keep pieces flexible with ...Bb7 and ...Qe7.", "Meet e4 with ...dxe4 and ...Nxe4."],
    coach: "White builds a calm setup and waits for the right moment to play e4.",
  },
  {
    family: "Modern Defense",
    name: "Modern with ...a6 and ...b5",
    fen: "r2qk2r/1bpnppbp/p2p1np1/1p6/3PP3/2NBBP2/PPPQN1PP/R3K2R w KQkq - 5 9",
    white: ["Castle long and attack with g4, h4 and h5.", "Keep the center strong and use Qd2-Bh6 ideas."],
    black: ["Prepare ...c5 or ...e5 with ...Nd7, ...Bb7 and ...Ngf6.", "Use the queenside space with ...b5 and ...a6."],
    coach: "Both sides castle on opposite wings: White attacks the kingside, Black plays on the queenside.",
  },
  {
    family: "Queen's Indian Defense",
    name: "Fianchetto: the e4 knight and the c5 break",
    fen: "rn1q1rk1/pb1pbppp/1p2p3/2p5/2PP4/2Q2NP1/PP2PPBP/R1BR2K1 b - - 1 10",
    white: ["Use the center and put the rooks on d1 and c1.", "Look for d5 or dxc5 at the right time."],
    black: ["Keep the b7-bishop on the long diagonal and complete development with ...d6 or ...cxd4.", "Aim for ...d5 to equalize."],
    coach: "A flexible, balanced position: Black controls e4 and breaks with ...c5 or ...d5.",
  },
  {
    family: "Benoni Defense",
    name: "Modern Benoni (pawn on d5, c5-d6)",
    fen: "r1bqr1k1/pp3pbp/n2p1np1/2pP4/4P3/2N5/PP1NBPPP/R1BQ1RK1 w - - 8 11",
    white: ["Keep the central majority and play a4, Nc4 and Bf3.", "Advance with e5 when Black is not ready."],
    black: ["Use the queenside majority with ...b5 and ...Nc7.", "Put pressure on e4 with ...Re8 and ...Nd7 and use the long diagonal."],
    coach: "White has the center, Black has the queenside pawns and active pieces: both sides race for activity.",
  },
  {
    family: "Vienna Game",
    name: "Vienna Gambit (Black's d5, White's e5)",
    fen: "r1bq1rk1/pp2bppp/2n5/2ppP3/8/2PP1N2/P1P1B1PP/R1BQ1RK1 w - - 4 10",
    white: ["Play Nd2-e4 or Qc2 to hit the center and the c5-pawn.", "Open the f-file with Rf1-e1 and use the bishop pair."],
    black: ["Keep a solid pawn center and play ...f6 or ...f5 to challenge e5.", "Develop with ...Bd7 and ...Qb6 against the weak queenside."],
    coach: "White's doubled pawns on c-file support the center, so White has a solid setup and the f-file.",
  },
  {
    family: "Bishop's Opening",
    name: "Berlin Bishop's Opening (d3, Bb3)",
    fen: "r1bq1rk1/pp1n1ppp/2pb1n2/3pp3/4P3/1BNP1N2/PPP2PPP/R1BQ1RK1 w - - 6 8",
    white: ["Open the center with Nh4 and f4 when the moment is right.", "Keep the b3-bishop pointing at f7 and use Re1."],
    black: ["Hold the center with ...Nbd7 and ...Re8, then play ...exd4 or ...dxe4.", "Develop the queen to c7 and play ...Nc5."],
    coach: "A calm Italian-like middlegame: whoever opens the center better gets the edge.",
  },
];

export interface Trap {
  name: string;
  moves: string;
  explanation: string;
  falls?: Side | "both";
}

/** A family's traps: the ones in openingFamilies.ts (with `falls` added) plus the extra ones. */
export const familyTrapList = (family: string, base: Trap[] = []): Trap[] => [
  ...base.map((t) => ({ ...t, falls: TRAP_FALLS[t.name] })),
  ...EXTRA_TRAPS.filter((t) => t.family === family),
];

export interface Question {
  title: string;
  /** Side the user plays */
  color: Side;
  /** Moves already on the board when the question starts */
  pre: string[];
  /** Moves played from there: the user's moves are checked, the rest are played by the opponent */
  seq: string[];
  note: string;
}

/** Plain SAN tokens of a trap string (move numbers removed). */
export const trapSans = (moves: string) =>
  moves.split(/\s+/).map((t) => t.replace(/^\d+\.+/, "")).filter(Boolean);

/**
 * Final-test questions: opponent sidelines of the given lines (user finds the answer, up to 3 moves)
 * and traps (user plays the side that wins; last 3 moves of the trap).
 */
export function buildQuestions(
  lines: { name: string; color: Side; moves: string[]; sidelines: { atPly: number; move: string; reply: string[]; note: string }[] }[],
  traps: Trap[]
): Question[] {
  const qs: Question[] = [];
  for (const l of lines) {
    const parity = l.color === "white" ? 0 : 1;
    for (const s of l.sidelines) {
      if (s.atPly % 2 === parity || s.atPly >= l.moves.length || !s.reply.length) continue;
      qs.push({
        title: `${l.name.replace(/^.*?:\s*/, "")}: ${s.move}`,
        color: l.color,
        pre: l.moves.slice(0, s.atPly),
        seq: [s.move, ...s.reply.slice(0, 5)],
        note: s.note,
      });
    }
  }
  for (const t of traps) {
    if (!t.falls || t.falls === "both") continue;
    const color: Side = t.falls === "white" ? "black" : "white";
    const m = trapSans(t.moves);
    let e = m.length - 1;
    while (e >= 0 && e % 2 !== (color === "white" ? 0 : 1)) e--;
    if (e < 0) continue;
    const s = e - 2 * Math.min(2, Math.floor(e / 2));
    qs.push({ title: t.name, color, pre: m.slice(0, s), seq: m.slice(s, e + 1), note: t.explanation });
  }
  return qs;
}
