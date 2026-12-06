// Coach texts: one line per station, phase and verdict, filled with the numbers. Markdown like the other
// coach bubbles ("# Title" + body). Moods follow phase / verdict.
import type { CoachMood } from "@/sections/analysis/review/coachFace";
import type { CoachPhase, MeasureKind, StationId, Verdict } from "./progress";

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const day = (t: number) => new Date(t).toLocaleDateString("en-GB", { weekday: "long" });

/** A measure in the weakness's own unit: "0.42 per game", "18 % errors", "35 % of points lost" */
export const fmtMeasure = (kind: MeasureKind, v: number) =>
  kind === "events" ? `${v.toFixed(2)} per game` : kind === "rate" ? `${Math.round(v)} % errors` : `${Math.round(v)} % of points lost`;

export const STATION_LABEL: Record<StationId, string> = {
  overview: "Overview",
  games: "Your games",
  fix: "Fix",
  puzzles: "Puzzles",
  lesson: "Lesson",
  rush: "Puzzle Sprint",
  checkup: "Check-up",
};

/** Colored flat icons from public/icons/sidebar (same set as the Training tab bar) */
export const STATION_ICON: Record<StationId, string> = {
  overview: "/icons/sidebar/coach.svg",
  games: "/icons/sidebar/review.svg",
  fix: "/icons/sidebar/fix-mistakes.svg",
  puzzles: "/icons/sidebar/puzzle-piece.svg",
  lesson: "/icons/sidebar/lessons.svg",
  rush: "/icons/sidebar/puzzle-sprint.svg",
  checkup: "/icons/sidebar/calendar.svg",
};

export interface IntroArgs {
  title: string;
  /** Material size of the station: error positions, fix positions, puzzle target, sprint runs */
  count: number;
  habit?: string;
  lesson?: string;
}

/** Intro bubble when a station opens */
export const stationIntro = (id: StationId, a: IntroArgs): string => {
  switch (id) {
    case "overview":
      return `# ${a.title}\n\nThis is what costs you points. Work through the stations in any order and stop whenever you like: I keep your place.${a.habit ? `\n\nThe habit to build: **${a.habit}**` : ""}`;
    case "games":
      return `# Your games\n\nHere ${a.count === 1 ? "is the moment" : `are the ${a.count} moments`} this cost you the most. Open each one and look at what you played and what was better.`;
    case "fix":
      return `# Win them back\n\n${plural(a.count, "position")} from your games where one move wins. Find it and keep the advantage against the engine. A miss comes back after 1, 3 and 7 days.`;
    case "puzzles":
      return `# Puzzles\n\nSolve ${a.count} puzzles with the same idea. They are picked near your puzzle rating, so expect a few to be hard.`;
    case "lesson":
      return `# Lesson${a.lesson ? `: ${a.lesson}` : ""}\n\nThe idea behind this weakness, step by step. Pass it once and it counts here.`;
    case "rush":
      return `# Puzzle Sprint\n\nPlay ${plural(a.count, "Sprint run")}. Fast, safe moves under a clock are exactly what this weakness needs.`;
    case "checkup":
      return `# Check-up\n\nI compare your games before and after you started on this weakness.`;
  }
};

/** Bubble for the coach's phase (shown when no station is open, and on the Continue card) */
export const phaseText = (
  phase: CoachPhase,
  a: { title: string; gamesNeeded: number; gamesAfter: number; nextReviewAt?: number; waiting: number; added: number },
): { text: string; mood: CoachMood } => {
  const fresh = a.added > 0 ? `\n\n${plural(a.added, "new position")} from your latest games came in.` : "";
  switch (phase) {
    case "active":
      return { text: `# Keep going\n\nThere is open work on ${a.title.toLowerCase()}. Continue where you left off, or pick any station.${fresh}`, mood: "hello" };
    case "waitReview":
      return {
        text: `# Done for today\n\n${plural(a.waiting, "position")} ${a.waiting === 1 ? "comes" : "come"} back${a.nextReviewAt ? ` on ${day(a.nextReviewAt)}` : " later"}. Everything else is worked through.`,
        mood: "happy",
      };
    case "needGames": {
      const left = Math.max(0, a.gamesNeeded - a.gamesAfter);
      return {
        text: `# That's enough for now\n\nYou worked through everything your games show about ${a.title.toLowerCase()}. Play about ${plural(left, "more game")} and analyse them, then I can tell you if it worked.`,
        mood: "happy",
      };
    }
    case "checkup":
      return { text: `# Check-up ready\n\n${plural(a.gamesAfter, "new game")} since you started. Let's see if it worked.`, mood: "amazed" };
  }
};

/** Check-up verdict with the before/after numbers */
export const verdictText = (
  v: Verdict,
  a: { title: string; kind: MeasureKind; before: number; after: number; games: number; lesson?: string },
): { text: string; mood: CoachMood; head: string } => {
  const nums = `${a.title}: ${fmtMeasure(a.kind, a.before)} → ${fmtMeasure(a.kind, a.after)} in ${plural(a.games, "new game")}.`;
  switch (v) {
    case "clearlyBetter":
      return { head: "Clearly better", mood: "amazed", text: `# Clearly better!\n\n${nums} That is more than luck: the work paid off.` };
    case "probablyBetter":
      return { head: "Probably better", mood: "happy", text: `# Probably better\n\n${nums} It points the right way, but a few more games will make it sure. Keep going.` };
    case "noChange":
      return { head: "No change yet", mood: "neutral", text: `# No change yet\n\n${nums} Habits take a while to reach your games. Another round helps.` };
    case "worse":
      return {
        head: "Worse",
        mood: "worried",
        text: `# Not better yet\n\n${nums} Don't worry, this happens.${a.lesson ? ` Go through the lesson "${a.lesson}" again,` : ""} start a new round and keep the habit in mind during your games.`,
      };
  }
};

/** Main button on the WeekPlan card and the Weaknesses card */
export const continueLabel = (phase: CoachPhase, title: string, pct: number, left: number) =>
  phase === "checkup" ? "Check-up ready" : phase === "needGames" ? `Play ${plural(left, "more game")}` : `Continue coaching: ${title} · ${Math.round(pct * 100)} %`;
