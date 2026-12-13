// Pure merge rules of the backup import (only the dependency-free evalVersion helper, so scripts/check-backup.mjs can test them in Node)
import { isEvalNewer } from "@/lib/engine/helpers/evalVersion";

/** localStorage keys that are pure caches or one-shot flags (rebuilt by the app) */
const SKIP_KEYS = new Set(["ccProfiles", "homeInsightsCache", "games-dedupe-v1", "games-dedupe-v2", "pendingWeaknessScan"]);
/** Iconify keeps its own icon cache in localStorage ("iconify0", "iconify-count", ...) */
export const isSkippedKey = (k: string) => SKIP_KEYS.has(k) || k.startsWith("iconify");

const UNSAFE = new Set(["__proto__", "constructor", "prototype"]);
export const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

/** Merge of one stored value: keep existing, add what is new; nested numbers take the higher (progress) */
export const mergeValue = (cur: unknown, inc: unknown): unknown => {
  if (Array.isArray(cur) && Array.isArray(inc)) {
    const seen = new Set(cur.map((x) => JSON.stringify(x)));
    return [...cur, ...inc.filter((x) => !seen.has(JSON.stringify(x)))];
  }
  if (isObj(cur) && isObj(inc)) {
    const out: Record<string, unknown> = { ...cur };
    for (const [k, v] of Object.entries(inc)) {
      if (UNSAFE.has(k)) continue;
      out[k] = Object.prototype.hasOwnProperty.call(cur, k) ? mergeValue(cur[k], v) : v;
    }
    return out;
  }
  if (typeof cur === "number" && typeof inc === "number") return Math.max(cur, inc);
  return cur;
};

type Rec = Record<string, unknown>;
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);

/** Per entry of a map: both sides plain objects -> `pick`; otherwise keep local; entries only in `i` are added */
const perEntry = (c: Rec, i: Rec, pick: (a: Rec, b: Rec) => unknown): Rec => {
  const out: Rec = { ...c };
  for (const [k, v] of Object.entries(i)) {
    if (UNSAFE.has(k)) continue;
    if (!Object.prototype.hasOwnProperty.call(c, k)) out[k] = v;
    else if (isObj(c[k]) && isObj(v)) out[k] = pick(c[k] as Rec, v);
  }
  return out;
};

/** Keys whose records are one coherent snapshot: a field-wise max would build a hybrid, so one side wins whole */
const mergeByKey = (key: string, c: Rec, i: Rec): unknown => {
  switch (key) {
    // one analysis per game: the better one (isEvalNewer); local dbId/endTime stay as fallback
    case "reviewedGames":
      return perEntry(c, i, (a, b) => {
        const w = isEvalNewer(b as never, a as never) ? b : a;
        return { ...w, dbId: a.dbId ?? w.dbId, endTime: w.endTime ?? a.endTime ?? b.endTime };
      });
    // fewer moves = better; stars follow the winner
    case "trainingMateBest":
      return perEntry(c, i, (a, b) => (num(b.moves) < num(a.moves) || (b.moves === a.moves && num(b.stars) > num(a.stars)) ? b : a));
    // rating/rd/vol/played belong together: the more established one wins
    case "trainingPuzzleRating":
      return num(i.played) > num(c.played) ? i : c;
    // one chosen focus / the lesson the user stopped at: keep the local one whole
    case "weaknessFocus":
    case "courseResume":
      return c;
    case "openingRepertoire":
      return perEntry(c, i, (a) => a);
    // correct/total belong together: the later result wins, best is the max
    case "openingFinalTest":
      return perEntry(c, i, (a, b) => ({ ...(num(b.at) > num(a.at) ? b : a), best: Math.max(num(a.best), num(b.best)) }));
    // baseline (k/n/g/value) is one measure: the further round / later visit wins whole; the logs are united
    case "coachProgress":
      return perEntry(c, i, (a, b) => {
        const w = num(b.round) > num(a.round) || (num(b.round) === num(a.round) && num(b.lastVisit) > num(a.lastVisit)) ? b : a;
        const union = (k: string) => mergeValue(a[k] ?? [], b[k] ?? []) as unknown[];
        return { ...w, seen: union("seen"), puzzles: union("puzzles").slice(-60), checkups: union("checkups") };
      });
  }
  return mergeValue(c, i);
};

/** Top level: a missing key is added; a plain setting (string/number/bool) keeps the local value */
export const mergeStorageValue = (cur: string | null, inc: string, key = ""): string => {
  if (cur === null) return inc;
  try {
    const c = JSON.parse(cur);
    if (!c || typeof c !== "object") return cur;
    const i = JSON.parse(inc);
    return JSON.stringify(isObj(c) && isObj(i) ? mergeByKey(key, c, i) : mergeValue(c, i));
  } catch {
    return cur;
  }
};

/**
 * Keys whose values point at game ids ("dbId:ply" or .dbId); remap = id in backup -> id here.
 * A ref to a game that is not in the backup would hit an unrelated local game, so it is dropped.
 */
export const remapGameRefs = (key: string, json: string, remap: Map<number, number>): string => {
  const mapRef = (s: string): string | undefined => {
    const m = s.match(/^(\d+):/);
    if (!m) return s;
    const to = remap.get(Number(m[1]));
    return to === undefined ? undefined : `${to}:${s.slice(m[0].length)}`;
  };
  const mapValues = (v: Record<string, unknown>, f: (r: unknown) => unknown) =>
    JSON.stringify(Object.fromEntries(Object.entries(v).map(([k, r]) => [k, f(r)])));
  try {
    const v = JSON.parse(json);
    if (!isObj(v)) return json;
    if (key === "fixResults" || key === "trainingSolvedMistakes")
      return JSON.stringify(Object.fromEntries(Object.entries(v).flatMap(([k, x]) => { const m = mapRef(k); return m === undefined ? [] : [[m, x]]; })));
    if (key === "coachProgress")
      return mapValues(v, (r) =>
        isObj(r) && Array.isArray(r.seen)
          ? { ...r, seen: r.seen.flatMap((s) => (typeof s === "string" ? mapRef(s) ?? [] : [s])) }
          : r
      );
    if (key === "reviewedGames")
      return mapValues(v, (r) => {
        if (!isObj(r) || typeof r.dbId !== "number") return r;
        const { dbId, ...rest } = r;
        return remap.has(dbId) ? { ...rest, dbId: remap.get(dbId) } : rest;
      });
  } catch {
    /* keep */
  }
  return json;
};
