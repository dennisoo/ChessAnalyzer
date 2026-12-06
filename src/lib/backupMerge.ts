// Pure merge rules of the backup import (no imports, so scripts/check-backup.mjs can test them in Node)

/** localStorage keys that are pure caches or one-shot flags (rebuilt by the app) */
const SKIP_KEYS = new Set(["ccProfiles", "homeInsightsCache", "games-dedupe-v1", "pendingWeaknessScan"]);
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

/** Top level: a missing key is added; a plain setting (string/number/bool) keeps the local value */
export const mergeStorageValue = (cur: string | null, inc: string): string => {
  if (cur === null) return inc;
  try {
    const c = JSON.parse(cur);
    if (!c || typeof c !== "object") return cur;
    return JSON.stringify(mergeValue(c, JSON.parse(inc)));
  } catch {
    return cur;
  }
};

/** Keys whose values point at game ids ("dbId:ply" or .dbId); remap = id in backup -> id here */
export const remapGameRefs = (key: string, json: string, remap: Map<number, number>): string => {
  if (!remap.size) return json;
  const mapRef = (s: string) =>
    s.replace(/^(\d+):/, (m, id) => (remap.has(Number(id)) ? `${remap.get(Number(id))}:` : m));
  const mapValues = (v: Record<string, unknown>, f: (r: unknown) => unknown) =>
    JSON.stringify(Object.fromEntries(Object.entries(v).map(([k, r]) => [k, f(r)])));
  try {
    const v = JSON.parse(json);
    if (!isObj(v)) return json;
    if (key === "fixResults" || key === "trainingSolvedMistakes")
      return JSON.stringify(Object.fromEntries(Object.entries(v).map(([k, x]) => [mapRef(k), x])));
    if (key === "coachProgress")
      return mapValues(v, (r) =>
        isObj(r) && Array.isArray(r.seen) ? { ...r, seen: r.seen.map((s) => (typeof s === "string" ? mapRef(s) : s)) } : r
      );
    if (key === "reviewedGames")
      return mapValues(v, (r) => (isObj(r) && typeof r.dbId === "number" && remap.has(r.dbId) ? { ...r, dbId: remap.get(r.dbId) } : r));
  } catch {
    /* keep */
  }
  return json;
};
