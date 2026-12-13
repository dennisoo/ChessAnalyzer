import { formatGameToDatabase } from "@/lib/chess";
import { dedupeGames, findKnownKey, indexEntries } from "@/lib/gameKeys";
import { isEvalNewer } from "@/lib/engine/helpers/evalVersion";
import { evalFitsGame } from "@/lib/evalFits";
import { reviewedGamesAtom } from "@/lib/reviewedGames";
import { GameEval } from "@/types/eval";
import { Game } from "@/types/game";
import { Chess } from "chess.js";
import { openDB, DBSchema, IDBPDatabase } from "idb";
import { atom, useAtom, useSetAtom } from "jotai";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";

interface GameDatabaseSchema extends DBSchema {
  games: {
    value: Game;
    key: number;
  };
  // Liste ohne eval.positions (siehe toSummary); gleiche DB, damit Schreibzugriffe atomar bleiben
  summaries: {
    value: Game;
    key: number;
  };
}

/** Partie ohne die (sehr großen) Engine-Zeilen; alle anderen Felder bleiben erhalten */
export const toSummary = (g: Game): Game =>
  g.eval ? { ...g, eval: { ...g.eval, positions: [] } } : g;

const gamesAtom = atom<Game[]>([]);
// Wird nach jedem Schreibzugriff erhöht; nur die Instanz mit shouldFetchGames lädt dann neu
const gamesVersionAtom = atom(0);

type GameDb = IDBPDatabase<GameDatabaseSchema>;

// Eine gemeinsame Verbindung für alle Hook-Instanzen und alle Module, die "games" lesen
let dbPromise: Promise<GameDb> | null = null;
const getDb = () => {
  dbPromise ??= openDB<GameDatabaseSchema>("games", 2, {
    async upgrade(db, oldVersion, _new, tx) {
      if (oldVersion < 1) {
        db.createObjectStore("games", { keyPath: "id", autoIncrement: true });
      }
      if (oldVersion < 2) {
        db.createObjectStore("summaries", { keyPath: "id" });
        const out = tx.objectStore("summaries");
        let cursor = await tx.objectStore("games").openCursor();
        while (cursor) {
          out.put(toSummary(cursor.value));
          cursor = await cursor.continue();
        }
      }
    },
    blocked() {
      console.warn("Datenbank-Upgrade wartet auf andere geöffnete Tabs/Fenster");
    },
    blocking() {
      // Ein neuerer Tab will upgraden: Verbindung freigeben, beim nächsten Zugriff neu öffnen
      dbPromise?.then((d) => d.close()).catch(() => {});
      dbPromise = null;
    },
  }).catch((e) => {
    dbPromise = null;
    throw e;
  });
  return dbPromise;
};
export const getGameDb = getDb;

// Bereinigung läuft nur einmal pro Seitenladung (die erste Instanz wendet das Ergebnis an)
let dedupeStarted = false;
let evalRepairStarted = false;

// Schlüssel (siehe gameKeys) -> ID der Zeile. Wird einmal per Cursor aufgebaut und bei
// Änderungen gepflegt: Einfügen ist so O(1) statt "alles lesen" pro Partie.
let keyIndex: Promise<Map<string, number>> | null = null;

const getKeyIndex = (db: GameDb) => {
  keyIndex ??= (async () => {
    const index = new Map<string, number>();
    let cursor = await db.transaction("games").store.openCursor();
    while (cursor) {
      for (const k of indexEntries(cursor.value.pgn)) {
        if (!index.has(k)) index.set(k, cursor.value.id);
      }
      cursor = await cursor.continue();
    }
    return index;
  })();
  // A failed build must not be cached forever
  keyIndex.catch(() => {
    keyIndex = null;
  });
  return keyIndex;
};

/** Drop the cached key index (after a backup import wrote games behind its back) */
export const resetKeyIndex = () => {
  keyIndex = null;
};

/** Gespeicherte Partie zu einem PGN (gleiche ID oder Spieler+Datum+Züge), sonst undefined */
export const findGameByPgn = async (pgn: string): Promise<Game | undefined> => {
  const db = await getDb();
  const index = await getKeyIndex(db);
  const hit = findKnownKey((k) => index.has(k), pgn);
  const id = hit !== undefined ? index.get(hit) : undefined;
  return id !== undefined ? db.get("games", id) : undefined;
};

const DEDUPE_FLAG = "games-dedupe-v1";
const EVAL_REPAIR_FLAG = "games-dedupe-v2";

/**
 * Repair after games-dedupe-v1, which ran with truncated Chess.com ids ("3e83…" and "3f9b…" both "cc:3"):
 * an analysis that does not fit its row's moves belongs to another game and is removed, so the game
 * is analyzed again. The games themselves stay. Returns the ids of the repaired rows.
 */
export const dropMismatchedEvals = async (db: GameDb): Promise<number[]> => {
  const bad: Game[] = [];
  let cursor = await db.transaction("games").store.openCursor();
  while (cursor) {
    const g = cursor.value;
    if (g.eval && !evalFitsGame(g.eval, g.pgn)) bad.push(g);
    cursor = await cursor.continue();
  }
  if (!bad.length) return [];
  const tx = db.transaction(["games", "summaries"], "readwrite");
  await Promise.all([
    ...bad.flatMap((g) => {
      const next: Game = { ...g, eval: undefined };
      return [tx.objectStore("games").put(next), tx.objectStore("summaries").put(toSummary(next))];
    }),
    tx.done,
  ]);
  return bad.map((g) => g.id);
};

/**
 * Einmalige (idempotente) Bereinigung: Duplikate zu einer Zeile zusammenführen
 * (beste/neueste Analyse bleibt, fehlende Felder werden ergänzt) in EINER Transaktion.
 * Gibt gelöschte ID -> behaltene ID zurück.
 */
export const mergeDuplicateGames = async (
  db: GameDb,
  protectedIds: Set<number> = new Set()
): Promise<Map<number, number>> => {
  const tx = db.transaction(["games", "summaries"], "readwrite");
  const games = await tx.objectStore("games").getAll();
  const { keepers, remove, remap, index } = dedupeGames(games, protectedIds);
  if (remove.length) {
    const merged = new Set(remap.values());
    await Promise.all([
      ...keepers
        .filter((g) => merged.has(g.id))
        .flatMap((g) => [
          tx.objectStore("games").put(g),
          tx.objectStore("summaries").put(toSummary(g)),
        ]),
      ...remove.flatMap((id) => [
        tx.objectStore("games").delete(id),
        tx.objectStore("summaries").delete(id),
      ]),
      tx.done,
    ]);
  } else {
    await tx.done;
  }
  keyIndex = Promise.resolve(index);
  return remap;
};

export const useGameDatabase = (shouldFetchGames?: boolean) => {
  const [db, setDb] = useState<IDBPDatabase<GameDatabaseSchema> | null>(null);
  const [games, setGames] = useAtom(gamesAtom);
  const [version, setVersion] = useAtom(gamesVersionAtom);
  const [gameFromUrl, setGameFromUrl] = useState<Game | undefined>(undefined);
  const setReviewed = useSetAtom(reviewedGamesAtom);

  const queryClient = useQueryClient();

  const loadGames = useCallback(() => setVersion((v) => v + 1), [setVersion]);
  // Statistiken aus der DB (Home/Datenbank) kennen nur die Analysen-Signatur -> nach Löschen neu berechnen
  const invalidateStats = useCallback(
    () => queryClient.invalidateQueries({ queryKey: ["HomeAnalyzedGames"] }),
    [queryClient]
  );

  useEffect(() => {
    let cancelled = false;
    const initDatabase = async () => {
      const db = await getDb();
      if (cancelled) return;
      setDb(db);

      // Einmalige Reparatur v2: Analysen, die nicht zur Partie passen, entfernen (die Partie wird neu analysiert)
      try {
        if (!evalRepairStarted && !localStorage.getItem(EVAL_REPAIR_FLAG)) {
          evalRepairStarted = true;
          const fixed = new Set(await dropMismatchedEvals(db));
          localStorage.setItem(EVAL_REPAIR_FLAG, String(Date.now()));
          if (fixed.size) {
            console.info(`Analysen-Reparatur: ${fixed.size} Analysen passten nicht zu ihrer Partie und wurden entfernt`);
            setReviewed((prev) => Object.fromEntries(Object.entries(prev).filter(([, e]) => e.dbId === undefined || !fixed.has(e.dbId))));
            loadGames();
            invalidateStats();
          }
        }
      } catch (e) {
        console.error("Analysen-Reparatur:", e);
      }

      // Einmalige Bereinigung bestehender Duplikate (idempotent, eine Transaktion)
      try {
        if (dedupeStarted || localStorage.getItem(DEDUPE_FLAG)) return;
        dedupeStarted = true;
        const protectedIds = new Set<number>();
        try {
          const raw = JSON.parse(localStorage.getItem("reviewedGames") ?? "{}");
          for (const e of Object.values<{ dbId?: number }>(raw ?? {})) {
            if (typeof e?.dbId === "number") protectedIds.add(e.dbId);
          }
        } catch {}
        const remap = await mergeDuplicateGames(db, protectedIds);
        localStorage.setItem(DEDUPE_FLAG, String(Date.now()));
        if (remap.size) {
          setReviewed((prev) => {
            const next = { ...prev };
            for (const [k, e] of Object.entries(prev)) {
              const to = e.dbId !== undefined ? remap.get(e.dbId) : undefined;
              if (to !== undefined) next[k] = { ...e, dbId: to };
            }
            return next;
          });
          loadGames();
        }
      } catch (e) {
        console.error("Duplikat-Bereinigung:", e);
      }
    };

    initDatabase().catch((e) => console.error("Datenbank:", e));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Nur die Instanz, die die Liste braucht (shouldFetchGames), liest alle Partien
  useEffect(() => {
    if (!db || shouldFetchGames !== true) return;
    let cancelled = false;
    (async () => {
      // shortcut: Zählvergleich statt Inhaltsprüfung; Abweichung -> alles neu aus games ableiten
      const [nGames, nSum] = await Promise.all([db.count("games"), db.count("summaries")]);
      if (nGames !== nSum) {
        const tx = db.transaction(["games", "summaries"], "readwrite");
        await tx.objectStore("summaries").clear();
        let cursor = await tx.objectStore("games").openCursor();
        while (cursor) {
          tx.objectStore("summaries").put(toSummary(cursor.value));
          cursor = await cursor.continue();
        }
        await tx.done;
      }
      const all = await db.getAll("summaries");
      if (!cancelled) setGames(all);
    })().catch((e) => console.error("Partien laden:", e));
    return () => {
      cancelled = true;
    };
  }, [db, shouldFetchGames, version, setGames]);

  /**
   * Partie einfügen, außer sie ist schon drin (externe ID oder
   * Spieler+Datum+Züge): dann die ID der vorhandenen Zeile zurückgeben.
   */
  const addGame = useCallback(
    async (game: Chess) => {
      if (!db) throw new Error("Database not initialized");

      const gameToAdd = formatGameToDatabase(game);
      const index = await getKeyIndex(db);
      const keys = indexEntries(gameToAdd.pgn);
      const hit = findKnownKey((k) => index.has(k), gameToAdd.pgn);
      const existing = hit !== undefined ? index.get(hit) : undefined;
      if (existing !== undefined && (await db.get("games", existing))) {
        return existing;
      }

      const tx = db.transaction(["games", "summaries"], "readwrite");
      const gameId = await tx.objectStore("games").add(gameToAdd as Game);
      await Promise.all([
        tx.objectStore("summaries").put(toSummary({ ...(gameToAdd as Game), id: gameId })),
        tx.done,
      ]);
      keys.forEach((k) => index.set(k, gameId));

      loadGames();

      return gameId;
    },
    [db, loadGames]
  );

  /** Viele Partien in einer Transaktion speichern (Sync); Duplikate werden übersprungen */
  const addGames = useCallback(
    async (games: Chess[]) => {
      if (!db) throw new Error("Database not initialized");
      const index = await getKeyIndex(db);
      const batch = new Set<string>();
      const toAdd: { game: Omit<Game, "id">; keys: string[] }[] = [];
      for (const g of games) {
        const game = formatGameToDatabase(g);
        const keys = indexEntries(game.pgn);
        if (findKnownKey((k) => index.has(k) || batch.has(k), game.pgn)) continue;
        keys.forEach((k) => batch.add(k));
        toAdd.push({ game, keys });
      }
      if (!toAdd.length) return;
      const tx = db.transaction(["games", "summaries"], "readwrite");
      const ids = await Promise.all([
        ...toAdd.map(async (t) => {
          const id = await tx.objectStore("games").add(t.game as Game);
          await tx.objectStore("summaries").put(toSummary({ ...(t.game as Game), id }));
          return id;
        }),
        tx.done,
      ]);
      toAdd.forEach((t, i) => t.keys.forEach((k) => index.set(k, ids[i] as number)));
      loadGames();
    },
    [db, loadGames]
  );

  const deleteGames = useCallback(
    async (ids: number[]) => {
      if (!db) throw new Error("Database not initialized");
      const tx = db.transaction(["games", "summaries"], "readwrite");
      await Promise.all([
        ...ids.flatMap((id) => [
          tx.objectStore("games").delete(id),
          tx.objectStore("summaries").delete(id),
        ]),
        tx.done,
      ]);
      keyIndex = null; // neu aufbauen
      loadGames();
      invalidateStats();
    },
    [db, loadGames, invalidateStats]
  );

  /**
   * Analyse speichern. Eine Analyse eines neueren Bewertungssystems schlägt eine ältere
   * unabhängig von der Tiefe; die Tiefe entscheidet nur bei gleicher Version.
   * Eine schlechtere/ältere Analyse überschreibt eine vorhandene nur mit `force`.
   * Gibt zurück, ob gespeichert wurde.
   */
  const setGameEval = useCallback(
    async (gameId: number, evaluation: GameEval, opts?: { force?: boolean }) => {
      if (!db) throw new Error("Database not initialized");

      const tx = db.transaction(["games", "summaries"], "readwrite");
      const game = await tx.objectStore("games").get(gameId);
      if (!game) throw new Error("Game not found");
      // Never store an analysis of another game (stale caller state); sync check keeps the transaction alive
      if (!evalFitsGame(evaluation, game.pgn)) return false;

      if (game.eval && !opts?.force && isEvalNewer(game.eval, evaluation)) {
        return false;
      }

      const next = { ...game, eval: evaluation };
      await Promise.all([
        tx.objectStore("games").put(next),
        tx.objectStore("summaries").put(toSummary(next)),
        tx.done,
      ]);

      loadGames();
      return true;
    },
    [db, loadGames]
  );

  /**
   * Mehrere Analysen in EINER Transaktion schreiben (z. B. Migration auf die aktuelle
   * Bewertungsversion). Die Einträge sind die aktualisierte Analyse derselben Partie; eine
   * inzwischen gespeicherte, strikt neuere Analyse (z. B. vom BulkRunner) bleibt unangetastet.
   * Gibt die geschriebenen IDs zurück. `refresh: false` unterdrückt das Neuladen der Liste (für Chunks; den letzten Chunk mit Neuladen schreiben).
   */
  const setGameEvals = useCallback(
    async (updates: [number, GameEval][], opts?: { refresh?: boolean }) => {
      const database = await getDb();
      const written: number[] = [];
      if (updates.length) {
        const tx = database.transaction(["games", "summaries"], "readwrite");
        await Promise.all([
          ...updates.map(async ([id, evaluation]) => {
            const game = await tx.objectStore("games").get(id);
            if (!game || isEvalNewer(game.eval, evaluation)) return;
            const next = { ...game, eval: evaluation };
            await Promise.all([
              tx.objectStore("games").put(next),
              tx.objectStore("summaries").put(toSummary(next)),
            ]);
            written.push(id);
          }),
          tx.done,
        ]);
      }
      if (opts?.refresh !== false) loadGames();
      return written;
    },
    [loadGames]
  );

  const getGame = useCallback(
    async (gameId: number) => {
      if (!db) return undefined;

      return db.get("games", gameId);
    },
    [db]
  );

  const deleteGame = useCallback(
    async (gameId: number) => {
      if (!db) throw new Error("Database not initialized");

      const tx = db.transaction(["games", "summaries"], "readwrite");
      await Promise.all([
        tx.objectStore("games").delete(gameId),
        tx.objectStore("summaries").delete(gameId),
        tx.done,
      ]);
      keyIndex = null;

      loadGames();
      invalidateStats();
    },
    [db, loadGames, invalidateStats]
  );

  const router = useRouter();
  const { gameId } = router.query;

  useEffect(() => {
    let stale = false; // schnelle URL-Wechsel: nur die letzte Antwort zählt
    if (typeof gameId === "string") {
      // ungültige ID (z. B. "abc") -> DataError, wie "nicht gefunden" behandeln
      getGame(parseInt(gameId))
        .catch(() => undefined)
        .then((game) => !stale && setGameFromUrl(game));
    } else setGameFromUrl(undefined);
    return () => {
      stale = true;
    };
  }, [gameId, setGameFromUrl, getGame]);

  const isReady = db !== null;

  return {
    addGame,
    addGames,
    deleteGames,
    setGameEval,
    setGameEvals,
    getGame,
    deleteGame,
    games,
    isReady,
    gameFromUrl,
  };
};
