// Curated coach repertoire: 3 slots x 3 levels. Pure data, own text (checked by scripts/check-repertoire.mjs).
// lineIds / covers point into OPENING_LINES or COUNTER_LINES; the user's side is the line's `color`.
import type { Level } from "../courses/types";

export type Slot = "white" | "vsE4" | "vsD4";

export interface RepertoireChoice {
  id: string;
  slot: Slot;
  level: Level;
  style: "solid" | "active";
  title: string;
  tagline: string;
  /** OPENING_FAMILIES keys a game is counted under for this choice */
  families: string[];
  /** Main lines, main first */
  lineIds: string[];
  /** Must-know answers to the opponent's most common deviations */
  covers: { name: string; lineId: string }[];
  /** Memory load */
  theory: 1 | 2 | 3;
  /** Tactical temperature */
  sharpness: 1 | 2 | 3;
  /** Tends to simplify into endgames */
  endgameHeavy?: boolean;
  /** STRUCTURES names */
  structures: string[];
  /** 2-3 plain-word reasons */
  why: string[];
  modelGameId?: string;
  /** Id prefix of its plan drills (courses/content/openingPlans*.ts); default `plan-<id>-` */
  planPrefix?: string;
}

export const SLOT_LABEL: Record<Slot, string> = { white: "White", vsE4: "Black vs 1.e4", vsD4: "Black vs 1.d4 / 1.c4 / 1.Nf3" };

// Answers every 1.e4 player needs as White, shared by the 1.e4 choices
const E4_ANSWERS_BEG = [
  { name: "vs 1...e5 2.Nf3 Nf6 (Petrov)", lineId: "petrov-white" },
  { name: "vs 1...c5 (Sicilian)", lineId: "sicilian-closed" },
  { name: "vs 1...e6 (French)", lineId: "french-advance" },
  { name: "vs 1...c6 (Caro-Kann)", lineId: "caro-kann-two-knights" },
  { name: "vs 1...d5 (Scandinavian)", lineId: "scandinavian-white" },
  { name: "vs 1...d6 / 1...g6 (Pirc)", lineId: "counter-pirc" },
];

export const COACH_REPERTOIRE: RepertoireChoice[] = [
  // ---------------- Beginner ----------------
  {
    id: "beg-white-italian",
    planPrefix: "plan-italian-",
    slot: "white",
    level: "beginner",
    style: "solid",
    title: "Italian Game (Giuoco Pianissimo)",
    tagline: "Develop, castle, then fight for the center",
    families: ["Italian Game"],
    lineIds: ["italian-giuoco-piano", "italian-vs-two-knights", "italian-classical-d4"],
    covers: [{ name: "vs 3...Nf6 (Two Knights)", lineId: "italian-vs-two-knights" }, ...E4_ANSWERS_BEG],
    theory: 1,
    sharpness: 1,
    structures: ["Slow Italian (Giuoco Pianissimo)"],
    why: [
      "Every move follows a basic rule: pieces out, king safe, center under control.",
      "You get normal positions where better understanding wins, not memorised tricks.",
      "The plans (c3 + d4, the knight tour to g3) grow with you all the way to master level.",
    ],
  },
  {
    id: "beg-vsE4-caro",
    planPrefix: "plan-caro-",
    slot: "vsE4",
    level: "beginner",
    style: "solid",
    title: "Caro-Kann (Classical 4...Bf5)",
    tagline: "A rock-solid center and a good light-squared bishop",
    families: ["Caro-Kann Defense"],
    lineIds: ["caro-kann-classical", "caro-kann-botvinnik-carls", "caro-kann-vs-exchange"],
    covers: [
      { name: "vs 3.e5 (Advance)", lineId: "caro-kann-botvinnik-carls" },
      { name: "vs 3.exd5 (Exchange)", lineId: "caro-kann-vs-exchange" },
      { name: "vs 3.exd5 cxd5 4.c4 (Panov)", lineId: "caro-kann-vs-panov" },
      { name: "vs 2.Nc3 + 3.Nf3 (Two Knights)", lineId: "caro-kann-vs-two-knights" },
      { name: "vs 2.c4 (Accelerated Panov)", lineId: "caro-kann-vs-c4" },
    ],
    theory: 1,
    sharpness: 1,
    endgameHeavy: true,
    structures: ["Classical (open d-file, e6/c6)", "Advance chain (e5 vs d5)"],
    why: [
      "Few early traps against you: your pawns on c6 and d5 hold the center firmly.",
      "The light-squared bishop gets out before ...e6, so no piece stays locked in.",
      "Many lines head for calm middlegames and endgames where solid play is rewarded.",
    ],
  },
  {
    id: "beg-vsE4-e5",
    planPrefix: "plan-e5-",
    slot: "vsE4",
    level: "beginner",
    style: "active",
    title: "1...e5 (open games)",
    tagline: "Mirror the center and learn the classic attacks",
    families: ["Italian Game", "Ruy Lopez", "Scotch Game", "Vienna Game", "Four Knights Game", "King's Gambit", "Bishop's Opening"],
    lineIds: ["counter-italian", "counter-scotch", "e5-vs-ruy", "e5-vs-vienna"],
    covers: [
      { name: "vs 3.Bc4 (Italian)", lineId: "counter-italian" },
      { name: "vs 3.d4 (Scotch)", lineId: "counter-scotch" },
      { name: "vs 3.Bb5 (Ruy Lopez)", lineId: "e5-vs-ruy" },
      { name: "vs 2.Nc3 (Vienna)", lineId: "e5-vs-vienna" },
      { name: "vs 2.f4 (King's Gambit)", lineId: "falkbeer" },
    ],
    theory: 2,
    sharpness: 2,
    structures: ["Classical center (d5 vs e5)", "Slow Italian (Giuoco Pianissimo)"],
    why: [
      "You fight for the center at once and develop freely.",
      "You meet the same open positions you get as White, so both colors teach each other.",
      "You learn the classic f7 attacks from the defending side, which sharpens your tactics.",
    ],
  },
  {
    id: "beg-vsD4-slav",
    planPrefix: "plan-slav-",
    slot: "vsD4",
    level: "beginner",
    style: "solid",
    title: "Slav Defense",
    tagline: "Hold d5 with the c-pawn and keep the bishop free",
    families: ["Slav Defense"],
    lineIds: ["slav", "slav-vs-e3", "slav-vs-exchange"],
    covers: [
      { name: "vs 4.e3 (quiet lines)", lineId: "slav-vs-e3" },
      { name: "vs 3.cxd5 (Exchange)", lineId: "slav-vs-exchange" },
      { name: "vs 2.Bf4 (London)", lineId: "counter-london" },
    ],
    theory: 1,
    sharpness: 1,
    endgameHeavy: true,
    structures: ["Slav with ...Bf5 and ...e6 (c4 regained)"],
    why: [
      "d5 is supported by a pawn, so the center does not crack early.",
      "The bishop goes to f5 or g4 before ...e6, so you avoid the classic bad bishop.",
      "The same setup works against the London, the Colle and most quiet systems.",
    ],
  },
  {
    id: "beg-vsD4-stonewall",
    planPrefix: "plan-stonewall-",
    slot: "vsD4",
    level: "beginner",
    style: "active",
    title: "Dutch Stonewall",
    tagline: "One fixed setup, then a kingside attack",
    families: ["Dutch Defense"],
    lineIds: ["dutch-stonewall", "dutch-vs-staunton"],
    covers: [
      { name: "vs 2.e4 (Staunton Gambit)", lineId: "dutch-vs-staunton" },
      { name: "vs 2.g3 (fianchetto)", lineId: "dutch-stonewall" },
    ],
    theory: 1,
    sharpness: 2,
    structures: ["Stonewall (pawns on c6, d5, e6, f5)"],
    why: [
      "The pawns on c6, d5, e6 and f5 stand the same in almost every game: easy to learn.",
      "The e4 square is yours; a knight there supports an attack on the white king.",
      "Clear plan: ...Qe8-h5, ...Rf6-h6 and push on the kingside.",
    ],
  },

  // ---------------- Intermediate ----------------
  {
    id: "int-white-london",
    slot: "white",
    level: "intermediate",
    style: "solid",
    title: "London System",
    tagline: "The same safe setup against almost everything",
    families: ["London System", "Queen's Pawn Opening"],
    lineIds: ["london", "london-vs-kid", "london-vs-qid", "london-vs-qb6"],
    covers: [
      { name: "vs ...c5 and ...Qb6", lineId: "london-vs-qb6" },
      { name: "vs the King's Indian setup", lineId: "london-vs-kid" },
      { name: "vs ...b6 (Queen's Indian setup)", lineId: "london-vs-qid" },
      { name: "vs 1...f5 (Dutch)", lineId: "dutch-staunton" },
    ],
    theory: 1,
    sharpness: 1,
    structures: ["Classic London setup"],
    why: [
      "Your pieces go to the same squares in most games, so you save study time.",
      "The pawn triangle d4-e3-c3 is hard to break; you rarely lose quickly.",
      "You still need to know the early ...Qb6 and ...Nh5 tricks, which the lines cover.",
    ],
  },
  {
    id: "int-white-open",
    slot: "white",
    level: "intermediate",
    style: "active",
    title: "Scotch / Vienna",
    tagline: "Open the center early and play for the initiative",
    families: ["Scotch Game", "Vienna Game"],
    lineIds: ["scotch", "scotch-classical", "vienna", "vienna-g3"],
    covers: [
      { name: "vs 4...Nf6 (Scotch main)", lineId: "scotch" },
      { name: "vs 4...Bc5 (Scotch Classical)", lineId: "scotch-classical" },
      { name: "vs 2...Nf6 (Vienna Gambit)", lineId: "vienna" },
      { name: "vs 1...c5 (Sicilian)", lineId: "sicilian-alapin" },
      { name: "vs 1...e6 (French)", lineId: "counter-french" },
      { name: "vs 1...c6 (Caro-Kann)", lineId: "caro-kann-advance" },
      { name: "vs 1...d5 (Scandinavian)", lineId: "scandinavian-white" },
    ],
    theory: 2,
    sharpness: 3,
    structures: ["Mieses structure (doubled c-pawns, e5 pawn)", "Vienna Gambit (Black's d5, White's e5)"],
    why: [
      "The center opens at once, so active pieces and tactics decide.",
      "Fewer long forcing lines than the Ruy Lopez, but more initiative than the Italian.",
      "Good if you calculate well and like to attack.",
    ],
  },
  {
    id: "int-vsE4-french",
    slot: "vsE4",
    level: "intermediate",
    style: "solid",
    title: "French Defense",
    tagline: "Strike the pawn chain with ...c5 and ...f6",
    families: ["French Defense"],
    lineIds: ["french-classical", "french-rubinstein", "french-vs-advance"],
    covers: [
      { name: "vs 3.e5 (Advance)", lineId: "french-vs-advance" },
      { name: "vs 3.Nd2 (Tarrasch)", lineId: "french-vs-tarrasch" },
      { name: "vs 3.exd5 (Exchange)", lineId: "french-exchange" },
      { name: "vs 3.Nc3 (Classical)", lineId: "french-classical" },
    ],
    theory: 2,
    sharpness: 2,
    structures: ["Advance chain (e5 vs d5)"],
    why: [
      "The plans are clear: hit the white chain with ...c5 and ...f6.",
      "White often overpushes; you learn to counterattack a big center.",
      "Your light-squared bishop is the known problem, and the lines show how to solve it.",
    ],
  },
  {
    id: "int-vsE4-scandi",
    slot: "vsE4",
    level: "intermediate",
    style: "active",
    title: "Scandinavian Defense",
    tagline: "Take the center fight on move one",
    families: ["Scandinavian Defense"],
    lineIds: ["scandinavian-black", "scandinavian-modern", "scandinavian-vs-nf3"],
    covers: [
      { name: "vs 3.Nc3 (main line)", lineId: "scandinavian-black" },
      { name: "vs 3.Nf3 / 3.d4 (no early Nc3)", lineId: "scandinavian-vs-nf3" },
      { name: "2...Nf6 option", lineId: "scandinavian-modern" },
    ],
    theory: 1,
    sharpness: 2,
    structures: ["Qd5-a5 setup with ...c6 and ...e6"],
    why: [
      "White cannot choose the battlefield: after 1...d5 the game is yours to shape.",
      "One setup (...Qd6 or ...Qa5, ...Nf6, ...c6, ...Bf5) covers almost everything.",
      "Popular at club level because it avoids a lot of 1.e4 theory.",
    ],
  },
  {
    id: "int-vsD4-qgd",
    slot: "vsD4",
    level: "intermediate",
    style: "solid",
    title: "Queen's Gambit Declined",
    tagline: "Classical center, solid development",
    families: ["Queen's Gambit"],
    lineIds: ["qgd-orthodox", "qgd-lasker", "qgd-vs-exchange"],
    covers: [
      { name: "vs cxd5 (Exchange)", lineId: "qgd-vs-exchange" },
      { name: "vs g3 (Catalan)", lineId: "qgd-vs-catalan" },
      { name: "vs 2.Bf4 (London)", lineId: "counter-london" },
    ],
    theory: 2,
    sharpness: 1,
    endgameHeavy: true,
    structures: ["Carlsbad structure"],
    why: [
      "Your center on d5 and e6 is hard to attack.",
      "Simplifying ideas like ...Ne4 take the pressure off when you need it.",
      "The Carlsbad structure teaches pawn play you will use in many openings.",
    ],
  },
  {
    id: "int-vsD4-nimzo",
    slot: "vsD4",
    level: "intermediate",
    style: "active",
    title: "Nimzo-Indian",
    tagline: "Pin the knight and fight for e4",
    families: ["Nimzo-Indian Defense", "Queen's Indian Defense"],
    lineIds: ["nimzo-indian", "nimzo-classical", "qid-fianchetto"],
    covers: [
      { name: "vs 4.e3 (Rubinstein)", lineId: "nimzo-indian" },
      { name: "vs 4.Qc2 (Classical)", lineId: "nimzo-classical" },
      { name: "vs 4.a3 (Samisch)", lineId: "nimzo-vs-samisch" },
      { name: "vs 3.Nf3 (Queen's Indian)", lineId: "qid-fianchetto" },
    ],
    theory: 2,
    sharpness: 2,
    structures: ["Doubled c-pawns (Samisch-like)"],
    why: [
      "Ideas over move orders: control e4, trade on c3 when White's pawns get worse.",
      "Imbalanced positions where you can play for a win without big risk.",
      "With the Queen's Indian after 3.Nf3 you have a full system against 1.d4.",
    ],
  },

  // ---------------- Advanced ----------------
  {
    id: "adv-white-qg",
    slot: "white",
    level: "advanced",
    style: "solid",
    title: "Queen's Gambit with the Catalan",
    tagline: "Long-term pressure with c4, g3 and Bg2",
    families: ["Queen's Gambit", "Catalan Opening", "Slav Defense", "Nimzo-Indian Defense", "Queen's Indian Defense"],
    lineIds: ["catalan", "catalan-open", "qg-exchange", "qid-petrosian"],
    covers: [
      { name: "vs 2...e6 (Catalan, closed)", lineId: "catalan" },
      { name: "vs ...dxc4 (Open Catalan)", lineId: "catalan-open" },
      { name: "vs 2...c6 (Slav)", lineId: "slav-exchange" },
      { name: "vs Nimzo after Nc3", lineId: "counter-nimzo" },
      { name: "vs the King's Indian", lineId: "counter-kid" },
      { name: "vs the Grunfeld", lineId: "counter-grunfeld" },
      { name: "vs 1...f5 (Dutch)", lineId: "counter-dutch" },
    ],
    theory: 3,
    sharpness: 1,
    endgameHeavy: true,
    structures: ["Open Catalan (c-pawn gone)", "Carlsbad structure"],
    why: [
      "The g2-bishop presses on the long diagonal for the whole game.",
      "Black rarely gets active play; you win by slowly squeezing.",
      "Needs the most theory, which pays off once you play long games regularly.",
    ],
  },
  {
    id: "adv-white-ruy",
    slot: "white",
    level: "advanced",
    style: "active",
    title: "Ruy Lopez",
    tagline: "The deepest 1.e4 e5 opening",
    families: ["Ruy Lopez"],
    lineIds: ["ruy-lopez-closed", "ruy-lopez-exchange", "ruy-vs-berlin"],
    covers: [
      { name: "vs 3...Nf6 (Berlin)", lineId: "ruy-vs-berlin" },
      { name: "vs 2...Nf6 (Petrov)", lineId: "petrov-white" },
      { name: "vs 1...c5 (Sicilian)", lineId: "counter-sicilian" },
      { name: "vs 1...e6 (French)", lineId: "counter-french" },
      { name: "vs 1...c6 (Caro-Kann)", lineId: "counter-caro-kann" },
      { name: "vs 1...d5 (Scandinavian)", lineId: "scandinavian-white" },
    ],
    theory: 3,
    sharpness: 2,
    structures: ["Closed Ruy: Chigorin center"],
    why: [
      "Pressure on e5 that lasts deep into the middlegame.",
      "Rich plans on both wings: the knight tour to g3, d4, and queenside play with a4.",
      "Top-level choice for decades, so it never runs out of ideas.",
    ],
  },
  {
    id: "adv-vsE4-petrov",
    slot: "vsE4",
    level: "advanced",
    style: "solid",
    title: "Petrov Defense",
    tagline: "Symmetry and very few weaknesses",
    families: ["Petrov's Defense"],
    lineIds: ["petrov", "petrov-vs-nc3", "petrov-vs-d4"],
    covers: [
      { name: "vs 5.Nc3", lineId: "petrov-vs-nc3" },
      { name: "vs 3.d4", lineId: "petrov-vs-d4" },
      { name: "vs 2.Nc3 (Vienna)", lineId: "e5-vs-vienna" },
      { name: "vs 2.f4 (King's Gambit)", lineId: "falkbeer" },
    ],
    theory: 2,
    sharpness: 1,
    endgameHeavy: true,
    structures: ["Symmetrical center after the trades"],
    why: [
      "Avoids the Ruy Lopez and the Italian completely.",
      "Very hard for White to get an edge; you defend solid, equal positions.",
      "Suits players who are strong in endgames and patient defense.",
    ],
  },
  {
    id: "adv-vsE4-sicilian",
    slot: "vsE4",
    level: "advanced",
    style: "active",
    title: "Sicilian (Najdorf)",
    tagline: "Unbalance the game and play to win",
    families: ["Sicilian Defense"],
    lineIds: ["sicilian-najdorf", "sicilian-vs-alapin", "sicilian-vs-bb5"],
    covers: [
      { name: "vs 6.Be3 (English Attack)", lineId: "sicilian-najdorf" },
      { name: "vs 2.c3 (Alapin)", lineId: "sicilian-vs-alapin" },
      { name: "vs 3.Bb5+ (Moscow)", lineId: "sicilian-vs-bb5" },
    ],
    theory: 3,
    sharpness: 3,
    structures: ["Najdorf with ...e5 (hole on d5)", "Scheveningen (d6 + e6)"],
    why: [
      "The most active answer to 1.e4: you fight for the win from move one.",
      "Your extra central pawn after ...cxd4 is a long-term trump.",
      "Lots of theory, but you learn attacking and defending in sharp positions.",
    ],
  },
  {
    id: "adv-vsD4-nimzoqid",
    slot: "vsD4",
    level: "advanced",
    style: "solid",
    title: "Nimzo-Indian + Queen's Indian",
    tagline: "Control e4 with pieces, not pawns",
    families: ["Nimzo-Indian Defense", "Queen's Indian Defense"],
    lineIds: ["nimzo-indian", "nimzo-classical", "qid-fianchetto"],
    covers: [
      { name: "vs 4.e3 (Rubinstein)", lineId: "nimzo-indian" },
      { name: "vs 4.Qc2 (Classical)", lineId: "nimzo-classical" },
      { name: "vs 4.a3 (Samisch)", lineId: "nimzo-vs-samisch" },
      { name: "vs 3.Nf3 b6 4.g3 (Fianchetto)", lineId: "qid-fianchetto" },
    ],
    theory: 3,
    sharpness: 2,
    structures: ["Doubled c-pawns (Samisch-like)", "Fianchetto: the e4 knight and the c5 break"],
    why: [
      "One of the most respected defenses at every level.",
      "Flexible pawn structure; you choose when to commit.",
      "The Queen's Indian after 3.Nf3 uses the same light-square ideas.",
    ],
  },
  {
    id: "adv-vsD4-kid",
    slot: "vsD4",
    level: "advanced",
    style: "active",
    title: "King's Indian Defense",
    tagline: "Let White build, then attack the king",
    families: ["King's Indian Defense"],
    lineIds: ["kings-indian", "kid-samisch", "kid-vs-fianchetto"],
    covers: [
      { name: "vs Classical (Nf3 + Be2)", lineId: "kings-indian" },
      { name: "vs f3 (Samisch)", lineId: "kid-samisch" },
      { name: "vs g3 (Fianchetto)", lineId: "kid-vs-fianchetto" },
      { name: "vs Bf4 (London)", lineId: "kid-vs-london" },
    ],
    theory: 3,
    sharpness: 3,
    structures: ["Big center vs ...c5 and ...Bg7"],
    why: [
      "Same setup against 1.d4, 1.c4 and 1.Nf3: ...Nf6, ...g6, ...Bg7, ...d6, ...O-O.",
      "Race positions: your kingside attack against White's queenside play.",
      "Rewards players who calculate well and keep calm in sharp positions.",
    ],
  },
];

export const choiceById = (id?: string) => COACH_REPERTOIRE.find((c) => c.id === id);
export const choicesFor = (level: Level, slot?: Slot) => COACH_REPERTOIRE.filter((c) => c.level === level && (!slot || c.slot === slot));
/** Slot of a played game: the user's color, and as Black the first white move */
export const slotOf = (color: "white" | "black", firstWhiteSan?: string): Slot =>
  color === "white" ? "white" : firstWhiteSan === "e4" ? "vsE4" : "vsD4";

export const planLessonsOf = <T extends { id: string }>(c: RepertoireChoice, lessons: T[]) =>
  lessons.filter((l) => l.id.startsWith(c.planPrefix ?? `plan-${c.id}-`));
