// Game plan per opening family: pawn structure, piece placement, typical mistakes. Own text. Pure data.

export interface OpeningPlan {
  /** 2-3 sentences: the typical pawn structure and what it means (which breaks, which squares) */
  pawns: string;
  /** Where the pieces typically belong, 2-3 short bullets per side */
  pieces: { white: string[]; black: string[] };
  /** Typical mistakes club players make with each side, 2-3 short concrete bullets per side (what goes wrong and why) */
  mistakes: { white: string[]; black: string[] };
}

export const OPENING_PLANS: Record<string, OpeningPlan> = {
  "Sicilian Defense": {
    pawns: "White owns the e4-pawn and a central majority, Black the semi-open c-file and a queenside majority. The d5 square is the key break for Black (...d5), while White's typical levers are f4-f5 and g4-g5. If Black plays ...e5, the d5 hole becomes a permanent outpost for White.",
    pieces: {
      white: ["Knight on d4 is the star: keep it there until Black must trade it.", "Bishop on e3, queen on d2, rooks on d1 and c1.", "Bishop on e2 or d3 supports the kingside pawn push."],
      black: ["Rooks on c8 and e8 behind the c- and d-files.", "Queen on c7 or b6, knight on c6 or d7 hitting d4.", "Bishop on e7 or g7 depending on the setup."],
    },
    mistakes: {
      white: ["Grabbing the b2-pawn or pushing g4 before developing: the king gets exposed.", "Trading the d4-knight too early, which gives Black the ...d5 break for free.", "Playing slowly in opposite-castling games: the side that attacks first usually wins."],
      black: ["Moving the queen repeatedly in the opening and falling behind in development.", "Playing ...e5 without a plan for the weak d5 square.", "Ignoring the king: castling short into a g4-g5 storm."],
    },
  },
  "French Defense": {
    pawns: "After e5 the center is locked: White has space on the kingside, Black has the c5 and f6 breaks. The d4-pawn is the base of White's chain and Black's main target; e5 is the head that ...f6 attacks. Black's light-squared bishop sits behind its own pawns on e6.",
    pieces: {
      white: ["Knight on f3, bishop on d3, pieces behind the e5-pawn.", "Queen on d2 or g4 to hit the kingside; rooks on e1 and d1.", "Knight on e2-f4 to support the center and kingside."],
      black: ["Knight on c6 and queen on b6 or a5 pressure d4.", "The c8-bishop goes to d7 and then a4 or b5.", "Rooks on c8 and f8 for the c-file and ...f6."],
    },
    mistakes: {
      white: ["Advancing too early without support: d4 falls to ...c5, ...Nc6 and ...Qb6.", "Forgetting about b2 when the queen leaves: Black takes the pawn with ...Qxb2.", "Playing f4 and neglecting the dark squares on the kingside."],
      black: ["Never freeing the bad bishop: it stays on c8 or e6 for 30 moves.", "Playing ...c5 too late, when White already has a big edge in space.", "Castling short into a Qg4 and Bd3 attack on h7."],
    },
  },
  "Caro-Kann Defense": {
    pawns: "Black keeps a solid c6-d5 chain and a healthy light-squared bishop, but gives White more space. Black's typical breaks are ...c5 and ...e5, and White usually gets a slight space edge on the kingside. After an exchange on d5, the structure becomes either symmetrical or an isolated pawn on d4.",
    pieces: {
      white: ["Knights on f3 and e2, bishop on d3 or e2.", "Queen on d2 or e2; rooks on e1 and d1.", "Dark-squared bishop on f4 or e3 depending on the structure."],
      black: ["Bishop on f5 or g4 before playing ...e6.", "Knights on f6 and d7 or c6, rook on e8 or c8.", "Queen on c7, aimed at the h2-b8 diagonal."],
    },
    mistakes: {
      white: ["Rushing a kingside attack without opening lines: Black has no weaknesses.", "Letting the bishop get trapped on h5 or g4 after careless pawn pushes.", "Not developing against ...Bf5 early: the free bishop ruins White's plans."],
      black: ["Locking the c8-bishop in with ...e6 before developing it.", "Playing too passively and never challenging with ...c5 or ...e5.", "Walking into the Nd6+ or Qa4 tricks in the early moves."],
    },
  },
  "Scandinavian Defense": {
    pawns: "After 1...d5 the d-pawn is traded, leaving Black with a c- and e-pawn structure and no central pawn. White has more space and a lead in development, but Black has a very solid structure with ...c6 and ...e6. The central break is ...c5 or ...e5.",
    pieces: {
      white: ["Knights on c3 and f3, bishops on c4 and d2 or e3.", "Queen on e2 or d2, castling long if Black hits the center.", "Rook on d1 to keep pressure on the d-file."],
      black: ["Queen on a5 or d6, then ...Nf6 and ...Bf5 or ...Bg4.", "Pawns on c6 and e6 form a solid wall.", "Castle short, queen on c7 or d8."],
    },
    mistakes: {
      white: ["Chasing the queen with every tempo and neglecting development.", "Playing d4 without protecting it when ...Bg4 and ...Nc6 follow.", "Over-pushing the kingside pawns before the king is safe."],
      black: ["Moving the queen four times and losing track of the king.", "Playing ...Qxd5 and letting a cheap pin win the queen's retreat.", "Forgetting about the bishop: ...e6 first buries the c8-bishop."],
    },
  },
  "Italian Game": {
    pawns: "The center is tense after e4 and e5 until White plays d4 or Black plays ...d5. In the slow Giuoco Pianissimo, both sides keep a d3 and d6 structure and a flexible center. The key breaks are d4 for White and ...d5 for Black.",
    pieces: {
      white: ["Bishop on b3, knight on d2-f1-g3, rook on e1.", "Queen on e2 or c2, pawns c3, d3, h3.", "Dark-squared bishop on e3 or g5 to pin the f6-knight."],
      black: ["Bishop on a7 or b6 against the b3-bishop.", "Knights on f6 and e7-g6 or d7-f8-e6.", "Queen on e7 or d7, rooks on e8 and d8."],
    },
    mistakes: {
      white: ["Attacking f7 too early with Ng5 and losing time or a piece.", "Playing d4 before castling when ...exd4 gives Black the initiative.", "Neglecting the b3-bishop: it gets blocked by a pawn on d4 or c3."],
      black: ["Falling for the Fried Liver after ...Nf6 with ...d5 and ...Nxd5.", "Moving the f6 knight away and walking into the Ng5 and Bxf7 pressure.", "Not challenging the center and sitting in a passive position."],
    },
  },
  "Ruy Lopez": {
    pawns: "The e4 and e5 pawns face each other, and Black's d6 and White's d4 complete a tense center. White wants to play c3 and d4; Black's break is ...d5, and the Chigorin setup with ...c5 and ...Nc6-a5 gives counterplay. If the center closes, the fight shifts to the wings.",
    pieces: {
      white: ["Bishop on c2 or b3, knights via d2-f1-g3 or d2-b3.", "Rooks on e1 and d1, queen on d3 or e2.", "Dark-squared bishop on e3 or g5 for pressure."],
      black: ["Bishop on b7 or e7, knight on d7-b6 or a5.", "Rook on e8, queen on d7 or c7.", "Knight on b8 reroutes via d7 to b6 or f8."],
    },
    mistakes: {
      white: ["Taking on c6 too early: the Exchange gives up the bishop pair for little.", "Grabbing e5 with Nxe5 and losing a pawn to the ...Qd4 fork.", "Pushing d4 before Black's pieces are placed and being forced to release the tension."],
      black: ["Playing ...b5 without noticing that the bishop is trapped by ...c4 ideas (Noah's Ark trap).", "Castling into the Re1 and d4 attack without a plan for ...Bxf3 and ...Nxe4.", "Going ...Bg4 and losing time as White plays h3 and g4."],
    },
  },
  "King's Indian Defense": {
    pawns: "White gets a big center of c4, d4, e4 and Black fights it with ...e5 and ...f5. After d5 and ...e5 the center is locked: White plays c5 on the queenside, Black pushes ...f5 and ...g5 on the kingside. The pawn on e5 blocks the g7-bishop until a break opens it.",
    pieces: {
      white: ["Bishop on e3, queen on d2, rooks on c1 and b1.", "Knight on f3 and bishop on e2 are solid defenders against ...f5.", "Rook on a1 or b1 supports the queenside pawn storm."],
      black: ["Knight on e8, rook on f8, f-pawn ready for ...f5.", "Bishop on g7 stays as a defender and later a long-range piece.", "Knight on d7 or h5 eyes the f4 square."],
    },
    mistakes: {
      white: ["Playing too slowly on the queenside while Black's kingside attack arrives.", "Allowing ...f5 and ...f4 without a pawn storm of its own.", "Trading dark-squared bishops with Bh6 and giving up kingside protection."],
      black: ["Pushing ...f5 before the pieces are ready: e4 and Ng5 or Nxe5 follow.", "Playing both ...c5 and ...e5, which closes both sides and loses the g7-bishop.", "Ignoring the c5 break: the queenside collapses while Black attacks too slowly."],
    },
  },
  "Grunfeld Defense": {
    pawns: "After the exchange on d5 White has a center of d4, e4 and a pawn on c3. Black has no center but a queenside majority and the g7-bishop aimed at d4. The key break is ...c5, and White's e4 and d4 pawns are targets, not just strengths.",
    pieces: {
      white: ["Bishop on e3, rook on c1, knight on f3, bishop on e2.", "Queen on d2 or b3, preparing castling and d5 ideas.", "Knight on c3 or e2 supports d4 and e4."],
      black: ["Bishop on g7 on the long diagonal, knight on c6.", "Queen on a5 or d6, rooks on c8 and d8.", "Bishop on g4 to pin the f3-knight and pressure d4."],
    },
    mistakes: {
      white: ["Losing d4 because the pieces are not in place before Black plays ...c5.", "Pushing e5 too early: Black's pieces get a free diagonal and a target.", "Playing Qa4 or similar early queen moves that lose time to ...Nc6."],
      black: ["Taking on c3 or e4 too early and getting overrun by the center.", "Playing ...c5 without ...Nc6 and ...Bg7 behind it.", "Neglecting the king: castling into Bh6 or an h4-h5 attack."],
    },
  },
  "Nimzo-Indian Defense": {
    pawns: "If White plays a3 and gives up the bishop pair, Black ends up with doubled c-pawns on c3 and c4, a structural weakness. Black fights for e4 and plans ...c5 or ...d5 to hit d4. If White avoids the doubling, e4 and d5 gain space.",
    pieces: {
      white: ["Bishop pair, rooks on d1 and e1, knight on e2 or f3.", "Queen on c2 or d3 to recapture on c3 or support e4.", "Bishop on d3 or b2 aiming at the kingside."],
      black: ["Knight on e4 or a5 blockading c4, bishop on a6 hitting c4.", "Queen on c7 or e7, rooks on d8 and c8.", "Knight on c6 pressures d4 and e5."],
    },
    mistakes: {
      white: ["Allowing doubled pawns for no compensation instead of Qc2 or a clean structure.", "Pushing e4 and d5 too fast, giving Black the ...c5 and ...Nxe4 tactics.", "Underestimating the bishop on b4 and walking into a pin on c3."],
      black: ["Giving up the bishop for the knight and not getting a clear plan against the bishops.", "Playing ...b6 or ...Bb7 passively and losing control of e4.", "Leaving the knight on c6 without support after d5."],
    },
  },
  "Queen's Gambit": {
    pawns: "White tries to hold c4 and d4, Black holds d5 and e6, and the center stays tense. After cxd5 exd5 the Carlsbad structure appears: White has the minority attack with b4-b5, Black has e4 and kingside play. If Black plays ...dxc4, White often gets a lasting center with e4.",
    pieces: {
      white: ["Bishop on g5 or f4, knights on c3 and f3, queen on c2.", "Rooks on c1 and d1, bishop on d3 aiming at h7.", "Bishop on g2 in the Catalan setups to hit d5."],
      black: ["Knight on d7 and bishop on e7, rook on e8.", "Bishop on b7 after ...b6 or on f5 in the Slav lines.", "Queen on d8 until ...c5 or ...Qe7 is possible."],
    },
    mistakes: {
      white: ["Taking on d5 with the knight and falling into the Elephant trap.", "Attacking the king before the center is settled: Black's ...c5 breaks through.", "Neglecting development while capturing the c4-pawn."],
      black: ["Playing ...dxc4 and defending the pawn forever instead of developing.", "Leaving the c8-bishop locked behind ...e6 all game.", "Missing the minority attack and waiting for White to break through on the c-file."],
    },
  },
  "Slav Defense": {
    pawns: "Black supports d5 with ...c6 and keeps the c8-bishop free to develop outside the chain. After ...dxc4 Black often holds the pawn with ...b5 or gives it back for a good center. The break ...c5 or ...e5 frees the game. White's e4 break tries to take over the center.",
    pieces: {
      white: ["Bishop on c4, knight on c3, queen on e2 or c2.", "Rooks on d1 and c1, e4 as the central break.", "Bishop on g5 to pin the knight, or e3 to support d4."],
      black: ["Bishop on f5 or g4, knight on bd7, bishop on e7 or b4.", "Queen on c7, rook on d8.", "Knight on d5 to hit c3 and e3."],
    },
    mistakes: {
      white: ["Playing Qb3 and grabbing b7 or b5 without securing the queen.", "Trading the c3-knight and losing the grip on e4.", "Failing to prepare e4: the push without support loses a center pawn."],
      black: ["Holding the extra c4-pawn with ...b5 and getting overextended on the queenside.", "Locking the bishop with ...e6 before developing it to f5.", "Missing the a4 pawn lever that wins the b5 pawn."],
    },
  },
  "London System": {
    pawns: "White builds the compact structure d4, e3, c3 with the bishop outside the chain on f4. Black can attack it with ...c5 and ...Qb6, and White plays e4 when ready. The pawn on c3 makes the b2 and d4 pawns safe but slows the queenside.",
    pieces: {
      white: ["Bishop on f4 or g3, knight on d2 and f3.", "Bishop on d3, queen on e2, rooks on e1 and c1.", "Knight on e5 as an outpost, aiming at g6 and f7."],
      black: ["Bishop on d6 to trade the London bishop.", "Knights on f6 and c6, queen on b6 or c7.", "Rooks on c8 and d8, bishop on d7 or g4."],
    },
    mistakes: {
      white: ["Playing the same moves automatically without checking Black's ...Qb6 or ...Bxf4.", "Leaving b2 hanging after Qd2 or Nbd2.", "Castling and attacking with no plan: the position has no active play."],
      black: ["Allowing Ne5 and Bxh7 without watching the b1-h7 diagonal.", "Playing ...Bf5 and trading bishops without a plan.", "Trying to attack too early and neglecting development."],
    },
  },
  "English Opening": {
    pawns: "White controls d5 with the c4-pawn and delays the center. The structure often becomes a reversed Sicilian, a symmetrical position or a Queen's Gambit by transposition. White's main breaks are d4 and b4, and Black's are ...d5 and ...f5.",
    pieces: {
      white: ["Bishop on g2 on the long diagonal, knight on c3 and f3.", "Rooks on b1 and d1, queen on c2 or a4.", "Knight on d5 as an outpost if Black plays ...e5."],
      black: ["Bishop on g7 or e7, knights on c6 and f6.", "Rook on e8 or b8 depending on the plan.", "Queen on d8, then c7 or e7."],
    },
    mistakes: {
      white: ["Taking too many slow moves without a plan: Black takes the center.", "Allowing ...d5 and ...e5 with gain of space and tempi.", "Playing b4 without support and leaving c4 weak."],
      black: ["Copying the Sicilian and ignoring the extra tempo that White has.", "Playing ...f5 early and weakening the king.", "Allowing a knight to d5 with no way to challenge it."],
    },
  },
  "Pirc Defense": {
    pawns: "White gets e4, d4 and sometimes f4, a broad center. Black's breaks are ...c5 and ...e5, attacking the center from the flanks. If White overextends with e5 or f5, the pawns become targets for ...Bg7 and ...Nc6.",
    pieces: {
      white: ["Bishop on e3, queen on d2, knight on f3 and c3.", "Bishop on d3 or e2, castle long or short.", "Rooks on d1 and e1."],
      black: ["Bishop on g7, knight on f6 and d7, queen on c7.", "Rook on e8, pawns on c6 and d6.", "Knight on b6 or c6 to attack d4."],
    },
    mistakes: {
      white: ["Pushing e5 too early: Black's ...dxe5 and ...Nc6 hit the center.", "Ignoring the long diagonal: Bg7 puts pressure on b2 and c3.", "Allowing ...c5 without a clear plan."],
      black: ["Waiting too long and letting White build a crushing center.", "Playing ...e5 when it only opens the position for White.", "Castling into a Bh6 and h4-h5 attack."],
    },
  },
  "Scotch Game": {
    pawns: "White opens the center with d4 and trades the d-pawn for Black's e-pawn. After the main lines Black often has a solid structure with ...d6, while White gets space on the e-file. In the Mieses line, e5 forces Black to deal with the central pawn and doubled c-pawns.",
    pieces: {
      white: ["Knights on c3 and f3, bishop on c4 or e2, rooks on e1 and d1.", "Queen on e2, pressure along the e-file.", "Bishop on b2 or e3 for the dark squares."],
      black: ["Bishop on c5 or b4, knight on f6 and c6.", "Queen on f6 or e7, rooks on e8 and d8.", "Bishop on b7 or a6 after ...b6."],
    },
    mistakes: {
      white: ["Trading all the pieces when the structure gives only a small edge.", "Pushing e5 without support and losing the pawn.", "Neglecting the d4-knight: ...Bc5 and ...Qf6 attack it quickly."],
      black: ["Playing ...Qf6 and allowing Nb5 or Ndb5 forks.", "After ...bxc6, leaving the doubled c-pawns passive instead of using the half-open b-file.", "Delaying ...d5 and falling behind in the center."],
    },
  },
  "Vienna Game": {
    pawns: "White delays Nf3 to keep the option of f4. If f4 comes, the f- and e-pawns create a strong center and the e5 pawn fights for space. Without f4, the structure is a calm Four Knights-type center with d3 or d4.",
    pieces: {
      white: ["Knights on c3 and f3, bishop on c4, queen on e2.", "Rooks on f1 and e1, bishop on b3 or d3.", "Bishop on g5 or e3 as needed."],
      black: ["Knights on f6 and c6, bishop on c5 or e7.", "Queen on e7 or d7, rook on e8.", "Pawn break ...d5 to free the position."],
    },
    mistakes: {
      white: ["Playing f4 without support and getting hit by ...exf4 and ...Qh4+.", "Spending too many tempi on the queen and ignoring development.", "Taking pawns in the Frankenstein-Dracula and losing the initiative."],
      black: ["Grabbing the e4 pawn without checking Qh5 and Nb5 tactics.", "Playing ...d5 with no support and getting a worse center.", "Ignoring the king: both sides have exposed kings."],
    },
  },
  "Petrov's Defense": {
    pawns: "The structure is symmetrical and the center is open. Black recaptures on e4 and plays ...d5 to equalize. After trades the pawn structure often stays symmetrical or White has a slight edge with an isolated d-pawn or space.",
    pieces: {
      white: ["Bishop on d3, knight on c3, bishop on e3 or g5.", "Queen on e2 or d2, rooks on e1 and d1.", "Knight on d2 or f3 to support the center."],
      black: ["Knight on d7 or c6, bishop on d6 or e7.", "Queen on d8 or e7, rook on e8.", "Bishop on d7 or f5."],
    },
    mistakes: {
      white: ["Playing Nxe5 without understanding ...Qe7 and ...d6 follow-ups.", "Expecting an attack: after early queen trades the position simply goes equal.", "Trading everything and wondering why there is no winning plan."],
      black: ["Copying with 3...Nxe4?: after 4.Qe2 a knight retreat allows Nc6+, winning the queen.", "Mirroring White's moves and walking into a pin.", "Playing passively with no counterplay against the center."],
    },
  },
  "Dutch Defense": {
    pawns: "Black's f5-pawn controls e4 but weakens the e5 square and the king. In the Stonewall, ...c6, ...d5, ...e6 and ...f5 make a wall that gives Black e4 and a kingside attack. In the Leningrad, Black fianchettoes and plays ...d6 and ...e5 or ...c6.",
    pieces: {
      white: ["Bishop on g2, knight on f3 heading for e5, the other knight via c3 or d2.", "Queen on c2 or d3, rooks on e1 and d1.", "Dark-squared bishop on b2 or f4."],
      black: ["Knight on e4 supported by the f5-pawn.", "Queen on e8 and h5, rooks on f8 and e8.", "Bishop on b7 or d7 against the e5 knight."],
    },
    mistakes: {
      white: ["Allowing ...Ne4 and ...f4 with a kingside attack.", "Leaving the e4 knight alone: challenge it with Nd2, Nc3 or f3.", "Failing to exploit the weak e5 square and the long diagonal."],
      black: ["Playing ...f5 and then ...h6 and ...g5 with the king still on e8.", "Opening the e8-h5 diagonal with ...f5 and then forgetting about Qh5+ tricks.", "In the Stonewall, letting a white knight sit on e5 without challenging it with ...Nd7."],
    },
  },
  "Alekhine's Defense": {
    pawns: "White pushes e5, d4, c4 and f4, building a huge center. Black attacks it with ...d6, ...c5 and ...Bg4. If White overextends, the pawns become targets and Black gets active pieces. The Four Pawns is the sharpest test.",
    pieces: {
      white: ["Knights on c3 and f3, bishops on e2 and e3.", "Queen on d2 or e2, rooks on d1 and e1.", "Castle short, then f4 or h3."],
      black: ["Bishop on g4 or f5, knight on b6 and d7.", "Pawns on d6, e6 and c5.", "Castle short, rook on e8 or d8."],
    },
    mistakes: {
      white: ["Chasing the knight and overextending the pawns: pawns on e5, d4, c4, f4 become targets.", "Playing e5-e6 without enough support.", "Ignoring ...Bg4 pins that win central pawns."],
      black: ["Moving the same knight three times and falling behind in development.", "Attacking the center too early, with pieces not developed.", "Taking pawns without noticing White's lead in development."],
    },
  },
  "Philidor Defense": {
    pawns: "Black holds e5 with ...d6, a compact but cramped structure. White has more space. The usual breaks are ...exd4 or ...d5 for Black and d5 or dxe5 for White. Black's pawn chain on e5-d6 blocks the bishop on c8.",
    pieces: {
      white: ["Bishop on c4, knights on c3 and f3, queen on e2.", "Rooks on d1 and e1, bishop on g5 or e3.", "Knight on d5 as an outpost."],
      black: ["Knights on d7 and f6, bishop on e7.", "Rook on e8, queen on c7 or d7.", "Bishop on b7 after ...b6 or on e6."],
    },
    mistakes: {
      white: ["Attacking before finishing development: Black's position is solid and punishes haste.", "Missing tactics against f7 while Black is still untangling the kingside.", "Ignoring the weak dark squares around d6."],
      black: ["Taking the queen with ...Bxd1 after Nxe5: Legal's mate follows.", "Staying passive and being squeezed by White's space.", "Exchanging on d4 too early and giving up the center."],
    },
  },
  "Four Knights Game": {
    pawns: "Both sides keep their e-pawns in the center and develop both knights. After the Spanish Variation the pawn structure usually stays symmetrical or White gets doubled c-pawns with the bishop pair. The d3 and d6 structure leads to slow maneuvering around e4 and e5.",
    pieces: {
      white: ["Bishop on b5 or g5, knight on e2-g3, queen on e2.", "Pawns on d3 and later c3, rooks on e1 and d1.", "Knight on d5 as an outpost."],
      black: ["Bishop on b4 or c5, knight on d4 or e7.", "Queen on e7, rooks on e8 and d8.", "Knight on g6 or d7."],
    },
    mistakes: {
      white: ["Trading on c6 and getting little for the structure.", "Playing Nd5 and Bxc6 without a concrete follow-up.", "Allowing ...Bxc3 and the doubled pawns when it gives no benefit."],
      black: ["Copying every move and falling for Nxe5 tricks.", "Playing ...Nd4 early and getting kicked by c3.", "Neglecting the kingside: Bg5 pins pressure the f6-knight."],
    },
  },
  "Bishop's Opening": {
    pawns: "White delays Nf3 and builds a central structure with d3, c3 and f4 options. The structure is flexible and often transposes into the Italian, the Vienna or the King's Gambit. White can play f4 or d4 depending on Black's setup.",
    pieces: {
      white: ["Bishop on c4 or b3, knight on c3 and f3.", "Queen on e2, rooks on e1 and f1.", "Pawn break with f4 or d4."],
      black: ["Knights on f6 and c6, bishop on c5 or d6.", "Queen on e7, rook on e8.", "Pawn break ...d5 to take the center."],
    },
    mistakes: {
      white: ["Moving the bishop again and again (Bb3, Bc2) while Black finishes development.", "Waiting too long and letting Black take the center with ...d5.", "Allowing ...Nxe4 and ...d5 with equality."],
      black: ["Playing ...Nf6 and ...Nxe4 without checking Qh5 tricks.", "Moving the c-pawn and losing the grip on d5.", "Falling for Legal's mate with ...Bg4 and ...g6."],
    },
  },
  "King's Gambit": {
    pawns: "White gives up the f-pawn for the center and the open f-file. After ...exf4 Black has an extra pawn but a weak kingside. White's plan is d4, and Black's plan is to hold the pawn with ...g5 or return it for safety.",
    pieces: {
      white: ["Bishop on c4, knight on f3, rooks on f1 and e1.", "Queen on e2 or d3, bishop on d2 or e3.", "Pawn on h4 to attack g5."],
      black: ["Bishop on g7 or e7, knight on f6 and c6.", "Queen on e7 or h4, rooks on f8 and e8.", "Pawn break ...d5 to free the center."],
    },
    mistakes: {
      white: ["Playing Bc4 and Nf3 without castling: the king is exposed.", "Sacrificing without a clear plan and a worse position.", "Forgetting ...Qh4+ while the f-pawn is gone and no knight guards h4."],
      black: ["Playing ...g5 without knowing the theory: Bc4 and h4 hurt.", "Grabbing pawns and neglecting the king.", "Returning the pawn at the wrong time and losing the initiative."],
    },
  },
  "Queen's Pawn Opening": {
    pawns: "White builds a compact setup with d4, e3, Bd3 and a later e4 break (Colle). Black plays ...c5 and ...Nc6 to hit the center, and the structure often becomes an isolated queen pawn or a symmetrical position. The e4 break is White's main idea.",
    pieces: {
      white: ["Bishop on d3, knights on d2 and f3, queen on e2.", "Rooks on e1 and c1, bishop on b2 if b3 was played.", "Knight on e5 as an outpost."],
      black: ["Bishop on d6 or e7, knight on c6 and f6.", "Queen on c7 or e7, rooks on e8 and c8.", "Pawn break ...c5 or ...e5."],
    },
    mistakes: {
      white: ["Playing e4 without preparation and losing a center pawn.", "Ignoring Black's ...c5 and ...Qb6 plan.", "Playing too slowly and letting Black take the initiative."],
      black: ["Castling short with no defender on f6 and walking into Bxh7+ after e4-e5.", "Allowing e4 and the attack on the kingside.", "Waiting too long to challenge the center."],
    },
  },
  "Modern Defense": {
    pawns: "Black fianchettoes first and waits to react to White's setup. White gets e4, d4 and often f3 or f4, a broad center. Black's breaks are ...c5, ...e5 and ...b5. If White overextends, Black strikes at the center and the long diagonal.",
    pieces: {
      white: ["Bishop on e3, queen on d2, knights on c3 and ge2 or f3.", "Bishop on d3 or e2, castle long.", "Rooks on d1 and h1 for the pawn storm."],
      black: ["Bishop on g7, knight on d7 and f6, bishop on b7.", "Pawns on a6, b5, d6 and c6.", "Rook on b8 or e8 depending on the break."],
    },
    mistakes: {
      white: ["Overextending with f4 and e5 and losing control of the center.", "Playing h4 and h5 without a safe king.", "Ignoring the long diagonal and the b2-pawn."],
      black: ["Playing ...a6 and ...b5 too early and getting overrun in the center.", "Waiting without a clear plan and falling into a cramped position.", "Playing ...c5 and ...e5 without development."],
    },
  },
  "Catalan Opening": {
    pawns: "White plays d4, c4 and g3 with a bishop on g2, pressuring d5 and the queenside. Black holds the center with ...e6 and ...d5 and tries to play ...c5 or ...b5. After ...dxc4 White regains the pawn with Qa4 or Ne5 and keeps a long-term initiative.",
    pieces: {
      white: ["Bishop on g2 on the long diagonal, knight on c3 and d2.", "Queen on c2 or a4, rooks on d1 and c1.", "Knight on e5 as an outpost."],
      black: ["Bishop on e7 or d6, knight on d7 and f6.", "Queen on c7 or d8, rooks on c8 and d8.", "Bishop on b7 or a6 to fight for c4."],
    },
    mistakes: {
      white: ["Playing slowly and giving Black time for ...c5 and ...dxc4.", "Failing to regain the c4-pawn: Black keeps an extra pawn.", "Neglecting the center: Black plays ...c5 and ...d4."],
      black: ["Playing ...b6 carelessly while the a8-rook sits on the g2-bishop's diagonal.", "Holding the c4-pawn too long and getting cramped.", "Playing ...c5 without a plan and getting a bad isolated pawn."],
    },
  },
  "Queen's Indian Defense": {
    pawns: "Black plays ...b6 and ...Bb7, controlling e4 without committing a pawn to d5. The center is flexible: White often takes space with e4 or d5, Black strikes with ...c5 or ...d5. The e4 square is the key battleground and the pawn structure often stays symmetrical.",
    pieces: {
      white: ["Bishop on g2 or d3, knight on c3 and f3, queen on c2.", "Rooks on d1 and e1, bishop on b2 or g5.", "Knight on d5 as an outpost."],
      black: ["Bishop on b7 on the long diagonal, bishop on e7 or b4.", "Knight on e4 supported by ...d6 or ...f5.", "Queen on c8 or e7, rooks on d8 and c8."],
    },
    mistakes: {
      white: ["Playing slowly and allowing ...Ne4 and ...d5 with equality.", "Letting the b7-bishop dominate the long diagonal.", "Pushing d5 without a concrete plan."],
      black: ["Weakening the queenside with ...b6 and ...a6 for no reason.", "Playing ...c5 without checking the d4 and d5 tension.", "Trading the b7-bishop and leaving the long diagonal."],
    },
  },
  "Benoni Defense": {
    pawns: "Black has a queenside majority and the g7-bishop, White has a central majority with d5 and e4. White's break is e5, Black's breaks are ...b5 and ...c4. The d5-pawn cramps Black but becomes a target for ...Nbd7 and ...Re8.",
    pieces: {
      white: ["Bishop on f4 or g5, knights on c3 and d2-c4, bishop on e2.", "Rooks on e1 and a1, queen on c2.", "Knight on c4 to hit d6 and b6."],
      black: ["Bishop on g7, knights on f6 and d7-e5, rook on e8.", "Queen on c7 or e7, rook on b8 or a7.", "...a6, ...Rb8 and ...b5 to roll the queenside majority."],
    },
    mistakes: {
      white: ["Pushing e5 without enough support and losing a pawn.", "Allowing ...Nxe4 and ...b5 with a strong initiative.", "Playing slowly and letting Black play ...b5 and ...Nbd7."],
      black: ["Allowing e4-e5 while the knight is on f6 and d6 is a target.", "Playing ...b5 too early without ...a6 and a safe king.", "Ignoring the e5 break and getting a bad position."],
    },
  },
};
