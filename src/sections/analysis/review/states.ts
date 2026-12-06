import { atomWithStorage, createJSONStorage } from "jotai/utils";
import { atom } from "jotai";

/** false = Übersicht, true = Zug-für-Zug-Ansicht */
export const reviewStartedAtom = atom(false);

/** Welcher Coach spricht: Maid, Cartoon, Anime, eigene Bilder oder ein Ordner-Coach ("folder:<ordnername>") */
export type CoachStyle = "maid" | "cartoon" | "anime" | "custom" | `folder:${string}`;
const baseCoachStorage = createJSONStorage<CoachStyle>();
// Migration: removed "classic" coach -> "cartoon" (Expressive); former built-in "rem" now lives in coaches/rem/
const coachStorage = {
  ...baseCoachStorage,
  getItem: (key: string, initial: CoachStyle) => {
    const v = baseCoachStorage.getItem(key, initial) as string;
    return (v === "classic" ? "cartoon" : v === "rem" ? "folder:rem" : v) as CoachStyle;
  },
};
export const coachStyleAtom = atomWithStorage<CoachStyle>("coachStyle", "cartoon", coachStorage, { getOnInit: true });
