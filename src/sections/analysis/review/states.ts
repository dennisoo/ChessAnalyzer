import { atomWithStorage, createJSONStorage } from "jotai/utils";
import { atom } from "jotai";

/** false = Übersicht, true = Zug-für-Zug-Ansicht */
export const reviewStartedAtom = atom(false);

/** Welcher Coach spricht: Maid, Cartoon, Anime, eigene Bilder oder ein Ordner-Coach ("folder:<ordnername>") */
export type CoachStyle = "maid" | "cartoon" | "anime" | "custom" | `folder:${string}`;
const baseCoachStorage = createJSONStorage<CoachStyle>();
const BUILTIN = ["maid", "cartoon", "anime", "custom"];
// Migration: removed "classic" coach -> "cartoon" (Expressive); any other unknown name is a former built-in coach that is a folder coach now
const coachStorage = {
  ...baseCoachStorage,
  getItem: (key: string, initial: CoachStyle) => {
    const v = baseCoachStorage.getItem(key, initial) as string;
    return (v === "classic" ? "cartoon" : BUILTIN.includes(v) || v.startsWith("folder:") ? v : `folder:${v}`) as CoachStyle;
  },
};
export const coachStyleAtom = atomWithStorage<CoachStyle>("coachStyle", "cartoon", coachStorage, { getOnInit: true });
