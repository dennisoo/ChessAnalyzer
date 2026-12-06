// Haupt-Varianten für den Eröffnungstrainer + Sprüche des Coaches.
// Reine Daten, keine Imports (wird auch direkt mit Node geprüft).

export interface OpeningLine {
  /** Slug */
  id: string;
  /** Familienname wie von getOpeningFromPgn().family geliefert */
  family: string;
  /** Anzeigename der Variante */
  name: string;
  /** Seite, die der Trainierende spielt */
  color: "white" | "black";
  /** "How to counter" line: the user plays against the family's opening (progress is stored under its own id) */
  counter?: boolean;
  /** SAN-Hauptvariante */
  moves: string[];
  idea: string;
  plans: string[];
  /** One short explanation per ply (same length as moves): WHY this move. */
  why: string[];
  /** 2-3 key ideas to remember, shown in the lesson summary */
  keyIdeas: string[];
  /** Typical opponent deviations: at index atPly the opponent plays `move` instead of moves[atPly]; `reply` continues (trainee's best answer first). */
  sidelines: { atPly: number; move: string; reply: string[]; note: string }[];
  /** Short subtitle */
  tagline: string;
  level: "beginner" | "intermediate" | "advanced";
}

type Extra = Pick<OpeningLine, "why" | "keyIdeas" | "sidelines" | "tagline" | "level">;
type Base = Omit<OpeningLine, keyof Extra>;

const m = (s: string) => s.split(" ");
const w = (s: string) => s.split("|").map((x) => x.trim());
const sl = (atPly: number, move: string, reply: string, note: string) => ({ atPly, move, reply: m(reply), note });

const BASE: Base[] = [
  {
    id: "sicilian-najdorf",
    family: "Sicilian Defense",
    name: "Sicilian Defense: Najdorf Variation",
    color: "black",
    moves: m("e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5 Nb3 Be6"),
    idea: "Black trades the c-pawn for White's d-pawn and plays ...a6 to keep White's pieces off b5 and prepare ...b5. The fight is for the d5 square and the initiative.",
    plans: [
      "Meet Be3 with ...e5 to kick the knight away from d4.",
      "Later, ...b5 and ...Bb7 give you a lot of queenside space.",
      "Keep an eye on d5: if White gets a knight there, trade it off.",
      "Castle short and look for ...d5 to free your game.",
    ],
  },
  {
    id: "sicilian-alapin",
    family: "Sicilian Defense",
    name: "Sicilian Defense: Alapin Variation",
    color: "white",
    moves: m("e4 c5 c3 Nf6 e5 Nd5 d4 cxd4 Nf3 Nc6 cxd4 d6 Bc4 Nb6 Bb3"),
    idea: "With 2.c3 you prepare d4 and build a big center without entering the sharp open Sicilian. Black's knight gets chased around.",
    plans: [
      "Gain time by hitting the knight with e5, then rebuild with d4.",
      "Your bishop belongs on the a2-g8 diagonal, so Bc4-b3 is perfect.",
      "Keep the center together: pawns on d4 and e5 cramp Black.",
      "Don't rush an attack; develop first and castle.",
    ],
  },
  {
    id: "french-advance",
    family: "French Defense",
    name: "French Defense: Advance Variation",
    color: "white",
    moves: m("e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 a3 c4 Nbd2 Na5 Be2 Bd7 O-O Ne7"),
    idea: "You gain space with e5 and cramp Black's kingside. Black will attack your d4 pawn, so support it and aim for f4 and Nf3 setups.",
    plans: [
      "Your pawn on d4 is the target, so keep it defended with c3 and Nf3.",
      "When Black plays ...c4, the b3 break is your lever.",
      "Black's light-squared bishop is bad; keep it that way.",
      "Think about f4-f5 later for a kingside attack.",
    ],
  },
  {
    id: "french-winawer",
    family: "French Defense",
    name: "French Defense: Winawer Variation",
    color: "black",
    moves: m("e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Ne7 Qg4 Qc7 Qxg7 Rg8"),
    idea: "Pinning the knight, you trade your bishop for it and damage White's pawn structure. In return, White has the bishop pair and a kingside attack.",
    plans: [
      "Hit the center with ...c5 right after the pin.",
      "Doubled c-pawns are your long-term target.",
      "The poisoned pawn line is sharp; know it before you grab h7.",
      "If it gets quiet, play ...Nbc6 and ...Qa5 for pressure.",
    ],
  },
  {
    id: "caro-kann-advance",
    family: "Caro-Kann Defense",
    name: "Caro-Kann Defense: Advance Variation",
    color: "white",
    moves: m("e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 Be3 cxd4 Nxd4 Ne7 O-O"),
    idea: "You take space and fix the pawn chain, forcing Black to find counterplay with ...c5. A calm, positional way to fight the Caro-Kann.",
    plans: [
      "Develop Nf3 and Be2 quickly; castling short is safe.",
      "Watch for ...Bg4 or ...Qb6 ideas and keep d4 protected.",
      "Your space edge works best if you avoid early trades.",
      "A later c4 break can open the position for you.",
    ],
  },
  {
    id: "caro-kann-classical",
    family: "Caro-Kann Defense",
    name: "Caro-Kann Defense: Classical Variation",
    color: "black",
    moves: m("e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6 Nf3 Nd7 h5 Bh7"),
    idea: "You take the pawn, then develop your bishop outside the pawn chain before closing it with ...e6. Solid and healthy.",
    plans: [
      "Get the bishop out first, then play ...e6.",
      "After h4, ...h6 saves the bishop from a harassing h5.",
      "Trade your bishop for White's good one on d3 if you can.",
      "Finish with ...e6 and ...Ngf6 for a rock-solid setup.",
    ],
  },
  {
    id: "scandinavian-white",
    family: "Scandinavian Defense",
    name: "Scandinavian Defense: Main Line",
    color: "white",
    moves: m("e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6 Bc4 Bf5 Bd2 e6"),
    idea: "Black's queen comes out early, so you gain time by developing with tempo. Build a lead in development and a healthy center.",
    plans: [
      "Hit the queen with Nc3, then keep developing quickly.",
      "Bc4 and Bd2 give you a comfortable setup with castling long or short.",
      "Black is a bit behind in development; open lines when you can.",
      "Look for Ne5 to challenge the bishop on f5.",
    ],
  },
  {
    id: "scandinavian-black",
    family: "Scandinavian Defense",
    name: "Scandinavian Defense: Qd6 Variation",
    color: "black",
    moves: m("e4 d5 exd5 Qxd5 Nc3 Qd6 d4 Nf6 Nf3 a6 h3 Bf5"),
    idea: "After the queen retreats to d6, it avoids tempo loss from Nc3 and keeps an eye on the center. You get a simple, solid game.",
    plans: [
      "Get the light-squared bishop out before closing with ...e6.",
      "...a6 stops Nb5 and keeps your queen comfortable.",
      "Castle quickly and aim for ...c6 or ...e6.",
      "You have no weaknesses, so be patient.",
    ],
  },
  {
    id: "italian-giuoco-piano",
    family: "Italian Game",
    name: "Italian Game: Giuoco Pianissimo",
    color: "white",
    moves: m("e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6 Bb3 Ba7"),
    idea: "A slow, strategic build-up: c3 and d3 prepare d4 at the right moment, while your bishop eyes f7.",
    plans: [
      "c3 prepares d4, so don't play it too early.",
      "Retreating Bb3 keeps your bishop safe from ...a6 and ...b5.",
      "A knight tour Nbd2-f1-g3 is a typical regrouping.",
      "Your plan is a kingside attack with h3, Nbd2 and d4.",
    ],
  },
  {
    id: "ruy-lopez-closed",
    family: "Ruy Lopez",
    name: "Ruy Lopez: Closed Variation",
    color: "white",
    moves: m("e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O"),
    idea: "Increase the pressure on e5 and the Nc6 defender. Time and patience win this slow strategic game.",
    plans: [
      "Re1 protects e4 so the bishop can retreat to b3 calmly.",
      "c3 and d4 is your central plan, and h3 stops ...Bg4.",
      "Your bishop on b3 keeps an eye on f7.",
      "Expect long maneuvering fights; keep your pieces coordinated.",
    ],
  },
  {
    id: "ruy-lopez-berlin",
    family: "Ruy Lopez",
    name: "Ruy Lopez: Berlin Defense",
    color: "black",
    moves: m("e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6 dxe5 Nf5 Qxd8+ Kxd8"),
    idea: "The famous Berlin Wall: Black trades queens early and relies on the bishop pair and a solid structure to hold the endgame.",
    plans: [
      "Your king on d8 is safe enough; connect your rooks with ...Ke8 or ...Ke7.",
      "You hold the bishop pair, which matters in the long run.",
      "White's extra pawn on the kingside is only a minor asset.",
      "Aim for ...h6, ...Bd7 and ...Ke8.",
    ],
  },
  {
    id: "kings-indian",
    family: "King's Indian Defense",
    name: "King's Indian Defense: Classical Variation",
    color: "black",
    moves: m("d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5 O-O Nc6 d5 Ne7"),
    idea: "You let White build a big center and then attack it. When the center locks, you attack on the kingside with ...f5.",
    plans: [
      "After d5, the kingside pawn storm ...f5 and ...g5 is your plan.",
      "Knight to e8 or d7 supports the ...f5 break.",
      "White wants c5 on the queenside; keep your counterplay fast.",
      "The Bg7 turns into a monster when the center is closed.",
    ],
  },
  {
    id: "grunfeld",
    family: "Grunfeld Defense",
    name: "Grunfeld Defense: Exchange Variation",
    color: "black",
    moves: m("d4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7 Nf3 c5 Rb1 O-O"),
    idea: "Strike at the center right away. White gets a big pawn center, and your pieces target it from the outside.",
    plans: [
      "Hit d4 with ...c5 and the Bg7 as quickly as possible.",
      "Your pressure on the long diagonal is the heart of the opening.",
      "Develop with ...Nc6 and ...Bg4 to add to the d4 pressure.",
      "If White's center falls, you have a clearly better endgame.",
    ],
  },
  {
    id: "nimzo-indian",
    family: "Nimzo-Indian Defense",
    name: "Nimzo-Indian Defense: Rubinstein System",
    color: "black",
    moves: m("d4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5 Nf3 c5 O-O Nc6 a3 Bxc3"),
    idea: "Pin the knight and fight for e4. You are happy to trade the bishop for a knight if it damages White's pawns.",
    plans: [
      "Control e4 with ...Nf6 and sometimes ...d5.",
      "Doubled pawns on c3 and c4 are a long-term target.",
      "Strike at the center with ...c5 and ...d5.",
      "Don't hesitate to give up the bishop pair for structure.",
    ],
  },
  {
    id: "qgd-orthodox",
    family: "Queen's Gambit",
    name: "Queen's Gambit Declined: Orthodox, Tartakower Defense",
    color: "black",
    moves: m("d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6"),
    idea: "Hold the center with ...e6 and ...d5. You are solid and flexible, and you free your game with ...c5 or ...e5 later.",
    plans: [
      "Your light-squared bishop is the trouble piece, so aim for ...b6 and ...Bb7.",
      "Trade pieces to ease the cramped position.",
      "A freeing ...c5 or ...e5 is always in the air.",
      "Don't hurry: this opening is a long strategic game.",
    ],
  },
  {
    id: "qg-exchange",
    family: "Queen's Gambit",
    name: "Queen's Gambit Declined: Exchange Variation",
    color: "white",
    moves: m("d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 c6 e3 Be7 Bd3 Nbd7 Qc2 O-O"),
    idea: "The exchange gives you the minority attack: push your b-pawn against Black's queenside. A clear, long-term plan.",
    plans: [
      "Target c6 with b4-b5 (the minority attack).",
      "Keep Black's light-squared bishop locked behind its pawns.",
      "Nge2 is a useful setup; then f3 and e4 can come.",
      "Be patient, and the minority attack will pay off.",
    ],
  },
  {
    id: "slav",
    family: "Slav Defense",
    name: "Slav Defense: Main Line",
    color: "black",
    moves: m("d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6 Bxc4 Bb4 O-O Nbd7"),
    idea: "You support d5 with ...c6 and develop the light-squared bishop before locking it in with ...e6. Solid and active.",
    plans: [
      "Bring out the bishop to f5 first, then ...e6.",
      "Capture on c4 and keep the extra pawn if you can.",
      "...Bb4 pins the knight and fights for e4.",
      "A later ...e5 break is your way to equalize.",
    ],
  },
  {
    id: "london",
    family: "London System",
    name: "London System",
    color: "white",
    moves: m("d4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 e6 Ngf3 Bd6 Bg3 O-O Bd3 b6"),
    idea: "A solid setup that you can play against almost anything: bishop out before e3, then a pawn chain on c3 and d4.",
    plans: [
      "Develop the bishop before locking it in with e3.",
      "Nbd2, Ngf3, Bd3 and O-O is the usual order.",
      "Trade the Bd6 if it offers: Bg3 keeps your structure.",
      "Later, e4 or Ne5 give you an active game.",
    ],
  },
  {
    id: "english",
    family: "English Opening",
    name: "English Opening: Reversed Sicilian",
    color: "white",
    moves: m("c4 e5 Nc3 Nf6 Nf3 Nc6 g3 d5 cxd5 Nxd5 Bg2 Nb6 O-O Be7 a3 O-O"),
    idea: "A Sicilian with an extra tempo for White. You develop with a kingside fianchetto and control d5.",
    plans: [
      "Fianchetto the bishop to g2 for pressure on the long diagonal.",
      "Control d5 with the knight and your pawn on c4.",
      "d3 and a flexible center, and a queenside expansion with b4.",
      "Keep the position flexible and wait for Black to commit.",
    ],
  },
  {
    id: "pirc",
    family: "Pirc Defense",
    name: "Pirc Defense: Classical System",
    color: "black",
    moves: m("e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7 Be2 O-O O-O Bg4 Be3 Nc6 Qd2 e5"),
    idea: "Let White build a broad center, then strike at it with ...e5 or ...c5. Flexible and counter-attacking.",
    plans: [
      "Fianchetto the bishop to g7 and castle short first.",
      "Pin the knight with ...Bg4 and target d4 with ...Nc6.",
      "Strike with ...e5 or ...c5 at the right moment.",
      "Against the Austrian Attack (f4), stay calm and counter in the center.",
    ],
  },
  {
    id: "scotch",
    family: "Scotch Game",
    name: "Scotch Game: Mieses Variation",
    color: "white",
    moves: m("e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nxc6 bxc6 e5 Qe7 Qe2 Nd5 c4 Ba6"),
    idea: "Open the center at once. After Nxc6 and e5 you kick the knight, gain space, and Black's pawns are shattered.",
    plans: [
      "Open lines early; White benefits from the lead in space.",
      "Trade knights to wreck Black's pawn structure.",
      "Use e5 with tempo and develop around it.",
      "Black's bishop can pin you on a6, so be ready.",
    ],
  },
  {
    id: "vienna",
    family: "Vienna Game",
    name: "Vienna Game: Vienna Gambit",
    color: "white",
    moves: m("e4 e5 Nc3 Nf6 f4 d5 fxe5 Nxe4 Nf3 Be7 d4 O-O Bd3 f5 exf6 Bxf6"),
    idea: "Prepare f4 with a knight on c3, then strike in the center. A sharp alternative to the Ruy Lopez.",
    plans: [
      "Break with f4 only when e4 is well protected.",
      "Nf3 and d4 bring quick development and central control.",
      "Bd3 hits the knight on e4, forcing Black to react.",
      "Don't forget to castle before you open the f-file.",
    ],
  },
  {
    id: "petrov",
    family: "Petrov's Defense",
    name: "Petrov's Defense: Main Line",
    color: "black",
    moves: m("e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5 Bd3 Nc6 O-O Be7 c4 Nb4"),
    idea: "Mirror White's attack: if you copy the capture and counter-attack e4, you reach a balanced position quickly.",
    plans: [
      "Don't take on e4 before kicking the knight with ...d6.",
      "Hold the center with ...d5 and develop with ...Nc6.",
      "Trade pieces, and you will have an easy game.",
      "Watch out for c4 and Re1 ideas from White.",
    ],
  },
  {
    id: "dutch",
    family: "Dutch Defense",
    name: "Dutch Defense: Classical Variation",
    color: "black",
    moves: m("d4 f5 g3 Nf6 Bg2 e6 Nf3 Be7 O-O O-O c4 d6 Nc3 Qe8"),
    idea: "Take control of e4 immediately with ...f5. You play for attack on the kingside and avoid symmetrical positions.",
    plans: [
      "Support the f5 pawn with ...Nf6 and ...d6.",
      "Qe8-h5 swings the queen toward the kingside.",
      "Play ...Ne4 when it is safe, and aim for ...e5.",
      "Be careful about e4 breaks from White.",
    ],
  },
  {
    id: "alekhine",
    family: "Alekhine's Defense",
    name: "Alekhine's Defense: Modern Variation",
    color: "black",
    moves: m("e4 Nf6 e5 Nd5 d4 d6 Nf3 Bg4 Be2 e6 O-O Be7 c4 Nb6"),
    idea: "Invite White to overextend its pawns, then undermine them. Your knight is chased around, but the pawns become targets.",
    plans: [
      "Exchange on e5 and keep the structure healthy.",
      "Pin the knight with ...Bg4 and hit d4 with ...dxe5.",
      "The pawns on c4, d4 and e5 are targets later.",
      "Stay solid and don't lose time.",
    ],
  },
  {
    id: "philidor",
    family: "Philidor Defense",
    name: "Philidor Defense: Lion Variation",
    color: "black",
    moves: m("e4 e5 Nf3 d6 d4 Nf6 Nc3 Nbd7 Bc4 Be7 O-O O-O Re1 c6 a4 b6"),
    idea: "Defend e5 with a pawn and create a compact structure. A solid choice that avoids heavy theory.",
    plans: [
      "Keep the Hanham setup: ...Nbd7, ...Be7, ...c6.",
      "Try to keep e5 solid; exchange on d4 only when needed.",
      "...Nb6 or ...b5 can push back the bishop on c4.",
      "Stay patient and look for ...d5 at the right time.",
    ],
  },
  {
    id: "four-knights",
    family: "Four Knights Game",
    name: "Four Knights Game: Spanish Variation",
    color: "white",
    moves: m("e4 e5 Nf3 Nc6 Nc3 Nf6 Bb5 Bb4 O-O O-O d3 Bxc3 bxc3 d6 Bg5 Qe7"),
    idea: "A simple, symmetrical game where development comes first. You can aim for a slight pull with Bg5 and Nh4.",
    plans: [
      "Develop all minor pieces before looking for tactics.",
      "Trade on c3 to get the bishop pair; accept doubled pawns.",
      "Bg5 and Nh4-f5 pressure Black's kingside.",
      "Keep it simple and let your opponent make the first mistake.",
    ],
  },
  {
    id: "bishops-opening",
    family: "Bishop's Opening",
    name: "Bishop's Opening: Berlin Defense",
    color: "white",
    moves: m("e4 e5 Bc4 Nf6 d3 c6 Nf3 d5 Bb3 Bd6 Nc3 dxe4 Ng5 O-O Ncxe4 Nxe4 Nxe4 Bf5"),
    idea: "An early bishop on c4 eyes f7 and keeps options open. You can transpose to many lines of the Italian Game.",
    plans: [
      "Delay the knight to f3 to avoid ...Nxe4 tricks.",
      "d3 keeps the center solid for now.",
      "Retreat the bishop to b3 after ...d5 attacks it.",
      "Use Qe2 and Nc3 to coordinate pieces quickly.",
    ],
  },
  {
    id: "kings-gambit",
    family: "King's Gambit",
    name: "King's Gambit: Kieseritzky Gambit",
    color: "white",
    moves: m("e4 e5 f4 exf4 Nf3 g5 h4 g4 Ne5 Nf6 Bc4 d5 exd5 Bd6 d4 Nh5"),
    idea: "Sacrifice a pawn for rapid development and an open f-file. A romantic opening: all about the initiative.",
    plans: [
      "Gain time with Nf3 and attack the g-pawn with h4.",
      "Your knight on e5 is annoying; Black must respond accurately.",
      "Open the center for your pieces, and keep attacking.",
      "Tactics are everywhere, so calculate carefully.",
    ],
  },
  {
    id: "colle",
    family: "Queen's Pawn Opening",
    name: "Queen's Pawn Opening: Colle System",
    color: "white",
    moves: m("d4 d5 Nf3 Nf6 e3 e6 Bd3 c5 c3 Nc6 Nbd2 Bd6 O-O O-O"),
    idea: "A solid system with a clear plan: build the pawn pyramid on e3, d4, c3 and push e4 at the right moment.",
    plans: [
      "Develop quickly with Nf3, e3, Bd3 and c3.",
      "The central break e4 is your main goal.",
      "Castle early; the king is safe behind the pawns.",
      "If Black plays ...dxc4, recapture with the bishop and play e4.",
    ],
  },
  {
    id: "modern",
    family: "Modern Defense",
    name: "Modern Defense: Robatsch Setup",
    color: "black",
    moves: m("e4 g6 d4 Bg7 Nc3 d6 Be3 a6 Qd2 b5 f3 Nd7"),
    idea: "Fianchetto first and decide on the central setup later. White takes space, and you prepare to attack the center from the flank.",
    plans: [
      "Play the bishop to g7 and wait for White to commit.",
      "Prepare ...c5 or ...e5 to hit the center.",
      "Queenside expansion with ...a6 and ...b5 gains space.",
      "Be flexible: your pieces can go to many squares.",
    ],
  },
];

const EXTRA: Record<string, Extra> = {
  "sicilian-najdorf": {
    tagline: "Sharp, dynamic counterplay for Black",
    level: "advanced",
    why: w("White claims the center and opens lines for the queen and the f1-bishop.|Black hits d4 from the flank, avoiding a mirror image and aiming for an unbalanced fight.|Develops, eyes d4 and e5, and prepares the d4 break.|Guards e5 and frees the c8-bishop without blocking the e-pawn.|White opens the center while he leads in development.|Black trades his wing c-pawn for White's central d-pawn.|The knight recaptures and lands on a strong central square.|Develops with an attack on e4, forcing White to defend it.|Defends e4 and brings another piece into play.|The Najdorf move: stops Nb5 and Bb5+, and prepares ...b5 for queenside space.|The Be3 setup prepares Qd2, f3 and long castling for a kingside pawn storm.|Kicks the d4-knight and stakes a claim in the center, at the cost of the d5 hole.|The knight has to retreat; b3 keeps it flexible, eyeing a5 and c5.|Develops, covers d5 and hits the Nb3 along the diagonal."),
    keyIdeas: ["...a6 stops Nb5 and prepares ...b5.", "Against Be3 the move ...e5 kicks the knight away from d4.", "Watch the d5 square: it is Black's main weakness in this structure."],
    sidelines: [
      sl(10, "Bg5", "e6 f4 Be7", "Against the sharp Bg5, ...e6 solidly prepares ...Be7 and ...Nbd7 before any counter-punch."),
      sl(10, "Bc4", "e6 Bb3 b5", "After Bc4 play ...e6 to block the diagonal to f7, then ...b5 grabs queenside space."),
    ],
  },
  "sicilian-alapin": {
    tagline: "Quiet but ambitious: a big center against the Sicilian",
    level: "intermediate",
    why: w("Claims the center and opens lines for the queen and bishop.|Black fights for d4 from the side, the Sicilian way.|Prepares d4 so White builds a big center instead of an open Sicilian.|Black attacks e4, the natural developing move.|Gains a tempo by attacking the knight and grabs space.|The knight steps to d5, centralized, and eyes c3 and b4.|Now the center pawn challenges c5 and opens lines, backed up by c3.|Black takes, trying to deflect the d-pawn and open the c-file.|Develops and attacks the pawn on d4 so White wins it back.|Defends the d4-pawn with a developing move.|Restores the big d4/e5 center and keeps Black's pieces short of space.|Undermines e5 and opens the c8-bishop.|Hits the Nd5 and aims along the diagonal at f7.|The knight retreats and hits the bishop on c4.|The bishop retreats to the great a2-g8 diagonal and keeps pressure on f7."),
    keyIdeas: ["c3 prepares d4 and keeps the Sicilian closed.", "Hit the knight with e5 to win time, then rebuild with d4.", "Your bishop belongs on the a2-g8 diagonal."],
    sidelines: [
      sl(3, "d5", "exd5 Qxd5 d4", "After ...d5 take and retake, then play d4 with a free center and tempo on the queen's side."),
      sl(3, "e6", "d4 d5 e5", "With ...e6 Black prepares ...d5, so just build the center with d4 and e5 for an Advance French structure."),
      sl(3, "e6", "d4 cxd4 cxd4 d5 e5", "If Black takes on d4, recapture with the c-pawn so you keep a big center, and after ...d5 close it with e5 to reach a comfortable Advance structure."),
    ],
  },
  "french-advance": {
    tagline: "Space and a pawn chain against the French",
    level: "intermediate",
    why: w("Takes the center and opens lines for the queen and f1-bishop.|Black prepares ...d5 with a solid pawn chain.|Builds a second central pawn and claims space.|Black challenges the pawn on e4 directly.|Advance: the pawn gains space, cramps Black's kingside and takes f6 from the knight.|Black attacks the base of your chain, the d4-pawn.|Supports d4 and keeps the pawn chain intact.|The knight adds a second attacker on d4.|Develops and defends d4 a third time; it is the main target.|The queen hits d4 and b2 together.|Stops ...Bb4 and keeps the b-pawn free to expand later.|Black gains space and stops you from using d3 or b3 easily.|Develops without blocking the c-pawn, and hits the c4-pawn.|The knight defends c4 and eyes b3.|Develops, prepares castling and adds pressure on c4.|The bishop gets out now that c4 is guarded.|White castles; the king is safe and Rb1 and b3 or Re1 are coming.|Black develops the last knight and covers the d5 and f5 squares."),
    keyIdeas: ["Your d4-pawn is the target, so defend it with c3 and Nf3.", "Black's c8-bishop is the bad piece; keep it that way.", "Look for b3 against ...c4 and f4-f5 for a kingside attack."],
    sidelines: [
      sl(7, "Qb6", "Nf3 Nc6 a3", "With ...Qb6 first, just develop with Nf3 and the same setup as the main line arises."),
      sl(9, "Bd7", "Be2 Nge7 O-O", "If Black skips ...Qb6 and plays ...Bd7, develop with Be2 and castle, d4 is well defended."),
    ],
  },
  "french-winawer": {
    tagline: "Pin, trade, and fight against the doubled pawns",
    level: "advanced",
    why: w("White takes the center.|Prepares ...d5 with a solid base.|Takes more space in the center.|Black challenges e4 at once.|Defends e4 and adds pressure on d5.|Pins the Nc3 against the king and adds pressure on e4.|White gains space and shuts the f6-square for Black's knight.|Black attacks d4 at its base, the main French counterstrike.|Asks the bishop what it wants: take or retreat.|Black gives up the bishop to wreck White's pawn structure with check.|White keeps the bishop pair, but the c-pawns are doubled.|Develops and covers g6/f5 since f6 is blocked.|Attacks g7 and threatens to roll over the kingside.|Counterattacks e5 and c3 and ignores the threat on g7.|White grabs the pawn and hits the rook on h8.|Hits the queen with tempo and takes the g-file for counterplay."),
    keyIdeas: ["After ...Bxc3 White has the bishop pair but weak, doubled c-pawns.", "Hit the center with ...c5 right away.", "Know the Qg4 line well before grabbing g7 pawn tactics."],
    sidelines: [
      sl(12, "Nf3", "Qa5 Bd2 Nbc6", "If White plays Nf3 instead of Qg4, ...Qa5 hits c3 and a3 and ...Nbc6 adds a piece to the pressure on d4 and c3."),
      sl(6, "exd5", "exd5 Bd2 Nc6", "If White develops the bishop to d2, answer with ...Nc6 to put pressure on d4. Black has an easy, equal game."),
      sl(6, "exd5", "exd5 Bd3 Nc6", "In the Exchange variation develop naturally with ...Nc6 and ...Nge7 for a calm equal game."),
    ],
  },
  "caro-kann-advance": {
    tagline: "Take space, keep it, and play a comfortable game",
    level: "intermediate",
    why: w("Takes the center.|Prepares ...d5 with a pawn that supports it and keeps the c8-bishop free.|Builds the classic pawn center.|Black challenges e4 directly.|Advance: gains space and fixes the pawn chain, cramping Black's kingside.|Develops the bad bishop outside the chain before closing it with ...e6.|Develops and protects d4 and e5.|Solid chain, supports d5 and the bishop on f5.|Develops and prepares castling; Be2 avoids a bishop trade on d3.|Black attacks the base of the pawn chain.|Develops and adds a defender to d4.|Opens the c-file and gets counterplay against d4.|Recaptures with the knight centrally; it also attacks the bishop on f5.|Guards the Bf5 that Nxd4 attacks and prepares ...Nbc6 to challenge the knight.|King to safety; the bishop on e2 and knight on d4 are ready for c4 or Nd2."),
    keyIdeas: ["Keep d4 defended and your space advantage intact.", "Avoid early trades: space is your trump.", "Castle short and prepare c4 to open the game on your terms."],
    sidelines: [
      sl(9, "Nd7", "O-O c5 c4", "If Black plays ...c5 against the ...Nd7 setup, strike with c4 while Black is still undeveloped. The pawn break opens the center for your better-placed pieces."),
      sl(9, "Ne7", "O-O Nd7 Nbd2", "After ...Ne7 and ...Nd7, just bring the last knight into play with Nbd2. You keep the space advantage and Black has no easy break."),
      sl(5, "c5", "dxc5 e6 a3", "After 3...c5 take with dxc5; against ...e6 play a3 and b4 so the extra pawn on c5 stays protected."),
      sl(5, "c5", "dxc5 Nc6 Nf3 Bg4 c3", "If Black develops with ...Nc6 and ...Bg4, bring out the knight and support the center with c3; the pawn on c5 gives you a long-term edge."),
      sl(9, "Ne7", "O-O c5 c4", "With ...Ne7 Black delays ...c5, so castle and, when Black plays it, hit d5 with c4."),
      sl(13, "Bg6", "O-O Ne7 c4", "If the bishop retreats to g6, castle and hit the center with c4: Black has lost time and your space edge grows."),
      sl(9, "Nd7", "O-O Ne7 Nbd2","If Black plays ...Nd7 first, castle and bring the knight to d2; the c4 break comes next."),
    ],
  },
  "caro-kann-classical": {
    tagline: "Rock-solid, with a healthy bishop on the outside",
    level: "beginner",
    why: w("White takes the center.|Prepares ...d5 with a supported pawn.|White builds a broad center.|Challenges e4 directly.|Defends e4 and develops.|Black takes the pawn, opening the c8-bishop.|White recaptures and centralizes the knight.|The bishop leaves the pawn chain before ...e6 closes it, and hits the knight.|The knight attacks the bishop on f5.|The bishop retreats but keeps the diagonal and pressure on e4.|Threatens h5, trapping the bishop on g6.|Gives the bishop the h7 square, which is now free.|Develops and eyes e5, so Ne5 would attack g6.|Covers e5 and develops the knight.|Attacks the bishop on g6.|The bishop escapes to h7, only possible thanks to ...h6."),
    keyIdeas: ["Develop the bishop outside the pawn chain before ...e6.", "...h6 gives the bishop a retreat on h7.", "Trade your bishop for White's good bishop on d3."],
    sidelines: [
      sl(10, "Bc4", "e6 Nf3 Nf6 O-O Bd6", "If White develops Nf3 instead of N1e2, still play ...Nf6 and ...Bd6. Your pieces cover the key squares and the position is solid."),
      sl(10, "Bc4", "e6 N1e2 Nf6", "If White develops with Bc4, play ...e6 and bring the knight to f6; the bishop on g6 is safe and your setup stays solid."),
      sl(10, "Nf3", "Nd7 h4 h6", "Against the early Nf3 develop with ...Nd7; if White then plays h4, answer ...h6 and you reach the main line."),
      sl(12, "h5", "Bh7 Nf3 Nd7","If White pushes h5 at once, ...Bh7 and after Nf3 play ...Nd7: you reach the main line, the bishop on h7 is safe."),
    ],
  },
  "scandinavian-white": {
    tagline: "Gain time against the early queen",
    level: "beginner",
    why: w("Takes the center.|Black challenges e4 at once.|Takes the pawn and wins space.|Black recaptures with the queen, which comes out early.|Attacks the queen with a developing move.|The queen retreats to a5, keeping an eye on the knight on c3.|Builds the center and opens the c1-bishop.|Develops and attacks the pawn on e4.|Develops and defends d4.|Prepares ...Bf5 and takes b5 away.|Develops the bishop aiming at f7.|Black gets the bad bishop out before ...e6.|Unpins the knight on c3 and finishes development.|Solid: opens the f8-bishop and supports d5 while the Bf5 sits safely outside the chain."),
    keyIdeas: ["Gain tempo on the queen, then develop quickly.", "Bc4 and Bd2 are the standard setup; Ne5 challenges Bf5.", "Black is behind in development, so open lines."],
    sidelines: [
      sl(9, "Bg4", "h3 Bxf3 Qxf3", "If Black pins the knight with ...Bg4, ask the bishop with h3. After ...Bxf3 retake with the queen: you have the bishop pair and the better position."),
      sl(11, "Bg4", "h3 Bxf3 Qxf3", "If Black pins with ...Bg4, play h3 at once. After ...Bxf3 retake with the queen and enjoy the bishop pair."),
      sl(7, "c6", "Nf3 Nf6 Bc4 Bf5 Bd2", "If Black plays ...c6 before ...Nf6, develop with Nf3 and Bc4 and you reach the main line anyway. Finish with Bd2 to get the pieces out."),
      sl(5, "Qd6", "d4 Nf6 Nf3","If the queen goes to d6, just take the center with d4 and develop with Nf3."),
      sl(3, "Nf6", "d4 Nxd5 Nf3", "On 2...Nf6 simply play d4 and develop, you can regain the pawn or keep the space."),
    ],
  },
  "scandinavian-black": {
    tagline: "A solid Scandinavian, queen safely on d6",
    level: "beginner",
    why: w("White takes the center.|Black challenges e4 at once.|White takes the pawn.|Black recaptures with the queen to keep material level.|Attacks the queen with a developing move.|The queen steps back to d6: safe, central and off a5.|White builds the center with d4.|Develops and eyes e4 and d5.|Develops and defends d4.|Stops Nb5 hitting the queen and c7.|Takes g4 away from the bishop.|The bishop develops outside the pawn chain before ...e6."),
    keyIdeas: ["Keep the queen safe: ...Qd6 avoids loss of time on a5.", "Play ...a6 against Nb5 tricks.", "Get the bishop out before ...e6, then castle."],
    sidelines: [
      sl(10, "g3", "Bg4 Bg2 Nc6", "Against g3 pin the knight with ...Bg4 and add ...Nc6 to hit d4; White's setup is slower."),
      sl(6, "Nf3", "Nf6 d4 a6", "If White develops first, ...Nf6 and ...a6 reach the same position."),
    ],
  },
  "italian-giuoco-piano": {
    tagline: "A slow build-up with a big center ahead",
    level: "beginner",
    why: w("Takes the center and frees the f1-bishop.|Black claims the center too.|Attacks e5 and develops.|Defends e5 with a developing move.|The bishop aims at f7, Black's weakest square.|Black mirrors, aiming at f2.|Prepares d4 and gives the queen the c2 square.|Attacks e4 and develops.|Defends e4 solidly and opens the c1-bishop.|Supports e5 and frees the c8-bishop.|Gets the king safe and connects the rook.|Black does the same, tucking the king away.|Supports e4 and prepares d4 at the right moment.|Prepares ...Ba7 and ...b5 to chase the Bc4 and sidestep d4.|Sidesteps ...b5 and keeps the bishop on the a2-g8 diagonal.|Retreats before d4 hits the bishop, keeping pressure on f2."),
    keyIdeas: ["c3 and d3 prepare d4 at the right moment.", "Keep the bishop on the a2-g8 diagonal.", "Regroup with Nbd2-f1-g3 and play on the kingside."],
    sidelines: [
      sl(5, "Nf6", "Ng5 d5 exd5", "Two Knights Defense: attack f7 with Ng5 and meet ...d5 with exd5."),
      sl(5, "Be7", "d4 exd4 Nxd4", "If Black takes on d4, recapture with the knight and develop quickly with Nc3 and O-O; you lead in the center and development."),
      sl(5, "Be7", "d4 d6 Nc3","If Black plays the passive ...Be7, take the center with d4 and develop with Nc3."),
      sl(13, "a5", "h3 h6 Nbd2", "After ...a5 spend a tempo on h3 so ...Bg4 never pins the knight, then bring the knight to d2."),
    ],
  },
  "ruy-lopez-closed": {
    tagline: "Pressure on e5 and a long strategic game",
    level: "intermediate",
    why: w("Takes the center.|Black claims the center.|Attacks e5 and develops.|Defends e5 and develops with a threat of ...Nd4 later.|Pressures Nc6, e5's defender; Bxc6 followed by Nxe5 is the threat.|Asks the bishop what it will do.|Keeps the pin on c6 and the pressure on e5.|Attacks e4 and develops.|Castles; if ...Nxe4 White has d4 and Re1 tactics.|Black develops and avoids the Open Spanish.|Defends e4 so Bxc6 and Nxe5 become a real threat.|Kicks the bishop away.|The bishop retreats to the a2-g8 diagonal.|Solid support for e5 and frees the c8-bishop.|Prepares d4 and gives the bishop a retreat on c2.|Black castles to safety."),
    keyIdeas: ["Re1 defends e4 so Nxe5 tricks work.", "Retreat Bb3 and build with c3 and d4.", "Be patient; play h3 to stop ...Bg4."],
    sidelines: [
      sl(5, "Nf6", "O-O Nxe4 d4", "Berlin: after castling and ...Nxe4, strike in the center with d4."),
      sl(13, "O-O", "c3 d6 h3", "If Black castles before ...d6, play c3 anyway; after ...d6 you reach the main line and can play h3 to avoid the ...Bg4 pin."),
      sl(9, "Nxe4", "d4 b5 Bb3","Open Spanish: play d4 and retreat Bb3 after ...b5, with a lead in development."),
    ],
  },
  "ruy-lopez-berlin": {
    tagline: "The Berlin Wall: solid, with the bishop pair",
    level: "advanced",
    why: w("White grabs the center and opens lines for the queen and the f1-bishop.|Black mirrors, claiming the center and opening a path for the queen.|Attacks e5 and develops a piece toward castling.|Defends e5 with a developing move.|Pressures Nc6, the defender of e5; Bxc6 followed by Nxe5 is the threat.|The Berlin: Black counterattacks e4 instead of playing ...a6, aiming for an early queen trade.|White castles and leaves e4 en prise on purpose to open the center.|Black grabs the e4 pawn; White will hit back in the center.|Attacks the e5 pawn and prepares Bxc6 to win it back.|The knight retreats with tempo, attacking the Bb5.|White trades the bishop for Nc6 to ruin Black's pawns and remove e5's defender.|Black recaptures with the d-pawn, opening the d-file and the c8-bishop.|White regains the pawn, and the e5-pawn attacks the Nd6.|The knight escapes to the active f5-square, eyeing d4, e3 and g7.|White offers a queen trade, heading for a slightly more comfortable endgame.|Black recaptures; the king is safe in the queenless game and the bishop pair is ready."),
    keyIdeas: ["Kick the Bb5 with ...Nd6 and land on f5 with the knight.", "In the queenless endgame the king is safe on d8; plan ...Ke8 or ...Ke7 and ...Bd7.", "Your bishop pair outweighs White's healthier kingside pawn majority."],
    sidelines: [
      sl(6, "d3", "Bc5 O-O d6", "If White castles first, play the natural ...d6 and then ...O-O. There is no hurry and the position is balanced."),
      sl(6, "d3", "Bc5 c3 O-O", "Against the quiet d3 develop with ...Bc5 and castle for a solid, equal game."),
      sl(8, "Re1", "Nd6 Bxc6 dxc6 Nxe5 Be7", "If White takes on c6, recapture with the d-pawn to open your bishop. After Nxe5 ...Be7 and ...O-O leave you with a safe, balanced position."),
      sl(8, "Re1", "Nd6 Nxe5 Be7","After Re1 play ...Nd6; White takes e5, but ...Be7 and ...O-O leave material level since you already took e4."),
    ],
  },
  "kings-indian": {
    tagline: "Let White build a center, then strike at it",
    level: "advanced",
    why: w("White takes the center and opens the c1-bishop.|Controls e4 and keeps the pawn structure flexible.|A second center pawn takes space and pressures d5.|Prepares the ...Bg7 fianchetto.|Develops and prepares e4.|The bishop takes the long diagonal and will pressure d4 and the queenside.|White builds the full classical center; Black will attack it later.|Prepares ...e5 and frees the c8-bishop while covering e5 and c5.|Develops and covers e5 and d4.|Castles early; the king is safe before the center fight begins.|Develops and prepares to castle.|The key strike: attacks d4 and challenges White's center at once.|White castles and keeps the tension; d5 or dxe5 comes next.|Adds pressure on d4 so White has to decide.|Gains space, kicks the Nc6 and closes the center.|Retreats to e7, preparing ...Nd7 or ...Ne8 and the ...f5 pawn break."),
    keyIdeas: ["After d5 the plan is ...Nd7 or ...Ne8 and the ...f5 pawn break.", "The Bg7 turns into a monster once the center closes.", "White attacks on the queenside with c5, so keep your kingside play fast."],
    sidelines: [
      sl(12, "dxe5", "dxe5 Qxd8 Rxd8", "If White opens the center, trade queens; the position is equal, but watch for ...Nxe4 tricks if White grabs e5."),
      sl(8, "f3", "O-O Be3 e5", "Against the Saemisch castle quickly and strike with ...e5 before White's attack is ready."),
    ],
  },
  "grunfeld": {
    tagline: "Attack White's big center from the outside",
    level: "advanced",
    why: w("White takes the center and opens the c1-bishop.|Develops and controls e4.|White gains more space and pressures d5.|Prepares the ...Bg7 fianchetto and ...d5.|Develops and prepares a big center with e4.|The Grunfeld strike: Black hits the center immediately and invites White to take.|White takes the pawn, which gives Black the target he wants.|The knight recaptures centrally, daring White to chase it with e4.|White chases the knight and builds a big pawn center.|Trades off the knight; after bxc3 White's pawn center becomes a target.|White recaptures and keeps a huge center, but the c-pawns are doubled.|The bishop pressures c3 and d4 along the long diagonal.|Develops and defends d4, preparing Be2 and castling.|Attacks d4 right away, the standard way to undermine White's center.|Rb1 hits b7 and tries to cash in before Black's pressure grows.|Castles to safety; b7 can wait because the pressure on d4 and c3 is your compensation."),
    keyIdeas: ["Hit d4 with ...c5 and the Bg7 as quickly as possible.", "The long diagonal is the heart of the opening, so never block it.", "If White's center falls you often get the better endgame."],
    sidelines: [
      sl(6, "Nf3", "Bg7 Qb3 dxc4", "In the Russian system, finish development with ...Bg7 and take on c4 once the queen hits d5."),
      sl(6, "Bf4", "Bg7 e3 O-O", "Against the Bf4 setup just develop with ...Bg7 and castle; ...c5 comes next."),
      sl(12, "Bc4", "c5 Ne2 Nc6", "If White develops the bishop to c4 before Nf3, hit d4 at once with ...c5 and ...Nc6; the Ne2 stops ...Bg4 but d4 is still under pressure."),
    ],
  },
  "nimzo-indian": {
    tagline: "Pin the knight and fight for e4",
    level: "advanced",
    why: w("White takes the center and opens the c1-bishop.|Controls e4 so White cannot easily build with e4.|White gains space and pressures d5.|Opens the f8-bishop for ...Bb4 and keeps the center flexible.|Develops and eyes e4 to fight Black's control of it.|The Nimzo pin: Nc3 is tied down, so e4 is hard to achieve.|The Rubinstein: solid, opens the f1-bishop and protects d4.|Castles early, getting the king to safety.|Develops the bishop toward the kingside.|Claims a share of the center and hits c4.|Develops and protects d4.|Pressures d4 and starts the hit on White's center.|White castles and keeps d4 protected.|Adds pressure on d4 so White must act.|a3 asks the bishop to decide: capture or retreat.|Trades the bishop for the Nc3 to double White's c-pawns."),
    keyIdeas: ["Pin Nc3 and fight for e4 with ...Nf6 and ...d5.", "Be ready to give up the bishop pair for a damaged pawn structure.", "Strike at d4 with ...c5."],
    sidelines: [
      sl(10, "Ne2", "dxc4 Bxc4 c5", "If White plays Ne2 instead of Nf3, take on c4 and hit the center with ...c5. The knight on e2 blocks the bishop's support of d4, so Black is comfortable."),
      sl(6, "Qc2", "O-O a3 Bxc3+", "After Qc2 White recaptures with the queen, so castle and trade on c3 only when a3 forces the issue."),
      sl(6, "Nf3", "c5 g3 cxd4 Nxd4", "Against Nf3 hit the center with ...c5; after g3 take on d4 and then castle, the bishop on b4 keeps the pin."),
    ],
  },
  "qgd-orthodox": {
    tagline: "Solid and strategic, with a sturdy center",
    level: "intermediate",
    why: w("White takes the center and prepares c4.|Black mirrors and takes the center.|Queen's Gambit: White offers the c-pawn to deflect d5.|Defends d5 solidly and opens the f8-bishop.|Develops and adds a second attacker on d5.|Develops and adds a defender to d5.|Pins the Nf6 to the queen to increase pressure on d5.|Breaks the pin and prepares castling.|Opens the f1-bishop and protects d4.|Castles to safety before the center opens.|Develops and keeps d4 and e5 under control.|Asks the bishop whether to retreat or trade.|The bishop keeps the pin and stays active.|Prepares ...Bb7, solving the problem of the light-squared bishop."),
    keyIdeas: ["Hold d5 with ...e6 and ...Nf6, and be patient.", "Fix the light-squared bishop with ...b6 and ...Bb7.", "Free your game with ...c5 or ...e5 at the right moment."],
    sidelines: [
      sl(4, "cxd5", "exd5 Nc3 Nf6", "In the Exchange variation recapture with the e-pawn and develop; you get a solid symmetrical structure."),
      sl(8, "Nf3", "O-O e3 h6", "If White plays Nf3 first, just castle and the same Orthodox setup arises."),
    ],
  },
  "qg-exchange": {
    tagline: "Minority attack: a clear long-term plan",
    level: "intermediate",
    why: w("White takes the center and prepares c4.|Black mirrors and claims the center.|Queen's Gambit: the c-pawn tries to remove the defender of d5.|Holds d5 firmly and opens the f8-bishop.|Develops and attacks d5 a second time.|Develops and defends d5.|The Exchange: White fixes the structure and aims for the b4-b5 minority attack.|Black recaptures with the e-pawn, opening the f8-bishop.|Pins the Nf6 against the queen and develops outside the e3 pawn.|Supports d5 and keeps the position closed.|Opens the f1-bishop and supports d4.|Breaks the pin and prepares castling.|Develops the bishop aiming at h7 and the kingside.|Develops the last knight and covers e5.|Supports Bd3 on the b1-h7 diagonal and prepares Nge2 or castling.|Black castles to safety."),
    keyIdeas: ["Minority attack: b4, a4 and b5 to weaken c6.", "Black's light-squared bishop can become a problem piece behind the pawns.", "Nge2 with f3 and e4 is the alternative central plan."],
    sidelines: [
      sl(7, "Nxd5", "e4 Nxc3 bxc3", "If Black recaptures with the knight, push e4 and take a big center after ...Nxc3 bxc3."),
      sl(13, "O-O", "Qc2 Nbd7 Nge2", "If Black castles before playing ...Nbd7, carry on the same way with Qc2 and Nge2, so that f3 and e4 can follow later."),
      sl(9, "Be7", "e3 O-O Bd3", "If Black develops ...Be7 first, play e3 and Bd3; whether Black castles or plays ...c6, the plan is the same."),
    ],
  },
  "slav": {
    tagline: "Solid and active, with the bishop out first",
    level: "intermediate",
    why: w("White takes the center and prepares c4.|Black mirrors and takes the center.|Queen's Gambit: the c-pawn tries to pull the d5 pawn away.|Slav: supports d5 without locking in the c8-bishop the way ...e6 would.|Develops and eyes e5 and d4.|Develops, defends d5 and eyes e4.|Develops and adds pressure on d5.|Black takes the c4 pawn, ready to hold it with ...b5.|Stops ...b5, so Black cannot easily keep the extra pawn.|The light bishop jumps out before ...e6 and eyes the b1-h7 diagonal.|Opens the f1-bishop so it can retake on c4.|Solid; opens the f8-bishop and closes the center.|White regains the pawn with a developing move.|Pins the Nc3 and prepares to challenge e4.|White castles to safety.|Develops the last minor piece and supports e5."),
    keyIdeas: ["Develop the c8-bishop to f5 before playing ...e6.", "Take c4 and use ...Bb4 and ...Nbd7 to get a comfortable game.", "The ...e5 break is your main equalizer."],
    sidelines: [
      sl(4, "Nc3", "Nf6 Nf3 dxc4", "If White develops the queen's knight first, answer with ...Nf6; once Nf3 arrives, take on c4 and you are back in the main Slav."),
      sl(6, "e3", "Bf5 Nc3 e6", "If White plays e3 early, ...Bf5 and ...e6 give your usual Slav setup with a solid d5."),
      sl(8, "e4", "b5 e5 Nd5", "Against the sharp e4, play ...b5 and ...Nd5, the Geller gambit; the center gets tactical, so know the lines."),
      sl(10, "Ne5", "Nbd7 Nxc4 Qc7 g3", "If White jumps to e5, trade it with ...Nbd7, then ...Qc7 keeps the bishop on f5 protected and hits c4/e5."),
    ],
  },
  "london": {
    tagline: "A simple system you can play against anything",
    level: "beginner",
    why: w("White takes the center and opens the c1-bishop.|Black claims the center with the d-pawn too.|The London bishop comes out before e3 closes its diagonal.|Develops and eyes e4 and d5.|Solid; protects the Bf4 and d4 and frees the f1-bishop.|Challenges d4 right away.|Supports d4 and gives the queen the c2 square.|Adds pressure on d4.|Develops without blocking the c-pawn and covers e4.|Opens the f8-bishop and supports d5.|Completes development in the usual London order.|Offers a bishop trade on f4.|Keeps the bishop and prepares to recapture with hxg3 if needed.|Black castles to safety.|Aims the bishop at h7 and prepares to castle.|Fianchettoes the queen's bishop and aims at the long diagonal."),
    keyIdeas: ["Bishop out first, then e3.", "Build the pyramid c3-d4-e3 and put knights on d2 and f3.", "Later break with e4 or play Ne5."],
    sidelines: [
      sl(3, "c5", "e3 Nc6 c3", "If Black plays ...c5 at once, support d4 with e3 and then c3; the London setup stays the same."),
      sl(5, "Bf5", "c4 e6 Nc3", "If Black answers c4 with ...e6, just develop the knight to c3; Qb3 hitting b7 is the follow-up."),
      sl(5, "Bf5", "c4 c6 Nc3", "If Black mirrors with ...Bf5, strike with c4 to take advantage of your extra tempo."),
      sl(9, "Bf5", "Ngf3 e6 Nh4", "If Black plays the quiet ...e6, hit the bishop with Nh4: it has to give up its diagonal or trade itself off."),
      sl(9, "Bf5", "Ngf3 Qb6 Nh4", "If Black develops the bishop to f5, finish development with Ngf3; against ...Qb6 hit the bishop with Nh4 (the b2-pawn is covered by Qb3 or Rb1)."),
    ],
  },
  "english": {
    tagline: "A Sicilian with an extra tempo",
    level: "intermediate",
    why: w("Controls d5 and keeps the center flexible.|Black grabs the center; this is a reversed Sicilian.|Develops and adds pressure on d5.|Develops and controls e4 and d5.|Attacks e5 and develops.|Develops and protects the e5 pawn.|Prepares the Bg2 fianchetto to hit the long diagonal.|Black challenges c4 and takes the center.|White takes the pawn, giving an open game with an extra tempo.|The knight recaptures centrally and eyes c3.|The bishop attacks the knight and the long diagonal.|Black moves the knight to avoid a trade on d5.|Castles with the king safe on the kingside.|Develops and prepares castling.|Stops ...Bb4 and ...Nb4 and prepares b4.|Black castles to complete development."),
    keyIdeas: ["Fianchetto on g2 pressures the long diagonal and d5.", "Think of it as a Sicilian with an extra tempo.", "Queenside expansion with a3 and b4 is a typical plan."],
    sidelines: [
      sl(3, "Nc6", "g3 g6 Bg2", "If Black plays ...Nc6 first, play g3 and Bg2; the setup is the same with symmetrical development."),
      sl(11, "Nxc3", "bxc3 Bc5 O-O", "If Black trades on c3, recapture with bxc3 and castle; you get a strong center and the open b-file."),
      sl(1, "Nf6", "Nc3 g6 e4", "If Black plays 1...Nf6, develop with Nc3 and, after ...g6, take the full center with e4 and d4; ...e5 leads to the Four Knights setup."),
    ],
  },
  "pirc": {
    tagline: "Flexible, counter-attacking defense",
    level: "intermediate",
    why: w("White takes the center.|Black stays flexible, covers e5 and prepares ...Nf6.|White builds a broad center.|Attacks e4 and develops.|Defends e4 with a developing move.|Prepares ...Bg7, the Pirc fianchetto.|Develops and protects e4 and d4.|The bishop takes the long diagonal and pressures d4.|Develops and prepares castling.|The king goes to safety before the center fight.|White castles, ready for Re1 or Qd3.|Pins the Nf3 so d4 and e5 come under pressure.|Develops and protects d4.|Attacks d4 and prepares ...e5.|Connects the rooks and prepares Bh6 to trade the Bg7.|The central strike: ...e5 hits d4 while Nf3 is pinned."),
    keyIdeas: ["Fianchetto and castle first, then strike with ...e5 or ...c5.", "...Bg4 pins Nf3 and adds pressure on d4.", "Against the Austrian Attack f4, stay calm and counter in the center."],
    sidelines: [
      sl(12, "h3", "Bxf3 Bxf3 Nc6", "If White asks the bishop with h3, take on f3 and develop the knight to c6; with the pin gone, ...e5 is next."),
      sl(14, "h3", "Bxf3 Bxf3 e5", "If White plays h3 here, trade on f3 and strike with ...e5; Black's center is healthy."),
      sl(6, "f4", "Bg7 Nf3 O-O", "Against the Austrian Attack develop ...Bg7 and castle; then strike with ...c5 or ...Nc6 and ...e5."),
      sl(6, "Be3", "Bg7 Qd2 c6", "Against the 150 Attack play ...c6 and ...b5 for queenside counterplay while White builds up."),
    ],
  },
  "scotch": {
    tagline: "Open the center at once",
    level: "intermediate",
    why: w("White takes the center.|Black mirrors, taking his own share of the center.|Attacks e5 and develops.|Guards e5 with the b8-knight.|Scotch: opens the center immediately.|Black takes the pawn.|White recaptures with a centralized knight.|Develops and attacks e4.|Trades knights, damaging Black's pawn structure.|Black must recapture on c6, doubling the c-pawns.|Gains time by attacking the knight and gains space.|Hits e5 and prepares to move the knight with tempo.|Defends e5 and keeps the e-file under control.|The knight escapes the pawn to a central square and eyes b4 and c3.|Kicks the knight and gains space.|Pins the c4-pawn to the Qe2: if cxd5, Bxe2 wins the queen for a bishop."),
    keyIdeas: ["Open the center early and keep the initiative.", "Trade knights to ruin Black's structure, then gain time with e5.", "Watch ...Ba6 and the pin on the c4-pawn."],
    sidelines: [
      sl(11, "Nd5", "c4 Nb6 Nc3", "If Black puts the knight on d5, kick it with c4; after the retreat develop with Nc3 and enjoy the extra space."),
      sl(7, "Bc5", "Be3 Qf6 c3", "In the Classical Scotch develop with Be3 and meet ...Qf6 with c3 to support d4."),
      sl(7, "Qh4", "Nc3 Bb4 Be2", "After ...Qh4 defend e4 with Nc3; when the bishop pins, calmly develop with Be2 and keep the extra center pawn."),
    ],
  },
  "vienna": {
    tagline: "Develop first, then strike with f4",
    level: "intermediate",
    why: w("White takes the center.|Black answers symmetrically and claims e5.|The Vienna: develops, defends e4 and prepares f4.|Develops and attacks e4.|The Vienna Gambit: f4 strikes at e5 and opens the f-file.|Black counters in the center.|White takes the pawn, opens the f-file and removes the e5 defender.|Black grabs e4, regaining the pawn and centralizing the knight.|Develops, protects e5 and prepares d4.|Develops and prepares castling.|Builds a strong pawn center and supports e5.|Black castles to safety.|Attacks the Ne4 and develops the bishop.|Supports the Ne4 and starts counterplay on the f-file.|En passant: exf6 removes the f5-pawn and opens the f-file and the c1-h6 diagonal for White.|Recaptures and develops the bishop, pressuring d4."),
    keyIdeas: ["Play f4 only after Nc3 has protected e4.", "Develop with Nf3 and d4 and castle before opening the f-file.", "Bd3 hits the Ne4 and forces Black to commit."],
    sidelines: [
      sl(3, "Nc6", "Bc4 Nf6 d3", "If Black develops ...Nc6, play Bc4 and d3 for a flexible Italian-style setup."),
      sl(5, "d6", "Nf3 Nc6 Bb5", "After ...d6 skip the gambit tension: develop with Nf3 and pin with Bb5."),
      sl(5, "d6", "Nf3 Nbd7 d4", "If Black answers with ...Nbd7, take the center with d4 and keep the lead in development."),
    ],
  },
  "petrov": {
    tagline: "Mirror White's attack and equalize",
    level: "beginner",
    why: w("White takes the center.|Black stakes an equal claim in the center.|Attacks e5 and develops.|The Petrov: counterattacks e4 instead of defending e5.|White takes the e5 pawn.|Kicks the knight with ...d6 before taking on e4, avoiding Qe2 tricks.|The knight retreats and keeps the center safe.|Black now takes e4, regaining the pawn.|White takes space and opens the c1-bishop.|Secures the knight on e4 and equalizes in the center.|Develops and attacks the Ne4.|Develops and hits d4, preparing ...Nb4.|White castles to safety.|Develops and prepares castling.|White attacks the d5 pawn, asking the center a question.|The knight hits the Bd3 and c2."),
    keyIdeas: ["Never take e4 before kicking the knight with ...d6.", "Hold the center with ...d5 and develop ...Nc6 and ...Be7.", "Trade pieces and aim for an easy, equal game."],
    sidelines: [
      sl(4, "d4", "Nxe4 dxe5 d5 Nbd2 Nxd2", "If White takes on e5 after ...Nxe4, support the knight with ...d5; after Nbd2 trade it off with ...Nxd2 to ease your game."),
      sl(14, "Re1", "Bg4 c3 f5", "If White plays Re1 instead of c4, pin the knight on f3 with ...Bg4 and add support to the e4-knight with ...f5."),
      sl(4, "d4", "Nxe4 Bd3 d5", "Against the Steinitz Attack take e4, meet Bd3 with ...d5 and after Nxe5 play ...Nd7 to trade the active knight."),
      sl(8, "Nc3", "Nxc3 dxc3 Be7", "If White plays Nc3, trade knights and develop ...Be7; you reach a simple, equal position."),
    ],
  },
  "dutch": {
    tagline: "Fight for e4 from move one",
    level: "intermediate",
    why: w("White takes the center.|The Dutch: Black grabs control of e4 immediately.|White prepares the Bg2 fianchetto to pressure the long diagonal.|Develops and adds a second guard to e4.|The bishop hits the long diagonal toward b7.|Solid; opens the f8-bishop and supports d5.|Develops and eyes e5.|Develops the bishop and prepares to castle.|White gets the king safe and activates the h1-rook.|Black castles to safety.|White gains space and prepares Nc3.|Supports e5 and keeps e4 under control.|Develops and eyes e4 and d5.|The queen heads toward h5 for kingside play."),
    keyIdeas: ["Control e4 with ...f5 and ...Nf6.", "Build kingside attacking ideas with ...Qe8-h5 and ...Ne4.", "Watch for e4 and d5 breaks from White."],
    sidelines: [
      sl(2, "Nf3", "Nf6 g3 e6", "If White develops with Nf3 first, play ...Nf6 and ...e6 and reach the same setups."),
      sl(2, "c4", "Nf6 Nc3 e6", "If White plays c4 first, develop with ...Nf6 and ...e6 and you reach standard Dutch setups."),
      sl(6, "c4", "Be7 Nc3 O-O", "If White develops the knight to c3 first, castle at once; the Dutch setup works with the knights in either order."),
      sl(6, "c4", "Be7 Nf3 O-O", "If White plays c4 before Nf3, develop with ...Be7 and castle; the setup stays the same."),
    ],
  },
  "alekhine": {
    tagline: "Invite White to overextend, then undermine",
    level: "intermediate",
    why: w("White takes the center.|Black provokes e5 to chase the knight and later undermine the center.|White gains time and space.|The knight centralizes and eyes c3 and b4.|White builds a big center.|Black attacks e5 immediately.|Develops and protects e5.|Pins the Nf3 to the queen, adding pressure on d4.|Develops and prepares to unpin with castling.|Solid; opens the f8-bishop and prepares ...Be7 and castling.|White castles, connecting the rooks.|Develops and prepares castling.|Kicks the knight to gain even more space.|Retreats to b6, hitting c4 and keeping an eye on d5."),
    keyIdeas: ["Let White overextend, then hit the center with ...dxe5 and ...Bxf3.", "Pin Nf3 with ...Bg4 to add pressure on d4.", "Stay solid and avoid wasting time with the knight."],
    sidelines: [
      sl(4, "c4", "Nb6 d4 d6", "In the Chase Variation retreat ...Nb6 and hit the big center at once with ...d6; White's pawns are overextended and become targets."),
      sl(6, "c4", "Nb6 f4 dxe5 fxe5 Nc6", "If White chases the knight with c4, retreat to b6 and fight the big center: after f4 take on e5 and hit the center with ...Nc6."),
      sl(4, "Nc3", "Nxc3 dxc3 d6", "If White plays Nc3, trade knights and play ...d6; White gives up the center pawn and the position is simple."),
    ],
  },
  "philidor": {
    tagline: "Solid pawn on e5, compact setup",
    level: "beginner",
    why: w("White takes the center.|Black replies in kind, fighting for the center.|Attacks e5 and develops.|Defends e5 with a pawn and keeps the pieces flexible.|White challenges the center at once.|Attacks e4 and develops.|Defends e4 and develops.|Hanham setup: the knight defends e5 and frees the c-pawn.|The bishop aims at f7.|Develops and prepares castling.|The king goes to safety and the rook joins the game.|Black castles, completing the Hanham setup.|Puts the rook on the e-file to defend e4 and keep pressure on e5.|Gives the queen c7, stops Bc4-b5 and d5 ideas, and prepares ...b5.|Prevents ...b5, which would hit the Bc4.|Prepares ...Bb7 so the c8-bishop gets a good diagonal and e5 gets extra protection."),
    keyIdeas: ["Hanham: ...Nbd7, ...Be7 and ...c6 form a compact setup.", "Keep e5 solid and exchange on d4 only when needed.", "Later look for ...d5 or ...b5 to gain space."],
    sidelines: [
      sl(6, "dxe5", "Nxe4 Qd5 Nc5", "If White takes on e5, recapture with the knight, not the pawn: ...dxe5 loses a pawn to Qxd8+ and Nxe5. Against Qd5 hit the queen with ...Nc5."),
      sl(4, "Bc4", "Be7 d4 exd4", "If White delays d4 with Bc4, develop ...Be7; after d4 take with ...exd4 and follow with ...Nf6."),
      sl(8, "dxe5", "dxe5 Bc4 Be7", "If White takes on e5, recapture with the d-pawn and keep your position solid: after Bc4 simply develop with ...Be7 and castle."),
      sl(8, "Be2", "Be7 O-O O-O", "After the quiet Be2, develop ...Be7 and castle; ...exd4 comes when needed."),
    ],
  },
  "four-knights": {
    tagline: "Simple, symmetrical development",
    level: "beginner",
    why: w("White takes the center.|Black mirrors the pawn move and opens the queen and f8-bishop.|Attacks e5 and develops.|Develops the knight to c6, covering e5.|Develops and protects e4.|Develops and attacks e4.|The Spanish pin: Bb5 pressures the Nc6.|Black pins the Nc3 in return.|White castles to avoid problems on the e-file.|Black castles, getting the king safe.|Solidifies e4 and opens the c1-bishop for Bg5.|Trades bishop for knight, hoping to double White's pawns.|White recaptures, getting the bishop pair and the open b-file.|Solid; opens the c8-bishop.|Pins the Nf6 against the queen and adds pressure.|Steps out of the pin, defends the Nf6 and e5, and prepares ...Nd8 to hit the c3-pawn from d8-e6."),
    keyIdeas: ["Develop all minor pieces before looking for tactics.", "Trade on c3 and accept doubled pawns for the bishop pair.", "Bg5 and Nh4-f5 target the kingside."],
    sidelines: [
      sl(7, "Nd4", "Nxd4 exd4 e5", "On 4...Nd4 (Rubinstein) trade on d4 and push e5, gaining time on the Nf6."),
      sl(7, "Bc5", "Nxe5 Nxe5 d4 Bd6 f4", "If Black plays ...Bc5 instead, take on e5 and kick the bishop with d4, then f4."),
      sl(11, "d6", "Bg5 Bxc3 bxc3", "If Black waits with ...d6, pin the knight with Bg5; after ...Bxc3 bxc3 you reach the main setup with the bishop pair."),
    ],
  },
  "bishops-opening": {
    tagline: "Flexible, with the bishop eyeing f7",
    level: "beginner",
    why: w("White takes the center.|Black mirrors White's central pawn.|Bishop's Opening: eyes f7 and delays Nf3.|Attacks e4 and develops.|Defends e4 and frees the c1-bishop.|Prepares ...d5 to strike in the center.|Develops and attacks e5.|Black strikes in the center and hits the Bc4.|Retreats and keeps the bishop on the a2-g8 diagonal.|Develops and defends e5.|Develops and protects e4.|Black takes on e4 to open the center.|The knight jumps to g5 and attacks the e4-pawn a second time, so White will win it back.|Black castles to safety.|White wins the pawn back with the knight from c3.|Black trades knights.|The other knight recaptures; material is level and White's pieces are active.|Black develops the bishop with a tempo on the knight."),
    keyIdeas: ["Bc4 eyes f7; delaying Nf3 avoids ...Nxe4 tricks.", "d3 and Nc3 give a solid center.", "Retreat Bb3 when ...d5 hits the bishop."],
    sidelines: [
      sl(3, "Nc6", "Nf3 Nf6 Ng5", "With ...Nc6 you reach the Italian; play Nf3 and meet ...Nf6 with the Two Knights idea Ng5."),
      sl(3, "Bc5", "c3 Nf6 d3", "If Black plays ...Bc5, c3 and d3 give a solid Italian setup."),
      sl(11, "d4", "Ne2", "If Black pushes ...d4 instead of taking on e4, retreat the knight to e2; it is safe there and can come back to g3 or f4."),
      sl(3, "Nc6", "Nf3 Bc5 c3", "If Black plays ...Bc5 after Nf3, play c3 to prepare d4; it is the calm Italian setup."),
    ],
  },
  "kings-gambit": {
    tagline: "Romantic, all about the initiative",
    level: "intermediate",
    why: w("White takes the center.|Black mirrors, keeping the position balanced.|King's Gambit: the f-pawn challenges e5 and opens the f-file.|Black accepts the gambit.|Develops and stops ...Qh4+.|Black defends f4 to hold the pawn.|Attacks the g5 pawn to open the h-file.|Black pushes the g-pawn and attacks the Nf3.|The knight jumps to e5, a strong outpost eyeing f7 and g4.|Develops and attacks the e4 pawn.|Develops the bishop aiming at f7.|Black counters in the center and hits the bishop.|Takes the pawn and opens the e-file.|Attacks the Ne5 and develops the bishop.|Supports the Ne5 and opens the c1-bishop.|Moves the knight to h5, supporting f4 and eyeing g3."),
    keyIdeas: ["Open the f-file and develop with tempo.", "The Ne5 outpost is strong but Black can counter in the center.", "Calculate carefully: this is a tactical battlefield."],
    sidelines: [
      sl(3, "d5", "exd5 e4 d3", "Against the Falkbeer Counter-Gambit take d5 and play d3, challenging the e4-pawn."),
      sl(3, "d5", "exd5 exf4 Nf3", "If Black takes the pawn on f4 after exd5, develop with Nf3; you are a pawn up and keep the f4-pawn from being protected."),
      sl(5, "Be7", "Bc4 Bh4+ Kf1", "In the Cunningham, develop Bc4 and answer ...Bh4+ with Kf1; you lose castling but the bishop is exposed."),
      sl(5, "Be7", "Bc4 Nf6 e5", "In the Cunningham, after ...Nf6 hit the knight with e5 and drive it away from the center."),
    ],
  },
  "colle": {
    tagline: "A solid pyramid and the e4 break",
    level: "beginner",
    why: w("White takes the center.|Black mirrors, taking his own share of the center.|Develops and controls e5 and d4.|Develops and controls e4.|Opens the f1-bishop and supports d4.|Solid; opens the f8-bishop.|Aims the bishop at h7 and e4.|Challenges d4 from the side.|Supports d4 and gives the queen c2.|Develops and hits d4.|Develops the knight to d2 and supports the e4 break.|Develops and eyes h2.|White castles to safety.|Black castles, finishing the kingside setup."),
    keyIdeas: ["Build the e3-d4-c3 pyramid with Nf3, Bd3 and Nbd2.", "The e4 break is the goal; time it when your pieces are ready.", "Castle early: the king is safe behind the pawns."],
    sidelines: [
      sl(5, "Bf5", "Bd3 Bxd3 Qxd3", "If Black plays ...Bf5, trade it off with Bd3 and recapture with the queen; c3 and Nbd2 follow as usual."),
      sl(7, "Bd6", "O-O O-O Nbd2", "Without ...c5, castle and play Nbd2; c3 and e4 come soon."),
    ],
  },
  "modern": {
    tagline: "Fianchetto first, decide the center later",
    level: "intermediate",
    why: w("White takes the center.|Modern: Black fianchettoes first and waits.|White builds a broad center.|The bishop eyes d4 along the long diagonal.|Develops and defends e4.|Controls e5 and opens the c8-bishop.|Prepares Qd2 and long castling.|Prepares ...b5 and stops Nb5.|Connects the rooks and aims at Bh6 to trade Black's bishop.|Gains queenside space and prepares ...Bb7.|Supports e4 and prepares long castling and g4.|Develops and prepares ...c5 or ...e5."),
    keyIdeas: ["Fianchetto first, decide the center later.", "...a6 and ...b5 gain queenside space.", "Prepare ...c5 or ...e5 to challenge White's center."],
    sidelines: [
      sl(4, "Nf3", "d6 Nc3 Nf6","If White plays Nf3 first, ...d6 and ...Nf6 give you a Pirc setup; castle quickly."),
      sl(6, "f4", "Nf6 Nf3 O-O", "Against f4 develop ...Nf6 and castle, then hit e4 and the center with ...c5."),
    ],
  },
};

// Weitere Varianten, damit jede Familie mehrere Linien hat (alles vollständig ausgeschrieben).
const MORE_LINES: OpeningLine[] = [
  {
    id: "qga-classical",
    family: "Queen's Gambit",
    name: "Queen's Gambit Accepted: Classical Variation",
    color: "black",
    moves: m("d4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5 O-O a6 Qe2 b5 Bb3 Bb7"),
    idea: "Black takes the offered pawn, gives it back at once and uses the free development to attack White's center with ...c5 and queenside expansion.",
    plans: [
      "Do not try to hold the pawn on c4; hit d4 with ...c5 instead.",
      "...a6 and ...b5 gain space and drive the bishop off its diagonal.",
      "Develop the light-squared bishop to b7, where it is not blocked.",
      "Watch for the isolated d-pawn structures after dxc5 or ...cxd4.",
    ],
    why: [
      "Takes the center and opens lines for the c1-bishop and the queen.",
      "Black mirrors and claims the center.",
      "The Queen's Gambit: White offers a pawn to pull the d5-pawn away.",
      "Black accepts; the pawn is not meant to be kept, the idea is a free game.",
      "Develops and keeps ...e5 under control while Bxc4 is prepared.",
      "Develops and attacks the e4 square before White builds a center.",
      "Opens the f1-bishop so the pawn on c4 is won back right away.",
      "Opens the f8-bishop and prepares the ...c5 strike.",
      "White regains the pawn and aims the bishop at the kingside.",
      "The standard counter: challenges d4 and gains space.",
      "The king gets safe and d4 stays protected by the e3-pawn.",
      "Prepares ...b5 to kick the bishop off the a2-g8 diagonal.",
      "Prepares Rd1 and keeps an eye on queenside pressure.",
      "Gains queenside space and forces the bishop to decide.",
      "The bishop retreats but keeps the e6-pawn under pressure.",
      "Develops the last bishop on the long diagonal against White's king.",
    ],
    keyIdeas: [
      "Give the pawn back and fight for the center with ...c5.",
      "...a6 and ...b5 gain queenside space.",
      "The c8-bishop is free here: put it on b7.",
    ],
    sidelines: [
      sl(4, "e3", "Nf6 Bxc4 e6", "If White plays e3 at once, just develop with ...Nf6 and ...e6 and aim for ...c5 after Bxc4."),
      sl(4, "Nc3", "Nf6 e3 e6", "If White plays Nc3 before Nf3, still develop with ...Nf6 and ...e6; after e3 and Bxc4 you can hit the center with ...c5 as usual."),
      sl(6, "Nc3", "e6 e3 c5", "Against Nc3 first play ...e6, and when White plays e3 strike with ...c5; the pawn on c4 is not worth holding on to."),
      sl(12, "dxc5", "Qxd1 Rxd1 Bxc5", "Against dxc5 trade queens and take back on c5; the bishop pair of Black's pieces is active and the game is equal."),
    ],
    tagline: "Take the pawn, give it back, play in the center",
    level: "intermediate",
  },
  {
    id: "qgd-lasker",
    family: "Queen's Gambit",
    name: "Queen's Gambit Declined: Lasker Defense",
    color: "black",
    moves: m("d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 Ne4 Bxe7 Qxe7 Rc1 c6 Bd3 Nxc3 Rxc3 dxc4 Bxc4 Nd7"),
    idea: "Black answers the pin with ...Ne4 to trade pieces and relieve the cramped position. After the exchanges Black has a healthy structure and an easy game.",
    plans: [
      "Trade as many pieces as you can; space is Black's problem here.",
      "Support d5 with ...c6, then take on c4 and develop with ...Nd7.",
      "Finish development with ...b6 and ...Bb7, or ...e5 when it is ready.",
      "Watch for the ...e5 or ...c5 break: it is the good freeing move later.",
    ],
    why: [
      "Takes the center and opens the c1-bishop.",
      "Black mirrors and takes the center.",
      "The Queen's Gambit: White targets the d5-pawn.",
      "Defends d5 solidly and opens the f8-bishop.",
      "Develops and adds pressure on d5.",
      "Develops and adds another defender to d5.",
      "Pins the Nf6 to the queen and increases the pressure on d5.",
      "Prepares castling and breaks the pin.",
      "Opens the f1-bishop and supports d4.",
      "Castles before the center opens.",
      "Develops and keeps e5 under control.",
      "Asks the bishop whether it will retreat or trade.",
      "Keeps the pin on the Nf6, so Black must do something.",
      "The Lasker idea: the knight jumps out to trade pieces and free the position.",
      "Trades dark bishops, so Black has less cramp to suffer.",
      "Recaptures and keeps the queen active on the e-file.",
      "White puts the rook on the c-file to prepare Bd3 and pressure on c6.",
      "Supports d5 and closes the c-file for the queen.",
      "White develops the bishop toward h7.",
      "Trades off White's strong c3-knight, relieving the cramp.",
      "White recaptures with the rook and keeps the pawn structure healthy.",
      "Takes the pawn, since the bishop on d3 has to recapture.",
      "White regains the pawn and the bishop sits actively on c4.",
      "Develops the last knight and frees the queen for ...e5.",
    ],
    keyIdeas: [
      "Answer Bg5 with ...h6 and Bh4 with ...Ne4 to trade pieces.",
      "After the exchanges Black's pawn on d5 is a solid center, not a weakness.",
      "Develop the remaining pieces calmly, ...Nc6 and ...Be6 are typical.",
    ],
    sidelines: [
      sl(14, "Bg3", "Nxg3 hxg3 c5", "If White keeps the bishop with Bg3, trade it with ...Nxg3 and free your game with ...c5."),
      sl(16, "Bd3", "Nxc3 bxc3 dxc4", "After Bd3, trade knights and take on c4; Black gets freedom while the bishop on d3 is exposed."),
      sl(16, "cxd5", "Nxc3 bxc3 exd5", "If White takes on d5, trade the knights and recapture with the e-pawn: Black gets a solid center."),
    ],
    tagline: "Trade pieces to ease the cramp",
    level: "advanced",
  },
  {
    id: "slav-exchange",
    family: "Slav Defense",
    name: "Slav Defense: Exchange Variation",
    color: "white",
    moves: m("d4 d5 c4 c6 cxd5 cxd5 Nc3 Nf6 Nf3 Nc6 Bf4 Bf5 e3 e6"),
    idea: "White exchanges on d5 and develops harmoniously, putting the bishop on f4 and aiming for a small, safe edge in space. The structure is symmetrical, so development decides.",
    plans: [
      "Develop the bishop to f4 before closing the position with e3.",
      "Use the open c-file with Rc1 and Qb3 to pressure b7 and d5.",
      "Aim for Nb5 or Qb3 ideas to cause problems.",
      "If Black plays ...Bf5, trade it with Bb5 or Nh4.",
    ],
    why: [
      "Takes the center and opens the c1-bishop.",
      "Black mirrors and takes the center.",
      "The Queen's Gambit: White challenges d5.",
      "Slav: Black supports d5 without blocking the c8-bishop.",
      "Exchanges and simplifies, opening the c-file for the rooks.",
      "Black recaptures and keeps a symmetrical center.",
      "Develops and increases the pressure on d5.",
      "Develops and adds a defender to d5.",
      "Develops and controls e5; the Slav fight is for e5.",
      "Develops and puts pressure on d4.",
      "The bishop comes out before e3 blocks it, aiming at the b8-h2 diagonal.",
      "The light-squared bishop also comes out before ...e6.",
      "Opens the f1-bishop and supports d4.",
      "Solid, supports d5 and opens the f8-bishop.",
    ],
    keyIdeas: [
      "After the exchange the c-file is open: Qb3 and Rc1 add pressure.",
      "Bishop to f4 before e3, then Nf3 and Be2 or Bd3.",
      "Watch for Nb5 and Ne5 jumps in the center.",
    ],
    sidelines: [
      sl(9, "e6", "Bf4 Nc6 e3", "If Black plays ...e6 early, develop Bf4 and support d4 with e3; if Black plays ...Bd6, trade it off with Bxd6."),
      sl(11, "e6", "e3 Bd6 Bxd6", "If Black closes the bishop in with ...e6, trade on d6 and keep the extra space."),
    ],
    tagline: "Symmetrical structure, small White edge",
    level: "intermediate",
  },
  {
    id: "sicilian-dragon",
    family: "Sicilian Defense",
    name: "Sicilian Defense: Dragon Variation",
    color: "black",
    moves: m("e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7 f3 O-O Qd2 Nc6 Bc4 Bd7 O-O-O Rc8 Bb3 Ne5"),
    idea: "Black fianchettoes the bishop on g7 and aims it down the long diagonal at White's queenside. White castles long and attacks the king, so both players race to attack.",
    plans: [
      "Use the Bg7 on the long diagonal; never let White block it with Nd5.",
      "Open the c-file with ...Rc8 and ...Rxc3 or ...Ne5-c4 ideas.",
      "Be ready for h4-h5 and Bh6 from White: know the Yugoslav Attack.",
      "Counter on the c-file and against the white king on c1.",
    ],
    why: [
      "White takes the center and opens lines for the f1-bishop and queen.",
      "Black fights for d4 from the side.",
      "Develops and prepares d4.",
      "Controls e5 and prepares to develop the knight.",
      "Opens the center while White leads in development.",
      "Black trades the c-pawn for White's central pawn.",
      "The knight recaptures and stands in the center.",
      "Develops and attacks the e4-pawn.",
      "Defends e4 and brings another piece into play.",
      "The Dragon: prepares the bishop on the long diagonal.",
      "The Yugoslav set-up: Be3 prepares Qd2, f3 and long castling.",
      "The Dragon bishop aims at the queenside and the Nc3.",
      "Supports e4 and prepares queenside castling and a kingside pawn storm.",
      "Black castles; the king is safe on g8 for now.",
      "Prepares Bh6 to trade Black's best defender.",
      "Develops and puts pressure on d4.",
      "Aims at f7 and the Nd5 idea, the Yugoslav bishop.",
      "Develops and prepares ...Rc8 and ...Ne5.",
      "White castles long to launch h4-h5.",
      "Puts the rook on the semi-open c-file against the king on c1.",
      "Retreats the bishop to safety and keeps f7 under watch.",
      "Centralizes with threats on c4 and d3, and eyes f3 and g4.",
    ],
    keyIdeas: [
      "Dragon bishop on g7 and rook on the c-file are Black's weapons.",
      "Both sides castle on opposite wings, so the race decides.",
      "Keep ...Nxd4 and the exchange sac on c3 in mind.",
    ],
    sidelines: [
      sl(10, "Be2", "Bg7 O-O O-O", "Against the quieter Be2 just develop, castle and then play ...Nc6 and ...Bd7 with a safe position."),
      sl(10, "Be2", "Bg7 Be3 Nc6", "If White develops the bishop to e3 as well, answer with ...Nc6 and castle next; Black has a comfortable, standard Dragon setup."),
      sl(12, "Be2", "O-O O-O Nc6", "If White plays Be2 instead of f3, castle and finish development with ...Nc6 and ...Bd7."),
      sl(16, "O-O-O", "d5 Nxc6 bxc6", "If White takes on c6 after ...d5, recapture with the b-pawn: you get a strong center and the half-open b-file, and the Dragon bishop stays active."),
      sl(16, "O-O-O", "d5 exd5 Nxd5", "With the king already on c1, the central break ...d5 is the best answer: Black opens the center and the Dragon bishop comes alive."),
    ],
    tagline: "A race of opposite-side attacks",
    level: "advanced",
  },
  {
    id: "sicilian-sveshnikov",
    family: "Sicilian Defense",
    name: "Sicilian Defense: Sveshnikov Variation",
    color: "black",
    moves: m("e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 d6 Bg5 a6 Na3 b5 Nd5 Be7 Bxf6 Bxf6 c3 O-O"),
    idea: "Black accepts a hole on d5 and a backward d6-pawn in return for the bishop pair and active pieces. The fight for d5 and the f5 square decides the game.",
    plans: [
      "Trade the Nd5 or the Bf6 attack with ...Bg5 and ...Bxf6 where possible.",
      "Break with ...f5 or ...d5 to free the position.",
      "Use the bishop pair and the b-pawn for queenside space.",
      "Do not hurry the d6-pawn: the d5 square is only strong when White has nothing to attack.",
    ],
    why: [
      "White takes the center and opens lines.",
      "Black fights for d4 from the side.",
      "Develops and prepares d4.",
      "Develops and keeps pressure on d4.",
      "Opens the center while ahead in development.",
      "Black trades the c-pawn for White's central pawn.",
      "The knight recaptures centrally.",
      "Develops and attacks e4.",
      "Defends e4 and adds central control.",
      "The Sveshnikov idea: grabs the center and attacks the Nd4.",
      "The knight attacks d6 and a7, a pointed answer.",
      "Black defends d6 and accepts a weak d5 square.",
      "Pins the Nf6 and prepares to put a knight on d5.",
      "Stops Nb5-c7 and prepares ...b5.",
      "The knight reroutes to c2 and e3, avoiding trades.",
      "Gains queenside space and takes c4 away from the Na3.",
      "The knight lands on the d5 outpost.",
      "Develops and prepares to trade the Nd5 for the bishop.",
      "Takes the f6-knight, the piece that attacks d5.",
      "Recaptures with the bishop, which now eyes b2 and the c3 square.",
      "Supports the Nd5 and frees c2 for the Na3.",
      "Black castles and the king is safe.",
    ],
    keyIdeas: [
      "Black accepts the hole on d5 and the weak d6-pawn for the bishop pair.",
      "...b5 and ...Bg5 are typical ideas to fight for the light squares.",
      "...f5 or ...d5 breaks free later.",
    ],
    sidelines: [
      sl(12, "Nd5", "Nxd5 exd5 Ne7", "If White jumps to d5 at once, trade it off with ...Nxd5 and retreat the c6-knight to e7."),
      sl(16, "Bxf6", "gxf6 Nd5 f5", "If White takes on f6 early, recapture with ...gxf6 and push ...f5 to challenge the Nd5."),
    ],
    tagline: "Accept the d5 hole for active piece play",
    level: "advanced",
  },
  {
    id: "sicilian-taimanov",
    family: "Sicilian Defense",
    name: "Sicilian Defense: Taimanov Variation",
    color: "black",
    moves: m("e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nc3 Qc7 Be3 a6 Qd2 Nf6 O-O-O Bb4"),
    idea: "A flexible Sicilian: Black plays ...e6, ...Nc6, ...Qc7 and ...a6 and decides the details later. A solid, harmonious setup with a lot of piece play.",
    plans: [
      "Develop with ...Nf6 and ...Bb4 before castling.",
      "Trade the d4 knight with ...Nxd4 when it helps.",
      "Prepare ...b5 and ...Bb7 for queenside expansion.",
      "Aim for central breaks with ...d5 when ready.",
    ],
    why: [
      "White takes the center.",
      "Black fights for d4 from the flank.",
      "Develops and prepares d4.",
      "Prepares ...d5 and opens the f8-bishop.",
      "The central strike to open the position.",
      "Black trades the c-pawn for the d-pawn.",
      "The knight recaptures centrally.",
      "Develops and attacks the Nd4.",
      "Develops and pressures d4 and e4.",
      "Develops the queen to a safe square, ready for ...Nf6.",
      "Develops and prepares Qd2 and O-O-O.",
      "Stops Nb5 and prepares ...b5.",
      "Develops the queen toward the kingside and prepares castling.",
      "Develops and attacks e4.",
      "White castles long; the position is double-edged.",
      "Pins the Nc3 and adds pressure on e4.",
    ],
    keyIdeas: [
      "Play ...Nc6, ...Qc7 and ...a6 before choosing a pawn structure.",
      "The pin ...Bb4 and ...Nxd4 trades relieve White's pressure.",
      "...b5 and ...Bb7 follow naturally.",
    ],
    sidelines: [
      sl(10, "Be2", "a6 O-O Nf6", "Against the quiet Be2 play ...a6 and ...Nf6, then ...Bb4 or ...b5 as usual."),
      sl(14, "f4", "Bb4 Bd3 Na5", "Against f4 pin the knight with ...Bb4; after Bd3 move the Nc6 out of the Nxc6 trade with ...Na5, which also eyes the c4 square."),
      sl(14, "f3", "Bb4 Nxc6 bxc6", "After f3 White wants to castle long and push pawns, so pin the knight with ...Bb4. Take back on c6 with the b-pawn to keep your pieces active and the center under pressure."),
    ],
    tagline: "Flexible and solid, with many piece options",
    level: "advanced",
  },
  {
    id: "sicilian-english-attack",
    family: "Sicilian Defense",
    name: "Sicilian Defense: Najdorf, English Attack",
    color: "white",
    moves: m("e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e6 f3 b5 g4 h6 Qd2 Nbd7 O-O-O Bb7"),
    idea: "White castles long and storms the kingside with g4 and h4. The pawn structure f3, g4 and the Be3 gives a hard-to-stop attack against Black's king.",
    plans: [
      "Support the king with Kb1 and keep g4-g5 coming.",
      "Use h4 and g5 to open the h-file and the g-file.",
      "Look for Nd5 and Bh6 sacrifices when Black is careless.",
      "Keep an eye on the b5-pawn and the queenside counter-attack.",
    ],
    why: [
      "Takes the center and opens lines.",
      "Black fights for d4 from the side.",
      "Develops and prepares d4.",
      "Controls e5 and opens the c8-bishop.",
      "Opens the center while White is developed.",
      "Black trades his c-pawn for White's d-pawn.",
      "The knight recaptures centrally.",
      "Develops and attacks e4.",
      "Defends e4 and develops.",
      "The Najdorf move: stops Nb5 and prepares ...b5.",
      "The English Attack: prepares Qd2 and long castling.",
      "Solid; prepares ...Be7 and ...d5.",
      "Supports e4 and prepares g4.",
      "Black gains space and prepares ...Bb7.",
      "The kingside pawn storm: g4-g5 will chase Black's knight.",
      "Stops g5 for now and gives the king room.",
      "Develops the queen to protect the Nc3 and prepare castling long.",
      "Develops and supports ...b4 and ...Nb6 ideas.",
      "Castles long and brings the rook to the open d-file.",
      "Develops and aims at the white king along the long diagonal.",
    ],
    keyIdeas: [
      "Be3, f3, Qd2, O-O-O and g4 is the standard English Attack plan.",
      "Time g4-g5 well; do not rush if Black is well prepared.",
      "Prepare to answer ...b4 and ...Nc5 counterplay.",
    ],
    sidelines: [
      sl(15, "Bb7", "g5 Nfd7 Qd2", "If Black plays ...Bb7 instead of ...h6, push g5 to drive the knight back and bring the queen to d2. White keeps more space and the attack goes on."),
      sl(11, "e5", "Nb3 Be6 f3", "If Black plays ...e5, put the knight on b3 and build with f3, the usual Najdorf structure."),
      sl(13, "Be7", "Qd2 O-O O-O-O", "If Black develops ...Be7, continue Qd2 and castle long; the attack is just slower."),
      sl(17, "Bb7", "O-O-O Nbd7 h4 b4 Na4", "Against ...Bb7 castle long and push the h-pawn to rip open Black's king. When the b-pawn hits your knight, jump to a4 so it eyes b6 and c5."),
    ],
    tagline: "Castle long and storm the kingside",
    level: "advanced",
  },
  {
    id: "evans-gambit",
    family: "Italian Game",
    name: "Italian Game: Evans Gambit",
    color: "white",
    moves: m("e4 e5 Nf3 Nc6 Bc4 Bc5 b4 Bxb4 c3 Ba5 d4 exd4 O-O Nge7 cxd4 d5 exd5 Nxd5 Ba3 Be6"),
    idea: "White sacrifices a pawn to build a big center and get quick development. The rapid open lines favor the player who attacks first.",
    plans: [
      "Build a center with c3 and d4 and open lines for your bishops.",
      "Develop quickly and castle before opening the center.",
      "Look for Ba3 or Bg5 to stop Black's king from castling.",
      "If Black takes the center, trade pieces and keep pressure.",
    ],
    why: [
      "Takes the center.",
      "Black mirrors and takes the center.",
      "Develops and attacks the e5-pawn.",
      "Defends e5 and develops.",
      "The bishop aims at f7, the weakest point.",
      "Black develops the bishop and eyes f2.",
      "The Evans Gambit: offers a pawn to gain time and a big center.",
      "Black accepts the pawn and attacks c3 and a1.",
      "Threatens d4 and develops a strong pawn center.",
      "The bishop avoids trades and stays on the diagonal.",
      "Takes the center and opens lines for the pieces.",
      "Black takes the center pawn, giving back the pawn.",
      "White castles and keeps the initiative for a pawn.",
      "Black develops the knight and prepares ...d5 to hit the center at once.",
      "White recaptures and takes the center again.",
      "Black strikes back in the center to free his game.",
      "White takes the pawn and opens the e-file against the Black king.",
      "Black recaptures and centralizes the knight.",
      "Stops Black from castling by controlling the f8-square.",
      "Black develops and guards d5, but his king is still stuck in the center.",
    ],
    keyIdeas: [
      "A pawn for a big center and quick development.",
      "Castle early and keep Bc4 aimed at f7.",
      "Stay active: the gambit works as long as you keep the initiative.",
    ],
    sidelines: [
      sl(7, "Bb6", "a4 a6 Nc3", "If Black declines with ...Bb6, play a4 to threaten a5 and develop with Nc3."),
      sl(9, "Be7", "d4 exd4 cxd4", "If Black takes on d4 at once, recapture with the c-pawn: your center and open lines for the bishops make up for the gambit pawn."),
      sl(9, "Be7", "d4 Na5 Be2","If the bishop retreats to e7, build the center with d4; after ...Na5 drop the bishop back to e2 and keep the big center."),
      sl(11, "d6", "Qb3 Qd7 O-O", "If Black plays ...d6 instead of taking on d4, hit f7 with Qb3 and castle; Black must keep defending."),
      sl(13, "d6", "cxd4 Bb6 Nc3", "If Black plays the slower ...d6, recapture on d4 and develop with Nc3."),
      sl(15, "O-O", "d5 Nb8 Nbd2", "If Black castles instead of striking with ...d5, push d5 yourself to chase the knight. After the retreat, develop with Nbd2 and keep your big center."),
    ],
    tagline: "A pawn for a huge center and initiative",
    level: "intermediate",
  },
  {
    id: "two-knights",
    family: "Italian Game",
    name: "Italian Game: Two Knights Defense",
    color: "black",
    moves: m("e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5+ c6 dxc6 bxc6 Be2 h6 Nf3 e4 Ne5 Bd6 d4 exd3 Nxd3 Qc7"),
    idea: "Black counterattacks with ...Nf6 and ...d5 instead of defending passively. After ...Na5 and ...h6 Black gets an active game for the sacrificed pawn.",
    plans: [
      "Trade your a5 knight for the bishop on b5 or c4 and keep the pair.",
      "Hit the center with ...e4 and ...Bd6 for active piece play.",
      "Do not return the pawn too early; compensation lies in development.",
      "Look for ...Qc7 and ...O-O with a strong center.",
    ],
    why: [
      "White takes the center.",
      "Black mirrors and claims the center.",
      "Develops and attacks e5.",
      "Defends e5 and develops.",
      "The bishop aims at f7.",
      "The Two Knights: Black counterattacks e4 instead of defending with ...Bc5.",
      "Threatens Nxf7, a sharp try to exploit the pinned f7-pawn.",
      "The key counter: attacks the Bc4 and blocks the Ng5's target.",
      "White takes the pawn; Black has given a pawn for activity.",
      "The knight jumps out of the way and attacks the Bc4.",
      "Forces the issue with check and keeps the extra pawn.",
      "Blocks the check and prepares to take back on c6.",
      "White opens the b-file, giving Black a weak pawn structure.",
      "Black recaptures with the pawn and keeps the center.",
      "The bishop retreats to e2, keeping it safe for now.",
      "Kicks the Ng5; the knight cannot capture on f7 safely.",
      "The knight retreats and keeps the central pawns in check.",
      "Black gains space and chases the knight.",
      "Centralizes the knight and eyes f7 and c6, aiming at Black's weak pawns.",
      "Develops and attacks the Ne5, setting up a trade.",
      "White strikes in the center, trying to free its position.",
      "Black takes en passant and opens the e-file.",
      "White recaptures and keeps the extra pawn.",
      "Defends the c6-pawn and eyes the c-file, completing development.",
    ],
    keyIdeas: [
      "Counterattack with ...d5 and ...Na5; do not play passively.",
      "Black has a lead in development for the gambit pawn.",
      "Against an early Nxf7 (before exd5) you simply win a piece.",
    ],
    sidelines: [
      sl(6, "d4", "exd4 O-O Nxe4", "Against d4 and O-O, take with ...exd4 and snatch e4 with a good fight."),
      sl(6, "d4", "exd4 e5 d5 Bb5 Ne4", "If White pushes e5, hit back with ...d5 and put the knight on e4; the Bb5 pin is harmless."),
      sl(6, "d3", "Bc5 c3 d6", "Against the quiet d3, develop with ...Bc5 and ...d6; you get a normal Italian setup."),
      sl(14, "Bd3", "Nd5 Ne4 f5", "If White puts the knight on e4, kick it with ...f5; you have a strong center and your knight on d5 is well placed."),
      sl(14, "Bd3", "Nd5 Nf3 Bd6","If White plays Bd3 instead of Be2, centralize with ...Nd5 and develop ...Bd6, aiming at the kingside."),
      sl(8, "Nxf7", "Kxf7 exd5 b5", "If White also takes on d5, you are a whole piece up. Gain time on the bishop with ...b5 and then bring the knight on c6 to safety."),
      sl(8, "Nxf7", "Kxf7 Qf3 dxc4","If White grabs on f7 before taking on d5, take the knight and then the bishop with ...dxc4. Your d5 pawn blocks the bishop, and you are a piece up."),
    ],
    tagline: "Counterattack instead of passive defense",
    level: "advanced",
  },
  {
    id: "ruy-lopez-exchange",
    family: "Ruy Lopez",
    name: "Ruy Lopez: Exchange Variation",
    color: "white",
    moves: m("e4 e5 Nf3 Nc6 Bb5 a6 Bxc6 dxc6 O-O f6 d4 Bg4 dxe5 Qxd1 Rxd1 fxe5 Rd3 Bd6"),
    idea: "White gives up the bishop pair to ruin Black's pawn structure. The kingside pawn majority (4 v 3) gives you a clear endgame edge if the queens come off.",
    plans: [
      "Aim for an endgame where your e-pawn is stronger than Black's.",
      "Trade queens and play with your healthy kingside pawn majority.",
      "Use Nc3 and Nf5 or Nd4 to pressure Black's weak pawns.",
      "Avoid giving Black the bishops too freely.",
    ],
    why: [
      "Takes the center.",
      "Black mirrors and defends the center.",
      "Develops and attacks e5.",
      "Defends e5 and develops.",
      "The Ruy Lopez: pins the defender of e5.",
      "Black asks the bishop what it wants.",
      "The Exchange: damages Black's pawns for a lasting endgame edge.",
      "Black recaptures with the d-pawn, opening lines for the queen.",
      "White castles and keeps flexible.",
      "Defends e5 but weakens the king and the e6-square.",
      "Opens the center while the queens can come off.",
      "Develops and pins the Nf3 to the queen.",
      "Takes on e5 and aims for the queen trade.",
      "Black takes the queen, so queens come off.",
      "White recaptures with the rook and keeps the pressure on d-file.",
      "Black recaptures and keeps the center pawn.",
      "The rook swing protects the knight and prepares Nc3.",
      "Develops and defends the e5-pawn.",
    ],
    keyIdeas: [
      "White has a 4-vs-3 kingside majority; trade queens and use it.",
      "Black has the bishop pair but ruined pawns.",
      "Do not castle Black's king into an easy attack: watch for Nc3 and Nd4.",
    ],
    sidelines: [
      sl(9, "Bg4", "h3 h5 d3", "Against ...Bg4 chase it with h3; after ...h5 keep solid with d3 and Nbd2."),
      sl(9, "Bd6", "d4 exd4 Qxd4 f6", "If Black plays ...Bd6, strike with d4 and recapture with the queen: it hits the Bd6 and the g7-side, and Black must spend a move on ...f6."),
      sl(15, "Bxf3", "gxf3 fxe5 Rd3", "If Black trades the bishop on f3, recapture with the g-pawn: you get the bishop pair and the doubled f-pawns are not a big problem. Bring the rook to d3 to join the play."),
      sl(11, "exd4", "Nxd4 c5 Nb3","If Black takes on d4, recapture with the knight; after ...c5 retreat to b3 and aim for the queen trade."),
    ],
    tagline: "Ruin the pawn structure, win the endgame",
    level: "intermediate",
  },
  {
    id: "ruy-lopez-marshall",
    family: "Ruy Lopez",
    name: "Ruy Lopez: Marshall Attack",
    color: "black",
    moves: m("e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 O-O c3 d5 exd5 Nxd5 Nxe5 Nxe5 Rxe5 c6 d4 Bd6 Re1 Qh4 g3 Qh3"),
    idea: "Black sacrifices a pawn for a lasting kingside attack. The queen on h3 and the knight on d5 create strong threats while White's pieces struggle to come into play.",
    plans: [
      "Keep the initiative: the pawn sacrifice only works with attacking pieces.",
      "Use the Bd6, Qh3 and Nf4 ideas against g2.",
      "Be ready for Black's precise sequences; know the theory.",
      "If White returns the pawn, the endgame is roughly equal.",
    ],
    why: [
      "White takes the center.",
      "Black mirrors the center.",
      "Develops and attacks e5.",
      "Defends e5 and develops.",
      "The Ruy Lopez pin.",
      "Asks the bishop what it will do.",
      "Keeps the pin and keeps the pressure.",
      "Develops and attacks e4.",
      "White castles and offers e4 for a trade.",
      "Develops and avoids the Open Spanish.",
      "Defends e4 and prepares Bxc6 and Nxe5 tactics.",
      "Kicks the bishop away from the diagonal.",
      "The bishop retreats to the a2-g8 diagonal.",
      "Black castles and is ready for the Marshall.",
      "Prepares d4 and gives the bishop a retreat.",
      "The Marshall: Black gives a pawn for a lasting attack.",
      "White takes the pawn, accepting the challenge.",
      "Recaptures and centralizes the knight.",
      "White grabs the e5-pawn, accepting the sacrifice.",
      "Trades the knight, opening the e-file.",
      "Takes the pawn and the rook is on e5.",
      "Opens the c-pawn and blocks the Bb3 diagonal.",
      "Attacks the rook on e5 and takes the center.",
      "Hits the Re5 again and prepares ...Qh4.",
      "The rook retreats to e1 and keeps the e-file.",
      "Attacks h2 and eyes the kingside, with ...Qxh2 and ...Bxh2 ideas.",
      "Kicks the queen and blocks the diagonal toward g2.",
      "The queen swings to h3, eyeing g2.",
    ],
    keyIdeas: [
      "Black gives a pawn for a strong kingside attack.",
      "The key squares are d6, f4 and h3 for Black's pieces.",
      "Both sides need precise theory; know the main lines.",
    ],
    sidelines: [
      sl(14, "h3", "Bb7 c3 d6 d4 Re8", "If White plays c3 first, keep to the standard setup: ...d6 and after d4 put the rook on e8, aiming at the e4-pawn."),
      sl(14, "h3", "Bb7 d3 d6","Against the anti-Marshall h3, develop ...Bb7; after the calm d3 play ...d6 and keep a solid Ruy Lopez setup."),
      sl(14, "a4", "b4 d3 d6", "Against a4, push ...b4 and play ...d6; the position is a normal Ruy Lopez."),
    ],
    tagline: "A pawn for a deadly kingside attack",
    level: "advanced",
  },
  {
    id: "french-tarrasch",
    family: "French Defense",
    name: "French Defense: Tarrasch Variation",
    color: "white",
    moves: m("e4 e6 d4 d5 Nd2 Nf6 e5 Nfd7 Bd3 c5 c3 Nc6 Ne2 cxd4 cxd4 f6 exf6 Nxf6 Nf3 Bd6 O-O O-O"),
    idea: "The knight goes to d2 to avoid the Winawer pin and keeps the c-pawn free. White builds a solid center and can play for a small, lasting edge.",
    plans: [
      "Support d4 with c3 and Ne2 and avoid Bb4 pins.",
      "Trade pieces to ease Black's counterplay on d4.",
      "Use f4 and g4 if the center closes for a kingside attack.",
      "Control e5 and keep the Bd3 aimed at the kingside.",
    ],
    why: [
      "Takes the center.",
      "Black prepares ...d5.",
      "Takes more space.",
      "Black challenges the center.",
      "The Tarrasch: avoids the ...Bb4 pin and supports e4.",
      "Develops and attacks e4.",
      "Gains space and attacks the knight.",
      "Retreats to d7, keeping e5 under pressure.",
      "Develops and supports e4 and e5.",
      "Black attacks d4 at its base.",
      "Supports d4 and gives the queen c2.",
      "Develops and adds pressure on d4.",
      "Develops and keeps c3 solid.",
      "Black takes on d4.",
      "Recaptures and keeps the center.",
      "Strikes at e5 with ...f6, a typical French break.",
      "Takes the pawn and opens lines.",
      "Recaptures and develops the knight.",
      "Develops and defends d4 and e5.",
      "Develops and aims at the kingside.",
      "White castles and the pieces are ready.",
      "Black castles and the game is balanced.",
    ],
    keyIdeas: [
      "Nd2 avoids the Winawer pin and keeps the e4-pawn defended.",
      "After the ...f6 break the position opens for the pieces.",
      "Support d4 with c3 and Ne2.",
    ],
    sidelines: [
      sl(13, "Qb6", "Nf3 cxd4 cxd4", "If Black adds ...Qb6, develop with Nf3 so that d4 stays well supported. After ...cxd4 recapture with the c-pawn and keep the pawn center."),
      sl(5, "c5", "exd5 exd5 Ngf3", "If Black plays ...c5 at once, trade pawns and develop with Ngf3 for an isolated pawn structure."),
      sl(5, "Nc6", "Ngf3 Nf6 e5", "If Black develops ...Nc6, play Ngf3 and e5 to cramp Black's pieces."),
      sl(21, "Qc7", "Bg5 O-O Bh4", "If Black plays ...Qc7 before castling, pin the knight with Bg5; after ...O-O keep the pin with Bh4 and watch the Nf6."),
    ],
    tagline: "A solid center without the Winawer pin",
    level: "intermediate",
  },
  {
    id: "french-exchange",
    family: "French Defense",
    name: "French Defense: Exchange Variation",
    color: "black",
    moves: m("e4 e6 d4 d5 exd5 exd5 Nf3 Bd6 Bd3 Nf6 O-O O-O Bg5 Bg4 Nbd2 Nbd7"),
    idea: "White opens the center and trades pawns, aiming for a symmetrical position. Black develops quickly and aims for a comfortable equal game, often with ...Bg4.",
    plans: [
      "Develop actively with ...Bd6, ...Nf6 and ...Bg4.",
      "Do not fear symmetry: look for the freeing ...c5 or ...Re8.",
      "Trade pieces and play for a calm, equal position.",
      "Watch for the minority attack and White's Re1 ideas.",
    ],
    why: [
      "White takes the center.",
      "Black prepares ...d5.",
      "Takes more space.",
      "Black challenges the center.",
      "The Exchange: White opens the center and aims for symmetry.",
      "Black recaptures and keeps the center solid.",
      "Develops and keeps the center balanced.",
      "Develops the bishop actively and eyes the h2-b8 diagonal.",
      "Develops and aims at the kingside.",
      "Develops and defends d5.",
      "White castles, getting the king safe.",
      "Black castles and the game is balanced.",
      "Pins the Nf6 against the queen and adds pressure.",
      "Counter-pins the Nf3, a typical active reply.",
      "Develops and breaks the pin on f3 against Black's bishop.",
      "Black develops the last knight and covers e5 and f6.",
    ],
    keyIdeas: [
      "A symmetrical, calm game: develop actively and trade pieces.",
      "...Bg4 and ...Nbd7 are standard against Bg5.",
      "Free the game with ...c5 or ...Re8 when ready.",
    ],
    sidelines: [
      sl(4, "Nc3", "Nf6 e5 Nfd7", "If White plays Nc3 instead of exchanging, develop ...Nf6 and meet e5 with ...Nfd7."),
      sl(6, "Bd3", "Bd6 Nf3 Nf6", "If White plays Bd3 first, develop with ...Bd6 and ...Nf6 to reach the same position."),
      sl(8, "c4", "Nf6 Nc3 O-O", "If White tries c4 instead of Bd3, just develop with ...Nf6 and castle; the isolated-pawn structure after cxd5 Nxd5 is fine for Black."),
    ],
    tagline: "A calm, symmetrical French",
    level: "beginner",
  },
  {
    id: "caro-kann-panov",
    family: "Caro-Kann Defense",
    name: "Caro-Kann Defense: Panov Attack",
    color: "white",
    moves: m("e4 c6 d4 d5 exd5 cxd5 c4 Nf6 Nc3 e6 Nf3 Bb4 cxd5 Nxd5 Bd2 Nc6 Bd3 O-O O-O Nf6"),
    idea: "White opens the center by exchanging on d5 and playing c4. Black has an isolated queen's pawn structure after ...Nxd5 and cxd5, and White's pieces are active.",
    plans: [
      "Create pressure on d5 and aim for the isolated pawn.",
      "Trade pieces to reach an endgame with a small edge.",
      "Use the Bd3 and Qe2 to attack the kingside.",
      "Watch for Black's ...Bb4 pin and play Bd2.",
    ],
    why: [
      "Takes the center.",
      "Prepares ...d5 with the Caro-Kann pawn.",
      "Takes the center.",
      "Black challenges e4.",
      "White opens the center and trades pawns.",
      "Black recaptures and keeps the pawn center.",
      "The Panov: attacks d5 and builds central pressure.",
      "Develops and attacks the c4-pawn.",
      "Develops and adds pressure on d5.",
      "Solid, supports d5 and opens the f8-bishop.",
      "Develops and adds a defender to d4.",
      "Pins the Nc3 and adds pressure on d4 and e4.",
      "White captures and opens the center.",
      "Black recaptures with the knight and centralizes.",
      "Unpins the knight and prepares Bd3.",
      "Develops and aims at d4.",
      "Develops the bishop and eyes the kingside.",
      "Black castles to safety.",
      "White castles and finishes development.",
      "Retreats the knight to f6, solid and flexible.",
    ],
    keyIdeas: [
      "After the exchanges Black has an isolated queen's pawn; White plays against it.",
      "Develop quickly and keep the bishop pair in mind.",
      "A calm plan is Bd3, O-O and Qe2.",
    ],
    sidelines: [
      sl(7, "e6", "Nc3 Nf6 Nf3", "If Black plays ...e6 first, develop with Nc3 and Nf3 and the usual Panov setups arise."),
      sl(9, "g6", "cxd5 Nxd5 Bc4", "If Black recaptures on d5 with the knight, put the bishop on c4 to hit it and keep your lead in development."),
      sl(9, "g6", "cxd5 Bg7 Bc4","If Black fianchettoes, take on d5 and put the bishop on c4; after ...Nxd5 the Qb3 trick (hitting d5 and b7) is also strong."),
      sl(19, "Be7", "a3 Bf6 Qc2", "If Black retreats the bishop to e7 and then plays ...Bf6, a3 takes b4 away and Qc2 builds pressure on the isolated d5-pawn."),
    ],
    tagline: "Open play with an isolated pawn for Black",
    level: "intermediate",
  },
  {
    id: "kid-samisch",
    family: "King's Indian Defense",
    name: "King's Indian Defense: Samisch Variation",
    color: "black",
    moves: m("d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 f3 O-O Be3 e5 d5 Nh5 Qd2 f5 O-O-O Nd7"),
    idea: "White supports e4 with f3 and aims for a quick attack with Be3, Qd2 and long castling. Black strikes back with ...e5 and ...f5 and the pawn races start.",
    plans: [
      "Strike with ...e5 as soon as White commits the bishop to e3.",
      "Play ...Nh5 and ...f5 to open the f-file against the king.",
      "Use ...c6 or ...a6 and ...b5 for queenside counterplay.",
      "Watch for White's long castle: the race is on.",
    ],
    why: [
      "Takes the center.",
      "Develops and controls e4.",
      "Gains space and pressures d5.",
      "Prepares the fianchetto of the bishop.",
      "Develops and prepares e4.",
      "The bishop takes the long diagonal.",
      "White builds a big center.",
      "Prepares ...e5 and frees the c8-bishop.",
      "The Samisch: solidifies e4 and prepares Be3.",
      "Black castles before the center fight.",
      "Prepares Qd2 and long castling.",
      "The key strike: attacks d4 and challenges the center.",
      "Gains space and closes the center.",
      "The knight heads to f4 and prepares ...f5.",
      "Develops and prepares O-O-O.",
      "The pawn storm starts, attacking e4.",
      "White castles long and opens opposite-side attacks.",
      "Brings the last minor piece out, heading for c5 and freeing f6 for the h5-knight.",
    ],
    keyIdeas: [
      "After f3 Black plays ...e5 and ...f5 for a kingside pawn storm.",
      "Both sides castle on opposite wings, so speed matters.",
      "Use ...Na6-c5 and ...a5 for queenside play.",
    ],
    sidelines: [
      sl(8, "Nf3", "O-O Be2 e5", "If White plays Nf3 instead of f3, you reach the classical lines; castle and play ...e5."),
      sl(10, "Nge2", "c5 d5 e6", "Against Nge2 hit the center with ...c5 and play for a Benoni-type setup."),
    ],
    tagline: "Race the attack on opposite wings",
    level: "advanced",
  },
  {
    id: "grunfeld-russian",
    family: "Grunfeld Defense",
    name: "Grunfeld Defense: Russian System",
    color: "black",
    moves: m("d4 Nf6 c4 g6 Nc3 d5 Nf3 Bg7 Qb3 dxc4 Qxc4 O-O e4 Na6 Be2 c5"),
    idea: "White hits d5 with the queen and builds a center with e4. Black counters with ...Bg4 and ...Nfd7 to attack the center and wins time against the white queen.",
    plans: [
      "Hit the center with ...Nb6 and ...Nc6 followed by ...e5.",
      "Use ...Bg4 and ...Nfd7 to attack the queen and the center.",
      "Trade the white knight with ...Bxf3 when it helps.",
      "Keep the long diagonal open for the Bg7.",
    ],
    why: [
      "Takes the center.",
      "Develops and controls e4.",
      "Gains space and pressures d5.",
      "Prepares the fianchetto.",
      "Develops and prepares e4.",
      "The Grunfeld strike: attacks the center at once.",
      "Develops and keeps the center under control.",
      "The bishop takes the long diagonal and pressures d4.",
      "The Russian System: the queen attacks the d5-pawn and the b7-pawn.",
      "Takes the pawn and counters the queen's pressure.",
      "White regains the pawn and keeps a big center.",
      "Black castles and the king is safe.",
      "White builds a big center.",
      "Heads for c7 or b4 to pressure the center from the side, the Smyslov-Prins idea.",
      "Develops the bishop and prepares castling; d4 is still guarded by the knight.",
      "Hits d4 right away, the standard way to undermine White's center.",
    ],
    keyIdeas: [
      "Counterattack the center with ...Bg4, ...Nfd7 and ...Nb6.",
      "The long diagonal is your weapon.",
      "...c5 and ...Nc6 later hit d4.",
    ],
    sidelines: [
      sl(6, "cxd5", "Nxd5 e4 Nxc3", "In the Exchange Variation take on d5 and trade knights, then pressure d4 with ...c5."),
      sl(8, "Bf4", "O-O e3 c5", "If White plays e3 as well, hit d4 with ...c5; the g7-bishop and the c-pawn put pressure on his center."),
      sl(8, "Bf4", "O-O Rc1 dxc4", "Against the Bf4 setup castle quickly; after Rc1 take on c4 and then strike with ...c5 and ...Nc6."),
    ],
    tagline: "Counterattack the queen and the center",
    level: "advanced",
  },
  {
    id: "nimzo-classical",
    family: "Nimzo-Indian Defense",
    name: "Nimzo-Indian Defense: Classical Variation",
    color: "black",
    moves: m("d4 Nf6 c4 e6 Nc3 Bb4 Qc2 O-O a3 Bxc3+ Qxc3 b6 Bg5 Bb7 f3 h6 Bh4 d5 e3 Nbd7"),
    idea: "White avoids doubled pawns by recapturing with the queen and keeps the bishop pair. Black plays ...b6 and ...Bb7 to control e4 and aims for ...d5 and ...c5.",
    plans: [
      "Control e4 with ...Bb7 and ...Ne4 and prevent White's central advance.",
      "Strike with ...d5 or ...c5 at the right moment.",
      "Trade the bishop pair with ...Bxc3 when it helps.",
      "Prepare ...Nbd7 and ...c5 to break the center.",
    ],
    why: [
      "Takes the center.",
      "Controls e4 and develops.",
      "Gains space and pressures d5.",
      "Opens the f8-bishop.",
      "Develops and fights for e4.",
      "The Nimzo pin: the Nc3 is tied down.",
      "The Classical: the queen protects against doubled pawns.",
      "Black castles to safety.",
      "Asks the bishop to decide.",
      "Takes the knight, forcing White's reply.",
      "Recaptures with the queen, keeping the pawn structure.",
      "Prepares ...Bb7 and ...Ne4, striking at e4 and the center.",
      "Pins the Nf6 and prepares e3 and Bd3.",
      "Develops the bishop on the long diagonal.",
      "Prevents ...Ne4 and prepares e4.",
      "Asks the bishop what it wants.",
      "Keeps the pin and the bishop on the h4-d8 diagonal.",
      "Strikes in the center and frees the position.",
      "Solidifies d4 and prepares Bd3.",
      "Develops the last knight and supports ...c5.",
    ],
    keyIdeas: [
      "Control e4 with ...b6, ...Bb7 and ...Nf6.",
      "Break with ...d5 or ...c5 at the right moment.",
      "The bishop pair is not a worry if Black has a good pawn structure.",
    ],
    sidelines: [
      sl(6, "e3", "c5 Bd3 Nc6", "Against Rubinstein with e3, play ...c5 and ...Nc6 to hit the center."),
      sl(8, "Bg5", "h6 Bh4 c5", "If White plays Bg5 early, answer ...h6 and break with ...c5."),
    ],
    tagline: "Hold e4 and strike with ...c5 or ...d5",
    level: "advanced",
  },
  {
    id: "catalan",
    family: "Catalan Opening",
    name: "Catalan Opening: Closed Variation",
    color: "white",
    moves: m("d4 Nf6 c4 e6 g3 d5 Bg2 Be7 Nf3 O-O O-O dxc4 Qc2 a6 Qxc4 b5 Qc2 Bb7"),
    idea: "White fianchettoes the bishop on g2 and puts pressure on the long diagonal and d5. The Catalan combines a solid Queen's Gambit with long-term pressure on Black's queenside.",
    plans: [
      "The Bg2 pressures d5 and b7 along the long diagonal.",
      "Regain the c4-pawn with Qc2 or Qa4 and keep the initiative.",
      "Use the open c-file and queenside pressure for a lasting edge.",
      "Be patient: there is no rush, the bishop pair is a long-term trump.",
    ],
    why: [
      "Takes the center.",
      "Develops and controls e4.",
      "Gains space and pressures d5.",
      "Opens the f8-bishop and prepares ...d5.",
      "The Catalan: the bishop will go to g2 for long-diagonal pressure.",
      "Black takes the center.",
      "The bishop aims at d5 and b7.",
      "Solid; prepares castling.",
      "Develops and controls e5 and d4.",
      "Black castles to safety.",
      "White castles and the king is safe.",
      "Black takes the c4-pawn, but cannot hold it.",
      "Attacks the c4-pawn and prepares to regain it.",
      "Prepares ...b5 to keep the extra pawn.",
      "White regains the pawn.",
      "Black gains queenside space and kicks the queen.",
      "The queen steps away and stays on the c-file.",
      "Develops the bishop on the long diagonal against the Bg2.",
    ],
    keyIdeas: [
      "The Bg2 on the long diagonal pressures d5 and b7.",
      "Regain the c4-pawn: Black cannot keep it forever.",
      "Patient, positional play wins in this opening.",
    ],
    sidelines: [
      sl(5, "c5", "d5 exd5 cxd5 d6", "If Black plays ...c5 early, gain space with d5; after ...exd5 cxd5 you get a Benoni-like structure where Bg2 and Nc3 control the center."),
      sl(11, "Nbd7", "Qc2 c6 Nbd2", "If Black plays ...Nbd7 instead of taking on c4, continue with Qc2 and Nbd2."),
    ],
    tagline: "Bishop on g2, a long-term edge",
    level: "intermediate",
  },
  {
    id: "london-vs-kid",
    family: "London System",
    name: "London System: vs the King's Indian Setup",
    color: "white",
    moves: m("d4 Nf6 Nf3 g6 Bf4 Bg7 e3 O-O h3 d6 Be2 Nbd7 O-O c5 c3 b6 Nbd2 Bb7"),
    idea: "The same London setup works against Black's fianchetto. Keep a solid pawn center, play h3 to protect the bishop and aim for a flexible game.",
    plans: [
      "Play h3 to give the bishop a retreat square and stop ...Nh5 tricks.",
      "Aim for Bh2 to trade the Bg7 and avoid ...e5 breaks.",
      "Build with c3, Nbd2 and Re1 and play for e4.",
      "Do not hurry; the London is a long game.",
    ],
    why: [
      "Takes the center.",
      "Develops and controls e4.",
      "Develops and keeps the center solid.",
      "Prepares the fianchetto.",
      "The London bishop comes out before e3.",
      "The King's Indian bishop eyes the long diagonal.",
      "Solid; opens the f1-bishop and protects d4.",
      "Black castles.",
      "Gives the bishop a retreat on h2 and stops ...Nh5 tricks.",
      "Prepares ...e5 and ...Nbd7.",
      "Develops the bishop and prepares castling.",
      "Develops and prepares ...e5 or ...c5.",
      "White castles and the king is safe.",
      "Strikes at d4 and tries to open the center.",
      "Supports d4 and prepares Nbd2.",
      "Prepares ...Bb7 and queenside play.",
      "Develops the last knight and supports e4.",
      "Develops the bishop on the long diagonal.",
    ],
    keyIdeas: [
      "Bf4, e3, h3 and c3 build a solid setup against anything.",
      "Be ready to retreat the bishop to h2 if Black plays ...e5.",
      "Aim for e4 once your pieces are developed.",
    ],
    sidelines: [
      sl(5, "d6", "e3 Bg7 Be2", "If Black plays ...d6 before ...Bg7, keep your London setup with e3 and Be2."),
      sl(9, "c5", "c3 b6 Be2", "If Black plays ...c5, support d4 with c3 and develop the bishop; against ...Qb6 play Qb3 to trade queens."),
      sl(11, "c5", "c3 b6 O-O", "If Black plays ...c5 before ...Nbd7, support d4 with c3 and castle; Nbd2 follows."),
      sl(13, "b6", "a4 Bb7 c3", "If Black plays ...b6 and ...Bb7 anyway, support the center with c3; your setup is untouched."),
      sl(13, "b6", "a4 a5 Nbd2", "If Black plays ...b6 first, play a4 to fix the queenside and finish development with Nbd2."),
    ],
    tagline: "The same set-up against a fianchetto",
    level: "beginner",
  },
  {
    id: "english-symmetrical",
    family: "English Opening",
    name: "English Opening: Symmetrical Variation",
    color: "white",
    moves: m("c4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 Nf3 e5 O-O Nge7 d3 O-O"),
    idea: "Both sides fianchetto and fight for d5 and d4. White keeps the center flexible and aims for a slow positional edge, often with a4, Rb1 and b4.",
    plans: [
      "Use the Bg2 and Nc3 to fight for d5.",
      "Prepare a2-a3 and Rb1 for queenside expansion with b4.",
      "Keep d3 and e3, then play e4 at the right moment.",
      "Watch Black's ...d5 break and keep your pieces coordinated.",
    ],
    why: [
      "Controls d5 and keeps the center flexible.",
      "Black mirrors with a Sicilian-like pawn move.",
      "Develops and controls d5 and e4.",
      "Develops and controls d4.",
      "Prepares the Bg2 fianchetto.",
      "Black does the same, preparing ...Bg7.",
      "The bishop hits the long diagonal.",
      "Black's bishop does the same.",
      "Develops and controls e5 and d4.",
      "Takes space in the center and fights for d4.",
      "White castles and the king is safe.",
      "Develops and prepares ...d5 or ...Nd4.",
      "A solid pawn move that frees the c1-bishop.",
      "Black castles and everything is symmetrical.",
    ],
    keyIdeas: [
      "Both sides fianchetto: the fight is for d5 and d4.",
      "Expand on the queenside with a3, Rb1 and b4.",
      "Do not allow ...d5 for free.",
    ],
    sidelines: [
      sl(1, "e5", "Nc3 Nf6 g3", "If Black plays ...e5, you reach the Reversed Sicilian; develop with Nc3 and g3."),
      sl(5, "Nf6", "Bg2 g6 Nf3 Bg7", "If Black plays ...Nf6, play Bg2 and Nf3; ...g6 and ...Bg7 lead to the same fianchetto battle."),
      sl(9, "d6", "O-O Nf6 d3", "If Black develops the knight instead, keep it calm with d3; a3 and Rb1 prepare the b4 push."),
      sl(9, "Nf6", "O-O O-O d3", "If Black develops the knight to f6 instead of playing ...e5, castle and keep the position solid with d3; the bishop on g2 stays strong."),
      sl(9, "d6", "O-O e5 d3", "If Black plays ...d6 instead of ...e5, castle and meet ...e5 with d3, keeping a solid center."),
      sl(1, "Nf6", "Nc3 g6 e4", "If Black plays 1...Nf6, develop with Nc3 and, after ...g6, take the full center with e4 and d4; ...e5 leads to the Four Knights."),
    ],
    tagline: "A flexible, symmetrical fianchetto fight",
    level: "intermediate",
  },
  {
    id: "pirc-austrian",
    family: "Pirc Defense",
    name: "Pirc Defense: Austrian Attack",
    color: "black",
    moves: m("e4 d6 d4 Nf6 Nc3 g6 f4 Bg7 Nf3 O-O Bd3 Na6 O-O c5 d5 Bg4"),
    idea: "White builds a huge center with f4 and e4 and aims for an attack. Black stays calm, castles and then hits the center with ...c5 or ...e5 at the right moment.",
    plans: [
      "Do not panic against e5 and f4: castle and hit the center.",
      "Strike with ...c5 or ...Nc6 and ...e5 once castled.",
      "Pin the knight on f3 with ...Bg4 and add pressure on d4.",
      "Use ...Na6-c7 and ...b5 for queenside counterplay.",
    ],
    why: [
      "Takes the center.",
      "Stays flexible and covers e5.",
      "White builds a broad center.",
      "Attacks e4 and develops.",
      "Defends e4 and develops.",
      "Prepares ...Bg7.",
      "The Austrian Attack: White builds a huge center.",
      "The bishop aims at the center and the long diagonal.",
      "Develops and defends e5 and d4.",
      "Black castles and gets the king safe.",
      "Develops the bishop toward the kingside.",
      "The knight heads to c7 and prepares ...c5.",
      "White castles and finishes development.",
      "Strikes in the center and attacks d4.",
      "White gains space and closes the center.",
      "Pins the Nf3 and adds pressure on d5 and d4.",
    ],
    keyIdeas: [
      "Castle first, then strike with ...c5 or ...e5.",
      "The white center is big but can become a target.",
      "Use ...Bg4 and ...Nd7 to pressure the center.",
    ],
    sidelines: [
      sl(6, "Nf3", "Bg7 Be2 O-O", "If White plays Nf3 instead of f4, you reach the classical Pirc; castle and prepare ...e5."),
      sl(8, "e5", "dxe5 fxe5 Nfd7 Nf3 c5", "If White recaptures with the f-pawn, move the attacked knight to d7 and hit the center with ...c5; the e5-pawn becomes a target."),
      sl(8, "e5", "dxe5 dxe5 Qxd1+", "If White pushes e5, take with ...dxe5; after dxe5 trade queens with ...Qxd1+ and hit the pawn with ...Ng4."),
    ],
    tagline: "Let White overextend, then counter",
    level: "intermediate",
  },
  {
    id: "dutch-stonewall",
    family: "Dutch Defense",
    name: "Dutch Defense: Stonewall Variation",
    color: "black",
    moves: m("d4 f5 g3 Nf6 Bg2 e6 Nf3 d5 O-O Bd6 c4 c6 b3 Qe7 Bb2 O-O Qc1 b6"),
    idea: "Black builds a wall of pawns on c6, d5, e6 and f5 to control e4. The cost is a weak e5-square and a bad bishop on c8.",
    plans: [
      "Aim for the ...Ne4 outpost and the kingside attack.",
      "Develop the bad bishop to b7 or a6 and trade it.",
      "Prepare ...Qe8-h5 and ...Ne4 for pressure.",
      "Watch the Ne5 jump from White and the weak e5 square.",
    ],
    why: [
      "Takes the center.",
      "The Dutch: Black grabs control of e4.",
      "Prepares the fianchetto to pressure the long diagonal.",
      "Develops and adds a guard to e4.",
      "The bishop eyes the long diagonal.",
      "Solid; opens the f8-bishop.",
      "Develops and eyes e5.",
      "The Stonewall: Black sets up a wall on d5 and e6.",
      "White castles and keeps flexible.",
      "The bishop aims at the kingside and controls e5.",
      "White gains space and challenges d5.",
      "Supports d5 and keeps the stonewall.",
      "Prepares Bb2 and keeps the center solid.",
      "The queen covers e5 and stands ready for ...Ne4 and a kingside attack.",
      "The bishop develops on the long diagonal.",
      "Black castles and the king is safe behind the wall.",
      "Connects the queen with the Bb2 and eyes the c-file and the a3-square.",
      "Opens the way for the bad c8-bishop to reach b7 or a6.",
    ],
    keyIdeas: [
      "Build the stonewall with ...c6, ...d5, ...e6 and ...f5.",
      "The Ne4 outpost is Black's key idea.",
      "The bad c8-bishop is the main weakness, so trade it if possible.",
    ],
    sidelines: [
      sl(8, "c4", "c6 O-O Bd6", "If White plays c4 first, play ...c6 and ...Bd6 to build the wall."),
      sl(10, "b3", "Qe7 c4 c6", "If White plays b3 instead of c4, play ...Qe7: it covers e5 and prepares ...Ne4 and ...c6, and the position usually transposes."),
      sl(10, "b3", "Qe7 Bb2 c6", "If White develops the bishop on b2, support d5 with ...c6 and castle; ...Ne4 follows."),
      sl(6, "c4", "d5 Nf3 c6", "If White plays c4 before Nf3, still play ...d5 and ...c6 to build the wall."),
    ],
    tagline: "A wall of pawns and the Ne4 outpost",
    level: "intermediate",
  },
  {
    id: "dutch-leningrad",
    family: "Dutch Defense",
    name: "Dutch Defense: Leningrad Variation",
    color: "black",
    moves: m("d4 f5 g3 Nf6 Bg2 g6 Nf3 Bg7 O-O O-O c4 d6 Nc3 Qe8 d5 Na6"),
    idea: "Black fianchettoes the bishop and keeps the center flexible. The Leningrad combines the Dutch control of e4 with the King's Indian bishop on g7.",
    plans: [
      "Aim for ...e5 or ...c6 to open the position.",
      "Use the Bg7 on the long diagonal against the queenside.",
      "Prepare ...Nc5 and ...a5 for a queenside setup.",
      "Watch for White's e4 strike and d5 pawn.",
    ],
    why: [
      "Takes the center.",
      "The Dutch: Black grabs control of e4.",
      "White prepares the fianchetto.",
      "Develops and adds control of e4.",
      "The bishop hits the long diagonal.",
      "The Leningrad: prepares the fianchetto of the bishop.",
      "Develops and eyes e5.",
      "The bishop takes the long diagonal.",
      "White castles and the king is safe.",
      "Black castles too.",
      "Gains space and pressures d5.",
      "Supports e5 and keeps the position flexible.",
      "Develops and prepares e4.",
      "The queen swings toward h5 or g6.",
      "White gains space and closes the center.",
      "The knight heads to c5 and prepares ...c6.",
    ],
    keyIdeas: [
      "...f5 and ...g6 give a dynamic, King's Indian-style setup.",
      "Prepare ...e5 or ...c6 to open lines.",
      "The queen on e8 swings to h5 or g6 for attack.",
    ],
    sidelines: [
      sl(10, "b3", "d6 Bb2 Nc6", "Against the b3 setup play ...d6 and ...Nc6, aiming for ...e5."),
      sl(12, "b3", "Qe8 Bb2 Na6", "Against b3 and Bb2, play ...Qe8 and ...Na6 (heading to c7 or c5) and aim for ...e5 or ...c6."),
    ],
    tagline: "The Dutch with a King's Indian bishop",
    level: "advanced",
  },
  {
    id: "scotch-classical",
    family: "Scotch Game",
    name: "Scotch Game: Classical Variation",
    color: "white",
    moves: m("e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3 Qf6 c3 Nge7 Bc4 Ne5"),
    idea: "White opens the center and aims for a fast initiative. Black plays ...Bc5 and ...Qf6 to hit the Nd4 and c3, so White must develop with care.",
    plans: [
      "Support the Nd4 with c3 and Be3.",
      "Develop the bishop to c4 and castle quickly.",
      "Trade pieces to reduce Black's initiative.",
      "Aim at the e-file and the center with Qd2 and Nc3.",
    ],
    why: [
      "Takes the center.",
      "Black mirrors and takes the center.",
      "Attacks e5 and develops.",
      "Defends e5 with the knight.",
      "The Scotch: opens the center immediately.",
      "Black takes the pawn.",
      "White recaptures with a centralized knight.",
      "The Classical: Black attacks the Nd4 with the bishop.",
      "Defends the knight and eyes the bishop on c5.",
      "Attacks the Nd4 and the b2-pawn.",
      "Defends the knight and prepares Bc4.",
      "Develops and covers the c6 square.",
      "Develops and pressures f7.",
      "Centralizes the knight and attacks the Bc4.",
    ],
    keyIdeas: [
      "Support the Nd4 with c3 and Be3.",
      "Develop quickly: Bc4, Qd2 and castle.",
      "Do not let Black attack your center for free.",
    ],
    sidelines: [
      sl(7, "Nf6", "Nxc6 bxc6 e5 Qe7", "If Black plays 4...Nf6, trade on c6 and kick the knight with e5 (the Mieses)."),
      sl(7, "Nf6", "Nxc6 bxc6 e5 Nd5 c4", "If the knight jumps to d5 after e5, chase it with c4 and keep the extra space."),
      sl(9, "Bb6", "Nc3 Nf6 Nxc6", "If the bishop retreats to b6, develop with Nc3 and trade on c6 for a solid edge."),
      sl(13, "O-O", "O-O", "If Black castles, you castle as well; the knight on d4 is guarded by the bishop and the c3-pawn, so there is no rush."),
      sl(9, "Bb6", "Nc3 Nge7 Bc4", "If Black answers Nc3 with ...Nge7, develop the bishop to c4 and castle; your pieces are ahead."),
    ],
    tagline: "Open the center and keep the initiative",
    level: "intermediate",
  },
  {
    id: "petrov-white",
    family: "Petrov's Defense",
    name: "Petrov's Defense: Main Line (White)",
    color: "white",
    moves: m("e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5 Bd3 Nc6 O-O Be7 c4 Nb4 Be2 O-O Nc3 Bf5"),
    idea: "White takes the e5-pawn and then plays for a small edge with a healthy center. The Petrov is solid, so patient development and piece pressure matter.",
    plans: [
      "Develop quickly with d4, Bd3 and O-O.",
      "Strike with c4 to attack d5 and cause problems.",
      "Use Re1 and Nc3 to pressure the Ne4.",
      "Do not rush: aim for small edges and exploit mistakes.",
    ],
    why: [
      "Takes the center.",
      "Black mirrors and takes the center.",
      "Attacks e5 and develops.",
      "The Petrov: Black counterattacks e4.",
      "White takes the e5-pawn.",
      "Black kicks the knight away before taking e4.",
      "The knight retreats safely.",
      "Black takes e4, regaining the pawn.",
      "White takes the center and opens the c1-bishop.",
      "Black secures the knight and equalizes.",
      "Attacks the Ne4 and develops.",
      "Develops and attacks d4.",
      "White castles and keeps the center solid.",
      "Develops and prepares castling.",
      "Attacks d5 and prepares to open the center.",
      "The knight hits the Bd3 and c2.",
      "The bishop retreats to safety.",
      "Black castles and finishes development.",
      "Develops and attacks the Ne4 and d5.",
      "Develops the bishop and attacks the Be2 setup.",
    ],
    keyIdeas: [
      "Do not take e4 for free: Black will have ...d6 tricks.",
      "Play d4, Bd3 and O-O and use c4 at the right moment.",
      "Be ready for a long, strategic game; the Petrov is solid.",
    ],
    sidelines: [
      sl(11, "Bf5", "O-O Be7 c4", "If Black plays ...Bf5 instead of ...Nc6, castle first and only then hit d5 with c4."),
      sl(11, "Bf5", "O-O Bd6 c4", "If Black develops ...Bd6 after castling, hit the center with c4; Black's pieces are not yet coordinated."),
      sl(5, "Nc6", "Nxc6 dxc6 d3", "If Black plays ...Nc6 (the Stafford Gambit), trade on c6 and play d3; you are a clean pawn up and only need to develop sensibly."),
      sl(11, "Bd6", "O-O O-O c4", "After ...Bd6 castle and hit d5 with c4; the e4-knight is not safe for long."),
    ],
    tagline: "A small, safe edge against a solid defense",
    level: "beginner",
  },
  {
    id: "falkbeer",
    family: "King's Gambit",
    name: "King's Gambit: Falkbeer Countergambit",
    color: "black",
    moves: m("e4 e5 f4 d5 exd5 e4 d3 Nf6 dxe4 Nxe4 Nf3 Bc5 Qe2 Bf5"),
    idea: "Black answers the King's Gambit with an immediate counterattack in the center. White's extra pawn on d5 is less important than Black's active pieces.",
    plans: [
      "Develop quickly with ...Nf6, ...Bc5 and ...Bf5.",
      "Use the e-file and ...Qe7 to pressure the center.",
      "Do not hurry to win back the pawn; develop first.",
      "Be careful about the pin on the e-file after Qe2.",
    ],
    why: [
      "White takes the center.",
      "Black mirrors and takes the center.",
      "The King's Gambit: the f-pawn challenges e5.",
      "The Falkbeer: Black counterattacks in the center instead of accepting.",
      "White takes the pawn and wins material.",
      "Black pushes the e-pawn, gaining space and tempo.",
      "White attacks e4 and tries to break the center.",
      "Develops and attacks the d5-pawn.",
      "White takes on e4 and opens the d-file.",
      "Black recaptures and centralizes the knight.",
      "White develops and prepares to castle.",
      "Develops the bishop and eyes f2.",
      "Attacks the Ne4 and develops the queen.",
      "Develops the bishop and defends the Ne4.",
    ],
    keyIdeas: [
      "Counterattack in the center with ...d5 and ...e4.",
      "Develop quickly; a pawn is a small price for activity.",
      "Watch the e-file pins around the Ne4.",
    ],
    sidelines: [
      sl(6, "Nc3", "Nf6 Qe2 Be7", "If White plays Nc3 instead of d3, develop with ...Nf6 and answer Qe2 with ...Be7 to keep the e4-pawn defended."),
      sl(10, "Qe2", "Qxd5 Nc3 Bb4 Bd2 Bxc3", "If Nc3 attacks the queen, play ...Bb4: the knight is pinned to the king and cannot take on d5, so Black comes out ahead."),
      sl(10, "Qe2", "Qxd5 Nf3 Be7", "If White plays Qe2 right away, take the pawn back with ...Qxd5, which also defends the knight, and develop with ...Be7."),
    ],
    tagline: "Counterattack in the center against f4",
    level: "advanced",
  },
];

// More main lines so every family covers its important variations.
const NEW_LINES: OpeningLine[] = [
  {
    "id": "sicilian-scheveningen",
    "family": "Sicilian Defense",
    "name": "Sicilian Defense: Scheveningen Variation",
    "color": "black",
    "level": "intermediate",
    "tagline": "Small center, flexible and rock solid",
    "moves": [
      "e4",
      "c5",
      "Nf3",
      "d6",
      "d4",
      "cxd4",
      "Nxd4",
      "Nf6",
      "Nc3",
      "e6",
      "Be2",
      "Be7",
      "O-O",
      "O-O",
      "f4",
      "Nc6"
    ],
    "why": [
      "White takes the center.",
      "Black hits d4 from the flank.",
      "Develops and eyes d4.",
      "Guards e5 and frees the c8-bishop.",
      "Opens the center while ahead in development.",
      "Black trades a wing pawn for a center pawn.",
      "The knight recaptures centrally.",
      "Develops and hits e4.",
      "Defends e4.",
      "The Scheveningen: pawns on d6 and e6 control the center and e5.",
      "A quiet development before castling.",
      "Develops and prepares castling.",
      "The king gets safe.",
      "Black castles too and keeps the compact structure.",
      "White gains kingside space with f4, the Classical setup.",
      "Adds pressure to the Nd4 and develops."
    ],
    "idea": "Black builds a compact pawn wall on d6 and e6 and waits for White to commit before counterattacking with ...a6, ...Qc7 and ...b5.",
    "plans": [
      "Keep the e6/d6 duo intact and castle early.",
      "Prepare ...a6 and ...Qc7, then strike with ...e5 or ...d5.",
      "Watch the Keres Attack (g4); answer it with ...Nc6 and ...Nd7."
    ],
    "keyIdeas": [
      "The e6/d6 setup is solid and keeps e5 under control.",
      "Break with ...d5 when White's pieces are misplaced."
    ],
    "sidelines": [
      {
        "atPly": 10,
        "move": "g4",
        "reply": [
          "Nc6",
          "g5",
          "Nd7"
        ],
        "note": "Against the sharp g4 develop with ...Nc6 and meet g5 with ...Nd7, then hit the center."
      }
    ]
  },
  {
    "id": "sicilian-accelerated-dragon",
    "family": "Sicilian Defense",
    "name": "Sicilian Defense: Accelerated Dragon",
    "color": "black",
    "level": "intermediate",
    "tagline": "Dragon bishop with ...Nc6 first",
    "moves": [
      "e4",
      "c5",
      "Nf3",
      "Nc6",
      "d4",
      "cxd4",
      "Nxd4",
      "g6",
      "Nc3",
      "Bg7",
      "Be3",
      "Nf6",
      "Bc4",
      "O-O"
    ],
    "why": [
      "White takes the center.",
      "Black fights for d4.",
      "Develops and eyes d4.",
      "Develops and keeps ...d6 flexible.",
      "Opens the center.",
      "Black trades a wing pawn.",
      "The knight recaptures centrally.",
      "The fianchetto comes before ...d6, so ...d5 is possible in one go.",
      "Develops and covers d5.",
      "The bishop eyes the long diagonal and the d4-knight.",
      "Develops and prepares Qd2 and long castling.",
      "Hits e4 and develops.",
      "Eyes f7 and the knights.",
      "Black castles into the fianchetto."
    ],
    "idea": "Black plays the Dragon bishop at once and delays ...d6, aiming for ...d5 in one go, but must watch for the Maroczy Bind with c4.",
    "plans": [
      "Develop quickly and castle short.",
      "Trade White's d4-knight with ...Nxd4 if it gets in the way.",
      "Aim for ...d5 to free the position."
    ],
    "keyIdeas": [
      "The Bg7 pressures the long diagonal and the Nd4.",
      "Trade White's d4-knight to ease the cramp."
    ],
    "sidelines": [
      {
        "atPly": 8,
        "move": "c4",
        "reply": [
          "Bg7",
          "Be3",
          "Nf6"
        ],
        "note": "Against the Maroczy Bind with c4, develop with ...Bg7 and ...Nf6, then play ...d6 and ...Nd7."
      }
    ]
  },
  {
    "id": "sicilian-rossolimo",
    "family": "Sicilian Defense",
    "name": "Sicilian Defense: Rossolimo Variation",
    "color": "white",
    "level": "intermediate",
    "tagline": "Pin the knight and wreck the pawns",
    "moves": [
      "e4",
      "c5",
      "Nf3",
      "Nc6",
      "Bb5",
      "g6",
      "Bxc6",
      "dxc6",
      "d3",
      "Bg7",
      "h3",
      "Nf6",
      "Nc3",
      "O-O"
    ],
    "why": [
      "White takes the center.",
      "Black fights for d4.",
      "Develops and eyes d4 and e5.",
      "Develops and covers d4.",
      "Pins the knight and avoids the open Sicilian.",
      "The fianchetto heads for the long diagonal.",
      "Damages Black's pawn structure.",
      "Recaptures and opens the queen and bishop.",
      "A solid plan: no early d4, keep the center under control.",
      "Develops with pressure on the long diagonal.",
      "Stops ...Bg4 and prepares g4 ideas.",
      "Develops and eyes e4.",
      "Develops and protects e4.",
      "Black castles into the fianchetto."
    ],
    "idea": "With Bb5 you pin the knight and, after Bxc6, leave Black with doubled c-pawns, avoiding all the sharp open Sicilian theory.",
    "plans": [
      "Trade on c6 to double Black's pawns.",
      "Build a solid center with d3 and Nc3, castle short.",
      "Later break with b3, Bb2 and Qe2, or play e5."
    ],
    "keyIdeas": [
      "Doubled c-pawns are a long-term weakness.",
      "No need to learn lots of theory: play simple chess."
    ],
    "sidelines": [
      {
        "atPly": 7,
        "move": "bxc6",
        "reply": [
          "O-O",
          "Bg7",
          "Re1"
        ],
        "note": "If Black recaptures with the b-pawn, castle and bring the rook to e1, then aim for c3 and d4 or e5 against Black's doubled pawns."
      },
      {
        "atPly": 5,
        "move": "e6",
        "reply": [
          "O-O",
          "Nge7",
          "Re1"
        ],
        "note": "If Black plays ...e6 instead of ...g6, castle and play Re1, keeping the pin on c6."
      }
    ]
  },
  {
    "id": "sicilian-kan",
    "family": "Sicilian Defense",
    "name": "Sicilian Defense: Kan Variation",
    "color": "black",
    "level": "intermediate",
    "tagline": "Flexible ...a6 and ...Qc7 setup",
    "moves": [
      "e4",
      "c5",
      "Nf3",
      "e6",
      "d4",
      "cxd4",
      "Nxd4",
      "a6",
      "Nc3",
      "Qc7",
      "Bd3",
      "Nc6",
      "Nxc6",
      "dxc6",
      "O-O",
      "e5",
      "f4",
      "Nf6"
    ],
    "why": [
      "White takes the center.",
      "Black hits d4.",
      "Develops and eyes d4.",
      "Prepares ...d5 and keeps options open.",
      "Opens the center.",
      "Black trades a wing pawn.",
      "The knight recaptures.",
      "The Kan: stops Nb5 and Bb5 and prepares ...b5 and ...Bb7.",
      "Develops and covers e4 and d5.",
      "The queen eyes c3 and the c-file and keeps pieces flexible.",
      "Develops with a kingside attack in mind.",
      "Challenges the Nd4.",
      "Trades off the strong knight.",
      "Recaptures with the d-pawn: it opens the bishop on c8 and the e-pawn can take the center.",
      "White castles and keeps the f-pawn ready.",
      "Takes the center and stops White's knight and pieces from using d4 and e5.",
      "White fights for the center and the e5-pawn.",
      "Develops and hits e4 while the center holds."
    ],
    "idea": "Black delays ...Nf6 and ...d6, playing ...a6 and ...Qc7 to keep the choice between Scheveningen, Taimanov and Paulsen structures.",
    "plans": [
      "Play ...a6 early to stop Nb5 and Bb5.",
      "Develop with ...Nc6 or ...Nf6, ...b5 and ...Bb7.",
      "Choose the pawn structure after seeing White's setup."
    ],
    "keyIdeas": [
      "...a6 and ...Qc7 form a flexible, solid base.",
      "Trade the d4-knight to reduce White's space edge."
    ],
    "sidelines": [
      {
        "atPly": 8,
        "move": "Bd3",
        "reply": [
          "Nf6",
          "O-O",
          "Qc7"
        ],
        "note": "If White plays Bd3 before Nc3, develop with ...Nf6 and ...Qc7."
      },
      {
        "atPly": 10,
        "move": "Be3",
        "reply": [
          "b5",
          "Bd3",
          "Bb7"
        ],
        "note": "Against Be3 play the Kan setup with ...b5 and ...Bb7. The bishop eyes the long diagonal and the e4 pawn."
      }
    ]
  },
  {
    "id": "sicilian-richter-rauzer",
    "family": "Sicilian Defense",
    "name": "Sicilian Defense: Richter-Rauzer Attack",
    "color": "white",
    "level": "advanced",
    "tagline": "Bg5 pins the Nf6 and prepares long castling",
    "moves": [
      "e4",
      "c5",
      "Nf3",
      "d6",
      "d4",
      "cxd4",
      "Nxd4",
      "Nf6",
      "Nc3",
      "Nc6",
      "Bg5",
      "e6",
      "Qd2",
      "Be7",
      "O-O-O",
      "O-O"
    ],
    "why": [
      "White takes the center.",
      "Black fights for d4.",
      "Develops.",
      "Guards e5.",
      "Opens the center.",
      "Black trades a wing pawn.",
      "Recaptures centrally.",
      "Develops and hits e4.",
      "Defends e4.",
      "Black develops and hits d4 again.",
      "The Richter-Rauzer: pins the Nf6 and eyes the d6-pawn.",
      "Black solidifies d6 and prepares ...Be7.",
      "Prepares long castling and supports Bg5.",
      "Develops and prepares castling.",
      "Long castling opens the d-file and keeps the king away from the pawn storm.",
      "Black castles and prepares counterplay."
    ],
    "idea": "White develops with Bg5, Qd2 and long castling for a pawn storm on the kingside, with the d-file as a bonus.",
    "plans": [
      "Castle long, then play f3/f4, h4 and g4-g5 against Black's king.",
      "Use the pin on the Nf6 to weaken Black's kingside.",
      "Take on c6 at the right moment to double Black's pawns."
    ],
    "keyIdeas": [
      "Opposite-side castling leads to a race.",
      "Bg5 and Qd2 control d6 and keep the pin."
    ],
    "sidelines": [
      {
        "atPly": 11,
        "move": "Bd7",
        "reply": [
          "Qd2",
          "Rc8",
          "O-O-O"
        ],
        "note": "If Black develops with ...Bd7 instead of ...e6, castle long and use the d-file."
      },
      {
        "atPly": 13,
        "move": "a6",
        "reply": [
          "O-O-O",
          "Bd7",
          "f4"
        ],
        "note": "After ...a6 castle long and meet ...Bd7 with f4, building the center and keeping the kingside pawn storm."
      }
    ]
  },
  {
    "id": "sicilian-smith-morra",
    "family": "Sicilian Defense",
    "name": "Sicilian Defense: Smith-Morra Gambit",
    "color": "white",
    "level": "intermediate",
    "tagline": "Pawn for rapid development",
    "moves": [
      "e4",
      "c5",
      "d4",
      "cxd4",
      "c3",
      "dxc3",
      "Nxc3",
      "Nc6",
      "Nf3",
      "d6",
      "Bc4",
      "e6",
      "O-O",
      "Nf6",
      "Qe2",
      "Be7"
    ],
    "why": [
      "White takes the center.",
      "Black fights for d4.",
      "Offers the d-pawn to open lines.",
      "Black accepts the gambit.",
      "The Morra: more lines for White.",
      "Black grabs the second pawn.",
      "Recaptures with a lead in development.",
      "Develops and eyes d4 and e5.",
      "Develops toward the center.",
      "Frees the bishop and defends e5.",
      "The bishop attacks f7 along the diagonal.",
      "Black blocks the diagonal and solidifies.",
      "The king gets safe.",
      "Black develops and hits e4.",
      "Adds support to e4 and prepares Rd1 and Bf4.",
      "Black prepares castling."
    ],
    "idea": "White sacrifices a pawn for a lead in development, open lines for the bishops and a lasting initiative, avoiding the main Sicilian theory.",
    "plans": [
      "Develop fast: Nc3, Nf3, Bc4, O-O, Qe2 and Rd1.",
      "Aim at the d-file and play e5 when it hits.",
      "Keep the pieces pointing at Black's king and a slightly weak d6."
    ],
    "keyIdeas": [
      "Initiative is worth a pawn.",
      "Bc4, Qe2 and Rd1 form the standard setup."
    ],
    "sidelines": [
      {
        "atPly": 3,
        "move": "Nf6",
        "reply": [
          "e5",
          "Nd5",
          "Nf3"
        ],
        "note": "If Black declines with ...Nf6, hit it with e5 and develop with tempo."
      },
      {
        "atPly": 9,
        "move": "e6",
        "reply": [
          "Bc4",
          "a6",
          "O-O"
        ],
        "note": "Against ...e6 keep developing with Bc4 and O-O; Black cannot hold the extra pawn without giving White an easy attack."
      },
      {
        "atPly": 13,
        "move": "Be7",
        "reply": [
          "Qe2",
          "Nf6",
          "Rd1"
        ],
        "note": "If Black plays ...Be7 first, still put the queen on e2 and the rook on d1 to aim at d6 and e6."
      }
    ]
  },
  {
    "id": "sicilian-closed",
    "family": "Sicilian Defense",
    "name": "Sicilian Defense: Closed Variation",
    "color": "white",
    "level": "beginner",
    "tagline": "Fianchetto and a slow kingside plan",
    "moves": [
      "e4",
      "c5",
      "Nc3",
      "Nc6",
      "g3",
      "g6",
      "Bg2",
      "Bg7",
      "d3",
      "d6",
      "Be3",
      "Rb8",
      "Qd2",
      "b5",
      "Nge2",
      "b4",
      "Nd1",
      "Nd4"
    ],
    "why": [
      "White takes the center.",
      "Black fights for d4.",
      "Avoids d4 and keeps the position closed.",
      "Develops and eyes d4.",
      "Prepares the fianchetto.",
      "Black mirrors the fianchetto.",
      "The bishop eyes b7 and c6.",
      "Black's bishop eyes b2 and c3.",
      "Supports e4 and keeps a solid structure.",
      "Guards e5 and keeps d6 solid.",
      "Develops and keeps d4 under control.",
      "Black prepares the queenside pawn storm with ...b5.",
      "Connects the pieces, covers the Nc3 and prepares Nge2 and long castling.",
      "Black gains space and hits the Nc3.",
      "Develops and supports d4 and the Nc3; the queen stays flexible.",
      "Black pushes on and drives the Nc3 back.",
      "The knight steps back out of the pawn's reach and can return via e3 or c3.",
      "The knight jumps to the strong square d4 and eyes e2 and b3."
    ],
    "idea": "White avoids the main Sicilian theory and builds a slow plan with a g3 fianchetto and f4/Nf3 ideas.",
    "plans": [
      "Fianchetto the bishop and keep e4 firm.",
      "Play f4 and Nf3 for a kingside attack.",
      "Meet queenside play with Rb1 and b4 only after castling."
    ],
    "keyIdeas": [
      "A solid system that is easy to learn.",
      "f4, Nf3 and Qd2 are the standard attacking ideas."
    ],
    "sidelines": [
      {
        "atPly": 3,
        "move": "e6",
        "reply": [
          "g3",
          "d5",
          "Bg2"
        ],
        "note": "If Black plays ...e6 and ...d5, keep the structure with g3 and Bg2."
      },
      {
        "atPly": 11,
        "move": "Nf6",
        "reply": [
          "h3",
          "O-O",
          "Qd2"
        ],
        "note": "Against ...Nf6 spend a move on h3 first so the ...Ng4 jump is gone, then play Qd2."
      }
    ]
  },
  {
    "id": "french-classical",
    "family": "French Defense",
    "name": "French Defense: Classical Variation",
    "color": "black",
    "level": "intermediate",
    "tagline": "Chain with a bishop trade",
    "moves": [
      "e4",
      "e6",
      "d4",
      "d5",
      "Nc3",
      "Nf6",
      "Bg5",
      "Be7",
      "e5",
      "Nfd7",
      "Bxe7",
      "Qxe7",
      "f4",
      "O-O",
      "Nf3",
      "c5"
    ],
    "why": [
      "White takes the center.",
      "Black prepares ...d5.",
      "Supports the center.",
      "Black challenges e4.",
      "Defends e4 and develops.",
      "Black develops and hits e4.",
      "Pins the Nf6 and eyes e7.",
      "Breaks the pin and prepares castling.",
      "Gains space and attacks the knight.",
      "The knight retreats and hits e5.",
      "Trades the dark-squared bishop.",
      "Black recaptures and hits e5.",
      "Supports the e5-pawn.",
      "Black castles.",
      "Develops and covers d4 and e5.",
      "The French lever: attacks the d4-pawn."
    ],
    "idea": "White gets a space edge with e5 and f4, Black trades bishops and counters with ...c5 and ...Nc6 against the pawn chain.",
    "plans": [
      "Break with ...c5 and ...f6 to open the position.",
      "Trade White's strong bishop and neutralize the space edge.",
      "Put pressure on d4 with ...Nc6 and ...Qb6."
    ],
    "keyIdeas": [
      "...c5 is the main lever.",
      "The chain base d4 is the target."
    ],
    "sidelines": [
      {
        "atPly": 8,
        "move": "Bd3",
        "reply": [
          "dxe4",
          "Bxe4",
          "Nxe4"
        ],
        "note": "If White plays Bd3 before e5, take on e4 and trade pieces."
      },
      {
        "atPly": 8,
        "move": "Bd3",
        "reply": [
          "dxe4",
          "Nxe4",
          "Nxe4",
          "Bxe7",
          "Qxe7"
        ],
        "note": "If White recaptures with the knight, trade knights with ...Nxe4 and bishops on e7. White has nothing special and Black is comfortable."
      }
    ]
  },
  {
    "id": "french-rubinstein",
    "family": "French Defense",
    "name": "French Defense: Rubinstein Variation",
    "color": "black",
    "level": "intermediate",
    "tagline": "Take e4 and trade pieces",
    "moves": [
      "e4",
      "e6",
      "d4",
      "d5",
      "Nc3",
      "dxe4",
      "Nxe4",
      "Nd7",
      "Nf3",
      "Ngf6",
      "Nxf6+",
      "Nxf6",
      "Bd3",
      "c5",
      "dxc5",
      "Bxc5",
      "O-O",
      "O-O",
      "Bg5",
      "b6"
    ],
    "why": [
      "White takes the center.",
      "Black prepares ...d5.",
      "Supports the center.",
      "Black challenges e4.",
      "Defends e4 and develops.",
      "Black takes and gives White the e4 outpost for now.",
      "Recaptures and centralizes.",
      "Black develops and avoids the pin on f6 via Bg5.",
      "Develops and eyes e5.",
      "Black hits the Ne4 and develops.",
      "Trades a strong piece and prepares Bd3.",
      "Black recaptures and keeps the pawn structure.",
      "Aims at the h7-pawn and the kingside.",
      "The break against d4 equalizes space.",
      "White takes the pawn; the isolated-pawn fight is over before it starts.",
      "Black wins the pawn back with an active bishop on the a7-g1 diagonal.",
      "White castles and the Bd3 stays pointed at h7.",
      "Black castles and the king is safe.",
      "Pins the Nf6 and adds pressure on the kingside.",
      "Black prepares ...Bb7 to cover the e4-square and the long diagonal."
    ],
    "idea": "Black takes on e4 and aims for a calm game with ...Nd7, ...Ngf6 and ...c5, accepting a slightly cramped but solid position.",
    "plans": [
      "Trade the knights on e4, then use ...c5 for equality.",
      "Win back the c5-pawn with ...Bxc5, castle and play ...b6 and ...Bb7.",
      "Avoid pawn moves that weaken the king."
    ],
    "keyIdeas": [
      "Simplify the position and hit d4 with ...c5.",
      "Do not leave the knight on e4: trade it."
    ],
    "sidelines": [
      {
        "atPly": 6,
        "move": "f3",
        "reply": [
          "exf3",
          "Nxf3",
          "Nf6"
        ],
        "note": "If White recaptures with f3 gambit ideas, take the pawn and develop with ...Nf6."
      }
    ]
  },
  {
    "id": "caro-kann-karpov",
    "family": "Caro-Kann Defense",
    "name": "Caro-Kann Defense: Karpov Variation",
    "color": "black",
    "level": "intermediate",
    "tagline": "Solid with ...Nd7 instead of ...Bf5",
    "moves": [
      "e4",
      "c6",
      "d4",
      "d5",
      "Nc3",
      "dxe4",
      "Nxe4",
      "Nd7",
      "Ng5",
      "Ngf6",
      "Bd3",
      "e6",
      "N1f3",
      "Bd6",
      "Qe2",
      "h6",
      "Ne4",
      "Nxe4",
      "Qxe4",
      "Qc7"
    ],
    "why": [
      "White takes the center.",
      "Prepares ...d5.",
      "Takes space.",
      "Black challenges e4.",
      "Defends e4 and develops.",
      "Black takes the pawn.",
      "Recaptures and centralizes.",
      "Black prepares ...Ngf6 without allowing doubled f-pawns.",
      "White aims at f7 and e6.",
      "Black develops and eyes e4.",
      "Develops and eyes the h7-square.",
      "Black blocks the bishop and solidifies.",
      "Brings the second knight in.",
      "Develops and watches the kingside.",
      "Eyes e4 and prepares castling.",
      "Kicks the Ng5 and gets space.",
      "Retreats to the center.",
      "Trades.",
      "Recaptures with a strong centralised queen.",
      "Defends and prepares castling."
    ],
    "idea": "Black takes on e4 and plays ...Nd7 to avoid doubled f-pawns, aiming for a solid structure and the freeing ...c5 break.",
    "plans": [
      "Develop with ...Ngf6, ...e6 and ...Bd6.",
      "Trade White's active pieces on e4.",
      "Prepare ...c5 or ...e5 to free the position."
    ],
    "keyIdeas": [
      "...Nd7 lets you recapture with a knight on f6.",
      "Keep the structure healthy and wait for ...c5."
    ],
    "sidelines": [
      {
        "atPly": 8,
        "move": "Bc4",
        "reply": [
          "Ngf6",
          "Ng5",
          "e6"
        ],
        "note": "If White hits with Bc4, play ...Ngf6 and solid ...e6."
      },
      {
        "atPly": 14,
        "move": "O-O",
        "reply": [
          "h6",
          "Ne4",
          "Nxe4",
          "Bxe4",
          "Nf6"
        ],
        "note": "If White castles instead of playing Qe2, kick the knight with ...h6. After the trade bring the other knight to f6 for a solid position."
      },
      {
        "atPly": 8,
        "move": "Nf3",
        "reply": [
          "Ngf6",
          "Nxf6+",
          "Nxf6",
          "c3",
          "Bg4"
        ],
        "note": "After the quiet Nf3 develop with ...Ngf6 and recapture with the knight. Then put the bishop on g4 to pin Nf3 before closing with ...e6."
      }
    ]
  },
  {
    "id": "caro-kann-botvinnik-carls",
    "family": "Caro-Kann Defense",
    "name": "Caro-Kann Defense: Advance, Botvinnik-Carls (3...c5)",
    "color": "black",
    "level": "intermediate",
    "tagline": "Strike back at once with ...c5 against the Advance",
    "moves": [
      "e4",
      "c6",
      "d4",
      "d5",
      "e5",
      "c5",
      "dxc5",
      "Nc6",
      "Nf3",
      "Bg4",
      "c3",
      "e6",
      "Be3",
      "Nge7",
      "Nbd2",
      "Nf5",
      "Bd4",
      "Be7"
    ],
    "why": [
      "White takes the center.",
      "Prepares ...d5 while keeping the c8-bishop free.",
      "White builds the classical pawn center.",
      "Black hits e4 straight away.",
      "The Advance: White gains space and locks the center.",
      "Black hits d4 at once, before the bishop has to decide where to go.",
      "White gives up the d4 pawn base to win time, hoping to keep the extra c5 pawn.",
      "Develops and adds a second attacker on e5. The c8-bishop is still free.",
      "Develops and protects the e5 pawn.",
      "The bishop comes out before ...e6 and pins the knight that defends e5.",
      "White props up the centre and keeps b4 in reserve to hold c5.",
      "Now ...e6 is fine: the bishop is already outside the pawn chain, and the f8-bishop eyes c5.",
      "White guards c5 and gets ready for Bd4.",
      "The knight heads for f5, where it hits e3 and d4.",
      "White develops and keeps a piece ready to recapture on f3.",
      "From f5 the knight attacks the e3-bishop and controls d4.",
      "The bishop protects e5 and c5 at the same time, but it can be traded off.",
      "Black develops, castles next and can trade on d4 or win c5 back with ...Bxc5 later."
    ],
    "idea": "Against the Advance, Black answers with an immediate ...c5, develops with ...Nc6 and gets the light-squared bishop out to g4 before playing ...e6. Then ...Nge7-f5 and the f8-bishop fight for the dark squares d4 and c5.",
    "plans": [
      "Bishop out first: ...Nc6 and ...Bg4 (pinning the f3-knight) before ...e6.",
      "Knight to f5 via e7, hitting e3 and d4; trade White's dark-squared bishop when you can.",
      "Win c5 back with ...Bxc5 or keep it under pressure, then castle and break with ...f6."
    ],
    "keyIdeas": [
      "Do not play ...e6 before the c8-bishop is out: on g4 it pins the knight that defends e5.",
      "After Nf3, ...Bf5 is a mistake (White gains time with Nd4 or Bb5); ...Bg4 is the move.",
      "The fight is about the dark squares d4 and c5."
    ],
    "sidelines": [
      {
        "atPly": 6,
        "move": "c3",
        "reply": [
          "Nc6",
          "Nf3",
          "Bg4",
          "Be2",
          "e6"
        ],
        "note": "If White defends d4 with c3, develop with ...Nc6 and pin the knight with ...Bg4. Then play ...e6 and put pressure on d4 with ...cxd4 or ...Nge7."
      },
      {
        "atPly": 6,
        "move": "Nf3",
        "reply": [
          "cxd4",
          "Nxd4",
          "Nc6"
        ],
        "note": "If White supports d4 with Nf3, take on d4 and develop with ...Nc6, hitting the knight and the e5 pawn."
      },
      {
        "atPly": 8,
        "move": "Bb5",
        "reply": [
          "e6",
          "Be3",
          "Ne7"
        ],
        "note": "Against 5.Bb5 the bishop cannot reach g4 in time: play ...e6 and ...Ne7, and the knight comes to f5 or g6."
      },
      {
        "atPly": 10,
        "move": "Bb5",
        "reply": [
          "Qa5+",
          "Nc3",
          "e6"
        ],
        "note": "Against 6.Bb5 check with ...Qa5+ first; after Nc3 play ...e6 and win c5 back with ...Bxc5."
      }
    ]
  },
  {
    "id": "caro-kann-bronstein-larsen",
    "family": "Caro-Kann Defense",
    "name": "Caro-Kann Defense: Bronstein-Larsen Variation",
    "color": "black",
    "level": "advanced",
    "tagline": "Accept doubled f-pawns for the bishops",
    "moves": [
      "e4",
      "c6",
      "d4",
      "d5",
      "Nc3",
      "dxe4",
      "Nxe4",
      "Nf6",
      "Nxf6+",
      "gxf6",
      "c3",
      "Bf5",
      "Ne2",
      "Nd7",
      "Ng3",
      "Bg6",
      "h4",
      "h6",
      "h5",
      "Bh7"
    ],
    "why": [
      "White takes the center.",
      "Prepares ...d5.",
      "Takes space.",
      "Black challenges e4.",
      "Defends e4 and develops.",
      "Black takes a pawn.",
      "Recaptures and centralizes.",
      "Black hits the Ne4.",
      "Trades off Black's knight.",
      "The Bronstein-Larsen: doubled f-pawns, but the g-file and bishops are active.",
      "Prepares Qb3 and supports d4.",
      "Black develops the bishop outside the pawns.",
      "Heads for g3 to hit the f5-bishop.",
      "Black develops the second knight.",
      "Hits the f5-bishop.",
      "The bishop retreats and stays alive.",
      "Starts a kingside attack.",
      "Stops h5 trapping the bishop's retreat.",
      "Pushes on.",
      "The bishop slides to h7."
    ],
    "idea": "Black accepts doubled f-pawns in exchange for the bishop pair, an open g-file and active piece play; the f-pawns also cover e5.",
    "plans": [
      "Keep the bishop outside the pawn chain on f5 and h7.",
      "Use the g-file and play ...e6, ...Qb6 for counterplay.",
      "Do not rush ...f5 or ...e5."
    ],
    "keyIdeas": [
      "Doubled pawns give you the g-file and the bishop pair.",
      "The bishop on h7 stays safe and strong."
    ],
    "sidelines": [
      {
        "atPly": 10,
        "move": "Nf3",
        "reply": [
          "Bg4",
          "Be2",
          "e6"
        ],
        "note": "If White develops with Nf3 before c3, pin it with ...Bg4 and play ...e6. You keep the bishop pair and the open g-file for counterplay."
      },
      {
        "atPly": 12,
        "move": "Nf3",
        "reply": [
          "e6",
          "Bd3",
          "Bxd3",
          "Qxd3",
          "Bg7"
        ],
        "note": "If White offers a bishop trade, accept it and put the other bishop on g7. The doubled f-pawns are no problem because Black gets play on the open g-file."
      },
      {
        "atPly": 12,
        "move": "Bd3",
        "reply": [
          "Bxd3",
          "Qxd3",
          "e6"
        ],
        "note": "If White offers a bishop trade with Bd3, accept it with ...Bxd3 and then close the position with ...e6. Your pieces are fine and the doubled pawns are solid."
      },
      {
        "atPly": 10,
        "move": "c4",
        "reply": [
          "Bf5",
          "Nf3",
          "e6"
        ],
        "note": "If White plays c4, bring the bishop out to f5 first, then close the centre with ...e6. The bishop belongs outside the pawn chain."
      },
      {
        "atPly": 12,
        "move": "Nf3",
        "reply": [
          "e6",
          "g3",
          "Bd6"
        ],
        "note": "If White develops with Nf3, play ...e6 and ...Bd6; the bishop pair and the g-file stay yours."
      }
    ]
  },
  {
    "id": "caro-kann-exchange",
    "family": "Caro-Kann Defense",
    "name": "Caro-Kann Defense: Exchange Variation",
    "color": "white",
    "level": "beginner",
    "tagline": "Symmetry with active pieces",
    "moves": [
      "e4",
      "c6",
      "d4",
      "d5",
      "exd5",
      "cxd5",
      "Bd3",
      "Nc6",
      "c3",
      "Nf6",
      "Bf4",
      "Bg4",
      "Qb3",
      "Qd7"
    ],
    "why": [
      "White takes the center.",
      "Black prepares ...d5.",
      "Takes space.",
      "Black challenges e4.",
      "The Exchange: clarifies the center.",
      "Black recaptures.",
      "Develops and eyes the h7-square.",
      "Black pressures d4.",
      "Supports d4 and prepares Qb3.",
      "Black develops and hits e4.",
      "Develops the bishop outside the pawn chain.",
      "Black develops the bishop too.",
      "Hits d5 and b7 at the same time.",
      "Defends b7 and d5."
    ],
    "idea": "White trades on d5 and plays a clean setup with Bd3, Bf4, Qb3 and Nf3, hoping to exploit the symmetric structure with a minority attack.",
    "plans": [
      "Develop Bd3, Bf4 and Ne2 and avoid ...Bg4 pins.",
      "Use the Qb3 trick to pressure d5 and b7.",
      "Aim for a minority attack with b4-b5."
    ],
    "keyIdeas": [
      "Develop the bishop to f4 before closing the pawn chain.",
      "Qb3 hits b7 and d5."
    ],
    "sidelines": [
      {
        "atPly": 7,
        "move": "Nf6",
        "reply": [
          "c3",
          "Bg4",
          "Qb3"
        ],
        "note": "If Black develops with ...Nf6 at once, play c3; against ...Bg4 the Qb3 hits b7 and d5 and Black has to respond."
      }
    ]
  },
  {
    "id": "caro-kann-fantasy",
    "family": "Caro-Kann Defense",
    "name": "Caro-Kann Defense: Fantasy Variation",
    "color": "white",
    "level": "intermediate",
    "tagline": "f3 takes the center without ...Bf5",
    "moves": [
      "e4",
      "c6",
      "d4",
      "d5",
      "f3",
      "dxe4",
      "fxe4",
      "e5",
      "Nf3",
      "Bg4",
      "Bc4",
      "Nd7",
      "O-O",
      "Ngf6",
      "c3",
      "Bd6"
    ],
    "why": [
      "White claims the center.",
      "Black prepares ...d5.",
      "Takes space.",
      "Black challenges e4.",
      "The Fantasy: f3 supports e4 instead of defending it with a knight.",
      "Black takes the pawn.",
      "Recaptures and keeps a big center.",
      "Black hits d4 at once.",
      "Develops and eyes d4 and e5.",
      "Black pins the knight and increases the pressure on d4.",
      "Develops and aims at f7, so ...Bxf3 would leave Black weak on the light squares.",
      "Black adds a defender for e5 and f6 and keeps the pin.",
      "White castles and gets the king safe before the center opens.",
      "Black develops and hits e4.",
      "Supports the d4-pawn and gives the queen the c2 square.",
      "Black develops the bishop and prepares castling."
    ],
    "idea": "White supports e4 with f3 and aims for a big center with an open f-file; the game is dynamic and avoids classical Caro-Kann theory.",
    "plans": [
      "Develop with Nc3, O-O and Qe3; use the lead in development.",
      "Aim at f7 with the Bc4 and the f-file.",
      "Keep e4 solid with Nc3 and Qd3."
    ],
    "keyIdeas": [
      "f3 supports e4 and fxe4 keeps the center.",
      "Black's ...e5 strike must be met with development.",
      "Watch the f7-square and the f-file."
    ],
    "sidelines": [
      {
        "atPly": 7,
        "move": "Nf6",
        "reply": [
          "e5",
          "Nfd7",
          "Nf3"
        ],
        "note": "If Black plays ...Nf6 right after fxe4, push e5 and develop with tempo."
      },
      {
        "atPly": 9,
        "move": "exd4",
        "reply": [
          "Bc4",
          "Nf6",
          "O-O"
        ],
        "note": "If Black takes on d4, develop with Bc4 and castle. You give a pawn for fast development, an open f-file and pressure on f7."
      },
      {
        "atPly": 7,
        "move": "Nf6",
        "reply": [
          "e5",
          "Nd5",
          "c4"
        ],
        "note": "If the knight jumps to d5, kick it away with c4. White gains space and time, and your pieces come out with tempo."
      },
      {
        "atPly": 5,
        "move": "e6",
        "reply": [
          "Nc3",
          "Bb4",
          "Bd2"
        ],
        "note": "Against ...e6 develop with Nc3; after ...Bb4 break the pin with Bd2 and keep the big center."
      }
    ]
  },
  {
    "id": "caro-kann-two-knights",
    "family": "Caro-Kann Defense",
    "name": "Caro-Kann Defense: Two Knights Variation",
    "color": "white",
    "level": "beginner",
    "tagline": "Simple development, no pawn on d4",
    "moves": [
      "e4",
      "c6",
      "Nc3",
      "d5",
      "Nf3",
      "Bg4",
      "h3",
      "Bxf3",
      "Qxf3",
      "e6",
      "d3",
      "Nf6",
      "Bd2",
      "Nbd7"
    ],
    "why": [
      "White takes the center.",
      "Black prepares ...d5.",
      "Develops and avoids early d4.",
      "Black challenges e4.",
      "Develops and hits d5.",
      "Black pins the knight.",
      "Asks the bishop to decide.",
      "Black takes the knight.",
      "Recaptures and develops with threats on b7.",
      "Black defends and solidifies.",
      "A calm center with e4 supported.",
      "Develops and hits e4.",
      "Develops and prepares O-O-O.",
      "Black develops and covers the center."
    ],
    "idea": "White keeps the position flexible by playing Nc3 and Nf3 instead of d4, getting a comfortable game with the bishop pair after ...Bxf3.",
    "plans": [
      "Develop quickly and trade the c8-bishop if it pins.",
      "Castle long and play g4 and h4 on the kingside.",
      "Keep a solid pawn center with d3 and e4."
    ],
    "keyIdeas": [
      "The bishop pair is a long-term edge.",
      "No pawn weaknesses and a safe position."
    ],
    "sidelines": [
      {
        "atPly": 5,
        "move": "dxe4",
        "reply": [
          "Nxe4",
          "Nf6",
          "Qe2"
        ],
        "note": "If Black takes ...dxe4, recapture with Nxe4; after ...Nf6 the queen goes to e2, so ...Nxe4 runs into Qxe4."
      },
      {
        "atPly": 13,
        "move": "Be7",
        "reply": [
          "g4",
          "O-O",
          "g5"
        ],
        "note": "If Black develops ...Be7, start the kingside pawn storm with g4. After ...O-O push g5 to drive the knight away from f6."
      },
      {
        "atPly": 11,
        "move": "Nd7",
        "reply": [
          "Bd2",
          "Ngf6",
          "g4"
        ],
        "note": "If Black plays ...Nd7 instead of ...Nf6, keep developing with Bd2 and then expand with g4."
      }
    ]
  },
  {
    "id": "scandinavian-modern",
    "family": "Scandinavian Defense",
    "name": "Scandinavian Defense: Modern Variation",
    "color": "black",
    "level": "beginner",
    "tagline": "Knight recaptures and a fianchetto",
    "moves": [
      "e4",
      "d5",
      "exd5",
      "Nf6",
      "d4",
      "Nxd5",
      "Nf3",
      "g6",
      "Be2",
      "Bg7",
      "O-O",
      "O-O",
      "c4",
      "Nb6"
    ],
    "why": [
      "White takes the center.",
      "Black challenges e4 at once.",
      "White takes the pawn.",
      "Black hits d5 with a developing move.",
      "Takes the center.",
      "Black recaptures with a knight and keeps the queen at home.",
      "Develops and defends d4.",
      "Fianchetto towards the center.",
      "Develops and prepares castling.",
      "The bishop aims at d4.",
      "The king is safe.",
      "Black castles too.",
      "Gains space and hits the knight.",
      "The knight retreats, keeping flexibility."
    ],
    "idea": "Black recaptures on d5 with the knight rather than the queen, aiming at a fianchetto setup and counterplay against White's center.",
    "plans": [
      "Develop with ...Nf6, ...g6 and ...Bg7.",
      "Hit the center with ...c5 or ...Nc6.",
      "Keep pieces flexible; the knight can go b6 or c6."
    ],
    "keyIdeas": [
      "Avoid early queen moves to save tempi.",
      "...c5 is the typical freeing move."
    ],
    "sidelines": [
      {
        "atPly": 4,
        "move": "c4",
        "reply": [
          "c6",
          "dxc6",
          "Nxc6"
        ],
        "note": "If White takes on c6, recapture with the knight: you give a pawn for fast development and the open lines. Follow up with ...e5 and ...Bf5."
      },
      {
        "atPly": 6,
        "move": "c4",
        "reply": [
          "Nb6",
          "Nf3",
          "g6"
        ],
        "note": "If White plays c4 to hit the knight, retreat with ...Nb6. Then fianchetto with ...g6 and ...Bg7 as usual."
      },
      {
        "atPly": 4,
        "move": "c4",
        "reply": [
          "c6",
          "d4",
          "cxd5"
        ],
        "note": "If White plays c4 before d4, counter with ...c6; after d4 take on d5 and recapture the pawn on d5 with the knight."
      },
      {
        "atPly": 8,
        "move": "c4",
        "reply": [
          "Nb6",
          "Nc3",
          "Bg7"
        ],
        "note": "If White hits the knight with c4 at once, retreat to b6 and finish the fianchetto."
      }
    ]
  },
  {
    "id": "scandinavian-portuguese",
    "family": "Scandinavian Defense",
    "name": "Scandinavian Defense: Portuguese Gambit",
    "color": "black",
    "level": "advanced",
    "tagline": "Pin first, ask questions later",
    "moves": [
      "e4",
      "d5",
      "exd5",
      "Nf6",
      "d4",
      "Bg4",
      "f3",
      "Bf5",
      "c4",
      "e6",
      "dxe6",
      "Nc6",
      "Be3",
      "Bb4+",
      "Nc3",
      "Qe7"
    ],
    "why": [
      "White takes the center.",
      "Black challenges e4.",
      "White takes the pawn.",
      "Black develops and hits d5.",
      "Takes the center.",
      "The Portuguese: pins the knight to the queen.",
      "Asks the bishop what it wants.",
      "The bishop retreats on the diagonal and avoids a trade.",
      "Hits the bishop's diagonal and takes space.",
      "Black gambits a pawn for development.",
      "Takes the pawn and attacks the bishop.",
      "Black develops with a piece and keeps the pressure on d4; the pawn on e6 is easy to win back.",
      "White defends d4 and finishes development.",
      "Checks and takes away castling for a while.",
      "Blocks the check and develops.",
      "The queen hits the pawn on e6 and lines up against the e-file and the king."
    ],
    "idea": "Black pins early and gets quick piece play for a pawn, especially against careless play.",
    "plans": [
      "Develop fast and keep the pin ideas.",
      "Use ...Bb4 and ...Nc6 to attack d4.",
      "If White plays accurately, regain the pawn."
    ],
    "keyIdeas": [
      "Quick development against the unsafe e-pawn.",
      "Watch out for the checks and Qa4."
    ],
    "sidelines": [
      {
        "atPly": 12,
        "move": "exf7+",
        "reply": [
          "Kxf7",
          "Ne2",
          "Bc5"
        ],
        "note": "If White takes on f7, recapture with the king. After Ne2 develop with ...Bc5, hitting d4. The king is a bit exposed, but you are well developed and White has little to show for the sacrifice."
      },
      {
        "atPly": 6,
        "move": "Be2",
        "reply": [
          "Bxe2",
          "Nxe2",
          "Qxd5"
        ],
        "note": "If White recaptures with the knight, take back the pawn with the queen: it is the most active square and Black has no problems."
      },
      {
        "atPly": 6,
        "move": "Be2",
        "reply": [
          "Bxe2",
          "Qxe2",
          "Qxd5"
        ],
        "note": "If White trades with Be2, take the bishop and then regain the pawn on d5 with the queen."
      },
      {
        "atPly": 8,
        "move": "Bb5+",
        "reply": [
          "Nbd7",
          "c4",
          "e6"
        ],
        "note": "Against the check block with ...Nbd7; after c4 the ...e6 gambit idea still works."
      }
    ]
  },
  {
    "id": "italian-classical-d4",
    "family": "Italian Game",
    "name": "Italian Game: Classical with c3 and d4",
    "color": "white",
    "level": "intermediate",
    "tagline": "The big center strike",
    "moves": [
      "e4",
      "e5",
      "Nf3",
      "Nc6",
      "Bc4",
      "Bc5",
      "c3",
      "Nf6",
      "d4",
      "exd4",
      "cxd4",
      "Bb4+",
      "Bd2",
      "Bxd2+",
      "Nbxd2",
      "d5",
      "exd5",
      "Nxd5"
    ],
    "why": [
      "Takes the center.",
      "Black claims the center.",
      "Hits e5 and develops.",
      "Defends e5.",
      "Eyes f7.",
      "Black mirrors, eyeing f2.",
      "Prepares d4.",
      "Black develops and hits e4.",
      "The center strike: opens lines.",
      "Black takes and opens the e-file.",
      "Recaptures with a big center and attacks the Bc5.",
      "Check to gain a tempo.",
      "Blocks the check and prepares Nbxd2.",
      "Black trades the bishop.",
      "Recaptures with a developing move.",
      "Black strikes back in the center.",
      "White opens the e-file.",
      "Black recaptures and activates the knight."
    ],
    "idea": "White plays c3 and d4 to take the central space and open lines for the bishops, leading to open play with the initiative.",
    "plans": [
      "Trade the bad pieces and keep the center.",
      "Use the e-file and the isolated d-pawn ideas.",
      "Aim for Qb3 and attack f7."
    ],
    "keyIdeas": [
      "c3 and d4 create a big center.",
      "Be careful with the isolated d-pawn but use activity."
    ],
    "sidelines": [
      {
        "atPly": 7,
        "move": "d6",
        "reply": [
          "d4",
          "exd4",
          "cxd4"
        ],
        "note": "If Black plays ...d6 first, play d4 and recapture on d4 with a pawn."
      }
    ]
  },
  {
    "id": "italian-fried-liver",
    "family": "Italian Game",
    "name": "Italian Game: Fried Liver Attack",
    "color": "white",
    "level": "advanced",
    "tagline": "Sacrifice a knight, hunt the king",
    "moves": [
      "e4",
      "e5",
      "Nf3",
      "Nc6",
      "Bc4",
      "Nf6",
      "Ng5",
      "d5",
      "exd5",
      "Nxd5",
      "Nxf7",
      "Kxf7",
      "Qf3+",
      "Ke6",
      "Nc3",
      "Ncb4",
      "O-O",
      "c6",
      "d4",
      "Qf6",
      "Qd1",
      "Ke7"
    ],
    "why": [
      "Takes the center.",
      "Black claims the center.",
      "Hits e5.",
      "Defends e5.",
      "Eyes f7.",
      "Black hits e4 and develops.",
      "Adds pressure to f7 and prepares tactics.",
      "Black counters in the center to hit the bishop.",
      "Opens the center for the attack.",
      "Black recaptures and puts a knight on d5.",
      "The Fried Liver sacrifice.",
      "Black takes the knight.",
      "Check and the king is dragged out.",
      "The king goes to e6.",
      "Adds attackers and hits the Nd5.",
      "Black threatens the Qf3 line.",
      "Castles: the king is safe, the rook joins the center and the queen stays out of the knights' tricks.",
      "Supports d5 and the king.",
      "Takes the center and opens lines while the Black king is still on e6.",
      "Black attacks the queen and offers a trade.",
      "Steps back, keeps the queens on and keeps the pressure on the king.",
      "The king runs toward safety."
    ],
    "idea": "White sacrifices a knight to drag the Black king into the center, where Black has to find precise moves to survive.",
    "plans": [
      "Develop fast and keep the king exposed.",
      "Castle, then use Nc3, d4 and the open e-file against the king.",
      "If Black defends well, collect the pawn back."
    ],
    "keyIdeas": [
      "Dragging the king out: Nxf7 and Qf3+.",
      "Know the safe Black reply: ...Na5 avoids it."
    ],
    "sidelines": [
      {
        "atPly": 9,
        "move": "Na5",
        "reply": [
          "Bb5+",
          "c6",
          "dxc6"
        ],
        "note": "If Black plays the safe ...Na5, hit with Bb5+ and recapture on c6."
      },
      {
        "atPly": 19,
        "move": "Nxc2",
        "reply": [
          "Rd1",
          "Qf6",
          "Qe2"
        ],
        "note": "If Black grabs the c2 pawn, do not worry about the loose rook: Rd1 keeps the attack on the king in the center. After ...Qf6 step aside with Qe2 instead of trading queens."
      }
    ]
  },
  {
    "id": "ruy-lopez-breyer",
    "family": "Ruy Lopez",
    "name": "Ruy Lopez: Breyer Variation",
    "color": "black",
    "level": "advanced",
    "tagline": "The knight goes back to b8",
    "moves": [
      "e4",
      "e5",
      "Nf3",
      "Nc6",
      "Bb5",
      "a6",
      "Ba4",
      "Nf6",
      "O-O",
      "Be7",
      "Re1",
      "b5",
      "Bb3",
      "d6",
      "c3",
      "O-O",
      "h3",
      "Nb8",
      "d4",
      "Nbd7"
    ],
    "why": [
      "Takes the center.",
      "Black claims the center.",
      "Hits e5.",
      "Defends e5.",
      "Pins the Nc6 against e5.",
      "The Morphy Defense asks the bishop.",
      "Keeps the pin.",
      "Black develops and hits e4.",
      "The king gets safe.",
      "Black prepares castling.",
      "Defends e4.",
      "Gains queenside space.",
      "Keeps the bishop on the diagonal.",
      "Supports e5 and frees the bishop.",
      "Prepares d4.",
      "Black castles.",
      "Stops ...Bg4.",
      "The Breyer: the knight reroutes to d7 to support e5.",
      "Takes the center.",
      "The knight reaches d7 and defends e5 and f6."
    ],
    "idea": "Black reroutes the queenside knight to d7 via b8, strengthening the center and e5 before opening the position.",
    "plans": [
      "Maintain e5 with ...Nbd7 and ...Bb7.",
      "Use ...c5 and ...exd4 to hit the center.",
      "Keep the pawn chain flexible."
    ],
    "keyIdeas": [
      "...Nb8-d7 is the Breyer idea.",
      "Support e5 and play ...Bb7."
    ],
    "sidelines": [
      {
        "atPly": 16,
        "move": "Bc2",
        "reply": [
          "Bb7",
          "d4",
          "Re8"
        ],
        "note": "If White plays Bc2 before h3, develop with ...Bb7 and ...Re8."
      }
    ]
  },
  {
    "id": "ruy-lopez-chigorin",
    "family": "Ruy Lopez",
    "name": "Ruy Lopez: Chigorin Variation",
    "color": "black",
    "level": "advanced",
    "tagline": "Knight to a5 hits the bishop",
    "moves": [
      "e4",
      "e5",
      "Nf3",
      "Nc6",
      "Bb5",
      "a6",
      "Ba4",
      "Nf6",
      "O-O",
      "Be7",
      "Re1",
      "b5",
      "Bb3",
      "d6",
      "c3",
      "O-O",
      "h3",
      "Na5",
      "Bc2",
      "c5",
      "d4",
      "Qc7"
    ],
    "why": [
      "Takes the center.",
      "Black claims the center.",
      "Hits e5.",
      "Defends e5.",
      "Pins the Nc6.",
      "Asks the bishop.",
      "Keeps the pin.",
      "Develops and hits e4.",
      "Castles.",
      "Prepares castling.",
      "Defends e4.",
      "Gains space.",
      "Keeps the bishop alive.",
      "Supports e5.",
      "Prepares d4.",
      "Black castles.",
      "Stops ...Bg4.",
      "The Chigorin: hits the bishop and prepares ...c5.",
      "Retreats to keep the diagonal.",
      "Strikes in the center.",
      "Hits the center.",
      "Defends e5 and c5 and prepares ...Nc6 or ...Bd7."
    ],
    "idea": "Black attacks the bishop with ...Na5 and uses the tempo to hit the center with ...c5.",
    "plans": [
      "Challenge the center with ...c5.",
      "Keep pieces behind the center pawns.",
      "Use ...Nc6 and ...Bd7 to bring the knight back."
    ],
    "keyIdeas": [
      "...Na5 and ...c5: Black's active plan.",
      "Do not rush ...cxd4; keep pawn tension."
    ],
    "sidelines": [
      {
        "atPly": 18,
        "move": "d4",
        "reply": [
          "Nxb3",
          "axb3",
          "exd4"
        ],
        "note": "If White plays d4 at once, take the bishop with ...Nxb3 and then hit d4."
      }
    ]
  },
  {
    "id": "ruy-lopez-open",
    "family": "Ruy Lopez",
    "name": "Ruy Lopez: Open Variation",
    "color": "black",
    "level": "intermediate",
    "tagline": "Grab e4 and open the game",
    "moves": [
      "e4",
      "e5",
      "Nf3",
      "Nc6",
      "Bb5",
      "a6",
      "Ba4",
      "Nf6",
      "O-O",
      "Nxe4",
      "d4",
      "b5",
      "Bb3",
      "d5",
      "dxe5",
      "Be6",
      "Nbd2",
      "Nc5",
      "c3",
      "d4"
    ],
    "why": [
      "Takes the center.",
      "Black claims the center.",
      "Hits e5.",
      "Defends e5.",
      "Pins the Nc6.",
      "Asks the bishop.",
      "Keeps the pin.",
      "Black develops.",
      "The king gets safe.",
      "Black takes the pawn.",
      "Opens the center and hits the e5-pawn.",
      "Black kicks the bishop.",
      "Keeps the bishop.",
      "Black blocks and counters.",
      "Takes the pawn.",
      "Develops and eyes the Bb3.",
      "Brings the knight in.",
      "Hits the Bb3.",
      "Supports Nd4 and the bishop.",
      "Black pushes to gain space."
    ],
    "idea": "Black takes the e4-pawn at once and lets White open the position; piece activity and the d5 pawn compensate for the structure.",
    "plans": [
      "Use ...Be6, ...Nc5 and ...Be7 to cover the weaknesses.",
      "Keep the pieces active.",
      "Watch out for Nd4 and Qe2."
    ],
    "keyIdeas": [
      "Open lines favour the side with better development.",
      "...d5 and ...Be6 are standard."
    ],
    "sidelines": [
      {
        "atPly": 8,
        "move": "d3",
        "reply": [
          "b5",
          "Bb3",
          "Be7"
        ],
        "note": "If White plays the quiet d3 instead of castling, kick the bishop with ...b5 and develop with ...Be7 before castling."
      },
      {
        "atPly": 10,
        "move": "Re1",
        "reply": [
          "Nc5",
          "Bxc6",
          "dxc6",
          "Nxe5",
          "Be7"
        ],
        "note": "Re1 attacks the knight, so retreat it to c5; if White trades on c6 and takes on e5, just develop with ...Be7."
      }
    ]
  },
  {
    "id": "qgd-tartakower",
    "family": "Queen's Gambit",
    "name": "Queen's Gambit Declined: Tartakower Variation",
    "color": "black",
    "level": "advanced",
    "tagline": "...h6 and ...b6 to untangle the bishop",
    "moves": [
      "d4",
      "d5",
      "c4",
      "e6",
      "Nc3",
      "Nf6",
      "Bg5",
      "Be7",
      "e3",
      "O-O",
      "Nf3",
      "h6",
      "Bh4",
      "b6",
      "cxd5",
      "Nxd5",
      "Bxe7",
      "Qxe7",
      "Nxd5",
      "exd5",
      "Rc1",
      "Be6"
    ],
    "why": [
      "White claims the center and opens lines for the queen and the c1-bishop.",
      "Black mirrors and stops e4 for good.",
      "The Queen's Gambit: attacks d5 to win the central tension.",
      "Black declines and keeps d5 firmly defended.",
      "Adds a second attacker on d5 and develops.",
      "Develops and adds a defender to d5.",
      "Pins the Nf6, which is a key defender of d5.",
      "Unpins and prepares castling.",
      "Supports d4 and opens the f1-bishop.",
      "Black's king gets safe before the fight starts.",
      "Develops and guards d4 and e5.",
      "Asks the Bg5 what it wants before ...b6 and ...Bb7.",
      "The bishop keeps the pin.",
      "The Tartakower idea: ...b6 frees the c8-bishop for b7.",
      "Opens the c-file and tries to exploit the pin.",
      "The knight recaptures; with the e7-bishop attacked, the pin no longer matters.",
      "White trades the dark-squared bishops.",
      "The queen recaptures and keeps everything protected.",
      "Trades another of Black's cramped pieces.",
      "The pawn recapture leaves a healthy structure and opens the c8-bishop.",
      "White takes the open file to pressure c7.",
      "The bishop develops to e6, covering c8-h3 and the queenside."
    ],
    "idea": "Black delays ...Nbd7 and plays ...h6 and ...b6 so the c8-bishop reaches b7 or e6 freely; simplifications ease the cramp.",
    "plans": [
      "Trade pieces with ...Nxd5 and ...Bxe7 to relieve the cramp.",
      "Develop the c8-bishop to b7 or e6 now that it is free.",
      "Meet Rc1 with ...c6 and ...Nd7 and keep d5 solid."
    ],
    "keyIdeas": [
      "...h6 and ...b6 untangle the c8-bishop.",
      "Every trade eases Black's cramped position.",
      "Take on d5 with the knight, then the pawn, to keep a healthy structure."
    ],
    "sidelines": [
      {
        "atPly": 6,
        "move": "Nf3",
        "reply": [
          "Be7",
          "Bg5",
          "h6"
        ],
        "note": "If White plays Nf3 before Bg5, develop with ...Be7 and meet Bg5 with ...h6."
      },
      {
        "atPly": 14,
        "move": "Be2",
        "reply": [
          "Bb7",
          "Bxf6",
          "Bxf6"
        ],
        "note": "If White plays Be2 instead of cxd5, simply develop the bishop to b7 and recapture on f6; the c8-bishop is free and the position is solid."
      },
      {
        "atPly": 14,
        "move": "Be2",
        "reply": [
          "Bb7",
          "O-O",
          "Nbd7"
        ],
        "note": "If White castles instead, finish development with ...Nbd7; ...dxc4 or ...Ne4 are ready when you need to untangle."
      },
      {
        "atPly": 20,
        "move": "Bd3",
        "reply": [
          "c5",
          "O-O",
          "Be6"
        ],
        "note": "If White develops the bishop to d3 instead of Rc1, break with ...c5 and bring the bishop to e6 to guard d5."
      }
    ]
  },
  {
    "id": "qgd-cambridge-springs",
    "family": "Queen's Gambit",
    "name": "Queen's Gambit Declined: Cambridge Springs Defense",
    "color": "black",
    "level": "advanced",
    "tagline": "A queen trap with ...Qa5",
    "moves": [
      "d4",
      "d5",
      "c4",
      "e6",
      "Nc3",
      "Nf6",
      "Bg5",
      "Nbd7",
      "e3",
      "c6",
      "Nf3",
      "Qa5",
      "Nd2",
      "Bb4",
      "Qc2",
      "O-O",
      "Be2",
      "e5"
    ],
    "why": [
      "White claims the center.",
      "Black mirrors and stops e4.",
      "The Queen's Gambit attacks d5.",
      "Black declines and supports d5.",
      "Develops and hits d5 a second time.",
      "Develops and defends d5.",
      "Pins the Nf6 against the queen.",
      "Defends the pinned knight with the b8-knight and clears the way for the queen.",
      "Solid: supports d4 and opens the bishop.",
      "Solidifies d5 and gives the queen the a5-square.",
      "Develops and guards d4.",
      "The Cambridge Springs: the queen pins the Nc3 and attacks the Bg5.",
      "Unpins the knight by defending the bishop with the d2-knight.",
      "Pins the Nc3, which now guards d5 and e4 indirectly.",
      "Defends the pinned knight and the bishop on g5 stays protected.",
      "Black castles and takes the king out of the pin tactics.",
      "Develops and prepares castling.",
      "Strikes in the center: the e-pawn pressures d4 and frees Black's pieces."
    ],
    "idea": "Black pins the Nc3 and the Bg5 at once with ...Qa5; White has to untangle with care, and Black gets a good game.",
    "plans": [
      "Use the pins on the c3-knight and g5-bishop to win time.",
      "Break with ...e5 once the king is safe.",
      "Watch tactics with Nxd5 and ...Ne4 if White is careless."
    ],
    "keyIdeas": [
      "...Qa5 pins the Nc3 and hits the Bg5 at once.",
      "After ...Nbd7 the e4 and d5 squares stay under control.",
      "Only take on f6 or d5 when it works tactically."
    ],
    "sidelines": [
      {
        "atPly": 10,
        "move": "cxd5",
        "reply": [
          "exd5",
          "Bd3",
          "Be7"
        ],
        "note": "If White takes on d5 early, recapture with ...exd5 and develop the bishop to e7; the structure is healthy and the Nd7 is ready for ...Nf8."
      }
    ]
  },
  {
    "id": "semi-slav-meran",
    "family": "Slav Defense",
    "name": "Semi-Slav Defense: Meran Variation",
    "color": "black",
    "level": "advanced",
    "tagline": "Take c4 then strike with ...c5",
    "moves": [
      "d4",
      "d5",
      "c4",
      "c6",
      "Nf3",
      "Nf6",
      "Nc3",
      "e6",
      "e3",
      "Nbd7",
      "Bd3",
      "dxc4",
      "Bxc4",
      "b5",
      "Bd3",
      "a6",
      "e4",
      "c5"
    ],
    "why": [
      "White claims the center.",
      "Black mirrors and stops e4.",
      "The Queen's Gambit attacks d5.",
      "The Slav pawn supports d5 and keeps the c8-bishop free for later.",
      "Develops and guards d4.",
      "Develops and defends d5.",
      "Develops and adds pressure to d5.",
      "The Semi-Slav: blocks the bishop for now but gives a rock-solid center.",
      "Opens the c1-bishop and supports d4 and c4.",
      "Develops and keeps ...e5 in view.",
      "Puts the bishop where it attacks c4 and eyes the kingside.",
      "Black wins the pawn now that the bishop has committed.",
      "White recaptures and eyes the f7 and e6 squares.",
      "Gains queenside space and hits the bishop.",
      "Retreats and keeps the bishop on the diagonal.",
      "Defends b5 and prepares ...c5.",
      "White grabs the center, hoping to attack on the kingside.",
      "The Meran break: ...c5 undermines d4 and frees Black's pieces."
    ],
    "idea": "Black accepts a structure with ...dxc4 and ...b5 and then strikes with ...c5 to free the position, accepting some theory.",
    "plans": [
      "Strike with ...c5 and then ...Bb7 to open the game.",
      "Keep the b5-pawn guarded with ...a6.",
      "Place the bishop on b7 to fight against e4."
    ],
    "keyIdeas": [
      "...dxc4, ...b5 and ...c5 is the Meran plan.",
      "The Meran gives Black queenside space for a slightly worse center.",
      "Know the Botvinnik (Bg5) as White's sharper alternative."
    ],
    "sidelines": [
      {
        "atPly": 8,
        "move": "Bg5",
        "reply": [
          "dxc4",
          "e4",
          "b5"
        ],
        "note": "If White plays Bg5 before e3, it is the Botvinnik; take on c4 and play ...b5."
      },
      {
        "atPly": 10,
        "move": "Qc2",
        "reply": [
          "Bd6",
          "Bd3",
          "O-O"
        ],
        "note": "If White plays Qc2, put the bishop on d6 and castle; ...dxc4 and ...e5 come later, and the Meran plan with ...b5 is still available."
      },
      {
        "atPly": 4,
        "move": "Nc3",
        "reply": [
          "Nf6",
          "Nf3",
          "e6"
        ],
        "note": "If White plays Nc3 before Nf3, develop with ...Nf6 and answer Nf3 with ...e6: you reach the Semi-Slav."
      },
      {
        "atPly": 16,
        "move": "O-O",
        "reply": [
          "c5",
          "a4",
          "b4"
        ],
        "note": "If White castles instead of playing e4, strike at once with ...c5; when a4 hits the b5-pawn, push ...b4 and kick the knight."
      }
    ]
  },
  {
    "id": "semi-slav-botvinnik",
    "family": "Slav Defense",
    "name": "Semi-Slav Defense: Botvinnik System",
    "color": "black",
    "level": "advanced",
    "tagline": "A razor-sharp pawn grab",
    "moves": [
      "d4",
      "d5",
      "c4",
      "c6",
      "Nf3",
      "Nf6",
      "Nc3",
      "e6",
      "Bg5",
      "dxc4",
      "e4",
      "b5",
      "e5",
      "h6",
      "Bh4",
      "g5",
      "Nxg5",
      "hxg5",
      "Bxg5",
      "Nbd7",
      "exf6",
      "Bb7"
    ],
    "why": [
      "White claims the center.",
      "Black mirrors and stops e4.",
      "The Queen's Gambit attacks d5.",
      "The Slav pawn supports d5.",
      "Develops and guards d4.",
      "Develops and defends d5.",
      "Develops and pressures d5.",
      "The Semi-Slav: supports d5 and keeps the position solid.",
      "The Botvinnik move: pins the Nf6 before Black can lock the bishop in.",
      "Black grabs the pawn, accepting a fight.",
      "White takes the center and plans e5.",
      "Black protects the extra pawn and gains space.",
      "Pushes to hit the Nf6 and the g5-bishop's blocker.",
      "Black asks the bishop what it wants.",
      "The bishop stays on the diagonal.",
      "Black attacks the bishop and weakens f5/h5.",
      "White sacrifices a knight to open the kingside.",
      "Black takes the knight.",
      "White takes the pawn and attacks g5-d8.",
      "Black develops and covers f6 and e5.",
      "Takes the knight on f6 and opens the h-file and the long diagonal for the attack.",
      "Black develops with an attack on g2 and the long diagonal."
    ],
    "idea": "A razor-sharp theoretical line where both sides sacrifice material; Black's pawn storm comes with attacking chances on the queenside.",
    "plans": [
      "Calculate every move: both sides have sacrificed material.",
      "Use the long diagonal with ...Bb7 and ...Qb6 to hit g2 and b2.",
      "Keep the king safe: the queenside pawn storm is Black's compensation."
    ],
    "keyIdeas": [
      "The Botvinnik is the sharpest Semi-Slav line: know the first ten moves.",
      "The bishop on b7 hits g2 and e4.",
      "Black's extra pawns on c4 and b5 are worth the king's safety risk."
    ],
    "sidelines": [
      {
        "atPly": 8,
        "move": "e3",
        "reply": [
          "Nbd7",
          "Qc2",
          "Bd6"
        ],
        "note": "If White plays quietly with e3, you are in the Meran family: develop with ...Nbd7; against Qc2 play ...Bd6 and castle."
      },
      {
        "atPly": 20,
        "move": "g3",
        "reply": [
          "Bb7",
          "Bg2",
          "Qb6"
        ],
        "note": "If White plays g3 instead of exf6, develop with ...Bb7 and ...Qb6: the queen hits b2 and the bishop hits the long diagonal."
      },
      {
        "atPly": 4,
        "move": "Nc3",
        "reply": [
          "Nf6",
          "Nf3",
          "e6"
        ],
        "note": "If White plays Nc3 before Nf3, develop with ...Nf6 and answer Nf3 with ...e6; Bg5 then leads into the Botvinnik main line."
      }
    ]
  },
  {
    "id": "kid-fianchetto",
    "family": "King's Indian Defense",
    "name": "King's Indian Defense: Fianchetto Variation",
    "color": "white",
    "level": "beginner",
    "tagline": "A positional line without e4",
    "moves": [
      "d4",
      "Nf6",
      "c4",
      "g6",
      "Nc3",
      "Bg7",
      "g3",
      "O-O",
      "Bg2",
      "d6",
      "Nf3",
      "Nbd7",
      "O-O",
      "e5",
      "e4",
      "c6"
    ],
    "why": [
      "White claims the center.",
      "Black develops and stops e4.",
      "White takes more space.",
      "Prepares the fianchetto of the dark bishop.",
      "Develops and hits d5/e4 later.",
      "The bishop eyes the long diagonal toward b2.",
      "White fianchettoes to avoid the sharpest King's Indian lines.",
      "Black castles and gets the king safe.",
      "The bishop eyes b7 and the long diagonal.",
      "Prepares ...e5 and opens the c8-bishop.",
      "Develops and guards d4 and e5.",
      "Frees the d7-square for ...e5 without blocking the bishop.",
      "White castles and keeps all pieces flexible.",
      "Black strikes at the center.",
      "White takes the full center and challenges.",
      "Supports ...Qb6 and ...exd4 ideas."
    ],
    "idea": "White fianchettoes the king's bishop and avoids the sharp main lines, keeping a flexible position with a long-term edge.",
    "plans": [
      "Castle and play e4 at the right time to gain central space.",
      "Use the long diagonal with Bg2 and later Rb1 and b4.",
      "Trade on e5 only if you get a stable edge; otherwise keep the tension."
    ],
    "keyIdeas": [
      "A quiet system with less theory than the Classical.",
      "e4 is the key break; prepare it with Nc3 and Nf3.",
      "Black's ...e5 breaks the center: be ready to trade."
    ],
    "sidelines": [
      {
        "atPly": 9,
        "move": "d5",
        "reply": [
          "cxd5",
          "Nxd5",
          "Bxd5"
        ],
        "note": "If Black plays ...d5 too early, take on d5: after ...Nxd5 the long diagonal is open and Bxd5 wins a piece, because ...Qxd5 runs into Nxd5."
      },
      {
        "atPly": 15,
        "move": "exd4",
        "reply": [
          "Nxd4",
          "Re8",
          "Re1"
        ],
        "note": "If Black takes on d4, recapture with the knight and put the rook on e1. The e4 pawn is solid and the bishop on g2 stays strong."
      },
      {
        "atPly": 11,
        "move": "Nc6",
        "reply": [
          "O-O",
          "e5",
          "d5",
          "Ne7",
          "e4"
        ],
        "note": "If Black plays ...Nc6 and then ...e5, close the center with d5 and follow with e4. This is the standard King's Indian space advantage."
      },
      {
        "atPly": 11,
        "move": "Nc6",
        "reply": [
          "O-O",
          "a6",
          "h3"
        ],
        "note": "If Black plays ...Nc6, castle and meet ...a6 with the quiet h3: you keep the center under control and decide on e4 or b3 later."
      }
    ]
  },
  {
    "id": "kid-four-pawns",
    "family": "King's Indian Defense",
    "name": "King's Indian Defense: Four Pawns Attack",
    "color": "white",
    "level": "intermediate",
    "tagline": "Maximum space, maximum tension",
    "moves": [
      "d4",
      "Nf6",
      "c4",
      "g6",
      "Nc3",
      "Bg7",
      "e4",
      "d6",
      "f4",
      "O-O",
      "Nf3",
      "c5",
      "d5",
      "e6"
    ],
    "why": [
      "White claims the center.",
      "Black develops and stops e4.",
      "White takes more space.",
      "Prepares the fianchetto.",
      "Develops and watches d5.",
      "The bishop eyes the long diagonal.",
      "White builds a big pawn center.",
      "Black prepares ...e5 or ...c5.",
      "The Four Pawns Attack: White grabs the maximum center.",
      "Black castles and gets the king safe.",
      "Develops and guards e5 and d4.",
      "Black strikes at d4 before White's pawns roll.",
      "White gains space and cramps Black.",
      "Black opens the position by trading on d5."
    ],
    "idea": "White builds a huge pawn center with e4, f4, d4 and c4 and hopes to roll it forward; Black attacks it at once with ...c5 and ...e6.",
    "plans": [
      "Develop with Be2 and O-O, then push e5 when it is safe.",
      "Keep f4/e4 protected: they are targets.",
      "Attack Black's king on the kingside after e5."
    ],
    "keyIdeas": [
      "The huge center is also a target: Black hits it at once.",
      "...c5 and ...e6 are Black's counter-strikes.",
      "Be careful not to overextend your pawns."
    ],
    "sidelines": [
      {
        "atPly": 9,
        "move": "c5",
        "reply": [
          "d5",
          "O-O",
          "Nf3"
        ],
        "note": "If Black plays ...c5 before castling, gain space with d5 and develop."
      }
    ]
  },
  {
    "id": "kid-averbakh",
    "family": "King's Indian Defense",
    "name": "King's Indian Defense: Averbakh Variation",
    "color": "white",
    "level": "intermediate",
    "tagline": "Bg5 pins and eyes the center",
    "moves": [
      "d4",
      "Nf6",
      "c4",
      "g6",
      "Nc3",
      "Bg7",
      "e4",
      "d6",
      "Be2",
      "O-O",
      "Bg5",
      "c5",
      "d5",
      "e6",
      "Qd2",
      "exd5",
      "exd5",
      "Re8"
    ],
    "why": [
      "White claims the center.",
      "Black develops and stops e4.",
      "White takes more space.",
      "Prepares the fianchetto.",
      "Develops and watches d5.",
      "The bishop eyes the long diagonal.",
      "White builds a center.",
      "Black prepares ...e5.",
      "A solid developing move before Bg5.",
      "Black castles and gets the king safe.",
      "The Averbakh: pins the Nf6 and attacks the d6-pawn's defenders.",
      "Black challenges the center at once.",
      "White gains space and closes the long diagonal.",
      "Black opens the e-file to hit e4/d5.",
      "Develops the queen and protects the Bg5.",
      "Black takes the pawn.",
      "White recaptures and keeps the space advantage.",
      "Black takes the e-file and eyes e2."
    ],
    "idea": "White develops the bishop to g5 and aims for a space advantage, often leading to a Benoni-like structure.",
    "plans": [
      "Use the space edge and aim for a Benoni-style position.",
      "Develop Nf3 and castle long with Qd2.",
      "Bring the bishop to f4 or h6 to hit d6."
    ],
    "keyIdeas": [
      "Bg5 pins the knight and keeps ...e5 under control.",
      "After d5 you reach a Benoni structure with the bishop on g5.",
      "Black's counterplay: ...exd5, ...Re8 and ...Nbd7."
    ],
    "sidelines": [
      {
        "atPly": 9,
        "move": "e5",
        "reply": [
          "d5",
          "a5",
          "Bg5"
        ],
        "note": "If Black plays ...e5 before castling, close the center with d5; after ...a5 pin the knight with Bg5 and keep ...Nd7 and ...f5 under control."
      },
      {
        "atPly": 13,
        "move": "h6",
        "reply": [
          "Bf4",
          "e6",
          "dxe6"
        ],
        "note": "If Black asks the bishop with ...h6, step back to f4 (it still eyes d6) and open the center with dxe6 after ...e6."
      },
      {
        "atPly": 9,
        "move": "e5",
        "reply": [
          "d5",
          "O-O",
          "Bg5"
        ],
        "note": "If Black castles after ...e5, keep the center closed and pin the f6-knight with Bg5."
      }
    ]
  },
  {
    "id": "grunfeld-fianchetto",
    "family": "Grunfeld Defense",
    "name": "Grunfeld Defense: Fianchetto Variation",
    "color": "white",
    "level": "beginner",
    "tagline": "A quiet, solid system",
    "moves": [
      "d4",
      "Nf6",
      "c4",
      "g6",
      "g3",
      "Bg7",
      "Bg2",
      "d5",
      "cxd5",
      "Nxd5",
      "Nf3",
      "O-O",
      "O-O",
      "Nb6",
      "Nc3",
      "Nc6"
    ],
    "why": [
      "White claims the center.",
      "Black develops and stops e4.",
      "White takes more space.",
      "Prepares the dark-squared bishop's fianchetto.",
      "The Fianchetto Variation avoids the sharp Nc3 lines.",
      "Black's bishop eyes the long diagonal.",
      "The bishop eyes d5 and b7.",
      "The Grunfeld break: Black hits the center immediately.",
      "White opens the center and removes the pawn.",
      "Black recaptures and puts the knight on d5.",
      "Develops and defends d4.",
      "Black castles and gets the king safe.",
      "White castles and completes development.",
      "Moves the knight to attack c4 and keep the center flexible.",
      "Develops and hits d5.",
      "Black hits d4 and develops."
    ],
    "idea": "White avoids sharp lines by fianchettoing; the plan is a long-term initiative on the long diagonal.",
    "plans": [
      "Pressure d5 and the long diagonal with Bg2.",
      "Build a center with Nc3 and e4 when ready.",
      "Use the pawn on c4 as a lever against Black's queenside."
    ],
    "keyIdeas": [
      "A calm system without lots of theory.",
      "Black's counterplay is ...c5 and ...Nc6 against d4.",
      "Keep d4 protected and use the light-squared bishop."
    ],
    "sidelines": [
      {
        "atPly": 7,
        "move": "d6",
        "reply": [
          "Nf3",
          "O-O",
          "O-O"
        ],
        "note": "If Black plays ...d6 instead of ...d5, develop with Nf3 and castle."
      },
      {
        "atPly": 7,
        "move": "O-O",
        "reply": [
          "Nc3",
          "d6",
          "Nf3"
        ],
        "note": "If Black castles first, develop with Nc3 and Nf3: you reach a King's Indian Fianchetto setup where you keep a flexible center."
      },
      {
        "atPly": 11,
        "move": "Nb6",
        "reply": [
          "Nc3",
          "Nc6",
          "e3"
        ],
        "note": "If Black retreats the knight at once, develop with Nc3 and support d4 with e3; the knight on b6 hits c4 but White keeps d4 solid and castles next."
      }
    ]
  },
  {
    "id": "grunfeld-bf4",
    "family": "Grunfeld Defense",
    "name": "Grunfeld Defense: Bf4 Variation",
    "color": "white",
    "level": "intermediate",
    "tagline": "Develop first, ask questions later",
    "moves": [
      "d4",
      "Nf6",
      "c4",
      "g6",
      "Nc3",
      "d5",
      "Bf4",
      "Bg7",
      "e3",
      "O-O",
      "Rc1",
      "c5",
      "dxc5",
      "Qa5"
    ],
    "why": [
      "White claims the center.",
      "Black develops and stops e4.",
      "White takes more space.",
      "Prepares the fianchetto.",
      "Develops and hits d5 later.",
      "The Grunfeld break hits c4 and the center at once.",
      "The Bf4 system: develops while guarding e5/e4 and eyeing c7.",
      "Black's bishop eyes b2 and d4.",
      "Supports d4 and the bishop and opens the f1-bishop.",
      "Black castles to be safe.",
      "The rook eyes the c-file before Black's ...c5.",
      "Black breaks in the center.",
      "White takes the pawn and opens the d-file.",
      "Black attacks c5 and c3 and prepares ...Ne4."
    ],
    "idea": "White develops the bishop before e3 and keeps solid control of the center, avoiding the main theory.",
    "plans": [
      "Develop with Nf3, Be2 and castle, keeping d4 solid.",
      "Use the c-file with Rc1 and pressure on c5.",
      "Avoid Black's ...Nh5 tricks against the bishop."
    ],
    "keyIdeas": [
      "Bf4 develops without allowing the sharp Exchange lines.",
      "d4 and e3 form a solid center.",
      "Be ready for ...c5 and ...Qa5 counterplay."
    ],
    "sidelines": [
      {
        "atPly": 5,
        "move": "d6",
        "reply": [
          "e4",
          "Bg7",
          "Nf3"
        ],
        "note": "If Black plays ...d6 instead of ...d5, take the full center with e4."
      },
      {
        "atPly": 11,
        "move": "Be6",
        "reply": [
          "c5",
          "c6",
          "Nf3"
        ],
        "note": "If Black adds pressure on c4 with ...Be6, gain space with c5: the pawn cannot be attacked easily and Black's bishop and pawn chain are cramped."
      },
      {
        "atPly": 13,
        "move": "Be6",
        "reply": [
          "Nf3",
          "Nc6",
          "Be2"
        ],
        "note": "If Black develops the bishop instead of ...Qa5, finish development with Nf3 and Be2; you keep the extra pawn on c5 under control."
      }
    ]
  },
  {
    "id": "nimzo-samisch",
    "family": "Nimzo-Indian Defense",
    "name": "Nimzo-Indian Defense: Samisch Variation",
    "color": "white",
    "level": "intermediate",
    "tagline": "Take the bishop pair and the center",
    "moves": [
      "d4",
      "Nf6",
      "c4",
      "e6",
      "Nc3",
      "Bb4",
      "a3",
      "Bxc3+",
      "bxc3",
      "c5",
      "e3",
      "Nc6",
      "Bd3",
      "O-O",
      "Ne2",
      "b6",
      "e4",
      "Ne8"
    ],
    "why": [
      "White claims the center.",
      "Black develops and stops e4.",
      "White takes more space.",
      "Prepares ...Bb4 and keeps the center flexible.",
      "Develops and controls e4.",
      "The Nimzo pin: the Nc3 cannot support e4.",
      "The Samisch: asks the bishop to trade immediately.",
      "Black takes the knight and damages White's structure.",
      "Recaptures with the pawn and keeps the center.",
      "Black hits d4.",
      "Supports d4 and opens the f1-bishop.",
      "Develops and pressures d4.",
      "Develops and eyes the kingside.",
      "Black castles.",
      "Develops the g1-knight to e2 and keeps f3 ready.",
      "Prepares ...Ba6 to attack c4.",
      "White takes the full center.",
      "Black retreats the knight to prepare ...f5."
    ],
    "idea": "White accepts doubled c-pawns to get the bishop pair and a big center; Black attacks the weak c-pawns.",
    "plans": [
      "Push f3 and e4 to build a big center, then attack the king.",
      "Keep the c4-pawn guarded against ...Ba6.",
      "Use the bishop pair when the position opens."
    ],
    "keyIdeas": [
      "The doubled c-pawns buy the bishop pair and a big center.",
      "Black attacks c3/c4 with ...Na5 and ...Ba6.",
      "Open the center with e4 and f3 only when ready."
    ],
    "sidelines": [
      {
        "atPly": 7,
        "move": "Be7",
        "reply": [
          "e4",
          "d5",
          "e5"
        ],
        "note": "If Black retreats the bishop with ...Be7, take the center with e4."
      }
    ]
  },
  {
    "id": "nimzo-leningrad",
    "family": "Nimzo-Indian Defense",
    "name": "Nimzo-Indian Defense: Leningrad Variation",
    "color": "white",
    "level": "advanced",
    "tagline": "Bg5 pins and complicates",
    "moves": [
      "d4",
      "Nf6",
      "c4",
      "e6",
      "Nc3",
      "Bb4",
      "Bg5",
      "h6",
      "Bh4",
      "c5",
      "d5",
      "d6",
      "e3",
      "Bxc3+",
      "bxc3",
      "e5",
      "Qc2",
      "Qe7",
      "Nf3",
      "Nbd7"
    ],
    "why": [
      "White claims the center.",
      "Black develops and stops e4.",
      "White takes more space.",
      "Prepares ...Bb4.",
      "Develops and controls e4.",
      "The Nimzo pin on the c3-knight.",
      "The Leningrad: pins the Nf6 and prevents ...d5 structures.",
      "Asks the bishop what it wants.",
      "Keeps the pin.",
      "Hits d4 and gets space.",
      "Gains space and closes the long diagonal.",
      "Supports e5/c5 and unblocks the c8-bishop.",
      "Supports d4 and the center.",
      "Black gives up the bishop to double White's c-pawns.",
      "Recaptures toward the center and keeps the bishop pair.",
      "Black closes the center and wants a stable pawn chain.",
      "Guards c4 and prepares e4 or f3.",
      "The queen eyes the bishop on h4 and the c5-pawn.",
      "Develops and blocks the queen's way to the e4-square.",
      "Black develops the last minor piece and prepares ...g5."
    ],
    "idea": "White pins the knight and gains space; Black takes on c3 to double the pawns, and White gets the bishop pair and a solid center in return.",
    "plans": [
      "Develop Nf3 and Qc2 and keep the bishop pair; the structure is closed, so the bishops get strong later.",
      "Use the d5/e3 pawn chain and prepare e4 or f3 followed by Bd3.",
      "Watch the ...g5 break against the bishop on h4 and the weak c3 and c4 pawns."
    ],
    "keyIdeas": [
      "Bg5 pins and forces matters; ...h6 and ...c5 reply.",
      "After ...Bxc3+ bxc3 the bishop pair is worth the doubled pawns.",
      "White's space edge needs care: the king must stay safe."
    ],
    "sidelines": [
      {
        "atPly": 13,
        "move": "exd5",
        "reply": [
          "cxd5",
          "Nbd7",
          "Bd3"
        ],
        "note": "If Black takes on d5 first, recapture with the c-pawn and develop the bishop to d3."
      },
      {
        "atPly": 9,
        "move": "g5",
        "reply": [
          "Bg3",
          "Ne4",
          "Qc2"
        ],
        "note": "If Black plays ...g5, retreat the bishop to g3. After ...Ne4 hit the knight with Qc2, which also keeps c3 covered."
      },
      {
        "atPly": 9,
        "move": "d6",
        "reply": [
          "e3",
          "Nbd7",
          "Nf3"
        ],
        "note": "If Black plays ...d6 before ...c5 is settled, develop with e3 and Nf3."
      }
    ]
  },
  {
    "id": "qid-fianchetto",
    "family": "Queen's Indian Defense",
    "name": "Queen's Indian Defense: Fianchetto Variation",
    "color": "black",
    "level": "intermediate",
    "tagline": "Control e4 with the bishop",
    "moves": [
      "d4",
      "Nf6",
      "c4",
      "e6",
      "Nf3",
      "b6",
      "g3",
      "Bb7",
      "Bg2",
      "Be7",
      "O-O",
      "O-O",
      "Nc3",
      "Ne4",
      "Qc2",
      "Nxc3",
      "Qxc3",
      "c5"
    ],
    "why": [
      "White claims the center.",
      "Black develops and stops e4.",
      "White takes more space.",
      "Prepares ...Bb4 or ...d5 without blocking the bishop.",
      "Develops and controls e5.",
      "The Queen's Indian: prepares the b7 bishop.",
      "The fianchetto: prepares Bg2 and a strong long diagonal.",
      "The bishop eyes the long diagonal and controls e4.",
      "The bishop eyes b7 and d5.",
      "Develops and prepares castling.",
      "The king gets safe.",
      "Black castles.",
      "Develops and prepares e4.",
      "Black stops e4 and trades pieces.",
      "Hits the knight and prepares to recapture.",
      "Black trades off a knight to ease the cramp.",
      "White recaptures with the queen and eyes g7.",
      "Black hits d4 and fights for the center."
    ],
    "idea": "Black controls e4 with ...Bb7 and ...Ne4 without committing a pawn to d5; the structure stays flexible.",
    "plans": [
      "Control e4 with ...Bb7 and ...Ne4 and trade White's pieces.",
      "Strike with ...c5 or ...d5 at the right moment.",
      "Keep the king safe against the Bg2."
    ],
    "keyIdeas": [
      "The bishop on b7 and the knight on e4 control the center.",
      "Trades relieve Black's slight cramp.",
      "...c5 is Black's main way to fight d4."
    ],
    "sidelines": [
      {
        "atPly": 6,
        "move": "Nc3",
        "reply": [
          "Bb7",
          "e3",
          "d5"
        ],
        "note": "If White plays Nc3 instead of g3, still develop ...Bb7; after e3 take the center with ...d5 and finish with ...Be7 and castling."
      },
      {
        "atPly": 8,
        "move": "Nc3",
        "reply": [
          "Bb4",
          "Bg2",
          "O-O"
        ],
        "note": "If White plays Nc3 before Bg2, pin with ...Bb4 and castle."
      },
      {
        "atPly": 14,
        "move": "Bd2",
        "reply": [
          "f5",
          "Qc2",
          "Bf6"
        ],
        "note": "If White plays Bd2 to challenge the knight, support it with ...f5 and answer Qc2 with ...Bf6."
      }
    ]
  },
  {
    "id": "qid-petrosian",
    "family": "Queen's Indian Defense",
    "name": "Queen's Indian Defense: Petrosian System",
    "color": "white",
    "level": "intermediate",
    "tagline": "a3 stops ...Bb4",
    "moves": [
      "d4",
      "Nf6",
      "c4",
      "e6",
      "Nf3",
      "b6",
      "a3",
      "Bb7",
      "Nc3",
      "d5",
      "cxd5",
      "Nxd5",
      "Qc2",
      "Nxc3",
      "bxc3",
      "Be7",
      "e4",
      "O-O"
    ],
    "why": [
      "White claims the center.",
      "Black develops and stops e4.",
      "White takes more space.",
      "Prepares ...Bb4 or ...d5.",
      "Develops and controls e5.",
      "The Queen's Indian: prepares the b7 bishop.",
      "The Petrosian move: a3 stops ...Bb4 pins.",
      "The bishop eyes the long diagonal and e4.",
      "Develops and controls e4.",
      "Black strikes in the center.",
      "White opens the position and removes the d5-pawn.",
      "Black recaptures and keeps the center under control.",
      "The queen hits d5 and prepares e4.",
      "Black trades knights to relieve the cramp.",
      "White recaptures and gets the center.",
      "Black develops and prepares castling.",
      "White takes the center with a big pawn pair.",
      "Black castles."
    ],
    "idea": "White plays a3 so Black can't pin, and then usually builds a big center with Nc3 and e4.",
    "plans": [
      "Build e4 and push the center with d5.",
      "Use the space and the bishop pair.",
      "Meet ...c5 with d5."
    ],
    "keyIdeas": [
      "a3 stops the pin and prepares Nc3 and e4.",
      "White gets a big center, Black counters with ...c5.",
      "Trade the d5-knight to reduce White's central power."
    ],
    "sidelines": [
      {
        "atPly": 7,
        "move": "Ba6",
        "reply": [
          "Qc2",
          "Bb7",
          "Nc3"
        ],
        "note": "If Black plays ...Ba6, develop with Qc2 and Nc3."
      },
      {
        "atPly": 5,
        "move": "d5",
        "reply": [
          "Nc3",
          "Be7",
          "Bg5"
        ],
        "note": "If Black plays ...d5 at once, you are in a Queen's Gambit: develop with Nc3 and Bg5 and pin the knight."
      }
    ]
  },
  {
    "id": "benoni-modern",
    "family": "Benoni Defense",
    "name": "Benoni Defense: Modern Variation",
    "color": "black",
    "level": "advanced",
    "tagline": "Dynamic play against a big center",
    "moves": [
      "d4",
      "Nf6",
      "c4",
      "c5",
      "d5",
      "e6",
      "Nc3",
      "exd5",
      "cxd5",
      "d6",
      "e4",
      "g6",
      "Nf3",
      "Bg7",
      "Be2",
      "O-O",
      "O-O",
      "Re8"
    ],
    "why": [
      "White claims the center.",
      "Black develops and stops e4.",
      "White takes more space.",
      "Black hits d4 and prepares ...e6 or ...d6.",
      "White gains space and closes the long diagonal.",
      "Black opens the e-file and challenges d5.",
      "Develops and defends d5.",
      "Black takes on d5 to open the e-file.",
      "White recaptures and gets a protected passed pawn.",
      "Black solidifies and opens the c8-bishop.",
      "White takes the full center.",
      "Black prepares the Bg7 for pressure on d4/e5.",
      "Develops and controls e5.",
      "The bishop eyes the long diagonal and b2.",
      "White prepares castling.",
      "Black castles.",
      "The king gets safe.",
      "Black hits e4 and prepares ...Nbd7."
    ],
    "idea": "Black accepts a space disadvantage for play on the queenside and pressure on e4 and the long diagonal.",
    "plans": [
      "Use the queenside majority with ...a6 and ...b5.",
      "Put pressure on e4 with ...Re8 and ...Nbd7.",
      "Keep the g7 bishop active for ...Nxe4 ideas."
    ],
    "keyIdeas": [
      "White has the center, Black has counterplay on the queenside.",
      "The e5-break (e4-e5) is White's main weapon: prevent it.",
      "...Re8 and ...Nbd7 are typical Black moves."
    ],
    "sidelines": [
      {
        "atPly": 10,
        "move": "g3",
        "reply": [
          "g6",
          "Bg2",
          "Bg7"
        ],
        "note": "If White fianchettoes with g3, develop with ...g6 and ...Bg7."
      },
      {
        "atPly": 12,
        "move": "f4",
        "reply": [
          "Bg7",
          "Bb5+",
          "Nfd7",
          "a4"
        ],
        "note": "Against the Taimanov attack f4, develop with ...Bg7 and answer Bb5+ with ...Nfd7; White's big center is a target for ...Qh4+ and ...c4 ideas."
      },
      {
        "atPly": 12,
        "move": "f4",
        "reply": [
          "Bg7",
          "Nf3",
          "O-O",
          "Be2",
          "Re8"
        ],
        "note": "If White develops the knight, castle and put the rook on e8 to pressure e4; ...Nbd7 follows."
      }
    ]
  },
  {
    "id": "benoni-benko",
    "family": "Benoni Defense",
    "name": "Benoni Defense: Benko Gambit",
    "color": "black",
    "level": "advanced",
    "tagline": "Pawn for queenside pressure",
    "moves": [
      "d4",
      "Nf6",
      "c4",
      "c5",
      "d5",
      "b5",
      "cxb5",
      "a6",
      "bxa6",
      "Bxa6",
      "Nc3",
      "d6",
      "e4",
      "Bxf1",
      "Kxf1",
      "g6",
      "g3",
      "Bg7"
    ],
    "why": [
      "White claims the center.",
      "Black develops and stops e4.",
      "White takes more space.",
      "Black hits d4.",
      "White gains space.",
      "The Benko: Black gambits a pawn for queenside pressure.",
      "White takes the pawn.",
      "Black opens the a-file.",
      "White captures again to keep the extra pawn.",
      "Black develops the bishop and hits f1.",
      "Develops and guards e4.",
      "Black supports e5 and the center.",
      "White takes the center.",
      "Black trades off the light-squared bishop.",
      "White recaptures and loses castling rights.",
      "Black prepares the fianchetto.",
      "White prepares Kg2 and the king gets safe.",
      "Black develops the bishop to the long diagonal."
    ],
    "idea": "Black sacrifices a pawn for open files and long-term pressure on the queenside; the king on f1 is a lasting weakness for White.",
    "plans": [
      "Use the a- and b-files with ...Rb8 and ...Qa5.",
      "Put the knight on d7 and the bishop on g7 to hit b2.",
      "Keep pressure until White's pieces are tied down."
    ],
    "keyIdeas": [
      "A pawn for long-term queenside pressure.",
      "White's king on f1 is a lasting weakness.",
      "Keep the pieces active; the compensation is lasting."
    ],
    "sidelines": [
      {
        "atPly": 8,
        "move": "e3",
        "reply": [
          "axb5",
          "Bxb5",
          "Qa5+"
        ],
        "note": "If White declines with e3, take back on b5 and check with ...Qa5+: the queen wins time and takes the bishop pair away."
      },
      {
        "atPly": 12,
        "move": "Nf3",
        "reply": [
          "g6",
          "g3",
          "Bg7"
        ],
        "note": "If White plays Nf3 instead of e4, fianchetto with ...g6 and ...Bg7: the bishop on a6 keeps White from castling."
      },
      {
        "atPly": 16,
        "move": "Nf3",
        "reply": [
          "Bg7",
          "g3",
          "O-O"
        ],
        "note": "If White develops the knight instead of g3, finish with ...Bg7 and castle; the king on f1 stays a weakness."
      }
    ]
  },
  {
    "id": "catalan-open",
    "family": "Catalan Opening",
    "name": "Catalan Opening: Open Variation",
    "color": "white",
    "level": "intermediate",
    "tagline": "Win back the pawn with pressure",
    "moves": [
      "d4",
      "Nf6",
      "c4",
      "e6",
      "g3",
      "d5",
      "Bg2",
      "dxc4",
      "Nf3",
      "a6",
      "O-O",
      "Nc6",
      "e3",
      "Bd7",
      "Qe2",
      "b5",
      "b3",
      "cxb3",
      "axb3",
      "Be7"
    ],
    "why": [
      "White claims the center.",
      "Black develops and stops e4.",
      "White takes more space.",
      "Prepares ...d5.",
      "The Catalan: the fianchetto bishop aims at d5 and b7.",
      "Black claims the center.",
      "The bishop puts pressure on d5.",
      "Black accepts the pawn to open the c-file.",
      "Develops and prepares castling.",
      "Black prepares ...b5 to hold the pawn.",
      "The king gets safe.",
      "Black develops and eyes d4.",
      "Opens the c1-bishop and prepares to win back c4.",
      "Black develops the bishop and prepares ...Rb8 or ...b5.",
      "The queen eyes c4 and prepares Rd1.",
      "Black holds the pawn and gains queenside space.",
      "Attacks the pawn on c4 from the side and opens the a-file and the long diagonal.",
      "Black takes the pawn to keep the extra pawn for now.",
      "White recaptures and keeps open lines against the b5-pawn.",
      "Black develops the bishop and prepares to castle."
    ],
    "idea": "White wins back the c4-pawn or gets lasting pressure on the queenside, and uses the Bg2 on the long diagonal.",
    "plans": [
      "Regain the c4-pawn and keep the Bg2 aimed at b7.",
      "Use Rd1, Bb2 and Nc3 to pressure d5/d-file and b5.",
      "Aim for a long-term edge on the queenside.",
    ],
    "keyIdeas": [
      "The Bg2 is the key piece in the Catalan.",
      "Regaining c4 is almost automatic: do not rush.",
      "Black can hold the pawn with ...b5 but it weakens the queenside."
    ],
    "sidelines": [
      {
        "atPly": 7,
        "move": "Be7",
        "reply": [
          "Nf3",
          "O-O",
          "O-O"
        ],
        "note": "If Black delays ...dxc4, develop with Nf3 and castle."
      },
      {
        "atPly": 9,
        "move": "Be7",
        "reply": [
          "O-O",
          "O-O",
          "Qc2"
        ],
        "note": "If Black develops the bishop first, castle and play Qc2 to win back c4; the queen eyes c4 and b7."
      }
    ]
  },
  {
    "id": "london-vs-qb6",
    "family": "London System",
    "name": "London System: vs ...c5 and ...Qb6",
    "color": "white",
    "level": "beginner",
    "tagline": "Meet ...Qb6 by trading queens",
    "moves": [
      "d4",
      "d5",
      "Bf4",
      "c5",
      "e3",
      "Nc6",
      "c3",
      "Qb6",
      "Qb3",
      "c4",
      "Qxb6",
      "axb6",
      "Nd2",
      "e6"
    ],
    "why": [
      "White claims the center.",
      "Black mirrors and stops e4.",
      "The London bishop develops outside the pawn chain.",
      "Black hits d4.",
      "Supports d4 and prepares Bd3.",
      "Black hits d4 again.",
      "Solidifies d4.",
      "The queen eyes b2.",
      "Offers a queen trade and defends b2.",
      "Black gains queenside space.",
      "Trades queens to get a solid structure.",
      "Black recaptures and opens the a-file.",
      "Develops and supports e4.",
      "Black solidifies and opens the bishop."
    ],
    "idea": "Against the aggressive ...Qb6, you can trade queens with Qb3 and have a solid, comfortable game.",
    "plans": [
      "Develop Nd2, Ngf3 and Bd3 and keep a solid structure.",
      "Aim for e4 once the queens are off.",
      "Use the open a-file after axb6 with Black's weakness on b6."
    ],
    "keyIdeas": [
      "Qb3 neutralizes ...Qb6.",
      "After ...c4 the pawn becomes a target.",
      "The doubled b-pawns hurt Black's structure."
    ],
    "sidelines": [
      {
        "atPly": 13,
        "move": "b5",
        "reply": [
          "a3"
        ],
        "note": "If Black pushes ...b5, play a3 so that Black cannot gain more space with ...b4; then bring the knights out."
      },
      {
        "atPly": 3,
        "move": "Nf6",
        "reply": [
          "Nf3",
          "c5",
          "e3",
          "Nc6"
        ],
        "note": "If Black plays ...Nf6, continue with Nf3 and e3; against ...c5 the setup is the same as in the main line."
      }
    ]
  },
  {
    "id": "london-vs-qid",
    "family": "London System",
    "name": "London System: vs ...e6 and ...b6",
    "color": "white",
    "level": "beginner",
    "tagline": "Solid against the Queen's Indian setup",
    "moves": [
      "d4",
      "Nf6",
      "Nf3",
      "e6",
      "Bf4",
      "b6",
      "e3",
      "Bb7",
      "h3",
      "Be7",
      "Nbd2",
      "O-O",
      "Bd3",
      "c5",
      "c3",
      "d6",
      "O-O",
      "Nbd7"
    ],
    "why": [
      "White claims the center.",
      "Black develops and stops e4.",
      "Develops and controls e5.",
      "Black prepares ...d5 or ...b6.",
      "The London bishop develops outside the pawn chain.",
      "Black prepares the fianchetto.",
      "Supports d4 and the bishop.",
      "The bishop eyes the long diagonal.",
      "Gives the bishop a retreat on h2.",
      "Black develops and prepares castling.",
      "Develops the knight and supports e4.",
      "Black castles.",
      "Develops the bishop and eyes h7.",
      "Black strikes at d4 and uses the long diagonal.",
      "Supports d4 and keeps the pawn chain.",
      "Black supports the center and the knight's route to e5.",
      "White castles and the king is safe.",
      "Black develops the knight to d7.",
    ],
    "idea": "Against ...b6, you play the same London setup with h3 to keep the bishop safe.",
    "plans": [
      "Develop Bd3, Nbd2 and castle, then aim for Ne5 and f4.",
      "Keep the bishop safe with h3.",
      "Use the e5 square with the knight."
    ],
    "keyIdeas": [
      "h3 keeps the bishop on the diagonal.",
      "The same setup works against many setups.",
      "Ne5 is the key square."
    ],
    "sidelines": [
      {
        "atPly": 5,
        "move": "c5",
        "reply": [
          "e3",
          "Nc6",
          "Nbd2"
        ],
        "note": "If Black plays ...c5, continue with e3 and Nbd2."
      },
      {
        "atPly": 5,
        "move": "d5",
        "reply": [
          "e3",
          "c5",
          "c3",
          "Nc6",
          "Nbd2"
        ],
        "note": "If Black plays ...d5, build the normal London pyramid with e3, c3 and Nbd2; the bishop on f4 stays outside the chain."
      }
    ]
  },
  {
    "id": "english-four-knights",
    "family": "English Opening",
    "name": "English Opening: Four Knights Variation",
    "color": "white",
    "level": "beginner",
    "tagline": "A reversed Sicilian with an extra tempo",
    "moves": [
      "c4",
      "e5",
      "Nc3",
      "Nf6",
      "Nf3",
      "Nc6",
      "g3",
      "d5",
      "cxd5",
      "Nxd5",
      "Bg2",
      "Nb6",
      "O-O",
      "Be7",
      "d3",
      "O-O"
    ],
    "why": [
      "White claims the center from the flank.",
      "Black takes the center.",
      "Develops and controls d5 and e4.",
      "Black develops and eyes e4.",
      "Develops and controls e5.",
      "Black develops and eyes d4.",
      "Prepares the fianchetto and controls d5.",
      "Black strikes at c4.",
      "White opens the center and the position.",
      "Black recaptures and activates the knight.",
      "The bishop eyes d5 and the long diagonal.",
      "The knight retreats to avoid exchanges.",
      "White castles.",
      "Black develops and prepares castling.",
      "Supports e4 and prepares Be3.",
      "Black castles."
    ],
    "idea": "A mirror of the Sicilian with colors reversed; White has an extra tempo and a smooth fianchetto.",
    "plans": [
      "Fianchetto the bishop and play for an edge with Nd2 and e4.",
      "Use the open c-file and queenside pawn majority.",
      "Aim for a reversed Sicilian where White is a tempo up."
    ],
    "keyIdeas": [
      "A reversed Sicilian with an extra tempo.",
      "...d5 is Black's main fight for the center.",
      "Be careful with ...Bb4 pins."
    ],
    "sidelines": [
      {
        "atPly": 7,
        "move": "Bb4",
        "reply": [
          "Bg2",
          "O-O",
          "O-O"
        ],
        "note": "If Black pins with ...Bb4, castle quickly with Bg2 and O-O."
      },
      {
        "atPly": 1,
        "move": "Nf6",
        "reply": [
          "Nc3",
          "g6",
          "e4"
        ],
        "note": "If Black plays 1...Nf6, develop with Nc3 and, after ...g6, take the full center with e4 and d4; ...e5 leads to the Four Knights."
      }
    ]
  },
  {
    "id": "english-botvinnik",
    "family": "English Opening",
    "name": "English Opening: Botvinnik System",
    "color": "white",
    "level": "intermediate",
    "tagline": "Pawns on c4 and e4 clamp d5",
    "moves": [
      "c4",
      "e5",
      "Nc3",
      "Nc6",
      "g3",
      "g6",
      "Bg2",
      "Bg7",
      "e4",
      "d6",
      "Nge2",
      "Nge7",
      "O-O",
      "O-O",
      "d3",
      "Be6"
    ],
    "why": [
      "White claims the center from the flank.",
      "Black takes the center.",
      "Develops and controls d5.",
      "Black develops and eyes d4.",
      "Prepares the fianchetto.",
      "Black fianchettoes.",
      "The bishop eyes the long diagonal and c6.",
      "Black's bishop eyes b2.",
      "The Botvinnik system: pawns on c4 and e4 clamp d5.",
      "Black solidifies and guards e5.",
      "Develops and supports f4.",
      "Black develops and supports d5.",
      "White castles.",
      "Black castles.",
      "Supports e4.",
      "Black develops and eyes the knights."
    ],
    "idea": "White builds a c4, e4 structure to clamp d5 and plays on the queenside with b4 and f4.",
    "plans": [
      "Play f4 and Nd5 for kingside space.",
      "Use the clamp on d5 and play b4.",
      "Keep the center closed and avoid early d4."
    ],
    "keyIdeas": [
      "The c4 and e4 pawns clamp d5.",
      "f4 is the key break.",
      "Black counters with ...f5 or ...d5."
    ],
    "sidelines": [
      {
        "atPly": 7,
        "move": "Nf6",
        "reply": [
          "Nf3",
          "Bg7",
          "O-O"
        ],
        "note": "If Black plays ...Nf6 first, continue with Nf3 and castle."
      },
      {
        "atPly": 1,
        "move": "Nf6",
        "reply": [
          "Nc3",
          "g6",
          "e4"
        ],
        "note": "If Black plays 1...Nf6, develop with Nc3 and, after ...g6, take the full center with e4 and d4; ...e5 leads to the Botvinnik setup with g3."
      },
      {
        "atPly": 15,
        "move": "f5",
        "reply": [
          "exf5",
          "Bxf5",
          "Be3"
        ],
        "note": "Against ...f5 take on f5 and develop the bishop to e3; the Nd5 jump stays available and the center is yours."
      }
    ]
  },
  {
    "id": "dutch-staunton",
    "family": "Dutch Defense",
    "name": "Dutch Defense: Staunton Gambit",
    "color": "white",
    "level": "intermediate",
    "tagline": "e4 sacrifice for the initiative",
    "moves": [
      "d4",
      "f5",
      "e4",
      "fxe4",
      "Nc3",
      "Nf6",
      "Bg5",
      "Nc6",
      "d5",
      "Ne5",
      "Qd4",
      "Nf7",
      "Bxf6",
      "exf6",
      "Nxe4",
      "f5"
    ],
    "why": [
      "White claims the center.",
      "The Dutch: Black fights for e4 right away.",
      "The Staunton Gambit: White offers a pawn for the center.",
      "Black takes the pawn.",
      "Develops and attacks the e4-pawn.",
      "Black develops and attacks e4.",
      "Pins the Nf6 and prepares to remove it.",
      "Black attacks d4 and prepares to meet d5 with ...Ne5.",
      "White gains space and kicks the knight.",
      "The knight jumps to a strong central square.",
      "The queen hits the knight and eyes the e4-pawn.",
      "The knight retreats safely and covers d6 and h6.",
      "White removes the defender of the e4-pawn.",
      "Black recaptures with the e-pawn to keep the center.",
      "White regains the pawn with a developing move.",
      "Black kicks the knight, but it can retreat with a strong position."
    ],
    "idea": "White sacrifices a pawn to break the Dutch center and play against the e4 square; after ...Nc6 and ...Ne5 White wins the pawn back with a lead in development.",
    "plans": [
      "Use the lead in development and play Nf3, Bd3 and Qe2.",
      "Aim for the e5 square.",
      "Develop quickly and watch ...Be7."
    ],
    "keyIdeas": [
      "Offer the e-pawn for rapid development.",
      "Answer ...Nc6 with d5 and Qd4 to hit the knight on e5.",
      "Black can decline with ...e6."
    ],
    "sidelines": [
      {
        "atPly": 7,
        "move": "e6",
        "reply": [
          "Nxe4",
          "Be7",
          "Bxf6",
          "Bxf6"
        ],
        "note": "After ...e6 take back on e4 with the knight, then trade the pinned knight with Bxf6 and develop with Nf3."
      },
      {
        "atPly": 3,
        "move": "e6",
        "reply": [
          "exf5",
          "exf5",
          "Nf3"
        ],
        "note": "If Black delays ...fxe4, take on f5."
      }
    ]
  },
  {
    "id": "pirc-150",
    "family": "Pirc Defense",
    "name": "Pirc Defense: 150 Attack",
    "color": "white",
    "level": "intermediate",
    "tagline": "Be3, Qd2 and h4 against the king",
    "moves": [
      "e4",
      "d6",
      "d4",
      "Nf6",
      "Nc3",
      "g6",
      "Be3",
      "Bg7",
      "Qd2",
      "c6",
      "f3",
      "b5",
      "g4",
      "h5",
      "g5",
      "Nfd7",
      "f4",
      "Nb6"
    ],
    "why": [
      "White claims the center.",
      "Black prepares ...Nf6 and keeps the structure flexible.",
      "Takes the center.",
      "Black hits e4.",
      "Defends e4 and develops.",
      "Black fianchettoes the bishop.",
      "The 150 Attack: the bishop eyes d4 and prepares Qd2.",
      "The bishop eyes d4.",
      "Prepares long castling and Bh6.",
      "Black prepares ...b5 and ...Nbd7.",
      "Supports e4 and prepares g4.",
      "Black gains queenside space.",
      "Takes space on the kingside.",
      "Black hits the g4-pawn at once to stop the pawn storm.",
      "Pushes on: the knight must leave f6 and g5 cramps Black's kingside.",
      "The knight retreats and keeps ...Nb6 and ...e5 ideas.",
      "Builds the big center with f4, so ...e5 is hard to play.",
      "Black heads for c4 and d5 and keeps an eye on the white center."
    ],
    "idea": "White castles long and storms the kingside with g4 and g5, and keeps a big pawn center with f4.",
    "plans": [
      "Castle long, then use the g5-pawn and the open lines against Black's king.",
      "Use Bh6 to trade the g7 bishop.",
      "Keep the center solid with Nge2 and Nf3."
    ],
    "keyIdeas": [
      "Opposite-side castling means a pawn storm race.",
      "Be3, Qd2 and f3 are the standard setup.",
      "Black's counter: ...b5 and ...h5."
    ],
    "sidelines": [
      {
        "atPly": 7,
        "move": "c6",
        "reply": [
          "Qd2",
          "b5",
          "Bd3"
        ],
        "note": "If Black plays ...c6 before the bishop, still play Qd2 and meet ...b5 with Bd3."
      },
      {
        "atPly": 9,
        "move": "O-O",
        "reply": [
          "f3",
          "e5",
          "Nge2"
        ],
        "note": "If Black castles quickly, play f3 and meet ...e5 with Nge2, keeping the center flexible."
      }
    ]
  },
  {
    "id": "alekhine-four-pawns",
    "family": "Alekhine's Defense",
    "name": "Alekhine's Defense: Four Pawns Attack",
    "color": "white",
    "level": "intermediate",
    "tagline": "A huge center that Black must attack",
    "moves": [
      "e4",
      "Nf6",
      "e5",
      "Nd5",
      "d4",
      "d6",
      "c4",
      "Nb6",
      "f4",
      "dxe5",
      "fxe5",
      "Nc6",
      "Be3",
      "Bf5",
      "Nc3",
      "e6"
    ],
    "why": [
      "White claims the center.",
      "Black attacks e4 at once.",
      "White gains time by hitting the knight.",
      "The knight steps to d5 and eyes c3/f4.",
      "White takes the center.",
      "Black hits e5.",
      "Hits the knight again.",
      "The knight retreats.",
      "The Four Pawns Attack: a huge center.",
      "Black strikes at e5.",
      "Recaptures and keeps the center.",
      "Black hits d4 and e5.",
      "Develops and supports d4.",
      "Black develops and hits e4.",
      "Develops and supports e5.",
      "Black solidifies."
    ],
    "idea": "White builds a huge pawn center and hopes it becomes a strength; Black attacks it with pieces.",
    "plans": [
      "Develop with Nf3 and Be2, then castle.",
      "Support e5 with f4 and Nc3.",
      "Watch for ...Nb4 and ...Bg4."
    ],
    "keyIdeas": [
      "White has a big center that Black must hit.",
      "...Bf5 and ...Nb4 are the key counter-moves.",
      "Do not overextend the pawns."
    ],
    "sidelines": [
      {
        "atPly": 9,
        "move": "Bf5",
        "reply": [
          "Nc3",
          "e6",
          "Nf3"
        ],
        "note": "If Black plays ...Bf5 at once, develop with Nc3 and Nf3."
      }
    ]
  },
  {
    "id": "alekhine-exchange",
    "family": "Alekhine's Defense",
    "name": "Alekhine's Defense: Exchange Variation",
    "color": "white",
    "level": "beginner",
    "tagline": "Trade pawns and play simple",
    "moves": [
      "e4",
      "Nf6",
      "e5",
      "Nd5",
      "d4",
      "d6",
      "c4",
      "Nb6",
      "exd6",
      "cxd6",
      "Nc3",
      "g6",
      "Be3",
      "Bg7",
      "Rc1",
      "O-O"
    ],
    "why": [
      "White claims the center.",
      "Black attacks e4 at once.",
      "White gains time with e5.",
      "The knight steps to d5.",
      "White takes the center.",
      "Black hits e5.",
      "Hits the knight again.",
      "The knight retreats.",
      "The Exchange: simplifies the structure.",
      "Black recaptures.",
      "Develops and attacks the knight.",
      "Black fianchettoes.",
      "Develops and supports the center.",
      "Black develops.",
      "Supports c4 and the center.",
      "Black castles."
    ],
    "idea": "White trades on d6 to get a healthy extra center pawn and a space advantage.",
    "plans": [
      "Play Be3 and Nf3, Be2 and castle.",
      "Use the space advantage.",
      "Keep c4 and d4 protected."
    ],
    "keyIdeas": [
      "After exd6 cxd6 White has an extra center pawn.",
      "Black counters with ...Bg7 and ...Nc6.",
      "Simple development is enough."
    ],
    "sidelines": [
      {
        "atPly": 9,
        "move": "exd6",
        "reply": [
          "Nc3",
          "Be7",
          "Nf3"
        ],
        "note": "If Black recaptures with the e-pawn, develop with Nc3 and Nf3."
      }
    ]
  },
  {
    "id": "philidor-hanham",
    "family": "Philidor Defense",
    "name": "Philidor Defense: Hanham Variation",
    "color": "black",
    "level": "intermediate",
    "tagline": "Solid and flexible with ...Nbd7",
    "moves": [
      "e4",
      "d6",
      "d4",
      "Nf6",
      "Nc3",
      "Nbd7",
      "Nf3",
      "e5",
      "Bc4",
      "Be7",
      "O-O",
      "O-O",
      "Re1",
      "c6",
      "a4",
      "b6"
    ],
    "why": [
      "White claims the center.",
      "Black prepares ...Nf6 and keeps the structure compact.",
      "Takes the center.",
      "Black hits e4.",
      "Defends e4 and develops.",
      "The Hanham: develops the knight to d7 to support e5.",
      "Develops and eyes d4.",
      "Black hits d4.",
      "Develops and eyes f7.",
      "Black develops and prepares castling.",
      "The king gets safe.",
      "Black castles.",
      "Puts the rook on the e-file to support e4 and pressure e5.",
      "Black supports d5 and prepares ...b5.",
      "Stops ...b5.",
      "Prepares ...Bb7 so the c8-bishop gets a good diagonal and e5 gets extra protection."
    ],
    "idea": "Black builds a solid setup and uses ...c6, ...b6 and ...Bb7 to defend e5 and keep options open.",
    "plans": [
      "Play ...c6 and ...b6 and keep e5.",
      "Use ...exd4 at the right moment.",
      "Keep the pieces behind the pawn chain."
    ],
    "keyIdeas": [
      "Flexible and solid.",
      "...c6 and ...b6 prepare ...Bb7 and protect e5.",
      "...exd4 resolves the tension."
    ],
    "sidelines": [
      {
        "atPly": 8,
        "move": "dxe5",
        "reply": [
          "dxe5",
          "Bc4",
          "Be7"
        ],
        "note": "If White takes on e5, recapture with the d-pawn and stay solid: after Bc4 simply develop with ...Be7 and castle."
      },
      {
        "atPly": 8,
        "move": "Be2",
        "reply": [
          "c6",
          "O-O",
          "Be7"
        ],
        "note": "If White plays Be2, play ...c6 and ...Be7."
      }
    ]
  },
  {
    "id": "scotch-gambit",
    "family": "Scotch Game",
    "name": "Scotch Game: Scotch Gambit",
    "color": "white",
    "level": "intermediate",
    "tagline": "Open the center and hit f7",
    "moves": [
      "e4",
      "e5",
      "Nf3",
      "Nc6",
      "d4",
      "exd4",
      "Bc4",
      "Nf6",
      "e5",
      "d5",
      "Bb5",
      "Ne4",
      "Nxd4",
      "Bd7",
      "Bxc6",
      "bxc6",
      "O-O",
      "Bc5",
      "f3",
      "Ng5",
      "f4",
      "Ne4"
    ],
    "why": [
      "White claims the center.",
      "Black mirrors the center.",
      "Attacks e5 and develops.",
      "Defends e5.",
      "Opens the center.",
      "Black takes the pawn.",
      "The Scotch Gambit: develops with a threat to f7.",
      "Black hits e4 and develops.",
      "White gains time by hitting the knight.",
      "Black counters in the center to hit the Bc4.",
      "Hits the Nc6 and keeps the pin.",
      "Black centralizes the knight.",
      "White regains the pawn.",
      "Black develops and unpins the c6-knight.",
      "White trades off the strong knight and damages the pawn structure.",
      "Black recaptures.",
      "White castles and develops with an initiative.",
      "Black attacks the Nd4, which is guarded by the queen.",
      "Kicks the knight from e4 and keeps the Nd4 guarded by the queen.",
      "The knight jumps away and eyes the weak f3 and h3 squares.",
      "Drives the knight back and keeps the center under control.",
      "Black returns to e4, but the White center holds."
    ],
    "idea": "White opens the center and develops fast, putting pressure on f7 and the center.",
    "plans": [
      "Develop with O-O and Nc3, then use the e5-d4 center.",
      "Attack Black's structure by trading on c6.",
      "Use the open lines for your bishops."
    ],
    "keyIdeas": [
      "Open center and quick development.",
      "Bb5 and Nxd4 handle the pin on c6.",
      "Black's structure is slightly damaged after Bxc6."
    ],
    "sidelines": [
      {
        "atPly": 7,
        "move": "Bc5",
        "reply": [
          "c3",
          "Nf6",
          "e5"
        ],
        "note": "If Black plays ...Bc5, play c3 and e5."
      },
      {
        "atPly": 17,
        "move": "Be7",
        "reply": [
          "f3",
          "Nc5",
          "f4"
        ],
        "note": "If Black develops with ...Be7, kick the knight with f3; after ...Nc5 play f4 to keep the center and the space."
      },
      {
        "atPly": 7,
        "move": "Bc5",
        "reply": [
          "c3",
          "dxc3",
          "Qb3",
          "Qe7",
          "Nxc3"
        ],
        "note": "If Black grabs the pawn on c3, hit f7 with Qb3; after ...Qe7 recapture with the knight and enjoy the lead in development."
      }
    ]
  },
  {
    "id": "four-knights-scotch",
    "family": "Four Knights Game",
    "name": "Four Knights Game: Scotch Variation",
    "color": "white",
    "level": "intermediate",
    "tagline": "Open the center at once",
    "moves": [
      "e4",
      "e5",
      "Nf3",
      "Nc6",
      "Nc3",
      "Nf6",
      "d4",
      "exd4",
      "Nxd4",
      "Bb4",
      "Nxc6",
      "bxc6",
      "Bd3",
      "d5",
      "exd5",
      "cxd5",
      "O-O",
      "O-O"
    ],
    "why": [
      "White claims the center.",
      "Black mirrors the center.",
      "Attacks e5 and develops.",
      "Defends e5.",
      "Develops and supports e4.",
      "Black develops and hits e4.",
      "The Scotch Four Knights: opens the center at once.",
      "Black takes the pawn.",
      "White recaptures with the knight.",
      "Black pins the Nc3.",
      "White trades the strong knight to double the pawns.",
      "Black recaptures.",
      "Develops and prepares castling.",
      "Black strikes in the center.",
      "White opens the e-file.",
      "Black recaptures.",
      "White castles.",
      "Black castles."
    ],
    "idea": "White opens the center at once; the position is equal but offers White easy development.",
    "plans": [
      "Develop and use the open e-file.",
      "Play Bg5 and Qf3 or Re1.",
      "Aim for a small edge with better development."
    ],
    "keyIdeas": [
      "The center opens immediately.",
      "Doubled c-pawns for Black.",
      "Equal but lively."
    ],
    "sidelines": [
      {
        "atPly": 13,
        "move": "O-O",
        "reply": [
          "O-O",
          "d5",
          "exd5",
          "cxd5",
          "Bg5"
        ],
        "note": "If Black castles first, castle too; when ...d5 comes, take on d5 and pin the knight with Bg5, just like the main line."
      },
      {
        "atPly": 7,
        "move": "Nxe4",
        "reply": [
          "Nxe4",
          "d5",
          "Ng3"
        ],
        "note": "If Black grabs e4 with ...Nxe4, take back and step aside with Ng3 when ...d5 hits the knight. Black has lost a piece."
      }
    ]
  },
  {
    "id": "vienna-g3",
    "family": "Vienna Game",
    "name": "Vienna Game: Mieses Variation with g3",
    "color": "white",
    "level": "intermediate",
    "tagline": "A fianchetto Vienna",
    "moves": [
      "e4",
      "e5",
      "Nc3",
      "Nf6",
      "g3",
      "d5",
      "exd5",
      "Nxd5",
      "Bg2",
      "Nxc3",
      "bxc3",
      "Bd6",
      "Nf3",
      "O-O"
    ],
    "why": [
      "White takes the center.",
      "Black mirrors and stops d4.",
      "The Vienna: Nc3 supports e4 and keeps f4 options.",
      "Black develops with an attack on e4.",
      "A quiet fianchetto: the bishop will hit the long diagonal.",
      "Black strikes at the center.",
      "White opens the center.",
      "Black recaptures and activates the knight.",
      "The bishop eyes d5 and b7.",
      "Black trades the central knight.",
      "White recaptures and gets a strong pawn center.",
      "Black develops and prepares to castle.",
      "Develops the knight and eyes d4/e5.",
      "Black castles."
    ],
    "idea": "White fianchettoes to play on the long diagonal; the structure is solid and the game is balanced.",
    "plans": [
      "Castle and play d3, Nd2 and a later f4.",
      "Use the Bg2 on the long diagonal.",
      "Keep the pawn structure compact."
    ],
    "keyIdeas": [
      "g3 and Bg2 are a quiet but flexible setup.",
      "The c3-pawn can be a target; keep it protected.",
      "Black can also choose ...Nc6 instead of ...d5."
    ],
    "sidelines": [
      {
        "atPly": 5,
        "move": "Nc6",
        "reply": [
          "Bg2",
          "Bc5",
          "Nge2"
        ],
        "note": "If Black plays ...Nc6, play Bg2 and Nge2."
      }
    ]
  },
  {
    "id": "petrov-nc3",
    "family": "Petrov's Defense",
    "name": "Petrov's Defense: Nimzowitsch Attack",
    "color": "white",
    "level": "intermediate",
    "tagline": "Trade knights, castle long",
    "moves": [
      "e4",
      "e5",
      "Nf3",
      "Nf6",
      "Nxe5",
      "d6",
      "Nf3",
      "Nxe4",
      "Nc3",
      "Nxc3",
      "dxc3",
      "Be7",
      "Be3",
      "O-O",
      "Qd2",
      "Nd7",
      "O-O-O",
      "Nf6",
      "Bd3",
      "c5"
    ],
    "why": [
      "White claims the center.",
      "Black mirrors the center.",
      "Attacks e5 and develops.",
      "The Petrov: Black attacks e4 back.",
      "White takes the pawn.",
      "Black kicks the knight.",
      "The knight retreats.",
      "Black takes e4.",
      "The Nimzowitsch Attack: hits the knight.",
      "Black trades.",
      "White recaptures and opens the d-file.",
      "Black develops.",
      "Develops and eyes the kingside.",
      "Black castles and gets the king safe.",
      "Prepares long castling and connects the rooks.",
      "Black develops the knight and heads for f6.",
      "White castles long and pressures d6.",
      "Black develops the knight and covers the kingside.",
      "Develops the bishop toward the kingside and eyes h7.",
      "Black grabs space and fights for the center."
    ],
    "idea": "White trades knights and castles long, aiming for an attack on the kingside while Black plays solidly.",
    "plans": [
      "Castle long and push h4 and g4.",
      "Use the d-file against d6.",
      "Keep the pawn structure healthy."
    ],
    "keyIdeas": [
      "Trading the knight gives White the center.",
      "Long castling and a kingside attack.",
      "Black counters with ...c5 and ...Re8, so keep your king safe and your pieces active."
    ],
    "sidelines": [
      {
        "atPly": 5,
        "move": "Nc6",
        "reply": [
          "Nxc6",
          "dxc6",
          "d3"
        ],
        "note": "If Black plays ...Nc6 (the Stafford Gambit), trade on c6 and play d3; you are a clean pawn up and only need to develop sensibly."
      },
      {
        "atPly": 9,
        "move": "Nc6",
        "reply": [
          "Nxe4",
          "d5",
          "Ng3"
        ],
        "note": "If Black plays ...Nc6 instead of trading, take on e4 and answer ...d5 with Ng3. You are a piece up."
      }
    ]
  },
  {
    "id": "kings-gambit-declined",
    "family": "King's Gambit",
    "name": "King's Gambit Declined: Classical",
    "color": "white",
    "level": "intermediate",
    "tagline": "Black declines with ...Bc5",
    "moves": [
      "e4",
      "e5",
      "f4",
      "Bc5",
      "Nf3",
      "d6",
      "c3",
      "Nf6",
      "d4",
      "exd4",
      "cxd4",
      "Bb4+",
      "Bd2",
      "Bxd2+",
      "Nbxd2",
      "O-O"
    ],
    "why": [
      "White takes the center.",
      "Black mirrors and stops d4 for now.",
      "The King's Gambit: the f-pawn offers to open the f-file.",
      "Black declines and develops with pressure on g1 and f2.",
      "Develops and defends against ...Bxg1.",
      "Black solidifies e5 and opens the bishop.",
      "Prepares d4 and protects the Nf3.",
      "Black develops and eyes e4.",
      "White takes the center and hits the bishop.",
      "Black takes the pawn.",
      "White recaptures with a pawn center.",
      "Black checks to gain a tempo.",
      "Blocks and develops.",
      "Black trades the active bishop.",
      "Recaptures and keeps development.",
      "Black castles."
    ],
    "idea": "White builds a big center and keeps the gambit tension; Black declines and plays solidly.",
    "plans": [
      "Develop Bd3 and O-O and aim at the f-file.",
      "Use the d4/f4 center to cramp Black.",
      "Watch for ...Nc6 and ...Re8 counterplay."
    ],
    "keyIdeas": [
      "After ...Bc5 White must pay attention to g1/f2.",
      "c3 and d4 hit the bishop and take the center.",
      "A sound way to meet the gambit declined."
    ],
    "sidelines": [
      {
        "atPly": 7,
        "move": "Bg4",
        "reply": [
          "fxe5",
          "dxe5",
          "Qb3"
        ],
        "note": "If Black plays ...Bg4, take on e5 and hit f7 with Qb3."
      },
      {
        "atPly": 11,
        "move": "Bb6",
        "reply": [
          "Nc3",
          "O-O",
          "e5"
        ],
        "note": "If the bishop retreats to b6 instead of checking, develop with Nc3 and push e5 once Black has castled; the big center gains space."
      }
    ]
  },
  {
    "id": "bishops-urusov",
    "family": "Bishop's Opening",
    "name": "Bishop's Opening: Urusov Gambit",
    "color": "white",
    "level": "intermediate",
    "tagline": "A pawn for quick development",
    "moves": [
      "e4",
      "e5",
      "Bc4",
      "Nf6",
      "d4",
      "exd4",
      "Nf3",
      "Nc6",
      "O-O",
      "Nxe4",
      "Re1",
      "d5",
      "Bxd5",
      "Qxd5",
      "Nc3",
      "Qa5"
    ],
    "why": [
      "White takes the center.",
      "Black mirrors and stops d4 for now.",
      "The Bishop's Opening eyes f7 and keeps options open.",
      "Black attacks e4.",
      "The Urusov Gambit: opens the center before Black is ready.",
      "Black takes the pawn.",
      "Develops and attacks d4.",
      "Black defends and develops.",
      "White castles and prepares Re1.",
      "Black takes the pawn to win material.",
      "The rook attacks the knight and the e-file.",
      "Black blocks and attacks the bishop.",
      "White takes the pawn and opens the diagonal.",
      "Black recaptures.",
      "Develops and attacks the knight on e4.",
      "Black pins the knight and counterattacks."
    ],
    "idea": "White offers a pawn for fast development and the initiative against the center.",
    "plans": [
      "Use the lead in development with Nc3 and Qe2.",
      "Attack along the e-file and use the pin.",
      "Be ready to sacrifice pieces for the initiative."
    ],
    "keyIdeas": [
      "A gambit for rapid development.",
      "Open lines for the bishop and rook.",
      "Black can decline with ...Bc5."
    ],
    "sidelines": [
      {
        "atPly": 7,
        "move": "Bc5",
        "reply": [
          "Nxd4",
          "Bxd4",
          "Qxd4"
        ],
        "note": "If Black plays ...Bc5, trade on d4 and take with the queen."
      }
    ]
  },
  {
    "id": "colle-zukertort",
    "family": "Queen's Pawn Opening",
    "name": "Queen's Pawn Opening: Colle-Zukertort System",
    "color": "white",
    "level": "beginner",
    "tagline": "Colle with the queenside fianchetto",
    "moves": [
      "d4",
      "d5",
      "Nf3",
      "Nf6",
      "e3",
      "e6",
      "Bd3",
      "c5",
      "b3",
      "Nc6",
      "O-O",
      "Bd6",
      "Bb2",
      "O-O"
    ],
    "why": [
      "White takes the center and opens the c1-bishop.",
      "Black mirrors and stops e4.",
      "Develops and guards d4 and e5.",
      "Black develops and eyes e4.",
      "Supports d4 and opens the f1-bishop.",
      "Black solidifies d5 and opens the f8-bishop.",
      "The bishop aims at h7 and prepares castling.",
      "Black hits d4 at once.",
      "The Zukertort: b3 prepares Bb2 and the long diagonal.",
      "Black develops and pressures d4.",
      "White castles and gets the king safe.",
      "Black develops and eyes the kingside.",
      "The bishop eyes g7 and supports a later e4 or Ne5.",
      "Black castles and matches White's plan."
    ],
    "idea": "White fianchettoes the queen's bishop and prepares a kingside attack with e4 and Qe2.",
    "plans": [
      "Complete with Bb2, Nbd2 and Qe1, then break with e4 or Ne5.",
      "Meet ...c5 with c3 or dxc5, keeping the center healthy.",
      "Aim at h7 with the Bd3 and Qe2 for a kingside attack."
    ],
    "keyIdeas": [
      "b3 and Bb2 give the Colle its Zukertort bite.",
      "e4 is the central break that opens the diagonal.",
      "Do not allow ...Ne4 trades without a plan."
    ],
    "sidelines": [
      {
        "atPly": 7,
        "move": "Nbd7",
        "reply": [
          "b3",
          "c5",
          "Bb2"
        ],
        "note": "After ...Nbd7 and b3, if Black plays ...c5, develop the bishop to b2 and keep building with Nbd2 and O-O."
      },
      {
        "atPly": 7,
        "move": "Nbd7",
        "reply": [
          "b3",
          "Bb4+",
          "c3",
          "Bd6"
        ],
        "note": "If Black plays ...Nbd7, continue with b3; after ...Bb4+ block with c3 and Bb2 follows."
      }
    ]
  },
  {
    "id": "torre-attack",
    "family": "Queen's Pawn Opening",
    "name": "Queen's Pawn Opening: Torre Attack",
    "color": "white",
    "level": "beginner",
    "tagline": "Bg5 with a solid center",
    "moves": [
      "d4",
      "Nf6",
      "Nf3",
      "e6",
      "Bg5",
      "Be7",
      "e3",
      "O-O",
      "Nbd2",
      "d6",
      "Bd3",
      "Nbd7",
      "c3",
      "b6",
      "O-O",
      "Bb7"
    ],
    "why": [
      "White takes the center and opens the c1-bishop and queen.",
      "Black develops and stops e4.",
      "Develops the knight and guards d4 and e5.",
      "Black prepares ...d5 and a flexible setup.",
      "The Torre Attack: the bishop pins the Nf6 before the pawn on e3 blocks it in.",
      "Black develops and prepares castling.",
      "Supports d4 and frees the f1-bishop.",
      "Black castles into safety.",
      "The knight heads for f3's partner square e4 and keeps c3 free for the c-pawn.",
      "Black prepares ...Nbd7 and ...e5.",
      "The bishop eyes h7 and the kingside.",
      "Black develops and keeps e5 in view.",
      "Supports d4 and e4 and prepares the Qc2/Qe2 setups.",
      "Black plans ...Bb7 and ...c5.",
      "White castles; the setup is complete.",
      "Black completes development and eyes e4."
    ],
    "idea": "White pins the knight and builds a solid structure with e3, Nbd2 and c3.",
    "plans": [
      "Complete the pyramid with Nbd2, c3, Bd3 and castle, then play e4.",
      "Use the Bg5 pin to provoke ...h6 and retreat to h4 or f4.",
      "Attack the kingside with Ne5 and f4 after the center is stable."
    ],
    "keyIdeas": [
      "Bg5 before e3 is the Torre idea.",
      "The e4 break is White's main lever.",
      "Black counters with ...c5 and ...d5 to take the center."
    ],
    "sidelines": [
      {
        "atPly": 7,
        "move": "h6",
        "reply": [
          "Bh4",
          "O-O",
          "Nbd2"
        ],
        "note": "If Black asks the bishop with ...h6, retreat to h4 and keep developing."
      },
      {
        "atPly": 5,
        "move": "c5",
        "reply": [
          "e3",
          "Be7",
          "Nbd2"
        ],
        "note": "If Black plays ...c5, support d4 with e3 and develop with Nbd2; Bd3 and c3 follow, and the bishop stays on g5."
      },
      {
        "atPly": 7,
        "move": "b6",
        "reply": [
          "Nbd2",
          "Bb7",
          "Bd3"
        ],
        "note": "If Black plays ...b6, develop with Nbd2 and Bd3 and aim at the kingside with Ne5 and Qe2."
      }
    ]
  },
  {
    "id": "jobava-london",
    "family": "Queen's Pawn Opening",
    "name": "Queen's Pawn Opening: Jobava London",
    "color": "white",
    "level": "advanced",
    "tagline": "Nc3 and Bf4 for an attack",
    "moves": [
      "d4",
      "d5",
      "Nc3",
      "Nf6",
      "Bf4",
      "e6",
      "e3",
      "Bd6",
      "Bg3",
      "O-O",
      "Bd3",
      "c5",
      "Nf3",
      "Nc6"
    ],
    "why": [
      "White takes the center and opens the c1-bishop.",
      "Black mirrors and stops e4.",
      "The Jobava: Nc3 aims at Nb5 and supports e4.",
      "Black develops and stops e4.",
      "The London bishop develops outside the pawn chain, hitting c7.",
      "Black solidifies d5 and opens the f8-bishop.",
      "Supports d4 and the bishop and prepares Bd3.",
      "Black develops with pressure on the Bf4.",
      "Keeps the bishop alive on the diagonal.",
      "Black castles into safety.",
      "Develops and eyes h7.",
      "Black hits d4.",
      "Develops and supports d4.",
      "Black develops and adds pressure to d4."
    ],
    "idea": "White plays a flexible London with Nc3 and attacks with Nb5, Qd2 and long castling.",
    "plans": [
      "Castle short or long and use h4-h5 against Black's kingside.",
      "Look for Nb5 and Qd2 tactics against c7.",
      "Keep d4 solid and develop with Nf3 and Nb5 only if it is useful."
    ],
    "keyIdeas": [
      "Nc3 and Bf4 are both developed before e3.",
      "Nb5 is a tactical resource against c7.",
      "Play for an active setup without heavy theory."
    ],
    "sidelines": [
      {
        "atPly": 5,
        "move": "c5",
        "reply": [
          "e3",
          "cxd4",
          "exd4",
          "a6"
        ],
        "note": "If Black plays ...c5, continue with e3 and recapture on d4 with the e-pawn; the Bf4 and the open e-file give you easy development."
      },
      {
        "atPly": 7,
        "move": "Bb4",
        "reply": [
          "Bd3",
          "c5",
          "dxc5"
        ],
        "note": "If Black pins with ...Bb4, develop the bishop to d3 and meet ...c5 with dxc5: you win a pawn for now and the Bf4 keeps pressing c7."
      }
    ]
  },
  {
    "id": "veresov",
    "family": "Queen's Pawn Opening",
    "name": "Queen's Pawn Opening: Veresov Attack",
    "color": "white",
    "level": "intermediate",
    "tagline": "Bg5 and Nc3 against d5",
    "moves": [
      "d4",
      "d5",
      "Nc3",
      "Nf6",
      "Bg5",
      "Nbd7",
      "f3",
      "c6",
      "e4",
      "dxe4",
      "fxe4",
      "e5",
      "Nf3",
      "Be7"
    ],
    "why": [
      "White takes the center.",
      "Black mirrors and stops e4.",
      "The Veresov: Nc3 prepares e4 and pressures d5.",
      "Black develops and keeps d5 firm.",
      "The bishop pins the knight and eyes d8.",
      "Black develops with a flexible knight, avoiding the pin issue.",
      "Supports e4 and prepares the e4 break.",
      "Black supports d5 and opens the queen.",
      "White takes the center.",
      "Black takes to open the d-file.",
      "Recaptures and keeps a big center.",
      "Black strikes at the center.",
      "Develops and eyes e5 and d4.",
      "Black develops and prepares castling."
    ],
    "idea": "White builds a big center with Bg5, f3 and e4 while developing quickly.",
    "plans": [
      "Develop Nf3 and Bd3 and aim for an attack on the kingside.",
      "Use the strong center and the f-file after castling short.",
      "Keep an eye on ...e5 breaks and be ready to meet them."
    ],
    "keyIdeas": [
      "Bg5 and Nc3 pin and pressure d5.",
      "f3 and e4 create a big center.",
      "Black counters with ...e5 and ...c5."
    ],
    "sidelines": [
      {
        "atPly": 5,
        "move": "e6",
        "reply": [
          "Nf3",
          "Be7",
          "e3"
        ],
        "note": "If Black plays ...e6, develop with Nf3 and e3; the Bg5 pin is annoying and you get a solid Queen's Gambit-style position."
      },
      {
        "atPly": 5,
        "move": "Bf5",
        "reply": [
          "Bxf6",
          "exf6",
          "e3"
        ],
        "note": "If Black plays ...Bf5, trade on f6 and play e3."
      },
      {
        "atPly": 7,
        "move": "c5",
        "reply": [
          "e4",
          "dxe4",
          "fxe4"
        ],
        "note": "If Black strikes with ...c5, push e4 at once: after ...dxe4 fxe4 you have a big center and open f-file."
      },
      {
        "atPly": 7,
        "move": "c5",
        "reply": [
          "e4",
          "cxd4",
          "Qxd4"
        ],
        "note": "If Black takes on d4, recapture with the queen; you keep the big center and can develop with tempo."
      }
    ]
  },
  {
    "id": "trompowsky",
    "family": "Queen's Pawn Opening",
    "name": "Queen's Pawn Opening: Trompowsky Attack",
    "color": "white",
    "level": "intermediate",
    "tagline": "Bg5 early to avoid theory",
    "moves": [
      "d4",
      "Nf6",
      "Bg5",
      "Ne4",
      "Bf4",
      "c5",
      "f3",
      "Qa5+",
      "c3",
      "Nf6",
      "d5",
      "Qb6",
      "Bc1",
      "e6",
      "e4",
      "exd5",
      "exd5",
      "Bd6"
    ],
    "why": [
      "White takes the center.",
      "Black develops and stops e4.",
      "The Trompowsky: the bishop attacks the knight and avoids main-line theory.",
      "Black attacks the bishop and the center.",
      "The bishop retreats and stays active, hitting c7.",
      "Black hits d4 and prepares ...Qa5+.",
      "Hits the knight and prepares e4.",
      "Black checks and wins the bishop's protection.",
      "Blocks the check and keeps the bishop protected.",
      "Black retreats the knight to safety.",
      "Gains space and hits c5/e6.",
      "Black counterattacks b2.",
      "Retreats the bishop to protect b2 and keeps the e4 break.",
      "Black attacks the d5 pawn and opens the f8-bishop.",
      "White takes the center and opens the e-file against the king.",
      "Black takes the pawn to open the position.",
      "White recaptures and keeps the space edge.",
      "Black develops the bishop to a strong diagonal."
    ],
    "idea": "White develops the bishop early and avoids main-line theory; the pawn structure is flexible.",
    "plans": [
      "Develop Nc3, e4 and Bd3, using the space advantage.",
      "Keep the bishop on f4 or g3 and avoid weakening the king.",
      "Play e4 when ready to open the center."
    ],
    "keyIdeas": [
      "Bg5 early avoids heavy theory.",
      "Black attacks the bishop immediately; be ready to retreat.",
      "Space and the bishop pair are your edge."
    ],
    "sidelines": [
      {
        "atPly": 3,
        "move": "e6",
        "reply": [
          "Nd2",
          "Be7",
          "e4"
        ],
        "note": "If Black develops ...Be7, build the center with e4; White gets a big pawn center and Black has to react."
      },
      {
        "atPly": 3,
        "move": "e6",
        "reply": [
          "Nd2",
          "h6",
          "Bh4"
        ],
        "note": "If Black plays ...e6, develop with Nd2 and meet ...h6 with Bh4."
      },
      {
        "atPly": 7,
        "move": "Nf6",
        "reply": [
          "d5",
          "Qb6",
          "Bc1"
        ],
        "note": "If the knight retreats right away, gain space with d5; against ...Qb6 tuck the bishop back on c1 so b2 stays safe."
      },
      {
        "atPly": 11,
        "move": "d6",
        "reply": [
          "e4",
          "e6",
          "dxe6"
        ],
        "note": "Against ...d6 build the center with e4; if Black pushes ...e6, open the position with dxe6."
      }
    ]
  },
  {
    "id": "modern-austrian",
    "family": "Modern Defense",
    "name": "Modern Defense: Austrian Attack",
    "color": "white",
    "level": "intermediate",
    "tagline": "A big center with f4",
    "moves": [
      "e4",
      "g6",
      "d4",
      "Bg7",
      "Nc3",
      "d6",
      "f4",
      "Nf6",
      "Nf3",
      "O-O",
      "Bd3",
      "Na6",
      "O-O",
      "c5"
    ],
    "why": [
      "White takes the center.",
      "Black fianchettoes and delays committing.",
      "Takes the center with a big pawn pair.",
      "The bishop eyes the long diagonal toward d4 and b2.",
      "Develops and supports e4.",
      "Black guards e5 and prepares ...Nf6.",
      "The Austrian Attack: f4 builds a huge center.",
      "Black hits e4 and develops.",
      "Develops and eyes the center.",
      "Black castles and gets the king safe.",
      "Develops and aims at h7.",
      "Black develops and prepares ...c5.",
      "White castles and keeps the pawn center.",
      "Black hits d4 and prepares ...Nc6."
    ],
    "idea": "White builds a big center with f4 and Nf3, and Black attacks it with ...c5 and ...Nc6.",
    "plans": [
      "Push e5 or Qe1 and aim for a kingside attack.",
      "Keep the center solid and develop the pieces behind it.",
      "Meet ...c5 with d5 or dxc5."
    ],
    "keyIdeas": [
      "f4 and e4 form the big center.",
      "Black attacks the center with ...c5 and ...Nc6.",
      "Don't overextend: keep the king safe."
    ],
    "sidelines": [
      {
        "atPly": 7,
        "move": "c5",
        "reply": [
          "Nf3",
          "cxd4",
          "Nxd4"
        ],
        "note": "If Black plays ...c5 at once, develop with Nf3 and recapture on d4."
      }
    ]
  },
  {
    "id": "italian-vs-two-knights",
    "family": "Italian Game",
    "name": "Italian Game: Quiet Line vs the Two Knights",
    "color": "white",
    "level": "beginner",
    "tagline": "A calm Italian setup against the Two Knights",
    "moves": [
      "e4",
      "e5",
      "Nf3",
      "Nc6",
      "Bc4",
      "Nf6",
      "d3",
      "Bc5",
      "c3",
      "d6",
      "O-O",
      "O-O",
      "Re1",
      "a6",
      "Bb3",
      "Ba7"
    ],
    "why": [
      "Takes the center and opens lines for the queen and the f1-bishop.",
      "Black claims a share of the center too.",
      "Develops and attacks e5.",
      "Defends e5 and develops.",
      "The Italian bishop aims at f7, Black's weakest point.",
      "The Two Knights: Black develops and hits e4 instead of defending f7 with a pawn.",
      "A calm reply: it guards e4 and avoids the sharp Ng5 lines.",
      "Black puts the bishop on the same active diagonal.",
      "Prepares d4 and gives the bishop a retreat square.",
      "Black supports e5 and frees the c8-bishop.",
      "Gets the king safe before the center opens.",
      "Black does the same.",
      "The rook backs up the e4-pawn and eyes the e-file.",
      "Black prepares ...b5 to chase the bishop and gives the c5-bishop the a7 square.",
      "Keeps the bishop on its diagonal before ...b5 can kick it.",
      "Black's bishop steps back so it cannot be traded or hit by d4."
    ],
    "idea": "White builds the slow Italian setup with d3 and c3. It avoids the sharp Ng5 lines against the Two Knights and prepares a big center with d4 later.",
    "plans": [
      "Prepare d4 with c3 and Re1.",
      "Reroute the queen's knight with Nbd2-f1-g3 toward the kingside.",
      "Keep the bishop on the a2-g8 diagonal with Bb3.",
      "Break with d4 once your pieces are ready."
    ],
    "keyIdeas": [
      "c3 and d3 build a calm center ready for d4.",
      "Retreat the bishop to b3 so ...b5 gains nothing.",
      "Plan the knight route Nbd2-f1-g3."
    ],
    "sidelines": [
      {
        "atPly": 7,
        "move": "Be7",
        "reply": [
          "O-O",
          "O-O",
          "Re1"
        ],
        "note": "If Black plays ...Be7, castle first, then play Re1 to guard e4; c3 and d4 come next."
      },
      {
        "atPly": 9,
        "move": "d5",
        "reply": [
          "exd5",
          "Nxd5",
          "O-O"
        ],
        "note": "After 5...d5 take on d5 and castle; your bishop on c4 stays active."
      },
      {
        "atPly": 13,
        "move": "a5",
        "reply": [
          "h3",
          "h6",
          "Nbd2"
        ],
        "note": "After ...a5 spend a tempo on h3 so ...Bg4 never pins the knight, then bring the knight to d2."
      }
    ]
  },
  {
    "id": "caro-kann-vs-exchange",
    "family": "Caro-Kann Defense",
    "name": "Caro-Kann Defense: vs the Exchange Variation",
    "color": "black",
    "level": "beginner",
    "tagline": "Solid and simple against the Exchange",
    "moves": [
      "e4",
      "c6",
      "d4",
      "d5",
      "exd5",
      "cxd5",
      "Bd3",
      "Nc6",
      "c3",
      "Nf6",
      "Bf4",
      "Bg4",
      "Qb3",
      "Qd7",
      "Nd2",
      "e6"
    ],
    "why": [
      "White takes the center.",
      "Black prepares ...d5 with a solid pawn.",
      "White builds a full center.",
      "Black challenges the center at once.",
      "White trades to open the position.",
      "Black recaptures and gets a healthy pawn on d5 and an open c-file.",
      "White develops the bishop toward the kingside.",
      "Black develops and adds pressure on d4.",
      "White supports d4 and opens a diagonal for the queen.",
      "Black develops and guards d5.",
      "White develops the bishop outside the pawn chain.",
      "Black brings out his bishop too, before ...e6 shuts it in.",
      "White attacks d5 and b7 at the same time.",
      "The queen guards both b7 and d5.",
      "White develops the last knight and prepares Ngf3.",
      "Black solidifies d5 and frees the f8-bishop."
    ],
    "idea": "Black meets the Exchange with solid development: the pieces go to c6, f6 and g4 before ...e6 closes the position. The pawns are symmetrical and Black has an easy game.",
    "plans": [
      "Develop ...Nc6, ...Nf6 and the c8-bishop before ...e6.",
      "Answer Qb3 with ...Qd7 so b7 and d5 stay guarded.",
      "Trade the dark-squared bishops with ...Bd6 when it suits you.",
      "Castle short and keep the center calm."
    ],
    "keyIdeas": [
      "Bring the c8-bishop out before playing ...e6.",
      "After Qb3 guard b7 and d5 with ...Qd7.",
      "The structure is symmetrical, so solid development is enough."
    ],
    "sidelines": [
      {
        "atPly": 6,
        "move": "Nc3",
        "reply": [
          "Nf6",
          "Nf3",
          "Nc6"
        ],
        "note": "If White develops the knight to f3 as well, play ...Nc6; you reach the same position as after Bg5, with ...Bg4 or ...e6 to follow."
      },
      {
        "atPly": 6,
        "move": "Nc3",
        "reply": [
          "Nf6",
          "Bg5",
          "Nc6"
        ],
        "note": "If White plays Nc3 instead of Bd3, develop with ...Nf6 and ...Nc6; Bg5 is met by ...Nc6."
      },
      {
        "atPly": 8,
        "move": "Nf3",
        "reply": [
          "Bg4",
          "c3",
          "Nf6"
        ],
        "note": "If White plays Nf3, pin the knight with ...Bg4 and add ...Nf6."
      }
    ]
  },
  {
    "id": "caro-kann-vs-panov",
    "family": "Caro-Kann Defense",
    "name": "Caro-Kann Defense: vs the Panov Attack",
    "color": "black",
    "level": "intermediate",
    "tagline": "Blockade the isolated pawn on d5",
    "moves": [
      "e4",
      "c6",
      "d4",
      "d5",
      "exd5",
      "cxd5",
      "c4",
      "Nf6",
      "Nc3",
      "e6",
      "Nf3",
      "Be7",
      "cxd5",
      "Nxd5",
      "Bd3",
      "Nc6",
      "O-O",
      "O-O"
    ],
    "why": [
      "White takes the center.",
      "Black prepares ...d5 with a solid pawn.",
      "White builds a full center.",
      "Black challenges it.",
      "White opens the game.",
      "Black recaptures and opens the c-file.",
      "The Panov: White attacks d5 and plays for an active game.",
      "Black develops and defends d5.",
      "White adds more pressure on d5.",
      "Black adds a second defender and opens the bishop.",
      "White develops and protects d4.",
      "Black develops and prepares castling.",
      "White trades and accepts an isolated pawn on d4.",
      "The knight recaptures and blocks the isolated pawn.",
      "White develops toward the kingside.",
      "Black adds pressure on d4.",
      "White castles.",
      "Black castles too: the plan is to blockade d5 and pressure d4."
    ],
    "idea": "After the Panov, White often ends up with an isolated pawn on d4. Black blockades d5 with a knight, trades pieces and aims at the weak pawn.",
    "plans": [
      "Put a knight on d5 and keep it there.",
      "Pile up on d4 with ...Nc6, ...Qd6 and ...Bf6.",
      "Trade pieces: the fewer pieces, the weaker the isolated pawn.",
      "Stay alert for White's piece play against the kingside."
    ],
    "keyIdeas": [
      "A knight on d5 blocks the isolated pawn.",
      "Trade pieces to make the d4-pawn weak.",
      "Do not fear White's activity; keep the king safe."
    ],
    "sidelines": [
      {
        "atPly": 6,
        "move": "Nf3",
        "reply": [
          "Nc6",
          "c3",
          "Nf6"
        ],
        "note": "If White starts with Nf3, develop ...Nc6 and meet c3 with ...Nf6; after c4 the same ...Nf6 gives you the Panov again."
      },
      {
        "atPly": 12,
        "move": "Bd3",
        "reply": [
          "dxc4",
          "Bxc4",
          "O-O"
        ],
        "note": "If White plays Bd3 before cxd5, take the pawn with ...dxc4 and castle."
      }
    ]
  },
  {
    "id": "caro-kann-vs-two-knights",
    "family": "Caro-Kann Defense",
    "name": "Caro-Kann Defense: vs the Two Knights",
    "color": "black",
    "level": "beginner",
    "tagline": "Pin the knight and then play ...e6",
    "moves": [
      "e4",
      "c6",
      "Nc3",
      "d5",
      "Nf3",
      "Bg4",
      "h3",
      "Bxf3",
      "Qxf3",
      "e6",
      "d4",
      "Nf6",
      "Bd3",
      "dxe4",
      "Nxe4",
      "Nxe4",
      "Qxe4",
      "Nd7"
    ],
    "why": [
      "White takes the center.",
      "Black prepares ...d5.",
      "White develops and defends e4.",
      "Black strikes in the center.",
      "White develops and adds control of e5.",
      "Black develops the bishop outside the pawn chain.",
      "White asks the bishop what it wants to do.",
      "Black trades bishop for knight, removing a defender of the center.",
      "White recaptures and the queen eyes d5.",
      "Black solidifies d5 and opens the f8-bishop.",
      "White takes the center.",
      "Black develops and hits the e4-pawn.",
      "White defends e4 and develops.",
      "Black takes the pawn to open the position and free his game.",
      "White recaptures with the knight.",
      "Black trades knights to ease the cramped position.",
      "White recaptures with the queen, which is now centralized.",
      "Black develops and prepares ...Bd6 and castling."
    ],
    "idea": "Black develops the c8-bishop first, trades it for White's knight and then builds the solid ...e6 and ...Nf6 setup. The pawn on d5 stays strong.",
    "plans": [
      "Trade the c8-bishop for a knight before locking it in with ...e6.",
      "Keep the pawn on d5 well protected.",
      "Trade pieces with ...dxe4 to ease any cramp.",
      "Look for ...dxe4 or ...e5 when it is safe."
    ],
    "keyIdeas": [
      "Bring the c8-bishop out before ...e6.",
      "After h3 trade bishop for knight without fear.",
      "Keep d5 protected and develop calmly."
    ],
    "sidelines": [
      {
        "atPly": 12,
        "move": "e5",
        "reply": [
          "Nfd7",
          "Bd3",
          "c5"
        ],
        "note": "If White pushes e5, retreat with ...Nfd7 and hit the center with ...c5. Black's pieces are well placed after the bishop trade on f3."
      },
      {
        "atPly": 4,
        "move": "exd5",
        "reply": [
          "cxd5",
          "d4",
          "Nf6"
        ],
        "note": "If White takes on d5 at once, recapture with the c-pawn and answer d4 with ...Nf6. You reach a normal Caro-Kann structure with an easy game."
      },
      {
        "atPly": 6,
        "move": "d3",
        "reply": [
          "e6",
          "Be2",
          "Nf6",
          "O-O",
          "Be7"
        ],
        "note": "If White plays Be2 instead of h3, keep developing with ...Nf6 and ...Be7. The pinned knight on f3 is not going anywhere, so there is no need to hurry with ...Bxf3."
      },
      {
        "atPly": 6,
        "move": "d3",
        "reply": [
          "e6",
          "h3",
          "Bxf3"
        ],
        "note": "If White plays a quiet d3, play ...e6 and trade the bishop for the knight after h3."
      },
      {
        "atPly": 10,
        "move": "d3",
        "reply": [
          "Nd7",
          "Bd2",
          "Ngf6"
        ],
        "note": "After a quiet d3, develop with ...Nd7 and ...Ngf6; ...Bd6 and ...O-O come next."
      },
      {
        "atPly": 10,
        "move": "Be2",
        "reply": [
          "Nf6",
          "O-O",
          "Nbd7"
        ],
        "note": "Against the quiet Be2 develop with ...Nf6 and ...Nbd7, then ...Bd6 and ...O-O."
      }
    ]
  },
  {
    "id": "caro-kann-vs-c4",
    "family": "Caro-Kann Defense",
    "name": "Caro-Kann Defense: vs the 2.c4 Gambit Line",
    "color": "black",
    "level": "intermediate",
    "tagline": "Win the pawn back and develop",
    "moves": [
      "e4",
      "c6",
      "c4",
      "d5",
      "exd5",
      "cxd5",
      "cxd5",
      "Nf6",
      "Nc3",
      "Nxd5",
      "Bc4",
      "Nb6",
      "Bb3",
      "Nc6",
      "Nf3",
      "Bf5",
      "d4",
      "e6",
      "O-O",
      "Be7"
    ],
    "why": [
      "White takes the center.",
      "Black prepares ...d5 with a solid pawn.",
      "White adds space and plans to hit d5 harder.",
      "Black strikes in the center anyway.",
      "White opens the position.",
      "Black recaptures and keeps the c-file open.",
      "White wins a pawn, for the moment.",
      "Black attacks the pawn on d5 and develops.",
      "White defends the pawn and develops.",
      "Black wins the pawn back with a central knight.",
      "White attacks the knight with the bishop.",
      "The knight retreats with a gain of time.",
      "The bishop keeps its diagonal toward f7.",
      "Black develops and eyes d4.",
      "White develops and prepares castling.",
      "Black brings the bishop out before ...e6 locks it in, and it eyes the b1-h7 diagonal.",
      "White takes the center and opens the c1-bishop.",
      "Black closes the b3-g8 diagonal and frees the f8-bishop; the c8-bishop is already outside.",
      "White castles and keeps the pieces ready.",
      "Black develops and prepares castling."
    ],
    "idea": "White offers an early pawn in an Accelerated Panov style. Black takes it only briefly: after ...Nf6 and ...Nxd5 the pawn comes back and Black develops with ease.",
    "plans": [
      "Win the pawn back at once with ...Nf6 and ...Nxd5.",
      "Retreat the knight to b6 and develop ...Nc6, ...Bf5 and only then ...e6.",
      "Castle short and use the open c-file.",
      "Watch the d4-d5 break by White."
    ],
    "keyIdeas": [
      "After cxd5 play ...Nf6 and regain the pawn with ...Nxd5.",
      "...Nb6 hits the bishop and keeps the knight safe.",
      "Close the diagonal with ...e6 and finish development."
    ],
    "sidelines": [
      {
        "atPly": 4,
        "move": "cxd5",
        "reply": [
          "cxd5",
          "exd5",
          "Nf6"
        ],
        "note": "If White takes on d5 with the c-pawn, recapture and answer exd5 with ...Nf6: you win the d5 pawn back and reach the same position as the main line."
      },
      {
        "atPly": 10,
        "move": "Nf3",
        "reply": [
          "Nc6",
          "Bc4",
          "Nb6"
        ],
        "note": "If White plays Bc4, kick the bishop with ...Nb6. Then continue with ...e6 and ...Bf5 for a healthy position."
      },
      {
        "atPly": 16,
        "move": "O-O",
        "reply": [
          "e6",
          "d4",
          "Be7"
        ],
        "note": "If White castles first, play ...e6 and ...Be7; after d4 you are back in the main line."
      },
      {
        "atPly": 4,
        "move": "d4",
        "reply": [
          "dxe4",
          "Nc3",
          "e5"
        ],
        "note": "If White plays d4 at once, take the pawn with ...dxe4 and hit the center with ...e5."
      },
      {
        "atPly": 10,
        "move": "Nf3",
        "reply": [
          "Nc6",
          "Bb5",
          "g6"
        ],
        "note": "If White develops with Nf3, answer ...Nc6; after Bb5 ...g6 is safe."
      }
    ]
  },
  {
    "id": "e5-vs-ruy",
    "family": "Ruy Lopez",
    "name": "Ruy Lopez: Closed Variation (Black's side)",
    "color": "black",
    "level": "beginner",
    "tagline": "Chase the bishop, keep e5 solid",
    "moves": [
      "e4",
      "e5",
      "Nf3",
      "Nc6",
      "Bb5",
      "a6",
      "Ba4",
      "Nf6",
      "O-O",
      "Be7",
      "Re1",
      "b5",
      "Bb3",
      "d6",
      "c3",
      "O-O"
    ],
    "why": [
      "White takes the center.",
      "Black takes his share of the center.",
      "White attacks e5.",
      "Black defends e5 and develops.",
      "The Ruy Lopez: the bishop pressures the knight that guards e5.",
      "Black asks the bishop what it wants to do.",
      "The bishop keeps the pressure on c6.",
      "Black develops and hits e4.",
      "White castles and lets e4 hang for now.",
      "Black develops and prepares castling; the e4-pawn is not really free.",
      "The rook defends e4 and eyes the e-file.",
      "Black chases the bishop away.",
      "The bishop retreats and stays on the diagonal.",
      "Black defends e5 and frees the c8-bishop.",
      "White prepares d4 and gives the bishop a retreat.",
      "Black castles and finishes the basic setup."
    ],
    "idea": "As Black you defend e5, chase the bishop with ...a6 and ...b5, and build the classic ...d6, ...Be7 and ...O-O setup. The position is solid and gives you lots of play later.",
    "plans": [
      "Defend e5 with ...Nc6 and ...d6.",
      "Use ...a6 and ...b5 to push the bishop back.",
      "Castle and then prepare ...Na5 and ...c5.",
      "Break with ...d5 or ...c5 when the time is right."
    ],
    "keyIdeas": [
      "...a6 and ...b5 chase the bishop away.",
      "Keep e5 protected and castle quickly.",
      "Plan ...Na5 and ...c5 to fight for the center."
    ],
    "sidelines": [
      {
        "atPly": 6,
        "move": "Bxc6",
        "reply": [
          "dxc6",
          "O-O",
          "f6"
        ],
        "note": "If White trades on c6, recapture with the d-pawn: you get the bishop pair and solid pawns, and ...f6 holds e5."
      },
      {
        "atPly": 8,
        "move": "d3",
        "reply": [
          "b5",
          "Bb3",
          "Bc5"
        ],
        "note": "If White plays the quiet d3, chase the bishop with ...b5 and develop ...Bc5."
      }
    ]
  },
  {
    "id": "e5-vs-vienna",
    "family": "Vienna Game",
    "name": "Vienna Game: Black's setup with ...Nf6 and ...d5",
    "color": "black",
    "level": "beginner",
    "tagline": "Hit back in the center against f4",
    "moves": [
      "e4",
      "e5",
      "Nc3",
      "Nf6",
      "f4",
      "d5",
      "fxe5",
      "Nxe4",
      "Nf3",
      "Be7",
      "d4",
      "O-O",
      "Bd3",
      "f5"
    ],
    "why": [
      "White takes the center.",
      "Black takes his share of the center.",
      "The Vienna: White develops and guards e4.",
      "Black develops and attacks e4.",
      "The Vienna Gambit: White strikes at e5 and opens the f-file.",
      "Black counterattacks in the center.",
      "White takes the pawn on e5.",
      "Black wins the e4-pawn back and puts a knight in the center.",
      "White develops and prepares d4.",
      "Black develops and prepares castling.",
      "White builds a big center.",
      "Black castles to safety.",
      "White attacks the knight on e4.",
      "Black supports the knight and fights for space."
    ],
    "idea": "Black answers the Vienna Gambit with the central counter ...d5. After fxe5 Nxe4 Black's pieces are active and the center is balanced.",
    "plans": [
      "Counter in the center with ...d5 right after f4.",
      "Win the e4-pawn back with ...Nxe4.",
      "Develop with ...Be7 and ...O-O, then support the knight with ...f5.",
      "Avoid grabbing pawns that open lines against your king."
    ],
    "keyIdeas": [
      "Meet f4 with ...d5, not with a passive move.",
      "After fxe5 take back on e4 with the knight.",
      "Develop and castle before starting new fights."
    ],
    "sidelines": [
      {
        "atPly": 8,
        "move": "Qf3",
        "reply": [
          "Nc6",
          "Nxe4",
          "dxe4",
          "Qxe4",
          "Be6"
        ],
        "note": "If White plays Qf3, develop with ...Nc6; after the trades on e4 put the bishop on e6, and Black's position is healthy."
      },
      {
        "atPly": 4,
        "move": "Bc4",
        "reply": [
          "Nxe4",
          "Nxe4",
          "d5",
          "Bd3",
          "dxe4",
          "Bxe4",
          "Bd6"
        ],
        "note": "If White takes the knight on e4, fork bishop and knight with ...d5; you come out on top and can develop calmly with ...Bd6."
      },
      {
        "atPly": 4,
        "move": "Bc4",
        "reply": [
          "Nxe4",
          "Qh5",
          "Nd6",
          "Bb3",
          "Be7"
        ],
        "note": "If White plays Bc4, take on e4. After Qh5 retreat ...Nd6, which hits the bishop and blocks the queen's attack; then develop with ...Be7."
      },
      {
        "atPly": 4,
        "move": "g3",
        "reply": [
          "d5",
          "exd5",
          "Nxd5"
        ],
        "note": "If White fianchettoes, strike with ...d5 and recapture with the knight."
      },
      {
        "atPly": 10,
        "move": "Qe2",
        "reply": [
          "Nxc3",
          "dxc3",
          "c5"
        ],
        "note": "If White plays Qe2, trade the strong knight on c3 and hit the center with ...c5; the doubled pawns give Black an easy game."
      }
    ]
  },
  {
    "id": "slav-vs-e3",
    "family": "Slav Defense",
    "name": "Slav Defense: vs the Quiet e3 Setup",
    "color": "black",
    "level": "beginner",
    "tagline": "Bishop out first, then ...e6",
    "moves": [
      "d4",
      "d5",
      "c4",
      "c6",
      "Nf3",
      "Nf6",
      "e3",
      "Bf5",
      "Nc3",
      "e6",
      "Nh4",
      "Bg6",
      "Nxg6",
      "hxg6",
      "Bd2",
      "Nbd7",
      "Qc2",
      "Be7"
    ],
    "why": [
      "White takes the center.",
      "Black takes the center too.",
      "White attacks d5.",
      "The Slav: the c-pawn supports d5 and leaves the c8-bishop free.",
      "White develops and eyes e5.",
      "Black develops and defends d5.",
      "White opens the bishop on f1 and supports d4.",
      "Black brings out the bishop before ...e6 closes it in.",
      "White develops and adds pressure on d5.",
      "Black solidifies d5 and the center.",
      "White tries to win the bishop pair.",
      "The bishop steps back and keeps the diagonal.",
      "White takes the bishop.",
      "Black recaptures and opens the h-file for the rook.",
      "White develops the bishop and connects the rooks.",
      "Black develops the knight and keeps ...e5 in view.",
      "White develops the queen and eyes the c-file.",
      "Black develops the bishop and prepares to castle.",
    ],
    "idea": "Black plays the Slav with the bishop outside the pawn chain. After ...e6 the structure is rock solid and the bishop is already active.",
    "plans": [
      "Develop the bishop to f5 before playing ...e6.",
      "Answer Nh4 with ...Bg6 and recapture with the h-pawn.",
      "Develop ...Nbd7 and ...Be7 or ...Bd6 and castle.",
      "Break with ...dxc4 and ...e5 or ...c5 later."
    ],
    "keyIdeas": [
      "Play ...Bf5 before ...e6 so the bishop is not locked in.",
      "Meet Nh4 with ...Bg6: the h-file opens for you.",
      "Keep d5 solid and develop quietly."
    ],
    "sidelines": [
      {
        "atPly": 8,
        "move": "Bd3",
        "reply": [
          "Bxd3",
          "Qxd3",
          "e6"
        ],
        "note": "If White plays Bd3 at once, trade bishops with ...Bxd3 and follow with ...e6."
      },
      {
        "atPly": 14,
        "move": "Bd3",
        "reply": [
          "Nbd7",
          "O-O",
          "Bd6"
        ],
        "note": "If White develops the bishop to d3, play ...Nbd7 first and then ...Bd6 to control e5."
      },
      {
        "atPly": 4,
        "move": "Nc3",
        "reply": [
          "Nf6",
          "e3",
          "Bf5"
        ],
        "note": "If White plays Nc3 first, develop with ...Nf6; after e3 get the bishop out to f5 before closing the diagonal with ...e6."
      }
    ]
  },
  {
    "id": "slav-vs-exchange",
    "family": "Slav Defense",
    "name": "Slav Defense: vs the Exchange Variation",
    "color": "black",
    "level": "beginner",
    "tagline": "A symmetrical structure, easy development",
    "moves": [
      "d4",
      "d5",
      "c4",
      "c6",
      "cxd5",
      "cxd5",
      "Nc3",
      "Nf6",
      "Bf4",
      "Nc6",
      "e3",
      "Bf5",
      "Nf3",
      "e6",
      "Bd3",
      "Bxd3",
      "Qxd3",
      "Bd6",
      "Bxd6",
      "Qxd6",
      "O-O",
      "O-O"
    ],
    "why": [
      "White takes the center.",
      "Black takes the center too.",
      "White attacks d5.",
      "The Slav: the c-pawn supports d5 and leaves the c8-bishop free.",
      "White exchanges to simplify the position.",
      "Black recaptures and opens the c-file.",
      "White develops and pressures d5.",
      "Black develops and guards d5.",
      "White develops the bishop outside the pawn chain.",
      "Black develops and pressures d4.",
      "White protects d4 and opens the f1-bishop.",
      "Black brings out the bishop too.",
      "White develops and guards d4 again.",
      "Black solidifies d5 and frees the f8-bishop.",
      "White offers to trade the light-squared bishops.",
      "Black trades the bishops: the c8-bishop was the only piece without a good square.",
      "White recaptures with the queen and keeps the pieces coordinated.",
      "Black develops the bishop and trades the dark bishops too.",
      "White trades the bishops to ease the symmetrical position.",
      "Black recaptures with the queen and keeps the center under control.",
      "White castles.",
      "Black castles too: a level, symmetrical game."
    ],
    "idea": "After the Exchange the structure is symmetrical. Black develops every piece to an active square, keeps d5 solid and avoids early errors like a hasty ...Nb4.",
    "plans": [
      "Mirror White's development: ...Nf6, ...Nc6, ...Bf5.",
      "Close the center with ...e6 and finish development.",
      "Use the open c-file and look for rook trades.",
      "Be careful with Bb5 or Nb5 ideas against the c-file."
    ],
    "keyIdeas": [
      "Symmetrical structure: stay solid and develop every piece.",
      "Meet Bf4 with ...Nc6 and ...Bf5.",
      "Watch the c-file and the b5-square."
    ],
    "sidelines": [
      {
        "atPly": 8,
        "move": "Bg5",
        "reply": [
          "Nc6",
          "e3",
          "e6",
          "Nf3",
          "Be7"
        ],
        "note": "If White quietly plays e3 after the pin, close the center with ...e6 and develop ...Be7; the structure is solid and equal."
      },
      {
        "atPly": 8,
        "move": "Bg5",
        "reply": [
          "Nc6",
          "Bxf6",
          "gxf6"
        ],
        "note": "If White pins with Bg5, answer ...Nc6; after Bxf6 recapture with the g-pawn: the broken structure is fine because d5 is protected and ...e6 follows."
      },
      {
        "atPly": 12,
        "move": "Qb3",
        "reply": [
          "Na5",
          "Qa4+",
          "Bd7",
          "Qc2"
        ],
        "note": "If White plays Qb3, attack the queen with ...Na5 and block the check with ...Bd7; the bishop is not trapped."
      },
      {
        "atPly": 4,
        "move": "Nc3",
        "reply": [
          "Nf6",
          "cxd5",
          "cxd5"
        ],
        "note": "If White plays Nc3 first, develop with ...Nf6; when he captures on d5, recapture with the c-pawn to reach the Exchange Slav."
      }
    ]
  },
  {
    "id": "dutch-vs-staunton",
    "family": "Dutch Defense",
    "name": "Dutch Defense: vs the Staunton Gambit",
    "color": "black",
    "level": "intermediate",
    "tagline": "Take the pawn and give it back calmly",
    "moves": [
      "d4",
      "f5",
      "e4",
      "fxe4",
      "Nc3",
      "Nf6",
      "Bg5",
      "Nc6",
      "d5",
      "Ne5",
      "Qd4",
      "Nf7",
      "Bxf6",
      "exf6",
      "Nxe4",
      "Be7"
    ],
    "why": [
      "White takes the center.",
      "The Dutch: Black controls e4.",
      "The Staunton Gambit: White offers a pawn for fast development.",
      "Black accepts the pawn.",
      "White develops and wants to win back e4.",
      "Black develops and guards the e4-pawn.",
      "White pins the knight and adds pressure on e4.",
      "Black attacks d4 and prepares to meet d5.",
      "White gains space and kicks the knight.",
      "The knight jumps to a strong central square.",
      "White attacks the knight and eyes the e4-pawn.",
      "The knight retreats safely and watches d6 and h6.",
      "White removes the f6-knight.",
      "Black recaptures with the e-pawn, gaining the center and freeing the bishop.",
      "White regains the pawn.",
      "Black develops and prepares castling."
    ],
    "idea": "Black takes the gambit pawn, but does not hold on to it for long. After ...Nc6 and ...Ne5 Black dodges the attack and reaches a safe, healthy position.",
    "plans": [
      "Take on e4 and develop with ...Nf6.",
      "Meet Bg5 with ...Nc6, and after d5 jump to e5.",
      "Retreat ...Nf7, trade the bishop and recapture with ...exf6.",
      "Develop ...Be7 and castle."
    ],
    "keyIdeas": [
      "Take the pawn, then develop quickly.",
      "Answer Bg5 with ...Nc6 and ...Ne5.",
      "Recapture on f6 with the e-pawn to keep the center."
    ],
    "sidelines": [
      {
        "atPly": 8,
        "move": "Bxf6",
        "reply": [
          "exf6",
          "d5",
          "Ne5"
        ],
        "note": "If White takes on f6, recapture with the e-pawn; after d5 the knight jumps to e5, a strong central square."
      },
      {
        "atPly": 6,
        "move": "f3",
        "reply": [
          "d5",
          "fxe4",
          "dxe4"
        ],
        "note": "If White plays f3 to rebuild the center, hit back with ...d5 and win the e4 square."
      },
      {
        "atPly": 10,
        "move": "Qe2",
        "reply": [
          "Nf7",
          "Bxf6",
          "exf6"
        ],
        "note": "If White plays Qe2 instead of Qd4, retreat the knight to f7 and recapture on f6 with the e-pawn; you keep the extra pawn's center."
      }
    ]
  },
  {
    "id": "french-vs-advance",
    "family": "French Defense",
    "name": "French Defense: vs the Advance Variation",
    "color": "black",
    "level": "intermediate",
    "tagline": "Hit the d4-pawn from every side",
    "moves": [
      "e4",
      "e6",
      "d4",
      "d5",
      "e5",
      "c5",
      "c3",
      "Nc6",
      "Nf3",
      "Qb6",
      "a3",
      "c4",
      "Nbd2",
      "Na5",
      "Be2",
      "Bd7",
      "O-O",
      "Ne7"
    ],
    "why": [
      "White takes the center.",
      "The French: Black prepares ...d5.",
      "White builds a big center.",
      "Black challenges e4.",
      "The Advance: White gains space and shuts the center.",
      "Black attacks the base of the pawn chain at once.",
      "White supports d4.",
      "Black adds pressure on d4.",
      "White defends d4 and develops.",
      "Black hits d4 and b2.",
      "White stops ...Bb4 and prepares b4.",
      "Black grabs space and blocks the queenside.",
      "White develops and eyes c4.",
      "Black supports c4 and eyes b3.",
      "White develops and targets c4.",
      "Black develops the bishop.",
      "White castles.",
      "Black brings the last knight toward the kingside."
    ],
    "idea": "Black attacks White's pawn chain at the base with ...c5, ...Nc6 and ...Qb6, then closes the queenside with ...c4. The plan is to win space there and strike back at e5 and d4.",
    "plans": [
      "Attack d4 with ...c5, ...Nc6 and ...Qb6.",
      "Play ...c4 to cramp White's queenside.",
      "Bring the knights to a5 and e7 and hit e5 and d4.",
      "Prepare ...f6 to break open the kingside."
    ],
    "keyIdeas": [
      "Attack the base of the chain at d4.",
      "...c4 gains queenside space.",
      "Use ...f6 to challenge the e5-pawn."
    ],
    "sidelines": [
      {
        "atPly": 8,
        "move": "Bd3",
        "reply": [
          "cxd4",
          "Nf3",
          "dxc3"
        ],
        "note": "If White plays Bd3, take on d4 and grab the pawn: Black keeps the extra material."
      },
      {
        "atPly": 12,
        "move": "Be2",
        "reply": [
          "Na5",
          "O-O",
          "Bd7"
        ],
        "note": "If White plays Be2 first, still put the knight on a5 and follow with ...Bd7. The pawn on c4 cramps White's queenside."
      },
      {
        "atPly": 8,
        "move": "Bd3",
        "reply": [
          "cxd4",
          "cxd4",
          "Nxd4"
        ],
        "note": "If White recaptures on d4, take it with the knight: without Nf3 the pawn is only defended by the queen, so Black wins a pawn."
      },
      {
        "atPly": 10,
        "move": "Be2",
        "reply": [
          "cxd4",
          "cxd4",
          "Nh6"
        ],
        "note": "If White plays Be2, take on d4 and bring the knight toward f5 with ...Nh6."
      }
    ]
  },
  {
    "id": "french-vs-tarrasch",
    "family": "French Defense",
    "name": "French Defense: vs the Tarrasch Variation",
    "color": "black",
    "level": "intermediate",
    "tagline": "Open play with an active queen",
    "moves": [
      "e4",
      "e6",
      "d4",
      "d5",
      "Nd2",
      "c5",
      "exd5",
      "Qxd5",
      "Ngf3",
      "cxd4",
      "Bc4",
      "Qd6",
      "O-O",
      "Nf6",
      "Nb3",
      "Nc6",
      "Nbxd4",
      "Nxd4",
      "Nxd4",
      "a6"
    ],
    "why": [
      "White takes the center.",
      "The French: Black prepares ...d5.",
      "White builds the center.",
      "Black challenges e4.",
      "The Tarrasch: the knight avoids the pin and keeps the c-pawn free.",
      "Black attacks the base of the white center.",
      "White opens the center.",
      "The queen recaptures and avoids an isolated pawn.",
      "White develops and eyes d4.",
      "Black takes the d4-pawn.",
      "White attacks the queen and develops.",
      "The queen steps back and guards d4.",
      "White castles and offers the d4-pawn back.",
      "Black develops and prepares castling.",
      "White prepares to win the pawn back.",
      "Black adds another defender of d4.",
      "White regains the pawn.",
      "Black trades a defender off.",
      "White recaptures with the knight.",
      "Black stops Bb5 and gives the bishop a retreat square."
    ],
    "idea": "Black takes the open play head on: ...c5, ...Qxd5 and ...cxd4. White regains the pawn, but Black's pieces are well placed and the game is equal.",
    "plans": [
      "Strike with ...c5 and recapture on d5 with the queen.",
      "Keep an eye on d4 and the Bc4 diagonal.",
      "Develop ...Nf6 and ...Nc6, then castle.",
      "Use the half-open c-file for counterplay."
    ],
    "keyIdeas": [
      "Meet the Tarrasch with ...c5 and play actively.",
      "Recapture on d5 with the queen to avoid an isolated pawn.",
      "The pawn on d4 is regained, so just keep developing."
    ],
    "sidelines": [
      {
        "atPly": 6,
        "move": "Ngf3",
        "reply": [
          "Nc6",
          "exd5",
          "exd5"
        ],
        "note": "If White develops with Nf3, add ...Nc6 and recapture with the e-pawn."
      },
      {
        "atPly": 12,
        "move": "Nb3",
        "reply": [
          "Qb4+",
          "Nbd2",
          "Nc6"
        ],
        "note": "If White plays Nb3 too early, check with ...Qb4+ and keep the pawn."
      }
    ]
  },
  {
    "id": "scandinavian-vs-nf3",
    "family": "Scandinavian Defense",
    "name": "Scandinavian Defense: vs 3.d4 and 3.Nf3",
    "color": "black",
    "level": "intermediate",
    "tagline": "Develop the bishop before ...e6",
    "moves": [
      "e4",
      "d5",
      "exd5",
      "Qxd5",
      "d4",
      "Nf6",
      "Nf3",
      "Bg4",
      "Be2",
      "Nc6",
      "h3",
      "Bxf3",
      "Bxf3",
      "Qd7",
      "c3",
      "e5"
    ],
    "why": [
      "White takes the center.",
      "The Scandinavian: Black attacks e4 at once.",
      "White takes the pawn.",
      "The queen recaptures right away.",
      "White builds a pawn center.",
      "Black develops and watches e4 and d5.",
      "White develops and covers e5.",
      "Black brings out the bishop before closing it in and pins the Nf3, a main defender of d4.",
      "White develops and unpins the knight.",
      "Black develops and hits d4 before the queen is chased.",
      "White asks the bishop what it wants to do.",
      "Black trades the bishop for a knight; the pawn center needs the Nf3.",
      "White recaptures and attacks the queen.",
      "The queen steps away and keeps an eye on d4.",
      "White supports d4 and takes away b4 and d4 from Black's pieces.",
      "Black hits the center and prepares ...O-O-O or ...Rd8."
    ],
    "idea": "After 3.d4 and 3.Nf3 White does not chase the queen at once. Black develops in peace: ...Nf6, ...Bg4, ...Nc6 and ...e5 or ...e6, with a solid and active setup.",
    "plans": [
      "Develop the knights and the light-squared bishop to active squares before ...e6.",
      "Pin the Nf3 with ...Bg4 and trade it for a knight when White plays h3.",
      "Keep the queen safe from Nc3 tempo moves.",
      "Castle long or short and play ...e5 or ...O-O-O to complete the setup."
    ],
    "keyIdeas": [
      "Get the bishop out before ...e6.",
      "Watch for Nc3 hitting the queen.",
      "Solid development beats early adventures."
    ],
    "sidelines": [
      {
        "atPly": 8,
        "move": "Nc3",
        "reply": [
          "Qh5",
          "Be2",
          "Nc6"
        ],
        "note": "After Nc3 and ...Qh5, the quiet Be2 is met by ...Nc6; the pin on f3 keeps White busy and Black's development is easy."
      },
      {
        "atPly": 4,
        "move": "Nf3",
        "reply": [
          "Bg4",
          "Be2",
          "Nc6"
        ],
        "note": "If White plays Nf3 first, pin the knight with ...Bg4 and add ...Nc6."
      },
      {
        "atPly": 8,
        "move": "Nc3",
        "reply": [
          "Qh5",
          "Bf4",
          "Bxf3"
        ],
        "note": "If White hits the queen with Nc3, step to h5; after Bf4 trade the pinned knight with ...Bxf3 and the queen stays active."
      }
    ]
  },
  {
    "id": "qgd-vs-exchange",
    "family": "Queen's Gambit",
    "name": "Queen's Gambit Declined: vs the Exchange Variation",
    "color": "black",
    "level": "intermediate",
    "tagline": "Know the plans of both sides",
    "moves": [
      "d4",
      "d5",
      "c4",
      "e6",
      "Nc3",
      "Nf6",
      "cxd5",
      "exd5",
      "Bg5",
      "Be7",
      "e3",
      "c6",
      "Bd3",
      "Nbd7",
      "Qc2",
      "O-O",
      "Nf3",
      "Re8",
      "O-O",
      "Nf8"
    ],
    "why": [
      "White takes the center.",
      "Black takes the center too.",
      "White attacks d5.",
      "Black supports d5 with a pawn.",
      "White develops and adds pressure on d5.",
      "Black develops and defends d5.",
      "White trades pawns to open the c-file and create a clear structure.",
      "Black recaptures and opens the bishop and e-file.",
      "White pins the knight.",
      "Black breaks the pin and prepares to castle.",
      "White opens the f1-bishop and supports d4.",
      "Black supports d5 and makes room for ...Nbd7.",
      "White aims the bishop at the kingside.",
      "Black develops and covers e5.",
      "White lines up the queen behind the c-file and eyes h7 together with the bishop.",
      "Black castles to safety.",
      "White develops.",
      "Black puts a rook on the e-file and prepares to regroup.",
      "White castles.",
      "The knight heads to g6 or e6 and guards the king."
    ],
    "idea": "After the Exchange, White often goes for the minority attack on the queenside, while Black plays in the center and on the kingside. Black develops with ...c6, ...Nbd7 and ...Nf8 and keeps the position flexible.",
    "plans": [
      "Break the Bg5 pin with ...Be7 and castle.",
      "Support the center with ...c6 and ...Nbd7.",
      "Regroup with ...Re8 and ...Nf8-g6 or e6.",
      "Counter White's minority attack with ...Ne4 or ...a5."
    ],
    "keyIdeas": [
      "Know the structure: White plays b4-b5, Black plays in the center.",
      "...Nf8 and ...Ng6 are the key regrouping moves.",
      "Trade a pair of pieces to ease the position."
    ],
    "sidelines": [
      {
        "atPly": 8,
        "move": "Nf3",
        "reply": [
          "c6",
          "Bg5",
          "Be7"
        ],
        "note": "If White develops the knight first, support d5 with ...c6 and meet Bg5 with ...Be7 to break the pin."
      },
      {
        "atPly": 12,
        "move": "Nf3",
        "reply": [
          "Bf5",
          "Bd3",
          "Bxd3"
        ],
        "note": "If White plays Nf3 first, develop the c8-bishop to f5 while it is still free, and trade it for White's good bishop."
      },
      {
        "atPly": 16,
        "move": "Nge2",
        "reply": [
          "Re8",
          "f3",
          "Nf8"
        ],
        "note": "If White develops the knight to e2, put a rook on e8; after f3 reroute the knight via f8 to e6."
      }
    ]
  },
  {
    "id": "qgd-vs-catalan",
    "family": "Catalan Opening",
    "name": "Catalan Opening: Open and Closed Setups (Black's side)",
    "color": "black",
    "level": "intermediate",
    "tagline": "Take the pawn and give it back safely",
    "moves": [
      "d4",
      "Nf6",
      "c4",
      "e6",
      "g3",
      "d5",
      "Bg2",
      "Be7",
      "Nf3",
      "O-O",
      "O-O",
      "dxc4",
      "Qc2",
      "a6",
      "Qxc4",
      "b5",
      "Qc2",
      "Bb7"
    ],
    "why": [
      "White takes the center.",
      "Black develops and controls e5.",
      "White gains space and attacks d5.",
      "Black prepares ...d5.",
      "The Catalan: the bishop will go to g2 for long-diagonal pressure.",
      "Black takes his share of the center.",
      "The bishop attacks d5 and queenside targets.",
      "Black develops and prepares castling.",
      "White develops and supports the center.",
      "Black castles to safety.",
      "White castles.",
      "Black takes the c4-pawn and eases the central tension.",
      "White prepares to win the pawn back.",
      "Black prepares ...b5 to hold the extra pawn.",
      "White wins the pawn back.",
      "Black grabs queenside space and blocks the queen.",
      "White steps the queen out of the way and prepares Bf4/Nc3.",
      "Black develops the bishop onto the long diagonal and challenges the Bg2."
    ],
    "idea": "Black takes the c4-pawn and tries to hold it just long enough to finish development. Then ...b5 and ...Bb7 hit the long diagonal and the position is balanced.",
    "plans": [
      "Castle early and take on c4 when it is safe.",
      "Support the extra pawn with ...a6 and ...b5.",
      "Place the bishop on b7 to fight the long diagonal.",
      "Look for ...c5 to break open the center."
    ],
    "keyIdeas": [
      "Take on c4 once you are castled.",
      "Use ...a6 and ...b5 to keep the pawn or gain time.",
      "Fight the long diagonal with ...Bb7 and ...c5."
    ],
    "sidelines": [
      {
        "atPly": 10,
        "move": "Qc2",
        "reply": [
          "c5",
          "O-O",
          "cxd4",
          "Nxd4"
        ],
        "note": "If White plays Qc2 before castling, strike with ...c5 and take on d4; after dxc5 instead, check on a5."
      },
      {
        "atPly": 14,
        "move": "a4",
        "reply": [
          "Bd7",
          "Qxc4",
          "Bc6"
        ],
        "note": "If White plays a4 first, stop the queenside pawn storm with ...Bd7 and trade the knight or bishop later; ...Bc6 hits the queen and the long diagonal."
      },
      {
        "atPly": 8,
        "move": "Nc3",
        "reply": [
          "O-O",
          "Nf3",
          "Nbd7"
        ],
        "note": "If White plays Nc3 early, castle and develop with ...Nbd7."
      }
    ]
  },
  {
    "id": "nimzo-vs-samisch",
    "family": "Nimzo-Indian Defense",
    "name": "Nimzo-Indian Defense: vs the Samisch Variation",
    "color": "black",
    "level": "intermediate",
    "tagline": "Trade the bishop, aim at the c3-pawns",
    "moves": [
      "d4",
      "Nf6",
      "c4",
      "e6",
      "Nc3",
      "Bb4",
      "a3",
      "Bxc3+",
      "bxc3",
      "c5",
      "e3",
      "Nc6",
      "Bd3",
      "O-O",
      "Ne2",
      "b6",
      "e4",
      "Ne8"
    ],
    "why": [
      "White takes the center.",
      "Black develops and controls e4.",
      "White gains space.",
      "Black opens the f8-bishop and prepares ...Bb4.",
      "White develops and controls e4.",
      "The Nimzo-Indian: the bishop pins the knight on c3.",
      "The Samisch: White asks the bishop to decide at once.",
      "Black gives up the bishop pair to double White's pawns.",
      "White recaptures and has a big center but weak pawns.",
      "Black attacks d4 and the c3 pawns.",
      "White supports d4 and opens the f1-bishop.",
      "Black adds pressure on d4.",
      "White develops and eyes the kingside.",
      "Black castles and prepares ...b6.",
      "White keeps flexibility and avoids the pin on f3.",
      "Black prepares ...Ba6 to hit the c4-pawn.",
      "White builds the center.",
      "The knight retreats to make room and hit c3 and d4."
    ],
    "idea": "Black gives up the bishop for the knight to double White's pawns. White gets the bishop pair and a big center, but the c3 and c4 pawns can become targets.",
    "plans": [
      "Attack the doubled c-pawns with ...c5, ...Nc6 and ...b6.",
      "Place the bishop on a6 to hit c4.",
      "Make the knight retreat to e8 or a5 and keep the kingside safe.",
      "Fight the center with ...d6, ...e5 or ...Qc7."
    ],
    "keyIdeas": [
      "Doubled c-pawns are targets, so attack them.",
      "White's bishop pair is strong only if the center opens.",
      "Keep pieces coordinated and break with ...e5 at the right moment."
    ],
    "sidelines": [
      {
        "atPly": 10,
        "move": "f3",
        "reply": [
          "Nc6",
          "e4",
          "d6"
        ],
        "note": "If White plays f3 for a big center, develop with ...Nc6 and keep d6 and e5 under control."
      },
      {
        "atPly": 12,
        "move": "Nf3",
        "reply": [
          "d6",
          "Bd3",
          "e5"
        ],
        "note": "If White plays Nf3, play ...d6 and break with ...e5."
      },
      {
        "atPly": 16,
        "move": "O-O",
        "reply": [
          "Ba6",
          "e4",
          "Ne8"
        ],
        "note": "If White castles instead of playing e4, hit the c4-pawn with ...Ba6; if e4 comes anyway, the usual ...Ne8 keeps everything covered."
      }
    ]
  },
  {
    "id": "ruy-vs-berlin",
    "family": "Ruy Lopez",
    "name": "Ruy Lopez: Anti-Berlin with d3",
    "color": "white",
    "level": "advanced",
    "tagline": "Avoid the Berlin endgame with d3",
    "moves": [
      "e4",
      "e5",
      "Nf3",
      "Nc6",
      "Bb5",
      "Nf6",
      "d3",
      "Bc5",
      "c3",
      "O-O",
      "O-O",
      "d6",
      "Nbd2",
      "a6",
      "Ba4",
      "Ba7",
      "h3",
      "Ne7",
      "Re1",
      "Ng6"
    ],
    "why": [
      "Takes the center.",
      "Black takes his share of the center.",
      "Develops and attacks e5.",
      "Defends e5 and develops.",
      "The Ruy Lopez: the bishop pressures the defender of e5.",
      "The Berlin: Black develops and attacks e4.",
      "The anti-Berlin: White avoids the Berlin endgame and guards e4 solidly.",
      "Black develops the bishop to an active square.",
      "Prepares d4 and gives the bishop a retreat.",
      "Black castles to safety.",
      "White castles.",
      "Black supports e5 and frees the c8-bishop.",
      "The knight guards e4, heads for f1-g3 and leaves the c-pawn free to support d4.",
      "Black asks the bishop what it wants to do.",
      "The bishop keeps the pin on c6.",
      "Black moves the bishop out of d4's reach and keeps pressure on f2.",
      "Stops ...Bg4 and ...Ng4 so the knights cannot be pinned or hit.",
      "Black brings the knight toward g6.",
      "The rook guards e4 and supports a later d4.",
      "Black's knight reaches g6, eyeing f4 and h4."
    ],
    "idea": "White avoids the heavily analyzed Berlin endgame by playing d3 instead of castling. The game becomes a slow maneuvering fight where the better-placed pieces count.",
    "plans": [
      "Support the center with c3 and d3, then prepare d4.",
      "Reroute the queen's knight with Nbd2-f1-g3.",
      "Keep the bishop on the a4-e8 diagonal, or retreat it to b3 or c2 when needed.",
      "Use h3 and g4-type ideas only after careful preparation."
    ],
    "keyIdeas": [
      "d3 and c3 give a flexible, solid center.",
      "Nbd2 and h3 keep e4 safe and stop the pins on your knights.",
      "Patience: the game is decided by maneuvering."
    ],
    "sidelines": [
      {
        "atPly": 7,
        "move": "Be7",
        "reply": [
          "Bxc6",
          "bxc6",
          "Nxe5"
        ],
        "note": "If Black plays ...Be7, trade on c6 and take the e5-pawn."
      },
      {
        "atPly": 7,
        "move": "Be7",
        "reply": [
          "Bxc6",
          "dxc6",
          "Nxe5"
        ],
        "note": "If Black recaptures with the d-pawn, the e5-pawn is hanging: take it with the knight and enjoy an extra pawn."
      },
      {
        "atPly": 9,
        "move": "d6",
        "reply": [
          "d4",
          "exd4",
          "cxd4"
        ],
        "note": "After ...d6 strike with d4 at once; recapture with the c-pawn."
      },
      {
        "atPly": 11,
        "move": "Re8",
        "reply": [
          "Nbd2",
          "a6",
          "Ba4"
        ],
        "note": "If Black puts the rook on e8 first, bring the knight to d2 to guard e4 and keep the bishop on the pin."
      }
    ]
  },
  {
    "id": "petrov-vs-nc3",
    "family": "Petrov's Defense",
    "name": "Petrov's Defense: vs the 5.Nc3 Line",
    "color": "black",
    "level": "advanced",
    "tagline": "Trade knights, then castle and counter",
    "moves": [
      "e4",
      "e5",
      "Nf3",
      "Nf6",
      "Nxe5",
      "d6",
      "Nf3",
      "Nxe4",
      "Nc3",
      "Nxc3",
      "dxc3",
      "Be7",
      "Be3",
      "Nc6",
      "Qd2",
      "Be6",
      "O-O-O",
      "Qd7"
    ],
    "why": [
      "White takes the center.",
      "Black takes his share of the center.",
      "White attacks e5.",
      "The Petrov: Black counterattacks e4.",
      "White takes the e5-pawn.",
      "Black kicks the knight away before taking e4.",
      "The knight retreats.",
      "Black takes e4, regaining the pawn.",
      "White attacks the knight on e4.",
      "Black trades knights.",
      "White recaptures and opens the queen and the c1-bishop.",
      "Black develops and prepares castling.",
      "White develops the bishop and eyes b6.",
      "Black develops and eyes d4.",
      "White prepares to castle long.",
      "Black develops the bishop and adds control of d5.",
      "White castles long and puts the king on the queenside.",
      "The queen connects the pieces and prepares to castle."
    ],
    "idea": "After the early knight trades White gets a lead in development, but Black has a solid position. Black develops with ...Be7, ...Nc6, ...Be6 and then castles, and the symmetrical structure is easy to play.",
    "plans": [
      "Recapture on e4 only after ...d6 has kicked the knight.",
      "Trade knights on c3 and develop with ...Be7 and ...Nc6.",
      "Place the bishop on e6 and castle long or short.",
      "Watch for Ng5 or a plan with h4 on the other side."
    ],
    "keyIdeas": [
      "Never take e4 before playing ...d6.",
      "Trade pieces: White's lead in development fades.",
      "Develop smoothly and keep the king safe."
    ],
    "sidelines": [
      {
        "atPly": 8,
        "move": "d4",
        "reply": [
          "d5",
          "Bd3",
          "Nc6"
        ],
        "note": "If White plays d4 at once, hit back with ...d5 and develop ...Nc6."
      },
      {
        "atPly": 8,
        "move": "Qe2",
        "reply": [
          "Qe7",
          "d3",
          "Nf6"
        ],
        "note": "If White plays Qe2, answer ...Qe7 and kick the queen with ...Nf6 after d3."
      }
    ]
  },
  {
    "id": "petrov-vs-d4",
    "family": "Petrov's Defense",
    "name": "Petrov's Defense: vs the 3.d4 Line",
    "color": "black",
    "level": "advanced",
    "tagline": "Take e4 and hit back with ...d5",
    "moves": [
      "e4",
      "e5",
      "Nf3",
      "Nf6",
      "d4",
      "Nxe4",
      "Bd3",
      "d5",
      "Nxe5",
      "Nd7",
      "Nxd7",
      "Bxd7",
      "O-O",
      "Bd6",
      "c4",
      "c6"
    ],
    "why": [
      "White takes the center.",
      "Black takes his share of the center.",
      "White attacks e5.",
      "The Petrov: Black counterattacks e4.",
      "White strikes in the center and opens the position.",
      "Black takes the e4-pawn.",
      "White attacks the knight and develops.",
      "Black counters in the center and supports the knight.",
      "White takes the e5-pawn.",
      "The knight challenges the Ne5.",
      "White trades knights.",
      "Black recaptures and develops.",
      "White castles.",
      "Black develops and eyes the kingside.",
      "White attacks d5 and opens the c-file.",
      "Black supports d5 and keeps the structure solid."
    ],
    "idea": "Black grabs the e4-pawn and supports it with ...d5. After the knight trades Black's position is solid and equal.",
    "plans": [
      "Take on e4 and hit back with ...d5.",
      "Challenge the Ne5 with ...Nd7 and trade it off.",
      "Develop ...Bd6 and ...c6 and castle.",
      "Keep the pawn chain solid."
    ],
    "keyIdeas": [
      "Take e4 and defend it with ...d5.",
      "Trade the strong knight on e5.",
      "Stay solid and castle."
    ],
    "sidelines": [
      {
        "atPly": 6,
        "move": "dxe5",
        "reply": [
          "d5",
          "Nbd2",
          "Nxd2"
        ],
        "note": "If White takes on e5, support the e4-knight with ...d5; after Nbd2 trade it off with ...Nxd2 to ease your game."
      },
      {
        "atPly": 6,
        "move": "Qe2",
        "reply": [
          "d5",
          "Nbd2",
          "Nc6"
        ],
        "note": "If White plays Qe2, strike with ...d5 and develop ...Nc6."
      },
      {
        "atPly": 8,
        "move": "O-O",
        "reply": [
          "exd4",
          "Nxd4",
          "Nf6"
        ],
        "note": "If White castles instead of taking e5, take on d4 and develop ...Nf6."
      },
      {
        "atPly": 6,
        "move": "Qe2",
        "reply": [
          "d5",
          "Nxe5",
          "Be7"
        ],
        "note": "Block the e-file with ...d5 so the knight on e4 is safe; after Nxe5 simply develop with ...Be7 and castle."
      }
    ]
  },
  {
    "id": "sicilian-vs-alapin",
    "family": "Sicilian Defense",
    "name": "Sicilian Defense: vs the Alapin with 2...d5",
    "color": "black",
    "level": "advanced",
    "tagline": "Strike at once with ...d5",
    "moves": [
      "e4",
      "c5",
      "c3",
      "d5",
      "exd5",
      "Qxd5",
      "d4",
      "Nf6",
      "Nf3",
      "Bg4",
      "Be2",
      "e6",
      "h3",
      "Bh5",
      "O-O",
      "Nc6",
      "Be3",
      "cxd4",
      "cxd4",
      "Bb4"
    ],
    "why": [
      "White takes the center.",
      "Black fights for d4 with a flank pawn.",
      "The Alapin: White prepares d4 without allowing the open Sicilian.",
      "Black hits the center at once.",
      "White takes the pawn to open the game.",
      "The queen recaptures and eyes the kingside.",
      "White takes the center and opens lines.",
      "Black develops and hits the e4 square.",
      "White develops and covers e5.",
      "Black pins the knight before closing the position with ...e6.",
      "White develops and prepares castling.",
      "Black solidifies d5 and the center.",
      "White asks the bishop what it wants to do.",
      "The bishop stays on the diagonal and keeps the pin.",
      "White castles to safety.",
      "Black develops and attacks d4.",
      "White develops and defends d4.",
      "Black takes the d4-pawn.",
      "White recaptures and opens the c-file.",
      "Black pins the knight and hits the center."
    ],
    "idea": "Instead of the usual 2...Nf6, Black hits the center with ...d5 right away. After ...Qxd5 and ...Nf6 Black has easy piece play and no worries about the center.",
    "plans": [
      "Strike in the center with ...d5 and ...Qxd5.",
      "Develop ...Nf6, ...Bg4 and ...e6 before castling.",
      "Hit d4 with ...Nc6 and ...cxd4 and use the open c-file.",
      "Keep the queen safe from tempo moves like Nc3."
    ],
    "keyIdeas": [
      "Meet the Alapin with ...d5 and trade the center pawns.",
      "Develop the bishop to g4 before ...e6.",
      "Use ...Nc6 and ...cxd4 to hit the center."
    ],
    "sidelines": [
      {
        "atPly": 4,
        "move": "e5",
        "reply": [
          "Nc6",
          "d4",
          "Bf5"
        ],
        "note": "If White pushes e5, develop with ...Nc6 and ...Bf5, then hit d4 with ...cxd4."
      },
      {
        "atPly": 12,
        "move": "O-O",
        "reply": [
          "Nc6",
          "Be3",
          "cxd4",
          "cxd4",
          "Be7"
        ],
        "note": "If White castles instead of playing h3, develop with ...Nc6 and trade on d4. Then finish with ...Be7 and ...O-O for a solid, equal game."
      },
      {
        "atPly": 6,
        "move": "Nf3",
        "reply": [
          "Nf6",
          "d4",
          "Nc6"
        ],
        "note": "If White develops with Nf3 first, play ...Nf6 and ...Nc6 and keep the center under pressure."
      }
    ]
  },
  {
    "id": "sicilian-vs-bb5",
    "family": "Sicilian Defense",
    "name": "Sicilian Defense: vs the Bb5+ Check",
    "color": "black",
    "level": "advanced",
    "tagline": "Trade bishops and play ...g6",
    "moves": [
      "e4",
      "c5",
      "Nf3",
      "d6",
      "Bb5+",
      "Bd7",
      "Bxd7+",
      "Qxd7",
      "c4",
      "Nc6",
      "Nc3",
      "g6",
      "d4",
      "cxd4",
      "Nxd4",
      "Bg7",
      "Be3",
      "Nf6",
      "f3",
      "O-O",
      "O-O"
    ],
    "why": [
      "White takes the center.",
      "Black fights for d4 with a flank pawn.",
      "White develops and eyes d4.",
      "Black prepares ...Nf6 and supports e5.",
      "White checks the king and trades off the c8-bishop.",
      "Black blocks the check and offers a trade.",
      "White trades bishops.",
      "The queen recaptures and eyes b5.",
      "White grabs space on the queenside.",
      "Black develops and hits d4.",
      "White develops and eyes d5.",
      "Black prepares a fianchetto.",
      "White opens the center.",
      "Black takes the pawn.",
      "White recaptures with the knight.",
      "Black fianchettoes the bishop onto the long diagonal.",
      "White develops and defends the knight.",
      "Black develops and hits e4.",
      "White protects the e4-pawn with a pawn so the Nd4 stays supported.",
      "Black castles; the king is safe and the Bg7 keeps the long diagonal.",
      "White castles too."
    ],
    "idea": "Black allows the bishop trade, which is fine: the queen recaptures and Black plays a Maroczy-style setup with ...g6 and ...Bg7. The position is solid and equal.",
    "plans": [
      "Answer Bb5+ with ...Bd7 and trade bishops.",
      "Recapture with the queen so the structure stays healthy.",
      "Develop ...Nc6, ...g6 and ...Bg7 and castle.",
      "Challenge the center with ...Nf6 and ...d5 or ...e5."
    ],
    "keyIdeas": [
      "A bishop trade is no problem, just recapture with the queen.",
      "Fianchetto the bishop and castle.",
      "Meet c4 with ...Nc6 and ...g6."
    ],
    "sidelines": [
      {
        "atPly": 8,
        "move": "O-O",
        "reply": [
          "Nf6",
          "Re1",
          "Nc6"
        ],
        "note": "If White castles instead of playing c4, develop ...Nf6 and ...Nc6 and only then decide on ...e6 or ...g6."
      },
      {
        "atPly": 12,
        "move": "O-O",
        "reply": [
          "Bg7",
          "d3",
          "Nf6"
        ],
        "note": "If White castles instead of playing d4, finish with ...Bg7 and ...Nf6, a normal developing move that hits e4."
      }
    ]
  },
  {
    "id": "kid-vs-fianchetto",
    "family": "King's Indian Defense",
    "name": "King's Indian Defense: vs the Fianchetto Variation",
    "color": "black",
    "level": "advanced",
    "tagline": "Build the classic ...e5 center",
    "moves": [
      "d4",
      "Nf6",
      "c4",
      "g6",
      "Nf3",
      "Bg7",
      "g3",
      "O-O",
      "Bg2",
      "d6",
      "O-O",
      "Nbd7",
      "Nc3",
      "e5",
      "e4",
      "c6"
    ],
    "why": [
      "White takes the center.",
      "Black develops and controls e4.",
      "White gains space.",
      "Black prepares the King's Indian fianchetto.",
      "White develops and eyes e5.",
      "The bishop eyes the long diagonal and d4.",
      "White fianchettoes the bishop too.",
      "Black castles to safety.",
      "The bishop eyes the long diagonal.",
      "Black supports e5 and gives the bishop more scope.",
      "White castles.",
      "Black develops and prepares ...e5.",
      "White develops and adds pressure on d5 and e4.",
      "Black strikes at the center.",
      "White grabs space in the center.",
      "Black supports d5 and keeps the center solid."
    ],
    "idea": "Against the Fianchetto Black plays the typical ...d6, ...Nbd7 and ...e5 setup. The structure is solid and the bishop on g7 comes alive after ...e5.",
    "plans": [
      "Build the center with ...d6, ...Nbd7 and ...e5.",
      "Support the center with ...c6 and ...Qb6 ideas.",
      "Trade pieces and avoid weaknesses.",
      "Use ...exd4 or ...Re8 to open the e-file at the right moment."
    ],
    "keyIdeas": [
      "...d6 and ...e5 is the typical setup.",
      "...c6 keeps the center solid and prepares ...Qb6.",
      "Keep the king safe and keep the position flexible."
    ],
    "sidelines": [
      {
        "atPly": 6,
        "move": "Nc3",
        "reply": [
          "d6",
          "e4",
          "O-O"
        ],
        "note": "If White develops the knight instead of fianchettoing, play the normal ...d6 and ...O-O: it is the Classical King's Indian."
      },
      {
        "atPly": 12,
        "move": "Qc2",
        "reply": [
          "e5",
          "dxe5",
          "dxe5"
        ],
        "note": "If White takes on e5, recapture with the d-pawn. Black gets a solid center and the open d-file, and the bishop on g7 stays strong."
      },
      {
        "atPly": 12,
        "move": "Qc2",
        "reply": [
          "e5",
          "Rd1",
          "Re8"
        ],
        "note": "If White plays Qc2, strike with ...e5 and put the rook on e8 to pressure the e-pawn."
      },
      {
        "atPly": 14,
        "move": "dxe5",
        "reply": [
          "dxe5",
          "Qc2",
          "c6"
        ],
        "note": "If White takes on e5, recapture with the d-pawn: the bishop on g7 comes alive and ...c6 solidifies the center."
      }
    ]
  },
  {
    "id": "kid-vs-london",
    "family": "London System",
    "name": "King's Indian Setup vs the London System",
    "color": "black",
    "level": "advanced",
    "tagline": "Hit the center with ...c5 and ...Qb6",
    "moves": [
      "d4",
      "Nf6",
      "Nf3",
      "g6",
      "Bf4",
      "Bg7",
      "e3",
      "d6",
      "h3",
      "O-O",
      "Be2",
      "c5",
      "c3",
      "Qb6",
      "Qb3",
      "Be6",
      "Qxb6",
      "axb6",
      "a3",
      "Nc6",
      "Nbd2",
      "Na5"
    ],
    "why": [
      "White takes the center.",
      "Black develops and controls e4.",
      "White develops and eyes e5.",
      "Black prepares the fianchetto.",
      "The London: the bishop comes out before e3 closes it in.",
      "The bishop eyes the long diagonal and d4.",
      "White supports d4 and opens the f1-bishop.",
      "Black supports e5 and prepares ...Nbd7.",
      "White gives the bishop a retreat on h2.",
      "Black castles to safety.",
      "White develops and prepares castling.",
      "Black strikes at the center.",
      "White supports d4 and prepares Qb3.",
      "Black hits b2 and the center.",
      "White offers a queen trade.",
      "Black develops the bishop with tempo: it hits the queen and covers c4 and b3.",
      "White takes the queen, since the queen would be driven away anyway.",
      "Black recaptures and gets the half-open a-file against White's queenside.",
      "White stops ...Nb4 and prepares to develop the knight.",
      "Black develops and hits d4.",
      "White develops the last knight and supports d4.",
      "The knight heads for c4 and pressures the b2/d3 squares.",
    ],
    "idea": "Against the London Black sets up the King's Indian way and hits the center with ...c5. The queen on b6 pressures b2 and d4; after the queen trade Black has the half-open a-file and easy play.",
    "plans": [
      "Fianchetto the bishop and castle.",
      "Break with ...c5 and use ...Qb6.",
      "Develop ...Nc6 and ...Nh5 to hit the Bf4.",
      "Trade queens if White offers; the endgame is easy to play."
    ],
    "keyIdeas": [
      "...c5 and ...Qb6 pressure the center.",
      "...Nh5 can attack the bishop on f4.",
      "Trade queens when it removes White's attack."
    ],
    "sidelines": [
      {
        "atPly": 8,
        "move": "Nbd2",
        "reply": [
          "O-O",
          "h3",
          "c5",
          "c3"
        ],
        "note": "If White plays Nbd2, castle and hit the center with ...c5 after h3; ...Nc6 follows."
      },
      {
        "atPly": 10,
        "move": "Nbd2",
        "reply": [
          "c5",
          "c3",
          "Nc6"
        ],
        "note": "If White develops with Nbd2, hit the center with ...c5 and add ...Nc6."
      }
    ]
  }
];

export const OPENING_LINES: OpeningLine[] = [
  ...BASE.map((l) => {
    const e = EXTRA[l.id];
    if (!e) throw new Error(`openingLines: missing data for ${l.id}`);
    return { ...l, ...e };
  }),
  ...MORE_LINES,
  ...NEW_LINES,
];

export const COACH_PRAISE: string[] = [
  "Exactly the move!",
  "Nice, that's the main line.",
  "Spot on. Keep going!",
  "Right, you know this one.",
  "Well played!",
  "That's the book move.",
  "Smooth. Next one!",
  "Correct, and you didn't even hesitate.",
];

export const COACH_WRONG: string[] = [
  "Not the main line move, try again.",
  "Hmm, that's not what theory plays. Give it another go.",
  "Close, but not quite. Have another look.",
  "That one's off book. Try something else.",
  "Not this time. Think about the plan again.",
  "That's not the move I had in mind. Try again!",
];

export const COACH_DONE: string[] = [
  "Line complete. You have it down!",
  "That's the whole line. Well done!",
  "Finished! Try it again from memory next time.",
  "Great work. This opening is yours now.",
  "Done! Ready for the next one?",
];
