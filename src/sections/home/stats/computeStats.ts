import { HistoryGame, TimeClass } from "@/lib/chessComHistory";
import { historyGameKey, ReviewedGame } from "@/lib/reviewedGames";
import { getOpeningFromPgn } from "@/lib/openingName";
import { MoveClassification } from "@/types/enums";
import { AnalyzedGameSummary, Highlight, Phase, PHASES } from "./analyzedGames";

export type Color = "white" | "black";

export interface Record3 {
  w: number;
  d: number;
  l: number;
  n: number;
}

const emptyRecord = (): Record3 => ({ w: 0, d: 0, l: 0, n: 0 });

/** Punkte in Prozent (Sieg 1, Remis ½) */
export const scorePct = (r: Record3) =>
  r.n ? ((r.w + r.d / 2) / r.n) * 100 : 0;

export interface OpeningRow extends Record3 {
  name: string;
  accSum: number;
  accN: number;
}

export interface PeakRating {
  rating: number;
  endTime: number;
  games: number;
}

export interface HighlightRow extends Highlight {
  dbId: number;
  opponent: string;
  endTime: number;
  color: Color;
}

export interface PhaseRow {
  phase: Phase;
  moves: number;
  blunders: number;
  mistakes: number;
  misses: number;
  inaccuracies: number;
}

export interface Stats {
  total: Record3;
  byColor: Record<Color, Record3>;
  peaks: Partial<Record<TimeClass, PeakRating>>;
  openings: Record<Color, OpeningRow[]>;
  weaknesses: (OpeningRow & { color: Color; delta: number })[];
  minGames: number;
  analyzed?: {
    games: number;
    phases: PhaseRow[];
    misses: number;
    gamesWithMiss: number;
    highlights: HighlightRow[];
  };
}

interface Input {
  /** Partien im gewählten Zeitraum, alle Zeitkontrollen */
  games: HistoryGame[];
  me: string;
  timeClass: TimeClass;
  reviewed: Record<string, ReviewedGame>;
  analyzed: AnalyzedGameSummary[];
}

export const computeStats = ({
  games,
  me,
  timeClass,
  reviewed,
  analyzed,
}: Input): Stats => {
  const total = emptyRecord();
  const byColor: Record<Color, Record3> = {
    white: emptyRecord(),
    black: emptyRecord(),
  };
  const peaks: Partial<Record<TimeClass, PeakRating>> = {};
  const families: Record<Color, Map<string, OpeningRow>> = {
    white: new Map(),
    black: new Map(),
  };
  const lines: Record<Color, Map<string, OpeningRow>> = {
    white: new Map(),
    black: new Map(),
  };
  const analyzedById = new Map(
    analyzed.flatMap((a) => (a.ccId ? [[a.ccId, a] as const] : []))
  );
  const picked: { a: AnalyzedGameSummary; g: HistoryGame }[] = [];

  const add = (
    map: Map<string, OpeningRow>,
    name: string,
    outcome: keyof Record3,
    acc?: number
  ) => {
    const row = map.get(name) ?? { name, ...emptyRecord(), accSum: 0, accN: 0 };
    row[outcome]++;
    row.n++;
    if (acc !== undefined) {
      row.accSum += acc;
      row.accN++;
    }
    map.set(name, row);
  };

  for (const g of games) {
    const color: Color | undefined =
      g.white.name.toLowerCase() === me
        ? "white"
        : g.black.name.toLowerCase() === me
          ? "black"
          : undefined;
    if (!color) continue;

    // Höchstes Rating: für alle Zeitkontrollen (Rating nach der Partie)
    const rating = g[color].rating;
    const peak = peaks[g.timeClass];
    if (!peak || rating > peak.rating)
      peaks[g.timeClass] = {
        rating,
        endTime: g.endTime,
        games: (peak?.games ?? 0) + 1,
      };
    else peak.games++;

    if (g.timeClass !== timeClass) continue;

    const id = historyGameKey(g, (k) => analyzedById.has(k));
    const a = analyzedById.get(id);
    if (a) picked.push({ a, g });

    // Bilanz/Eröffnungen nur aus gewerteten Partien
    if (g.rated === false) continue;
    // "*" (unfinished/unknown) is neither a win nor a loss
    if (g.result !== "1-0" && g.result !== "0-1" && g.result !== "1/2-1/2") continue;

    const outcome: keyof Record3 =
      g.result === "1/2-1/2"
        ? "d"
        : (g.result === "1-0") === (color === "white")
          ? "w"
          : "l";
    total[outcome]++;
    total.n++;
    byColor[color][outcome]++;
    byColor[color].n++;

    // reviewed may hold the other id of a dual-id game than analyzedById does
    const rev = reviewed[id] ?? reviewed[historyGameKey(g, (k) => k in reviewed)];
    const acc = rev ? rev[color] : g.accuracies?.[color];

    const opening = getOpeningFromPgn(g.pgn);
    if (opening) {
      add(families[color], opening.family, outcome, acc);
      add(lines[color], opening.line, outcome, acc);
    }
  }

  const sortByGames = (m: Map<string, OpeningRow>) =>
    [...m.values()].sort((x, y) => y.n - x.n);

  // Schwächen: genug Partien, deutlich unter dem eigenen Schnitt mit dieser Farbe
  const minGames = Math.max(5, Math.min(15, Math.round(total.n / 100)));
  const weaknesses = (["white", "black"] as Color[])
    .flatMap((color) =>
      [...lines[color].values()]
        .filter((r) => r.n >= minGames)
        .map((r) => ({
          ...r,
          color,
          delta: scorePct(r) - scorePct(byColor[color]),
        }))
    )
    .filter((r) => r.delta < -3)
    .sort((x, y) => scorePct(x) - scorePct(y) || y.n - x.n)
    .slice(0, 6);

  return {
    total,
    byColor,
    peaks,
    openings: {
      white: sortByGames(families.white),
      black: sortByGames(families.black),
    },
    weaknesses,
    minGames,
    analyzed: picked.length ? summarizeAnalyzed(picked, me) : undefined,
  };
};

const summarizeAnalyzed = (
  picked: { a: AnalyzedGameSummary; g: HistoryGame }[],
  me: string
) => {
  const phases: PhaseRow[] = PHASES.map((phase) => {
    const sum = (c: MoveClassification) =>
      picked.reduce((s, { a }) => s + (a.counts[phase][c] ?? 0), 0);
    return {
      phase,
      moves: picked.reduce((s, { a }) => s + a.moves[phase], 0),
      blunders: sum(MoveClassification.Blunder),
      mistakes: sum(MoveClassification.Mistake),
      misses: sum(MoveClassification.Miss),
      inaccuracies: sum(MoveClassification.Inaccuracy),
    };
  });

  const missesOf = (a: AnalyzedGameSummary) =>
    PHASES.reduce((s, p) => s + (a.counts[p][MoveClassification.Miss] ?? 0), 0);

  const highlights: HighlightRow[] = picked
    .flatMap(({ a, g }) =>
      a.highlights.map((h) => ({
        ...h,
        dbId: a.dbId,
        color: a.color,
        endTime: g.endTime,
        opponent:
          g.white.name.toLowerCase() === me ? g.black.name : g.white.name,
      }))
    )
    .sort(
      (x, y) =>
        // Brillant vor Great, dann neueste zuerst
        Number(y.cls === MoveClassification.Brilliant) -
          Number(x.cls === MoveClassification.Brilliant) ||
        y.endTime - x.endTime
    );

  return {
    games: picked.length,
    phases,
    misses: picked.reduce((s, { a }) => s + missesOf(a), 0),
    gamesWithMiss: picked.filter(({ a }) => missesOf(a) > 0).length,
    highlights,
  };
};
