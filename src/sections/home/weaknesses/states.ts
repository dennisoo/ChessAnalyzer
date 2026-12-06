import { atomWithStorage } from "jotai/utils";

/** Anzahl Partien, die der Weaknesses-Tab beim nächsten Öffnen automatisch analysieren soll (null = nichts offen) */
export const pendingWeaknessScanAtom = atomWithStorage<number | null>(
  "pendingWeaknessScan",
  null,
  undefined,
  { getOnInit: true }
);

/** Weakness pinned as "focus of the week": baseline value (lower = better) at pin time */
export const weaknessFocusAtom = atomWithStorage<{ id: string; title: string; value: number; since: number } | null>(
  "weaknessFocus",
  null,
  undefined,
  { getOnInit: true }
);

/** Time window of the Weaknesses report, training and progress in days (0 = all games) */
export type WeaknessWindow = 30 | 90 | 180 | 365 | 0;
export const WINDOWS: { days: WeaknessWindow; label: string }[] = [
  { days: 30, label: "Last 30 days" },
  { days: 90, label: "Last 90 days" },
  { days: 180, label: "Last 180 days" },
  { days: 365, label: "Last year" },
  { days: 0, label: "All games" },
];
export const weaknessWindowAtom = atomWithStorage<WeaknessWindow>("weaknessWindow", 90, undefined, { getOnInit: true });

/** "Fix your mistakes" results per position key `${dbId}:${ply}`: credit 1 = solved, 0.5 = partial, 0 = failed */
export type FixResult = { credit: 0 | 0.5 | 1; at: number; tries: number };
export const fixResultsAtom = atomWithStorage<Record<string, FixResult>>("fixResults", {}, undefined, { getOnInit: true });

/** Every finished "Fix your mistakes" attempt (for streak and weekly counts), newest last, capped */
export const fixLogAtom = atomWithStorage<{ t: number; credit: number }[]>("fixLog", [], undefined, { getOnInit: true });
export const FIX_LOG_MAX = 2000;

const DAY_MS = 86_400_000;
/** Spaced repetition: a position not fully solved comes back 1, 3, then 7 days after the last try */
const REVIEW_DAYS = [1, 3, 7];
/** When a position that was not fully solved comes back */
export const dueAt = (r: FixResult) => r.at + REVIEW_DAYS[Math.min(Math.max(r.tries, 1), REVIEW_DAYS.length) - 1] * DAY_MS;
export const isDue = (r: FixResult | undefined, now = Date.now()) => !!r && r.credit < 1 && now >= dueAt(r);
/** Size of the daily review (about 10 minutes) */
export const REVIEW_MAX = 8;

/** Days in a row (ending today or yesterday) with at least one attempt */
export const streakOf = (log: { t: number }[], now = Date.now()) => {
  const days = new Set(log.map((e) => new Date(e.t).toDateString()));
  const d = new Date(now);
  if (!days.has(d.toDateString())) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days.has(d.toDateString())) (n++, d.setDate(d.getDate() - 1));
  return n;
};
