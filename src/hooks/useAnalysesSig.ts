import { useMemo } from "react";
import { useAtomValue } from "jotai";
import { reviewedGamesAtom } from "@/lib/reviewedGames";
import { useDebounce } from "@/hooks/useDebounce";

/** Entprellte Signatur der Analysen (Anzahl + jüngste Analyse): Query-Key für alles, was aus der DB abgeleitet wird */
export const useAnalysesSig = (delay = 4000): string => {
  const reviewed = useAtomValue(reviewedGamesAtom);
  const sig = useMemo(() => {
    const v = Object.values(reviewed);
    return `${v.length}:${Math.max(0, ...v.map((r) => r.reviewedAt ?? 0))}`;
  }, [reviewed]);
  return useDebounce(sig, delay);
};
