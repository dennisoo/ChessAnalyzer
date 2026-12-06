import { openDB } from "idb";
import { atom } from "jotai";

// Das Hintergrundbild liegt in IndexedDB (localStorage ist für Bilder zu klein)
const DB_NAME = "chess-analyzer-settings";
const STORE = "files";
const KEY = "backgroundImage";

const getDb = () =>
  openDB(DB_NAME, 1, {
    upgrade(db) {
      db.createObjectStore(STORE);
    },
  });

export const loadBackgroundImage = async (): Promise<Blob | undefined> => {
  const db = await getDb();
  return (await db.get(STORE, KEY)) as Blob | undefined;
};

export const saveBackgroundImage = async (file: Blob) => {
  const db = await getDb();
  await db.put(STORE, file, KEY);
};

export const deleteBackgroundImage = async () => {
  const db = await getDb();
  await db.delete(STORE, KEY);
};

/** Object-URL des aktuellen Hintergrundbilds (oder undefined) */
export const backgroundImageUrlAtom = atom<string | undefined>(undefined);
