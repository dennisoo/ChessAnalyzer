// Lehrtexte pro Eröffnungsfamilie für den Trainer. Reine Daten, keine Imports.
// `family` entspricht OpeningLine.family (Familienname).

export interface OpeningFamily {
  family: string;
  summary: string;
  history: string;
  structures: string;
  typicalPlans: { white: string[]; black: string[] };
  /** moves: SAN-Zugfolge vom Start (mit oder ohne Zugnummern) */
  traps: { name: string; moves: string; explanation: string }[];
  famousPlayers: string[];
  variations: { lineId: string; short: string }[];
}

/** Same trap in Italian Game and Philidor: defined once. */
const LEGALS_MATE = { name: "Legal's mate", moves: "e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#", explanation: "White sacrifices the queen: if Black greedily takes it with ...Bxd1, a bishop and two knights deliver mate." };

export const OPENING_FAMILIES: OpeningFamily[] = [
  {
    family: "Sicilian Defense",
    summary: "Black answers 1.e4 with 1...c5, fighting for d4 from the flank and heading for an unbalanced game with winning chances for both sides.",
    history: "Italian writers such as Polerio and Greco described it in the late 16th century; in the 20th century it grew into the most popular reply to 1.e4, with Fischer and Kasparov as its great champions.",
    structures: "Typically White gets the d-pawn traded for Black's c-pawn: White has more central space, Black has the half-open c-file and pressure on d4 and e4.",
    typicalPlans: {
      white: ["Develop quickly and castle long to attack the king with pawn storms (g4, h4).", "Keep the center under control and exploit the d5 hole if Black plays ...e5.", "In the Alapin, build a big center with c3 and d4."],
      black: ["Use the c-file and play on the queenside with ...b5 and ...Bb7.", "Hit the center with ...d5 or ...e5 at the right time.", "Counterattack on the kingside or the c-file in opposite-side castling games."],
    },
    traps: [
      { name: "Poisoned Pawn", moves: "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Bg5 e6 f4 Qb6 Qd2 Qxb2 Rb1 Qa3", explanation: "Black grabs b2 with the queen, but after Rb1 the queen is far from its king and White gets a dangerous initiative; this is a famous (and very theoretical) pawn grab." },
    ],
    famousPlayers: ["Bobby Fischer", "Garry Kasparov", "Magnus Carlsen"],
    variations: [
      { lineId: "sicilian-najdorf", short: "Black plays ...a6 to stop Nb5 and prepares ...b5, the main weapon of Fischer and Kasparov." },
      { lineId: "sicilian-dragon", short: "Black fianchettoes the bishop on g7 and plays for an opposite-side castling attack." },
      { lineId: "sicilian-sveshnikov", short: "Black plays ...e5 at once, accepting a hole on d5 for active pieces." },
      { lineId: "sicilian-taimanov", short: "A flexible setup with ...e6, ...Nc6 and ...Qc7 where Black chooses the structure later." },
      { lineId: "sicilian-alapin", short: "White plays c3 to build a big center without allowing the open Sicilian." },
      { lineId: "sicilian-english-attack", short: "White plays Be3, f3, Qd2 and long castling to storm the kingside." },
    ],
  },
  {
    family: "French Defense",
    summary: "Black plays 1...e6 and 2...d5, building a solid pawn chain and then attacking White's center with ...c5.",
    history: "It got its name from a correspondence match between the cities of London and Paris in 1834, which Paris won with this defense; later masters such as Botvinnik made it a main-line weapon.",
    structures: "After e5 the position is closed: White has space, Black has the c5 break and a bad light-squared bishop that needs to be activated.",
    typicalPlans: {
      white: ["Support d4 and use space with f4 and Nf3 in the Advance.", "Play for a minority attack or e5-e6 breakthrough when Black is weak.", "In the Exchange, make quick piece play."],
      black: ["Attack the d4-pawn with ...c5, ...Qb6 and ...Nc6.", "Trade the bad bishop or bring it out via ...Bd7 or ...b6.", "Counter with ...f6 to open the position."],
    },
    traps: [
      { name: "Poisoned pawn in the Winawer", moves: "e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Ne7 Qg4 Qc7 Qxg7 Rg8 Qxh7 cxd4 Ne2 Nbc6 f4 Bd7 Qd3 dxc3", explanation: "White grabs two pawns but falls behind in development; Black gets a strong initiative against the king." },
    ],
    famousPlayers: ["Mikhail Botvinnik", "Viktor Korchnoi", "Evgeny Bareev"],
    variations: [
      { lineId: "french-advance", short: "White pushes e5 and builds a pawn chain, aiming at Black's d4 target." },
      { lineId: "french-winawer", short: "Black pins the knight and trades the bishop for it, doubling White's pawns." },
      { lineId: "french-tarrasch", short: "White plays Nd2 to avoid the pin and keeps a flexible center." },
      { lineId: "french-exchange", short: "White trades on d5 and Black reaches a symmetrical position." },
    ],
  },
  {
    family: "Caro-Kann Defense",
    summary: "Black plays 1...c6 followed by ...d5, getting a solid structure with a healthy bishop on the outside.",
    history: "Named after the English player Horatio Caro and the Austrian Marcus Kann, who both analyzed it in 1886; world champions such as Capablanca and Karpov later made it a reliable choice.",
    structures: "Black keeps a healthy pawn structure and develops the c8-bishop before playing ...e6, so there are few weak squares.",
    typicalPlans: {
      white: ["Take space with e5 in the Advance or play fast development in the Panov.", "Aim for kingside attacks if Black's bishop is out of play.", "Open the center with c4."],
      black: ["Develop the light bishop out first (...Bf5) before ...e6.", "Attack the center with ...c5 against the Advance.", "Trade pieces and aim for a solid endgame."],
    },
    traps: [
      { name: "Smothered mate", moves: "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Qe2 Ngf6 Nd6#", explanation: "After 5.Qe2 the natural ...Ngf6?? walks into Nd6 mate because the king has no escape and the bishop is blocked by its own pawn." },
    ],
    famousPlayers: ["Anatoly Karpov", "Jose Raul Capablanca", "Viswanathan Anand"],
    variations: [
      { lineId: "caro-kann-advance", short: "White plays e5 and takes space, Black fights with ...c5." },
      { lineId: "caro-kann-classical", short: "Black takes on e4 and develops the bishop to f5 and g6 before ...e6." },
      { lineId: "caro-kann-botvinnik-carls", short: "Against the Advance, Black strikes at once with ...c5, develops with ...Nc6 and ...Bg4 before ...e6, then fights for d4 and c5." },
      { lineId: "caro-kann-panov", short: "White opens the center with c4 and Black faces an isolated pawn." },
    ],
  },
  {
    family: "Scandinavian Defense",
    summary: "Black answers 1.e4 with 1...d5 and immediately challenges White's center, even at the cost of moving the queen out early.",
    history: "One of the oldest recorded openings: it appears in a Catalan poem from around 1475 and in Lucena's 1497 book. Bent Larsen and later Tiviakov and Carlsen brought it back as a low-theory choice.",
    structures: "After the queen recaptures on d5, Black has a solid but slightly passive game; White leads in development and space.",
    typicalPlans: {
      white: ["Gain time by attacking the queen with Nc3.", "Develop quickly and castle, then open the center.", "Use the lead in development to attack."],
      black: ["Retreat the queen to a5 or d6 and develop fast.", "Get the bishop out before ...e6.", "Play ...c6 and ...Bf5 for a solid setup."],
    },
    traps: [],
    famousPlayers: ["Bent Larsen", "Sergei Tiviakov", "Magnus Carlsen"],
    variations: [
      { lineId: "scandinavian-white", short: "White plays the main line with d4, Nf3 and Bc4, gaining tempi on the queen." },
      { lineId: "scandinavian-black", short: "Black retreats the queen to d6 and builds a compact, solid structure." },
    ],
  },
  {
    family: "Italian Game",
    summary: "White develops the bishop to c4 aiming at f7 and builds a strong center; Black defends with natural moves or counterattacks.",
    history: "One of the oldest openings, studied by the Italian masters Polerio and Greco in the 16th and 17th centuries; it remains a favorite for beginners and masters alike.",
    structures: "Open and semi-open positions with quick development; White often builds the c3-d4 center, while Black keeps a solid position.",
    typicalPlans: {
      white: ["Build the center with c3 and d4.", "Use Re1, Nbd2-f1-g3 or the pin on the g-file.", "Attack f7 with Ng5 when possible."],
      black: ["Hit the center with ...d5 at the right time.", "Develop quickly and castle.", "Counter with ...Nf6 and ...d5 against the Two Knights."],
    },
    traps: [
      LEGALS_MATE,
      { name: "Blackburne Shilling Gambit", moves: "e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5 Nxf7 Qxg2 Rf1 Qxe4+ Be2 Nf3#", explanation: "Black offers a pawn with 3...Nd4; if White greedily takes on e5 and f7, the queen raid on g2 and e4 ends in a smothered-style mate on f3." },
      { name: "Fried Liver idea", moves: "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3", explanation: "White gives a knight for a king hunt; the black king is pulled into the open and Black must defend with great care." },
    ],
    famousPlayers: ["Paul Morphy", "Fabiano Caruana", "Magnus Carlsen"],
    variations: [
      { lineId: "italian-giuoco-piano", short: "White plays slowly with c3, d3 and Re1, preparing d4 at the right moment." },
      { lineId: "evans-gambit", short: "White sacrifices a pawn with b4 for a big center and fast attack." },
      { lineId: "two-knights", short: "Black counterattacks with ...Nf6 and ...d5 instead of defending passively." },
    ],
  },
  {
    family: "Ruy Lopez",
    summary: "White pins the knight on c6 with Bb5 and builds long-term pressure on e5; the classical opening for strategic players.",
    history: "Named after the Spanish priest Ruy López de Segura, who wrote about it in 1561; it has long been the most respected try for an edge in 1.e4 e5 games.",
    structures: "The closed Ruy Lopez leads to slow maneuvering around the e5-pawn and the c3-d4 center, with long strategic battles.",
    typicalPlans: {
      white: ["Keep the bishop on the diagonal and build c3, d4.", "Use Re1 and Nbd2-f1-g3 to reposition pieces.", "Aim for kingside attack or queenside pressure."],
      black: ["Hold e5 and play ...d6 and ...Be7.", "Counter with ...Nc6-a5 and ...c5 or ...d5.", "In the Berlin, trade queens and defend solidly."],
    },
    traps: [
      { name: "Noah's Ark trap", moves: "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 d6 d4 b5 Bb3 Nxd4 Nxd4 exd4 Qxd4 c5 Qd5 Be6 Qc6+ Bd7 Qd5 c4", explanation: "White greedily takes pawns and then the bishop on b3 is trapped by ...c4, winning a piece for Black." },
    ],
    famousPlayers: ["Bobby Fischer", "Anatoly Karpov", "Vladimir Kramnik"],
    variations: [
      { lineId: "ruy-lopez-closed", short: "The main line: White maintains the pin and plays slowly with c3 and d4." },
      { lineId: "ruy-lopez-berlin", short: "Black trades queens early and relies on the bishop pair in the endgame." },
      { lineId: "ruy-lopez-exchange", short: "White trades the bishop for the knight to wreck Black's pawns." },
      { lineId: "ruy-lopez-marshall", short: "Black sacrifices a pawn for a strong kingside attack." },
    ],
  },
  {
    family: "King's Indian Defense",
    summary: "Black lets White build a big center and then strikes at it, usually with ...e5 and a kingside pawn storm.",
    history: "Soviet masters such as Bronstein and Boleslavsky made it popular in the 1940s, and Fischer and Kasparov later turned it into a main weapon for ambitious Black players.",
    structures: "After ...e5 and d5 the center is closed; White attacks on the queenside with c5, Black attacks on the kingside with ...f5 and ...g5.",
    typicalPlans: {
      white: ["Expand on the queenside with c5 and b4.", "Keep the king safe and trade the dark-squared bishop.", "Use the Samisch setup to attack the kingside."],
      black: ["Play ...e5 and ...Nd7 or ...Ne8 followed by ...f5.", "Use the Bg7 and the kingside pawn storm.", "Break with ...c5 or ...a5 for counterplay."],
    },
    traps: [],
    famousPlayers: ["Garry Kasparov", "Bobby Fischer", "David Bronstein"],
    variations: [
      { lineId: "kings-indian", short: "The Classical: both sides develop normally and Black plays ...e5 and ...f5." },
      { lineId: "kid-samisch", short: "White plays f3 and Be3 for a quick attack on opposite wings." },
    ],
  },
  {
    family: "Grunfeld Defense",
    summary: "Black plays ...d5 against White's pawn center and attacks it from the outside with the Bg7 and pieces.",
    history: "Introduced by Ernst Grunfeld in 1922; it became a main defense through later champions such as Kasparov and strong specialists like Svidler.",
    structures: "White gets a big center and the long diagonal for Black is open, so the fight is for control of d4 and e4.",
    typicalPlans: {
      white: ["Keep the center and trade the Bg7 if possible.", "Use Rb1 and Be3 with Qd2 to put pressure.", "Look for d5 and e5 advances."],
      black: ["Attack d4 with ...c5, ...Nc6 and ...Bg4.", "Use the Bg7 on the long diagonal.", "Trade pieces and aim for an endgame."],
    },
    traps: [],
    famousPlayers: ["Garry Kasparov", "Peter Svidler", "Viswanathan Anand"],
    variations: [
      { lineId: "grunfeld", short: "In the Exchange White takes a big center and Black attacks it with ...c5." },
      { lineId: "grunfeld-russian", short: "White plays Qb3 to hit d5, and Black counters with ...Bg4 and ...Nfd7." },
    ],
  },
  {
    family: "Nimzo-Indian Defense",
    summary: "Black pins the c3-knight with ...Bb4 and fights for e4, accepting doubled pawns when it helps.",
    history: "Championed by Aron Nimzowitsch in the 1910s and 1920s; it is regarded as one of the soundest defenses to 1.d4.",
    structures: "Often White gets the bishop pair and Black gets better structure and control of e4.",
    typicalPlans: {
      white: ["Use the bishop pair and play e4 when ready.", "Build with e3, Bd3 and Ne2.", "Fight for the center and avoid doubled pawns with Qc2."],
      black: ["Control e4 with ...Nf6 and ...d5.", "Trade bishop for knight to double the c-pawns.", "Hit d4 with ...c5."],
    },
    traps: [],
    famousPlayers: ["Aron Nimzowitsch", "Garry Kasparov", "Magnus Carlsen"],
    variations: [
      { lineId: "nimzo-indian", short: "The Rubinstein: solid e3 and Bd3, Black plays ...c5 and ...d5." },
      { lineId: "nimzo-classical", short: "White plays Qc2 to recapture with the queen and avoid doubled pawns." },
    ],
  },
  {
    family: "Queen's Gambit",
    summary: "White offers the c-pawn to remove Black's central pawn on d5 and take control of the center.",
    history: "Known since the 15th century; it was the main battleground of the world championship matches of Capablanca, Lasker and Alekhine.",
    structures: "Closed center with pawn tension on d4 and d5; the minority attack and the isolated queen pawn are typical themes.",
    typicalPlans: {
      white: ["Use the minority attack with b4-b5 in the Exchange.", "Control e5 and prepare e4.", "Develop quickly and castle."],
      black: ["Solve the bishop problem with ...b6 and ...Bb7.", "Free the game with ...c5 or ...e5.", "Trade pieces to reduce White's space."],
    },
    traps: [
      { name: "Elephant trap", moves: "d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 Nxd5 Nxd5 Bxd8 Bb4+ Qd2 Bxd2+ Kxd2 Kxd8", explanation: "White grabs the pawn on d5, but after Nxd5 the Bxd8 grab is met by Bb4+ and the trade of queens, and Black ends up a clean piece ahead." },
    ],
    famousPlayers: ["Jose Raul Capablanca", "Anatoly Karpov", "Vladimir Kramnik"],
    variations: [
      { lineId: "qgd-orthodox", short: "Black holds the center with ...e6 and ...Nf6 and plays ...b6 or ...c5 later." },
      { lineId: "qg-exchange", short: "White trades on d5 and goes for the minority attack." },
      { lineId: "qga-classical", short: "Black takes on c4 and returns the pawn for quick development." },
      { lineId: "qgd-lasker", short: "Black trades pieces with ...Ne4 to relieve the cramp." },
    ],
  },
  {
    family: "Slav Defense",
    summary: "Black supports d5 with ...c6 and keeps the light-squared bishop free to develop outside the pawn chain.",
    history: "Developed in the early 20th century, notably by Czech and Russian players; it became a favorite of Euwe and later of Anand and Kramnik.",
    structures: "A solid pawn chain with c6, d5 and e6, and Black can fight for the center with ...dxc4 and ...e5.",
    typicalPlans: {
      white: ["Win back c4 and keep a center.", "Use e4 or Qb3 to pressure Black.", "Aim for quiet positional advantages."],
      black: ["Play ...dxc4 and keep the pawn with ...b5 if possible.", "Develop the bishop to f5 before ...e6.", "Break with ...e5 or ...c5."],
    },
    traps: [],
    famousPlayers: ["Max Euwe", "Viswanathan Anand", "Vladimir Kramnik"],
    variations: [
      { lineId: "slav", short: "Black takes on c4 and gets a free bishop to f5." },
      { lineId: "slav-exchange", short: "White trades on d5 and plays for a safe, symmetrical position." },
    ],
  },
  {
    family: "London System",
    summary: "A solid system for White: bishop to f4, pawns on d4, e3 and c3, and a calm development against almost anything.",
    history: "The system takes its name from the London 1922 tournament, where it was played often; it is a popular club choice and has also been used at the top by Kamsky and Carlsen.",
    structures: "A compact pawn pyramid with the dark-squared bishop outside the chain; White rarely has weaknesses.",
    typicalPlans: {
      white: ["Develop Bf4, e3, Nf3, Bd3 and castle.", "Prepare e4 or Ne5 to take the initiative.", "Trade the Bd6 or retreat the bishop to g3."],
      black: ["Hit the center with ...c5 and ...Nc6.", "Trade the London bishop with ...Bd6.", "Play ...Qb6 against the b2-pawn."],
    },
    traps: [],
    famousPlayers: ["Gata Kamsky", "Magnus Carlsen"],
    variations: [
      { lineId: "london", short: "The main London against ...d5 with ...c5 and ...Nc6." },
      { lineId: "london-vs-kid", short: "The same pawn structure against a King's Indian setup, with h3 to protect the bishop." },
    ],
  },
  {
    family: "English Opening",
    summary: "White starts with 1.c4, controls d5 and keeps flexible options for a slow, positional fight.",
    history: "Howard Staunton played 1.c4 in his 1843 match against Saint-Amant, and the opening was later enriched by Botvinnik, Kasparov and Carlsen.",
    structures: "Often a reversed Sicilian, a symmetrical fianchetto, or transpositions into the Queen's Gambit.",
    typicalPlans: {
      white: ["Fianchetto with g3 and Bg2.", "Expand with a3, Rb1 and b4.", "Prepare d4 or e4 at the right time."],
      black: ["Fight for the center with ...d5 or ...e5.", "Develop symmetrically and trade pieces.", "Use the extra tempo ideas from the Sicilian."],
    },
    traps: [],
    famousPlayers: ["Mikhail Botvinnik", "Garry Kasparov", "Magnus Carlsen"],
    variations: [
      { lineId: "english", short: "A Reversed Sicilian where White plays with an extra tempo." },
      { lineId: "english-symmetrical", short: "Both sides fianchetto and fight for d4 and d5." },
    ],
  },
  {
    family: "Pirc Defense",
    summary: "Black allows White a broad center and prepares to attack it with a fianchettoed bishop and ...e5 or ...c5.",
    history: "Named after Vasja Pirc in the 1930s, it became a flexible hypermodern weapon.",
    structures: "White has more space, Black has a flexible position and tactical chances against an overextended center.",
    typicalPlans: {
      white: ["Use the Austrian Attack with f4 and e5.", "Develop with Be3, Qd2 and long castling.", "Keep the center and attack."],
      black: ["Fianchetto the bishop and castle.", "Strike with ...c5 or ...e5.", "Use ...Bg4 and ...Nc6 to hit d4."],
    },
    traps: [],
    famousPlayers: ["Vasja Pirc", "Yasser Seirawan", "Jonathan Speelman"],
    variations: [
      { lineId: "pirc", short: "The Classical: Black develops calmly and strikes with ...e5." },
      { lineId: "pirc-austrian", short: "White builds a huge center with f4, Black counters with ...c5." },
    ],
  },
  {
    family: "Scotch Game",
    summary: "White opens the center at once with d4, giving up a bit of space in return for quick development.",
    history: "It takes its name from a correspondence match between Edinburgh and London in 1824; Kasparov revived it at the top level in the 1990s.",
    structures: "Open center, often with an isolated or doubled pawn structure and lots of piece activity.",
    typicalPlans: {
      white: ["Develop with Nf3, Bc4 and castle.", "Trade knights to damage Black's pawn structure.", "Use e5 with tempo."],
      black: ["Attack the d4-knight with ...Bc5 and ...Qf6.", "Develop fast and use the e-file.", "Hit back in the center with ...d5."],
    },
    traps: [],
    famousPlayers: ["Garry Kasparov", "Jan Timman", "Sergei Rublevsky"],
    variations: [
      { lineId: "scotch", short: "The Mieses: White trades on c6 and kicks the knight with e5." },
      { lineId: "scotch-classical", short: "Black plays ...Bc5 and ...Qf6 to hit the Nd4." },
    ],
  },
  {
    family: "Vienna Game",
    summary: "White develops the knight on c3 first, preparing f4 for a quick central strike.",
    history: "It became popular in the 19th century, originally as a way to play a delayed King's Gambit with f4; modern players use it as a flexible sidestep.",
    structures: "Open, tactical positions with the f-pawn and the center in focus.",
    typicalPlans: {
      white: ["Play f4 once e4 is secure.", "Develop with Nf3 and d4.", "Castle before opening lines."],
      black: ["Counter in the center with ...d5.", "Develop quickly and castle.", "Hit the e4-pawn with ...Nf6 and ...Nc6."],
    },
    traps: [],
    famousPlayers: ["Weaver Adams"],
    variations: [
      { lineId: "vienna", short: "The Vienna Gambit: f4 right away for fast development." },
    ],
  },
  {
    family: "Petrov's Defense",
    summary: "Black mirrors White's attack on e5 with ...Nf6, reaching a symmetrical and solid position.",
    history: "Named after the Russian master Alexander Petrov, who analyzed it in the early 19th century; it has become a solid drawing weapon at the top level.",
    structures: "A balanced open center where trades come naturally; the first player to err loses.",
    typicalPlans: {
      white: ["Develop with d4, Bd3 and castle.", "Use c4 to attack d5.", "Keep a small initiative."],
      black: ["Kick the knight with ...d6, then take e4.", "Hold the center with ...d5.", "Trade pieces and keep it equal."],
    },
    traps: [
      { name: "Qe2 trap", moves: "e4 e5 Nf3 Nf6 Nxe5 Nxe4 Qe2 Nf6 Nc6+ Qe7 Nxe7 Bxe7", explanation: "If Black grabs e4 before kicking the e5-knight with ...d6, Qe2 attacks the knight; the natural retreat ...Nf6?? allows Nc6+, a discovered check that wins the queen." },
    ],
    famousPlayers: ["Vladimir Kramnik", "Fabiano Caruana", "Levon Aronian"],
    variations: [
      { lineId: "petrov", short: "Black plays ...d6, takes e4 and equalizes quickly." },
      { lineId: "petrov-white", short: "White plays d4, Bd3 and c4 to get a small edge." },
    ],
  },
  {
    family: "Dutch Defense",
    summary: "Black plays 1...f5 to control e4 and fight for the initiative from the start.",
    history: "Elias Stein recommended 1...f5 in his 1789 book, and the opening later became popular with fighting players; Botvinnik and Bronstein both used it in their 1951 title match.",
    structures: "Black has an imbalanced position: a weak e5 square and king, but good kingside attacking chances.",
    typicalPlans: {
      white: ["Fianchetto the bishop and pressure the long diagonal.", "Use the e4 break or Ne5.", "Exploit the weakened king."],
      black: ["Control e4 and aim for ...Ne4.", "Attack with ...Qe8-h5 and ...g5.", "Use the Stonewall or Leningrad structure."],
    },
    traps: [
      { name: "Bg5 mating trap", moves: "d4 f5 Bg5 h6 Bh4 g5 e4 gxh4 Qh5#", explanation: "If Black chases the bishop with ...h6 and ...g5, the pawn break e4 opens the diagonal and Qh5 is checkmate when Black takes the bishop." },
    ],
    famousPlayers: ["Mikhail Botvinnik", "David Bronstein", "Hikaru Nakamura"],
    variations: [
      { lineId: "dutch", short: "The Classical: Black plays ...e6 and ...d6 and aims for ...e5." },
      { lineId: "dutch-stonewall", short: "Black builds a pawn wall on c6, d5, e6 and f5." },
      { lineId: "dutch-leningrad", short: "Black fianchettoes the bishop for a King's Indian-style Dutch." },
    ],
  },
  {
    family: "Alekhine's Defense",
    summary: "Black provokes White's pawns forward with 1...Nf6 and then tries to undermine the center.",
    history: "Named after Alexander Alekhine, who introduced it at the Budapest tournament of 1921.",
    structures: "White has a big pawn center and lots of space; Black attacks it with ...d6, ...Bg4 and ...c5.",
    typicalPlans: {
      white: ["Keep the center and develop fast.", "Use the space advantage for attacks.", "Avoid overextending."],
      black: ["Pressure the center with ...dxe5 and ...Bg4.", "Trade pieces to ease cramp.", "Play ...c5 against d4."],
    },
    traps: [],
    famousPlayers: ["Alexander Alekhine", "Bent Larsen", "Alexander Shabalov"],
    variations: [
      { lineId: "alekhine", short: "The Modern: Black attacks the center with ...Bg4 and ...e6." },
    ],
  },
  {
    family: "Philidor Defense",
    summary: "Black defends e5 with ...d6, creating a compact but slightly passive pawn structure.",
    history: "Named after the French master Philidor, who recommended it in his 1749 book and famously called pawns the soul of chess.",
    structures: "A solid pawn on e5 and d6, with a compact position that needs patience.",
    typicalPlans: {
      white: ["Take space with d4 and use the center.", "Develop quickly and castle.", "Use the extra space."],
      black: ["Hold e5 and develop with ...Nbd7 and ...Be7.", "Exchange on d4 only when needed.", "Break with ...d5 or ...b5."],
    },
    traps: [
      LEGALS_MATE,
    ],
    famousPlayers: ["Francois-Andre Philidor", "Paul Morphy", "Mikhail Tal"],
    variations: [
      { lineId: "philidor", short: "The Lion setup: Black builds a compact structure with ...Nbd7, ...Be7 and ...c6." },
    ],
  },
  {
    family: "Four Knights Game",
    summary: "Both sides develop both knights first, creating a simple and symmetrical game.",
    history: "A classical opening from the 19th century; the Spanish Variation is a solid line.",
    structures: "Symmetrical positions where the first player to be inaccurate loses; White has a slight lead.",
    typicalPlans: {
      white: ["Develop and aim for a small edge.", "Pin the knight with Bb5 or Bg5.", "Use the bishop pair."],
      black: ["Mirror White's moves and solidify.", "Counter with ...Bb4 and ...d6.", "Aim for equality."],
    },
    traps: [],
    famousPlayers: ["Akiba Rubinstein", "Aron Nimzowitsch", "Mikhail Botvinnik"],
    variations: [
      { lineId: "four-knights", short: "The Spanish: White pins the knight, Black pins back." },
    ],
  },
  {
    family: "Bishop's Opening",
    summary: "White develops the bishop on c4 before the knight, keeping options for the Italian or the King's Gambit.",
    history: "An old opening, often used to transpose into other lines.",
    structures: "Flexible, with the center in focus; often leads to Italian-type positions.",
    typicalPlans: {
      white: ["Use d3 and Nc3 for a solid center.", "Retreat the bishop to b3 against ...d5.", "Transpose into familiar lines."],
      black: ["Counter in the center with ...d5.", "Develop fast with ...Nf6 and ...Bd6.", "Aim for equality."],
    },
    traps: [],
    famousPlayers: ["Paul Morphy"],
    variations: [
      { lineId: "bishops-opening", short: "The Berlin: Black plays ...Nf6 and ...c6 with a solid structure." },
    ],
  },
  {
    family: "King's Gambit",
    summary: "White sacrifices a pawn with 2.f4 for rapid development and an open f-file.",
    history: "The king of the romantic era: Morphy and Anderssen used it to great effect in the 19th century, and Spassky still played it in the 20th.",
    structures: "Open positions with tactical chances, often with an exposed king on both sides.",
    typicalPlans: {
      white: ["Play Nf3, d4 and Bc4 for development.", "Use the open f-file and the center.", "Attack the king when possible."],
      black: ["Keep the pawn or give it back for a good game.", "Counter with ...d5.", "Develop quickly and castle."],
    },
    traps: [],
    famousPlayers: ["Boris Spassky", "Paul Morphy", "Adolf Anderssen"],
    variations: [
      { lineId: "kings-gambit", short: "The Kieseritzky: White attacks the g-pawn and places a knight on e5." },
      { lineId: "falkbeer", short: "Black counterattacks with ...d5 instead of accepting the gambit." },
    ],
  },
  {
    family: "Queen's Pawn Opening",
    summary: "White plays 1.d4 and builds a flexible, solid setup such as the Colle System with e3, Bd3 and Nbd2.",
    history: "The Colle System was popularised in the 1920s by the Belgian master Edgard Colle and further developed by George Koltanowski.",
    structures: "A compact pawn pyramid with e4 as the main central break.",
    typicalPlans: {
      white: ["Develop with Nf3, e3 and Bd3.", "Play e4 when ready.", "Castle early."],
      black: ["Hit the center with ...c5 and ...Nc6.", "Trade pieces.", "Counter with ...dxc4."],
    },
    traps: [],
    famousPlayers: ["Edgard Colle", "George Koltanowski"],
    variations: [
      { lineId: "colle", short: "The Colle System with e3, Bd3 and a later e4 break." },
    ],
  },
  {
    family: "Modern Defense",
    summary: "Black fianchettoes the bishop first and waits to decide how to attack White's center.",
    history: "Promoted in the 1950s by the Austrian master Karl Robatsch, who gave the Modern Defense its name in practice.",
    structures: "White has space, Black has a flexible position and attacks the center later.",
    typicalPlans: {
      white: ["Take space with e4, d4 and Be3.", "Use Qd2 and long castling.", "Attack on the kingside."],
      black: ["Fianchetto and wait.", "Prepare ...c5 or ...e5.", "Use ...a6 and ...b5."],
    },
    traps: [],
    famousPlayers: ["Karl Robatsch"],
    variations: [
      { lineId: "modern", short: "The Robatsch setup: Black fianchettoes and plays ...a6 and ...b5." },
    ],
  },
  {
    family: "Catalan Opening",
    summary: "White combines the Queen's Gambit with a fianchetto, putting long-term pressure on Black's queenside.",
    history: "Introduced by Tartakower at the Barcelona tournament of 1929, which is where its name comes from.",
    structures: "A closed center with the Bg2 pressuring d5 and the queenside; White often wins back the c4-pawn.",
    typicalPlans: {
      white: ["Regain the c4-pawn and keep the initiative.", "Use the Bg2 on the long diagonal.", "Play on the queenside with Qc2 and Rd1."],
      black: ["Hold the center with ...c6 and ...Nbd7.", "Take the c4-pawn and give it back.", "Trade pieces."],
    },
    traps: [],
    famousPlayers: ["Ksawery Tartakower", "Vladimir Kramnik", "Magnus Carlsen"],
    variations: [
      { lineId: "catalan", short: "The Closed Catalan: White regains c4 and keeps the bishop on g2." },
    ],
  },
  {
    family: "Queen's Indian Defense",
    summary: "Black answers 1.d4 Nf6 2.c4 e6 3.Nf3 with ...b6 and a bishop on b7, controlling e4 and the long diagonal without committing a pawn to d5.",
    history: "Developed by Nimzowitsch and Reti in the 1920s and made a top-level staple by Petrosian, Karpov and Kramnik as a solid but flexible reply to 1.d4.",
    structures: "Flexible, with Black often striking in the center with ...c5 or ...d5 after the pieces are developed; the fianchettoed bishop eyes the long diagonal.",
    typicalPlans: {
      white: ["Take the center with e4 after a3 and Nc3, or fianchetto and play Qc2.", "Use the space advantage and the bishop pair.", "Play d5 to cramp the b7-bishop."],
      black: ["Control e4 with ...Bb7 and ...Ne4.", "Strike with ...c5 or ...d5 when ready.", "Trade pieces to relieve White's space advantage."],
    },
    traps: [],
    famousPlayers: ["Tigran Petrosian", "Anatoly Karpov", "Vladimir Kramnik"],
    variations: [
      { lineId: "qid-fianchetto", short: "White fianchettoes, Black controls e4 with ...Bb7 and ...Ne4." },
      { lineId: "qid-petrosian", short: "White plays a3 to stop ...Bb4 and builds a big center with Nc3 and e4." },
    ],
  },
  {
    family: "Benoni Defense",
    summary: "Black hits d4 with ...c5 and, after d5, plays for dynamic counterplay against White's central space, using the queenside and the e-file.",
    history: "The Modern Benoni grew in the 1950s and 60s with Tal and Fischer; the Benko Gambit was popularised by Pal Benko in the 1960s and 70s.",
    structures: "An asymmetrical pawn structure: White has a central majority, Black has a queenside majority and the g7 bishop's long diagonal.",
    typicalPlans: {
      white: ["Roll the center forward with e4 and e5.", "Keep the Black queenside pawns in check.", "Attack on the kingside."],
      black: ["Use the queenside majority with ...b5 and ...a6.", "Put pressure on e4 with ...Re8 and ...Nbd7.", "In the Benko, use open a- and b-files for the rooks."],
    },
    traps: [],
    famousPlayers: ["Mikhail Tal", "Bobby Fischer", "Pal Benko"],
    variations: [
      { lineId: "benoni-modern", short: "Black gives White the center and counterattacks on the queenside and the e-file." },
      { lineId: "benoni-benko", short: "Black gambits a pawn with ...b5 for lasting queenside pressure." },
    ],
  },
];
