// "Start here": a full-screen tour of an opening (first moves with their why, structure, piece placement, plans
// for both sides, typical mistakes), played as explain steps; the last step hands over to the line to learn first.
// Squares and routes named in the text are marked on the board by the explain step.

import { useMemo, useState } from "react";
import { Chess } from "chess.js";
import { useAtomValue } from "jotai";
import { mainAccountAtom } from "@/sections/mainAccount/states";
import { useWeaknessData } from "@/sections/home/weaknesses/useWeaknessData";
import type { GameFeatures } from "@/sections/home/weaknesses/types";
import ExplainStep from "./courses/steps/explainStep";
import type { Nav } from "./courses/steps/shell";
import type { CourseStep, Lesson } from "./courses/types";
import { masteryAtom, type LineMastery } from "./openingsMastery";
import { STRUCTURES } from "./openingExtras";
import { OPENING_PLANS } from "./openingPlans";
import type { FamilyInfo } from "./openingsFamily";
import type { OpeningLine } from "./openingLines";

type Step = Extract<CourseStep, { kind: "explain" }>;

/** Squares named in a text ("d5", "...b5", "e4-e5") */
export const squaresIn = (t: string) => [...new Set(t.match(/\b[a-h][1-8]\b/g) ?? [])];
/** Routes and pawn pushes written as "d2-f1-g3" or "f4-f5" */
export const routesIn = (t: string): [string, string][] =>
  (t.match(/\b[a-h][1-8](?:-[a-h][1-8])+\b/g) ?? []).flatMap((r) => {
    const sq = r.split("-");
    return sq.slice(1).map((s, i) => [sq[i], s] as [string, string]);
  });
const bullets = (xs: string[]) => xs.map((x) => `• ${x}`).join("\n\n");
const sideName = (c: "white" | "black") => (c === "white" ? "White" : "Black");

const shortName = (family: FamilyInfo, l: OpeningLine) => l.name.replace(`${family.family}: `, "");

/** The line to learn first: the not yet mastered line the user's opponents chose most often (3+ games), else the main line */
/** Games per line id: a game counts for a line when it follows that line (3+ plies) further than any other */
export function gamesPerLine(pool: OpeningLine[], games: Pick<GameFeatures, "color" | "sans">[]) {
  const common = (a: string[], b: string[]) => {
    let n = 0;
    while (n < a.length && n < b.length && a[n] === b[n]) n++;
    return n;
  };
  const count = new Map<string, number>();
  for (const g of games) {
    const scored = pool.filter((l) => l.color === g.color).map((l) => ({ l, n: common(l.moves, g.sans) }));
    const best = Math.max(0, ...scored.map((x) => x.n));
    const top = scored.filter((x) => x.n === best);
    if (best >= 3 && top.length === 1) count.set(top[0].l.id, (count.get(top[0].l.id) ?? 0) + 1);
  }
  return count;
}

export function recommendLine(family: FamilyInfo, lines: OpeningLine[], mastery: Record<string, LineMastery>, games: Pick<GameFeatures, "color" | "sans">[]) {
  const main = family.data?.variations.map((v) => lines.find((l) => l.id === v.lineId)).find(Boolean) ?? lines[0];
  const open = lines.filter((l) => !mastery[l.id]?.mastered);
  const pool = open.length ? open : lines;
  const count = gamesPerLine(pool, games);
  const [id, n] = [...count].sort((a, b) => b[1] - a[1])[0] ?? [];
  const fromGames = n! >= 3 && pool.find((l) => l.id === id);
  if (fromGames) return { line: fromGames, reason: `Your opponents went into it in ${n} of your games, more than into any other line.` };
  const first = pool.includes(main) ? main : pool[0];
  return {
    line: first,
    reason: first === main ? "It is the main line, the best place to start." : `You already mastered the ${shortName(family, main)}, so this is the next line to learn.`,
  };
}

/** First moves of the line to learn in pairs with their why, the teaching steps of the family, then that whole line */
export function buildTour(family: FamilyInfo, rec: OpeningLine, reason: string, side: "white" | "black", counter = false): Step[] {
  const steps: Step[] = [];
  const g = new Chess();
  const d = family.data;
  const at = (fen: string, title: string, text: string, line?: string[]) => steps.push({ kind: "explain", title, text, fen, line, orientation: side });
  const intro = counter
    ? `You play ${sideName(side)} against the ${family.family}. ${d?.summary ?? ""} This tour shows a sound reply and what each side is after.`
    : [d?.summary ?? rec.idea, d?.history].filter(Boolean).join("\n\n");
  at(g.fen(), counter ? `How to counter the ${family.family}` : `Start here: ${family.family}`, intro);
  const plies = Math.min(rec.moves.length, 8);
  for (let i = 0; i < plies; i += 2) {
    const fen = g.fen();
    const pair = rec.moves.slice(i, Math.min(i + 2, plies));
    const why = pair.map((m, k) => (rec.why[i + k] ? `${m}: ${rec.why[i + k]}` : "")).filter(Boolean);
    pair.forEach((m) => g.move(m));
    at(fen, `Move ${i / 2 + 1}`, `${why.join("\n\n")}\n\nPress Play the line to see the moves.`, pair);
  }

  const plan = OPENING_PLANS[family.family];
  if (plan) {
    const st = STRUCTURES.find((s) => s.family === family.family);
    const fen = st?.fen ?? g.fen();
    const other = side === "white" ? "black" : "white";
    at(fen, `The pawn structure${st ? `: ${st.name}` : ""}`, plan.pawns);
    at(fen, `Where your pieces go (${sideName(side)})`, bullets(plan.pieces[side]));
    if (d) at(fen, "Your plans", bullets(d.typicalPlans[side]));
    at(fen, `What ${sideName(other)} wants`, bullets([...(d?.typicalPlans[other] ?? []).slice(0, 2), ...plan.pieces[other].slice(0, 1)]));
    at(fen, "Typical mistakes to avoid", bullets(plan.mistakes[side]));
  }
  at(new Chess().fen(), `Your first line: ${shortName(family, rec)}`, `${reason}\n\n${rec.idea}\n\nStep through it once, then press Learn to play it move by move yourself.`, rec.moves);
  return steps;
}

/** Full-screen tour (board + panel like the lessons); the last Next opens the recommended line in Learn */
export default function OpeningTour({
  family,
  lines,
  counter = false,
  first,
  onLearn,
  onExit,
}: {
  family: FamilyInfo;
  /** Lines of the current view (play it / how to counter) */
  lines: OpeningLine[];
  counter?: boolean;
  /** Line the tour hands over to (a repertoire course decides it); default: recommendLine */
  first?: { line: OpeningLine; reason: string };
  onLearn: (id: string) => void;
  onExit: () => void;
}) {
  const account = useAtomValue(mainAccountAtom);
  const { features } = useWeaknessData(account);
  const mastery = useAtomValue(masteryAtom);
  const [i, setI] = useState(0);
  // computed once the games are loaded (not on every later refresh), so the tour doesn't change under the user
  const loaded = features !== undefined;
  const rec = useMemo(() => first ?? recommendLine(family, lines, mastery, features ?? []), [family, lines, loaded, first?.line.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const lesson: Lesson = useMemo(
    () => ({
      id: `tour-${family.slug}`,
      level: rec.line.level,
      title: counter ? `Countering the ${family.family}` : family.family,
      tagline: "",
      themes: [],
      weaknessIds: [],
      remember: [],
      steps: buildTour(family, rec.line, rec.reason, rec.line.color, counter),
    }),
    [family, rec, counter]
  );
  const last = lesson.steps.length - 1;
  const nav: Nav = {
    lesson,
    i,
    points: [],
    sIdx: -1,
    sTotal: 0,
    canNext: true,
    back: () => setI(i - 1),
    next: () => (i >= last ? onLearn(rec.line.id) : setI(i + 1)),
    onScore: () => {},
    finishLabel: `Learn: ${shortName(family, rec.line)}`,
    exit: onExit,
  };
  const step = lesson.steps[Math.min(i, last)] as Step;
  return <ExplainStep key={`${lesson.steps.length}:${i}`} step={step} nav={nav} />;
}
