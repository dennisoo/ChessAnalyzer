import { openDB } from "idb";
import { atom, useAtom } from "jotai";
import { useEffect } from "react";
import type { CoachMood } from "./coachFace";

// Eigene Coach-Bilder je Stimmung, gespeichert in IndexedDB (wie das Hintergrundbild)
const DB_NAME = "chess-analyzer-settings";
const STORE = "files";
const keyFor = (mood: CoachMood) => `coach-${mood}`;

export const COACH_MOODS: { mood: CoachMood; label: string; hint: string }[] = [
  { mood: "hello", label: "Hello", hint: "before the first move" },
  { mood: "amazed", label: "Amazed", hint: "Brilliant / Great" },
  { mood: "happy", label: "Happy", hint: "Best / Excellent" },
  { mood: "neutral", label: "Neutral", hint: "Good / Book" },
  { mood: "skeptical", label: "Skeptical", hint: "Inaccuracy" },
  { mood: "worried", label: "Worried", hint: "Mistake / Miss" },
  { mood: "shocked", label: "Shocked", hint: "Blunder" },
];

const getDb = () =>
  openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    },
  });

/** Object-URLs der hochgeladenen Bilder (undefined = noch nicht geladen) */
const customCoachUrlsAtom = atom<Partial<Record<CoachMood, string>> | undefined>(undefined);

export const useCustomCoachImages = () => {
  const [urls, setUrls] = useAtom(customCoachUrlsAtom);

  useEffect(() => {
    if (urls) return;
    (async () => {
      const db = await getDb();
      const loaded: Partial<Record<CoachMood, string>> = {};
      for (const { mood } of COACH_MOODS) {
        const blob = (await db.get(STORE, keyFor(mood))) as Blob | undefined;
        if (blob) loaded[mood] = URL.createObjectURL(blob);
      }
      setUrls(loaded);
    })().catch((e) => {
      console.error("Custom coach:", e);
      setUrls({});
    });
  }, [urls, setUrls]);

  const setImage = async (mood: CoachMood, file: Blob | undefined) => {
    const db = await getDb();
    if (file) await db.put(STORE, file, keyFor(mood));
    else await db.delete(STORE, keyFor(mood));
    setUrls((prev) => {
      const next = { ...(prev ?? {}) };
      if (next[mood]) URL.revokeObjectURL(next[mood]!);
      if (file) next[mood] = URL.createObjectURL(file);
      else delete next[mood];
      return next;
    });
  };

  return { urls: urls ?? {}, setImage };
};

/**
 * Bild für eine Stimmung. Fehlt es, wird ein verwandtes Bild genommen
 * (z. B. "shocked" -> "worried" -> "neutral"), damit ein einziges Bild reicht.
 */
const FALLBACKS: Record<CoachMood, CoachMood[]> = {
  hello: ["happy", "neutral"],
  amazed: ["happy", "hello", "neutral"],
  happy: ["hello", "amazed", "neutral"],
  neutral: ["hello", "happy"],
  skeptical: ["neutral", "worried"],
  worried: ["skeptical", "shocked", "neutral"],
  shocked: ["worried", "skeptical", "neutral"],
};

export const pickCustomCoachImage = (
  urls: Partial<Record<CoachMood, string>>,
  mood: CoachMood
): string | undefined => {
  for (const m of [mood, ...FALLBACKS[mood]]) if (urls[m]) return urls[m];
  return Object.values(urls)[0];
};
