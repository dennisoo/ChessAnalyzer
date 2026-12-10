import { useRef, useState } from "react";
import { useAtomValue, useSetAtom } from "jotai";
import { useQueryClient } from "@tanstack/react-query";
import { Chess } from "chess.js";
import { Game } from "@/types/game";
import { getArchiveGames, getArchiveUrls, getOfflineSince } from "@/lib/chessComHistory";
import { getChessComGameId, getChessComGameIdFromPgn, reviewedGamesAtom } from "@/lib/reviewedGames";
import { dedupeGames, findKnownKey, indexEntries } from "@/lib/gameKeys";
import { getGameFromPgn } from "@/lib/chess";
import { mainAccountAtom } from "@/sections/mainAccount/states";

export type SyncRange = "recent" | "year" | "all";

export const SYNC_RANGES: { value: SyncRange; label: string; sub: string }[] = [
  { value: "recent", label: "Latest games", sub: "up to 50 new games" },
  { value: "year", label: "Past year", sub: "every game of the last 12 months" },
  { value: "all", label: "All games", sub: "your whole Chess.com history" },
];

const RECENT_LIMIT = 50;

/** ".../games/2026/11" -> Monatsindex (Jahr * 12 + Monat) */
const archiveMonth = (url: string) => {
  const m = url.match(/\/(\d{4})\/(\d{2})$/);
  return m ? Number(m[1]) * 12 + Number(m[2]) - 1 : 0;
};

/**
 * Holt externe Partien des Hauptaccounts in die lokale Datenbank
 * (nur Partien, die noch nicht drin sind) und lädt Spielverlauf/Ratings neu.
 * Die API liefert Monatsarchive, daher geht auch "ganzes Jahr" oder "alles".
 */
export const useSyncGames = (
  games: Game[],
  addGames: (games: Chess[]) => Promise<void>,
  deleteGames: (ids: number[]) => Promise<void>,
  protectedIds: Set<number>
) => {
  const running = useRef(false);
  const mainAccount = useAtomValue(mainAccountAtom);
  const setReviewed = useSetAtom(reviewedGamesAtom);
  const queryClient = useQueryClient();
  const [syncing, setSyncing] = useState(false);
  const [message, setMessage] = useState<string>();

  const sync = async (range: SyncRange = "recent") => {
    if (!mainAccount || running.current) return;
    running.current = true;
    setSyncing(true);
    setMessage(undefined);
    try {
      // 1) Vorhandene Duplikate aufräumen: pro Partie den besten Eintrag behalten
      //    (mit Analyse bzw. von "Analyze my games" referenziert, sonst den ältesten)
      //    (neueste Analyse-Version > Tiefe > von "Analyze my games" referenziert > älteste)
      const { remove: duplicates, remap, index } = dedupeGames(games, protectedIds);
      if (duplicates.length) {
        await deleteGames(duplicates);
        setReviewed((prev) => {
          const next = { ...prev };
          for (const [k, e] of Object.entries(prev)) {
            const to = e.dbId !== undefined ? remap.get(e.dbId) : undefined;
            if (to !== undefined) next[k] = { ...e, dbId: to };
          }
          return next;
        });
      }

      // 2) Nur Partien holen, die weder per ID noch per Fingerabdruck bekannt sind
      const known = new Set(index.keys());
      let archives = (await getArchiveUrls(mainAccount, true)).reverse(); // neueste zuerst; Liste und die 2 neuesten Monate am Cache vorbei (sonst fehlen frische Partien)

      if (range === "year") {
        const now = new Date();
        const current = now.getFullYear() * 12 + now.getMonth();
        archives = archives.filter((url) => archiveMonth(url) > current - 12);
      } else if (range === "recent") {
        archives = archives.slice(0, 3);
      }

      const fresh: Chess[] = [];
      let skipped = 0;
      for (let i = 0; i < archives.length; i++) {
        if (range === "recent" && fresh.length >= RECENT_LIMIT) break;
        if (range !== "recent") setMessage(`Loading month ${i + 1} of ${archives.length}…`);

        for (const g of await getArchiveGames(archives[i], i < 2)) {
          if (range === "recent" && fresh.length >= RECENT_LIMIT) break;
          const id = getChessComGameIdFromPgn(g.pgn) ?? getChessComGameId(g.url);
          const urlId = getChessComGameId(g.url); // numeric id of rows stored before the UUID links
          if (!id || (urlId && known.has(`cc:${urlId}`)) || findKnownKey((k) => known.has(k), g.pgn)) continue;
          known.add(`cc:${id}`);
          indexEntries(g.pgn).forEach((k) => known.add(k));
          try {
            fresh.push(getGameFromPgn(g.pgn));
          } catch {
            skipped++;
          }
        }
      }

      if (fresh.length) {
        setMessage(`Saving ${fresh.length} games…`);
        // älteste zuerst einfügen -> IDs in zeitlicher Reihenfolge
        await addGames(fresh.reverse());
      }

      await queryClient.invalidateQueries({
        predicate: (q) => String(q.queryKey[0]).startsWith("CC"),
      });
      const parts = [
        // Offline liefert der Cache die Daten: nicht als "aktuell" melden
        getOfflineSince() ? "Offline - could not reach Chess.com" : "",
        fresh.length ? `${fresh.length} new game${fresh.length === 1 ? "" : "s"} synced` : getOfflineSince() ? "" : "Already up to date",
        duplicates.length ? `${duplicates.length} duplicate${duplicates.length === 1 ? "" : "s"} removed` : "",
        skipped ? `${skipped} skipped` : "",
      ];
      setMessage(parts.filter(Boolean).join(" · "));
    } catch (e) {
      console.error(e);
      setMessage("Sync failed. Are you online?");
    } finally {
      running.current = false;
      setSyncing(false);
    }
  };

  return { sync, syncing, message, canSync: !!mainAccount };
};
