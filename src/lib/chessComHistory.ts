// Spielverlauf + Ratings für die Startseite

import { openDB, IDBPDatabase } from "idb";
import { useSyncExternalStore } from "react";
import type { QueryClient } from "@tanstack/react-query";

export type TimeClass = "bullet" | "blitz" | "rapid" | "daily";

interface ApiPlayer {
  username: string;
  rating: number;
  result: string;
}

interface ApiGame {
  url: string;
  uuid?: string;
  pgn?: string;
  time_control: string;
  time_class: TimeClass;
  rules: string;
  end_time: number;
  rated?: boolean;
  accuracies?: { white: number; black: number };
  white: ApiPlayer;
  black: ApiPlayer;
}

export interface HistoryGame {
  id: string;
  url: string;
  pgn: string;
  timeClass: TimeClass;
  timeControlLabel: string;
  endTime: number;
  white: { name: string; rating: number };
  black: { name: string; rating: number };
  /** "1-0", "0-1", "1/2-1/2" */
  result: string;
  accuracies?: { white: number; black: number };
  movesNb: number;
  /** Gewertete Partie */
  rated?: boolean;
}

const DRAW_RESULTS = [
  "agreed",
  "repetition",
  "stalemate",
  "insufficient",
  "50move",
  "timevsinsufficient",
];

const getResult = (game: ApiGame): string => {
  if (game.white.result === "win") return "1-0";
  if (game.black.result === "win") return "0-1";
  if (DRAW_RESULTS.includes(game.white.result)) return "1/2-1/2";
  return game.pgn?.match(/\[Result "(.*?)"]/)?.[1] ?? "*";
};

const getTimeControlLabel = (game: ApiGame): string => {
  if (game.time_class === "daily") {
    const seconds = Number(game.time_control.split("/")[1]);
    return seconds
      ? `${Math.round(seconds / 86400)} day${seconds >= 172800 ? "s" : ""}`
      : "Daily";
  }
  const [base, inc] = game.time_control.split("+").map(Number);
  const baseLabel = base >= 60 ? `${Math.round(base / 60)} min` : `${base} sec`;
  return inc ? `${baseLabel} | ${inc}` : baseLabel;
};

const countMoves = (pgn: string): number => {
  // Kommentare wie {[%clk 0:09:59.9]} entfernen, sonst zählen Uhrzeiten als Zugnummern
  const moveText = pgn
    .split(/\r?\n\r?\n/)
    .slice(1)
    .join(" ")
    .replace(/\{[^}]*\}/g, "");
  const numbers = moveText.match(/(\d+)\.(?!\.)/g);
  if (!numbers?.length) return 0;
  return Math.max(...numbers.map((n) => parseInt(n, 10)));
};

const toHistoryGame = (game: ApiGame): HistoryGame => ({
  id: game.uuid || game.url.split("/").pop() || game.url,
  url: game.url,
  pgn: game.pgn ?? "",
  timeClass: game.time_class,
  timeControlLabel: getTimeControlLabel(game),
  endTime: game.end_time,
  white: { name: game.white.username, rating: game.white.rating },
  black: { name: game.black.username, rating: game.black.rating },
  result: getResult(game),
  accuracies: game.accuracies,
  movesNb: countMoves(game.pgn ?? ""),
  rated: game.rated,
});

// Abgeschlossene Monate ändern sich nicht mehr -> in IndexedDB merken.
// So lädt "All" (Statistik, Rating-Graph) nach dem ersten Mal fast sofort.
// Version erhöhen, wenn sich HistoryGame/toHistoryGame ändert.
// Für den verknüpften Hauptaccount zusätzlich Offline-Fallback (store "meta" +
// aktueller Monat in "months" mit incomplete-Flag): online immer frisch laden,
// nur bei Netzwerkfehler/5xx den gespeicherten Stand liefern.
const ARCHIVE_CACHE_VERSION = 2;
let archiveCacheDb: Promise<IDBPDatabase> | undefined;
const getArchiveCacheDb = () =>
  (archiveCacheDb ??= openDB("chesscom-archives", 2, {
    upgrade(db) {
      if (!db.objectStoreNames.contains("months")) db.createObjectStore("months");
      if (!db.objectStoreNames.contains("meta")) db.createObjectStore("meta");
    },
  }));

/** Fetch mit Timeout -> wirft einen Fehler, damit der Cache-Fallback greift */
export const ccFetch = (url: string, init: RequestInit = {}) =>
  fetch(url, {
    ...init,
    signal: init.signal
      ? AbortSignal.any([init.signal, AbortSignal.timeout(15000)])
      : AbortSignal.timeout(15000),
  });

// Stale-while-revalidate (Hauptaccount): Cache sofort liefern, höchstens alle 15 min im
// Hintergrund neu laden; danach werden die React-Query-Daten per Listener aktualisiert.
const REFRESH_AFTER = 15 * 60 * 1000;
const refreshListeners = new Set<() => void>();
export const onCacheRefreshed = (cb: () => void) => {
  refreshListeners.add(cb);
  return () => refreshListeners.delete(cb);
};
const refreshing = new Set<string>();
const refreshInBackground = (key: string, savedAt: number, task: () => Promise<void>) => {
  if (refreshing.has(key)) return;
  refreshing.add(key);
  task()
    .then(() => refreshListeners.forEach((l) => l()))
    .catch(() => noteFromCache(savedAt))
    .finally(() => refreshing.delete(key));
};

/** Verknüpfter Hauptaccount (lowercase) aus dem jotai-localStorage, "" = keiner */
const getMainAccount = (): string => {
  try {
    const raw = localStorage.getItem("mainChessComAccount");
    if (!raw) return "";
    try {
      return String(JSON.parse(raw)).trim().toLowerCase();
    } catch {
      return raw.trim().toLowerCase();
    }
  } catch {
    return "";
  }
};
export const isMainAccount = (user: string) => {
  const main = getMainAccount();
  return !!main && main === user.trim().toLowerCase();
};
const userOfArchive = (url: string) =>
  url.match(/\/player\/([^/]+)\/games\//)?.[1]?.toLowerCase() ?? "";

// --- Offline-Hinweis: ältester savedAt, der wegen Netzwerkfehler aus dem Cache kam ---
let offlineSince: number | undefined;
const offlineListeners = new Set<() => void>();
const setOfflineSince = (v: number | undefined) => {
  if (v === offlineSince) return;
  offlineSince = v;
  offlineListeners.forEach((l) => l());
};
/** Zeitpunkt der Offline-Daten (nicht reaktiv), undefined = online */
export const getOfflineSince = () => offlineSince;
const noteFromCache = (savedAt?: number) => {
  if (savedAt) setOfflineSince(Math.min(offlineSince ?? Infinity, savedAt));
};
const noteOnline = () => setOfflineSince(undefined);

/** Zeitpunkt (ms) der ältesten aus dem Cache gelieferten Daten, undefined = online */
export const useOfflineSavedAt = () =>
  useSyncExternalStore(
    (cb) => {
      offlineListeners.add(cb);
      return () => offlineListeners.delete(cb);
    },
    () => offlineSince,
    () => undefined
  );

interface MetaEntry<T> {
  savedAt: number;
  value: T;
}

/**
 * Netzwerk zuerst; nur für den Hauptaccount wird das Ergebnis unter `kind:user`
 * gespeichert und bei Fehler (load wirft) daraus geliefert. `empty` = Rückgabe,
 * wenn weder Netz noch Cache vorhanden (sonst wird der Fehler weitergereicht).
 */
export const loadWithFallback = async <T>(
  kind: string,
  user: string,
  load: () => Promise<T>,
  empty?: T,
  fresh = false
): Promise<T> => {
  if (!isMainAccount(user)) {
    try {
      return await load();
    } catch (e) {
      if (empty !== undefined) return empty;
      throw e;
    }
  }
  const key = `${kind}:${user.trim().toLowerCase()}`;
  const run = async () => {
    const value = await load();
    noteOnline();
    // Leere Antwort (z. B. 4xx -> {}) überschreibt keinen guten Cache-Stand
    if (value != null && !(typeof value === "object" && !Array.isArray(value) && !Object.keys(value).length)) {
      getArchiveCacheDb()
        .then((db) =>
          db.put("meta", { savedAt: Date.now(), value } satisfies MetaEntry<T>, key)
        )
        .catch(() => undefined);
    }
    return value;
  };
  if (!fresh) {
    try {
      const cached = (await (await getArchiveCacheDb()).get("meta", key)) as
        | MetaEntry<T>
        | undefined;
      if (cached) {
        if (Date.now() - cached.savedAt > REFRESH_AFTER) {
          refreshInBackground(key, cached.savedAt, async () => void (await run()));
        }
        return cached.value;
      }
    } catch {
      // Cache nicht verfügbar -> normal laden
    }
  }
  try {
    return await run();
  } catch (e) {
    try {
      const cached = (await (await getArchiveCacheDb()).get("meta", key)) as
        | MetaEntry<T>
        | undefined;
      if (cached) {
        noteFromCache(cached.savedAt);
        return cached.value;
      }
    } catch {
      // Cache nicht verfügbar
    }
    if (empty !== undefined) return empty;
    throw e;
  }
};

/** Alles entfernen, was nicht (mehr) zum Hauptaccount gehört bzw. ersetzt wurde */
const cleanupCache = async (main: string, urls: string[]) => {
  const db = await getArchiveCacheDb();
  const changed = (await db.get("meta", "lastMain")) !== main;
  if (changed) await db.put("meta", main, "lastMain");
  for (const k of await db.getAllKeys("meta")) {
    if (k !== "lastMain" && !String(k).endsWith(`:${main}`)) await db.delete("meta", k);
  }
  for (const k of await db.getAllKeys("months")) {
    const url = String(k);
    if (userOfArchive(url) !== main) {
      if (changed) await db.delete("months", k);
    } else if (!urls.includes(url)) {
      await db.delete("months", k);
    } else if (isCompletedMonth(url)) {
      // Unvollständig gespeicherter Monat ist jetzt abgeschlossen -> beim nächsten Laden ersetzen
      const c = (await db.get("months", k)) as CachedMonth | undefined;
      if (c?.incomplete) await db.delete("months", k);
    }
  }
};

/** Liste der Monats-Archive (neueste zuletzt) */
export const getArchiveUrls = async (
  username: string,
  fresh = false
): Promise<string[]> => {
  return loadWithFallback("archives", username, async () => {
    const res = await ccFetch(
      `https://api.chess.com/pub/player/${encodeURIComponent(username.toLowerCase())}/games/archives`,
      fresh ? { cache: "no-store" } : undefined
    );
    if (!res.ok) throw new Error("Could not load games from Chess.com");
    const data = await res.json();
    const urls = (data.archives as string[]) ?? [];
    // Aufräumen nur mit frischer Liste, sonst würde ein Offline-Fallback gelöscht
    const main = getMainAccount();
    if (main && main === username.trim().toLowerCase()) {
      cleanupCache(main, urls).catch(() => undefined);
    }
    return urls;
  }, undefined, fresh);
};

/** Archiv-Liste und die letzten 2 Monate am Cache vorbei neu laden ("Refresh" / "Retry") */
export const refreshChessCom = async (qc: QueryClient, username: string) => {
  const urls = await qc.fetchQuery({
    queryKey: ["CCArchives", username],
    queryFn: () => getArchiveUrls(username, true),
    staleTime: 0,
  });
  await Promise.all(
    urls.slice(-2).map((url) =>
      qc.fetchQuery({
        queryKey: ["CCArchiveGames", url],
        queryFn: () => getArchiveGames(url, true),
        staleTime: 0,
      })
    )
  );
};

/** ".../games/2026/11" -> ist der Monat sicher vorbei? (2 Tage Puffer für Zeitzonen) */
const isCompletedMonth = (archiveUrl: string): boolean => {
  const m = archiveUrl.match(/\/(\d{4})\/(\d{2})$/);
  if (!m) return false;
  const nextMonth = Date.UTC(Number(m[1]), Number(m[2]), 1);
  return Date.now() > nextMonth + 2 * 86400000;
};

interface CachedMonth {
  version: number;
  games: HistoryGame[];
  savedAt?: number;
  /** Laufender Monat des Hauptaccounts: nur Offline-Fallback, online immer neu laden */
  incomplete?: boolean;
}

/** Partien eines Monats-Archivs, neueste zuerst (nur Standard-Schach) */
export const getArchiveGames = async (
  archiveUrl: string,
  fresh = false
): Promise<HistoryGame[]> => {
  const hasDb = typeof indexedDB !== "undefined";
  const completed = hasDb && isCompletedMonth(archiveUrl);
  const main = hasDb && isMainAccount(userOfArchive(archiveUrl));
  const readCache = async () => {
    try {
      const c = (await (await getArchiveCacheDb()).get("months", archiveUrl)) as
        | CachedMonth
        | undefined;
      return c?.version === ARCHIVE_CACHE_VERSION ? c : undefined;
    } catch {
      return undefined; // Cache nicht verfügbar -> normal laden
    }
  };
  const load = async () => {
    const res = await ccFetch(archiveUrl, fresh ? { cache: "no-store" } : undefined);
    if (!res.ok) throw new Error("Could not load games from Chess.com");
    const data = await res.json();
    const games = ((data.games as ApiGame[]) ?? [])
      .filter((g) => g.rules === "chess" && g.pgn)
      .map(toHistoryGame)
      .sort((a, b) => b.endTime - a.endTime);
    if (main) noteOnline();
    if (completed || main) {
      getArchiveCacheDb()
        .then((db) =>
          db.put(
            "months",
            {
              version: ARCHIVE_CACHE_VERSION,
              games,
              savedAt: Date.now(),
              ...(completed ? {} : { incomplete: true }),
            } satisfies CachedMonth,
            archiveUrl
          )
        )
        .catch(() => undefined);
    }
    return games;
  };

  if (!fresh) {
    const cached = await readCache();
    if (cached && completed && !cached.incomplete) return cached.games;
    if (cached && main && !completed) {
      // laufender Monat: Cache sofort, höchstens alle 15 min im Hintergrund erneuern
      const savedAt = cached.savedAt ?? 0;
      if (Date.now() - savedAt > REFRESH_AFTER) {
        refreshInBackground(archiveUrl, savedAt, async () => void (await load()));
      }
      return cached.games;
    }
  }

  try {
    return await load();
  } catch (e) {
    if (completed || main) {
      const cached = await readCache();
      if (cached) {
        if (main) noteFromCache(cached.savedAt);
        return cached.games;
      }
    }
    throw e;
  }
};

export interface PlayerRatings {
  rapid?: number;
  blitz?: number;
  bullet?: number;
  daily?: number;
}

