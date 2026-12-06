// Coach storage: one record per weakness ("coachProgress"). Fix credits stay in fixResults and lessons in
// courseProgress; the coach only reads those.
import { useSetAtom } from "jotai";
import { atomWithStorage } from "jotai/utils";
import { measureWeakness } from "@/sections/home/weaknesses/mine";
import type { GameFeatures, Weakness } from "@/sections/home/weaknesses/types";
import { Baseline, StationId, valueOf } from "./progress";

export type CoachBaseline = Baseline & { value: number };

export type CoachRecord = {
  title: string;
  startedAt: number;
  baseline: CoachBaseline;
  round: number;
  /** "dbId:ply" of looked-at error positions */
  seen: string[];
  /** puzzle ids solved in this round (cap 60) */
  puzzles: string[];
  /** where the user left off */
  station?: StationId;
  lastVisit: number;
  checkups: { at: number; before: number; after: number; z: number }[];
};

export const coachProgressAtom = atomWithStorage<Record<string, CoachRecord>>("coachProgress", {}, undefined, { getOnInit: true });

export const PUZZLES_MAX = 60;

/** A measure as stored: counts plus its value in the weakness's unit */
export const toBaseline = (games: GameFeatures[], w: Pick<Weakness, "id" | "category">): CoachBaseline => {
  const { kind, k, n, g } = measureWeakness(games, w);
  const b = { kind, k, n, g };
  return { ...b, value: valueOf(b) };
};

export function useCoachActions() {
  const set = useSetAtom(coachProgressAtom);
  const upd = (id: string, f: (r: CoachRecord) => CoachRecord) => set((all) => (all[id] ? { ...all, [id]: f(all[id]) } : all));
  return {
    /** First open: baseline = games up to now (features are already cut to the weakness window) */
    start: (w: Weakness, features: GameFeatures[]) => {
      const now = Date.now();
      set((all) =>
        all[w.id]
          ? all
          : { ...all, [w.id]: { title: w.title, startedAt: now, baseline: toBaseline(features.filter((g) => g.time <= now), w), round: 1, seen: [], puzzles: [], lastVisit: now, checkups: [] } },
      );
    },
    touch: (id: string) => upd(id, (r) => ({ ...r, lastVisit: Date.now() })),
    markSeen: (id: string, key: string) => upd(id, (r) => (r.seen.includes(key) ? r : { ...r, seen: [...r.seen, key] })),
    addPuzzle: (id: string, pid: string) => upd(id, (r) => (r.puzzles.includes(pid) ? r : { ...r, puzzles: [...r.puzzles, pid].slice(-PUZZLES_MAX) })),
    setStation: (id: string, station: StationId) => upd(id, (r) => (r.station === station ? r : { ...r, station })),
    /** New startedAt, baseline = the "after" measurement; fix credits stay (they belong to positions) */
    newRound: (id: string, after: CoachBaseline) =>
      upd(id, (r) => ({ ...r, startedAt: Date.now(), baseline: after, round: r.round + 1, seen: [], puzzles: [], station: undefined })),
    /** At most one check-up per round */
    addCheckup: (id: string, c: { before: number; after: number; z: number }) =>
      upd(id, (r) => ((r.checkups.at(-1)?.at ?? 0) > r.startedAt ? r : { ...r, checkups: [...r.checkups, { at: Date.now(), ...c }] })),
  };
}
