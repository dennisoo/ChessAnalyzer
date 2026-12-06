import { useQuery } from "@tanstack/react-query";
import { atomWithStorage } from "jotai/utils";
import type { Level } from "../courses/types";
import type { ClubStats, MyRepertoire } from "./advice";
import type { RushMode } from "../states";

const opts = { getOnInit: true };
/** The user's own repertoire per slot (choice + lines) */
export const myRepertoireAtom = atomWithStorage<MyRepertoire>("openingRepertoire", {}, undefined, opts);
/** Level shown in the coach card; "auto" = from the user's rating */
export const repertoireLevelAtom = atomWithStorage<Level | "auto">("openingRepertoireLevel", "auto", undefined, opts);
/** Best Opening Rush score per mode */
export const openingRushBestAtom = atomWithStorage<Record<RushMode, number>>("openingRushBest", { "3min": 0, "5min": 0, survival: 0 }, undefined, opts);
/** Verdict keys the user already opened from the Home card */
export const seenVerdictsAtom = atomWithStorage<string[]>("openingVerdictsSeen", [], undefined, opts);

/** Club stats snapshot (public/openings/club-stats.json); undefined while loading or when the file is missing */
export const useClubStats = () =>
  useQuery({
    queryKey: ["club-stats"],
    queryFn: () => fetch("/openings/club-stats.json").then((r) => (r.ok ? (r.json() as Promise<ClubStats>) : null)),
    staleTime: Infinity,
    retry: false,
  }).data ?? undefined;
