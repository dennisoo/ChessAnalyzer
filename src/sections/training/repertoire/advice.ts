// Coach verdict per repertoire slot from the user's own games. Pure and deterministic, so the text never
// contradicts the numbers (checked by advice.check.mjs).
import type { GameFeatures, WeaknessReport } from "@/sections/home/weaknesses/types";
import { expectedOf } from "@/sections/home/weaknesses/mine";
import { cpFromWin, fmtEval } from "@/sections/training/ideaRules";
import { recommendedLevel } from "@/sections/training/courses/recommend";
import type { Level } from "@/sections/training/courses/types";
import { choicesFor, COACH_REPERTOIRE, type RepertoireChoice, type Slot, slotOf } from "./coachRepertoire";

export type MyRepertoire = Partial<Record<Slot, { choiceId?: string; lineIds: string[]; since: number }>>;

export interface SlotStats {
  family: string;
  games: number;
  /** 0..1 */
  score: number;
  expected: number;
  /** Average ply where the user (not the opponent) left theory */
  avgExitPly?: number;
  /** Own view, pawns */
  evalAtExit?: number;
  /** Share of games where the opponent left the book first */
  oppExitShare: number;
}

export interface Verdict {
  slot: Slot;
  kind: "keep" | "deepen" | "switch" | "start";
  current?: string;
  stats?: SlotStats;
  /** Choice to learn next (switch/start) or the matching coach choice (keep/deepen) */
  suggest?: string;
  reasons: string[];
  confidence: "low" | "ok";
}

const DAY = 86_400_000;
const SLOTS: Slot[] = ["white", "vsE4", "vsD4"];
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const pct = (x: number) => `${Math.round(x * 100)} %`;
const moveNo = (ply: number) => Math.ceil(ply / 2);

/** Median own rating over the last 90 days -> level (fallback rating, then intermediate) */
export const levelOf = (features: GameFeatures[], now: number, fallback?: number): Level => {
  const rs = features.filter((g) => g.ownRating && g.time >= now - 90 * DAY).map((g) => g.ownRating!).sort((a, b) => a - b);
  const r = rs.length ? rs[Math.floor(rs.length / 2)] : fallback;
  return r ? recommendedLevel(r) : "intermediate";
};

/** public/openings/club-stats.json (scripts/build-club-stats.mjs): results per choice and rating band, rapid+blitz */
export type ClubStats = Record<string, Partial<Record<"1200" | "1600" | "2000", { white: number; draws: number; black: number; games: number }>>>;
const BAND: Record<Level, "1200" | "1600" | "2000"> = { beginner: "1200", intermediate: "1600", advanced: "2000" };
/** Score of the choice's side around the user's level, if there are enough games */
export const clubScore = (c: RepertoireChoice, level: Level, club?: ClubStats): number | undefined => {
  const r = club?.[c.id]?.[BAND[level]];
  if (!r || r.games < 1000) return undefined;
  return ((c.slot === "white" ? r.white : r.black) + r.draws / 2) / r.games;
};
const clubReason = (c: RepertoireChoice, level: Level, club?: ClubStats) => {
  const x = clubScore(c, level, club);
  return x === undefined ? undefined : `Around your level, players with it score ${pct(x)}.`;
};

export const gameSlot = (g: GameFeatures): Slot => slotOf(g.color, g.sans[0]);

export function slotStats(gs: GameFeatures[], family: string): SlotStats {
  const fs = gs.filter((g) => g.family === family);
  const rated = fs.filter((g) => expectedOf(g) !== undefined);
  const mine = fs.filter((g) => g.theoryExitPly !== undefined && g.exitBy !== "opp");
  const wins = fs.filter((g) => g.winAtTheoryExit !== undefined);
  return {
    family,
    games: fs.length,
    score: mean(fs.map((g) => g.score)),
    expected: rated.length >= fs.length / 2 ? mean(rated.map((g) => expectedOf(g)!)) : 0.5,
    avgExitPly: mine.length ? mean(mine.map((g) => g.theoryExitPly!)) : undefined,
    evalAtExit: wins.length ? cpFromWin(mean(wins.map((g) => g.winAtTheoryExit!))) / 100 : undefined,
    oppExitShare: fs.length ? fs.filter((g) => g.exitBy === "opp").length / fs.length : 0,
  };
}

/** Style fit of a choice for this user (higher = better) */
function fit(c: RepertoireChoice, report?: WeaknessReport): number {
  const strong = (re: RegExp) => !!report?.strengths.some((s) => re.test(s.title.toLowerCase()));
  const weak = (re: RegExp) => !!report?.weaknesses.some((w) => re.test(w.id));
  let s = 0;
  if (strong(/endgame|defend/) || weak(/^time-trouble$/)) s += (c.endgameHeavy ? 2 : 0) - c.theory;
  if (strong(/tactic/) || (report && !weak(/^miss-/))) s += c.sharpness;
  else s -= c.sharpness;
  if (weak(/^phase-opening$/)) s -= c.theory;
  return s;
}

const styleReason = (c: RepertoireChoice, report?: WeaknessReport): string | undefined => {
  const strong = (re: RegExp) => report?.strengths.find((s) => re.test(s.title.toLowerCase()));
  const end = strong(/endgame|defend/);
  if (c.endgameHeavy && end) return `It often leads to calm positions and endgames, which suits your strength in ${end.title.toLowerCase()}.`;
  if (c.sharpness >= 2 && strong(/tactic/)) return "It gives you open, tactical positions, which suit your strong tactics.";
  if (c.theory === 1) return "It needs little memorising, so you can focus on plans instead of move orders.";
  return undefined;
};

const clash = (c: RepertoireChoice | undefined, report?: WeaknessReport) =>
  !!c && !!report && ((c.sharpness === 3 && report.weaknesses.some((w) => /^miss-|^blunder-/.test(w.id))) || (c.theory === 3 && report.weaknesses.some((w) => w.id === "phase-opening")));

export function adviseRepertoire(input: {
  features: GameFeatures[];
  report?: WeaknessReport;
  rating?: number;
  level?: Level;
  mine?: MyRepertoire;
  club?: ClubStats;
  now?: number;
}): { level: Level; verdicts: Verdict[] } {
  const now = input.now ?? Date.now();
  const level = input.level ?? levelOf(input.features, now, input.rating);
  const recent = input.features.filter((g) => g.time >= now - 180 * DAY);
  const verdicts = SLOTS.map((slot): Verdict => {
    const gs = recent.filter((g) => gameSlot(g) === slot && g.family);
    const counts = new Map<string, number>();
    gs.forEach((g) => counts.set(g.family!, (counts.get(g.family!) ?? 0) + 1));
    const [family, n] = [...counts].sort((a, b) => b[1] - a[1])[0] ?? [];
    const options = choicesFor(level, slot);
    const chosen = input.mine?.[slot]?.choiceId;
    const solid = options.find((c) => c.id === chosen) ?? options.find((c) => c.style === "solid") ?? options[0];
    const club = (c: RepertoireChoice) => clubScore(c, level, input.club) ?? 0;

    if (!family || n! < 3) {
      const reasons = [gs.length ? `Only ${gs.length} recent game${gs.length > 1 ? "s" : ""} in this slot so far.` : "No recent games in this slot yet."];
      reasons.push(solid.why[0], ...[clubReason(solid, level, input.club)].filter((x): x is string => !!x));
      return { slot, kind: "start", suggest: solid.id, reasons, confidence: "low" };
    }

    const st = slotStats(gs, family);
    // Coach choice for this family: own level first, then any level
    const match =
      options.find((c) => c.families.includes(family)) ?? COACH_REPERTOIRE.find((c) => c.slot === slot && c.families[0] === family);
    const confidence = st.games >= 8 ? "ok" : "low";
    const scoreTxt = `You score ${pct(st.score)} in ${st.games} games with the ${family}${Math.abs(st.expected - 0.5) > 0.02 ? ` (${pct(st.expected)} expected from the ratings)` : ""}.`;
    const exitTxt =
      st.avgExitPly !== undefined
        ? `You leave theory around move ${moveNo(st.avgExitPly)}${st.evalAtExit !== undefined ? ` at ${fmtEval(st.evalAtExit * 100)}` : ""}.`
        : undefined;
    const oppTxt = st.oppExitShare >= 0.5 ? "Most of the time your opponents leave the book first, so know the common sidelines." : undefined;
    const under = st.expected - st.score;

    const atLevel = options.find((c) => c.families.includes(family));
    if (st.games >= 8 && under > 0.08 && (!atLevel || clash(atLevel, input.report))) {
      const pick = options.filter((c) => !c.families.includes(family)).sort((a, b) => fit(b, input.report) - fit(a, input.report) || club(b) - club(a))[0] ?? solid;
      const reasons = [scoreTxt, exitTxt, styleReason(pick, input.report) ?? pick.why[0], clubReason(pick, level, input.club)].filter((x): x is string => !!x);
      return { slot, kind: "switch", current: family, stats: st, suggest: pick.id, reasons, confidence };
    }
    if ((st.evalAtExit !== undefined && st.evalAtExit < -0.5) || under > 0.03) {
      const reasons = [scoreTxt, exitTxt ?? oppTxt, "Learn the main line a few moves deeper and the answers to the usual sidelines."].filter(
        (x): x is string => !!x
      );
      return { slot, kind: "deepen", current: family, stats: st, suggest: match?.id, reasons, confidence };
    }
    const reasons = [scoreTxt, exitTxt ?? oppTxt, "It works for you: keep it and review the lines that are due."].filter((x): x is string => !!x);
    return { slot, kind: "keep", current: family, stats: st, suggest: match?.id, reasons, confidence };
  });
  return { level, verdicts };
}
