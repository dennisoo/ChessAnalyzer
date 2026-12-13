// Background runner for "Analyze my games" (BulkAnalysis). Mounted once in the app shell, so a run survives
// page changes; the pages only send a request and show the shared state. It owns its own native engine
// for the duration of a run (created at start, shut down at the end), never one tied to a page.

import { useEffect, useRef } from "react";
import { atom, useAtom, useAtomValue, useSetAtom, useStore } from "jotai";
import { useGameDatabase, getGameDb } from "@/hooks/useGameDatabase";
import { StockfishNative } from "@/lib/engine/stockfishNative";
import { engineMultiPvAtom, engineNameAtom, engineWorkersNbAtom, resolveWorkersNb } from "@/sections/analysis/states";
import { mainAccountAtom, ownAccounts, ownColor } from "@/sections/mainAccount/states";
import {
  CURRENT_EVAL_VERSION,
  ReviewedGame,
  historyGameKey,
  getChessComGameIdFromPgn,
  isAnalysisGoodEnough,
  reviewedGamesAtom,
  summarizeGameEval,
  upsertReviewed,
} from "@/lib/reviewedGames";
import { HistoryGame, TimeClass, getArchiveGames, getArchiveUrls } from "@/lib/chessComHistory";
import { getEvaluateGameParams, getGameFromPgn, startsWithBlack } from "@/lib/chess";
import { isEvalNewer } from "@/lib/engine/helpers/evalVersion";
import type { UciEngine } from "@/lib/engine/uciEngine";

const DAY = 86400;

export type Range = "10" | "25" | "50" | "100" | "month" | "3months" | "year";

export const RANGES: { value: Range; label: string }[] = [
  { value: "10", label: "Last 10 games" },
  { value: "25", label: "Last 25 games" },
  { value: "50", label: "Last 50 games" },
  { value: "100", label: "Last 100 games" },
  { value: "month", label: "Past month" },
  { value: "3months", label: "Past 3 months" },
  { value: "year", label: "Past year" },
];

export interface BulkRequest {
  range: Range;
  timeClass?: TimeClass;
  depth: number;
  criticalDepth?: number;
  skipDone: boolean;
  modeLabel: string;
  secondsPerGame: number;
  /** Where the sidebar indicator leads back to */
  href: string;
}

export interface BulkState {
  running: boolean;
  status: string;
  done: number;
  total: number;
  gameProgress: number;
  eta?: number;
  planned?: { todo: number; upgrades: number };
  secondsPerGame: number;
  href: string;
}

const IDLE: BulkState = { running: false, status: "", done: 0, total: 0, gameProgress: 0, secondsPerGame: 0, href: "/database" };
/** Live state of the current/last run (shared by all pages and the sidebar indicator) */
export const bulkStateAtom = atom<BulkState>(IDLE);
/** A page asks the runner to start; the runner clears it again */
export const bulkRequestAtom = atom<BulkRequest | null>(null);
/** Counter: each increment asks the runner to stop */
export const bulkStopAtom = atom(0);

/** Own games of an account for a time range / count (newest first) */
const collectGames = async (username: string, range: Range, timeClass?: TimeClass): Promise<HistoryGame[]> => {
  const archives = (await getArchiveUrls(username)).reverse();
  const now = Date.now() / 1000;
  const byCount = /^\d+$/.test(range) ? Number(range) : undefined;
  const cutoff =
    range === "month" ? now - 31 * DAY : range === "3months" ? now - 92 * DAY : range === "year" ? now - 366 * DAY : 0;

  const result: HistoryGame[] = [];
  for (const url of archives) {
    const games = await getArchiveGames(url);
    for (const g of games) {
      if (byCount && result.length >= byCount) return result;
      if (!byCount && g.endTime < cutoff) return result;
      if (timeClass && g.timeClass !== timeClass) continue;
      result.push(g);
    }
  }
  return result;
};

type DbGame = { dbId: number; info?: ReviewedGame };

/** Chess.com game id -> DB row (+ analysis info), read once from the summaries store (no positions) */
const loadDbGames = async (): Promise<Map<string, DbGame>> => {
  const map = new Map<string, DbGame>();
  const db = await getGameDb();
  let cursor = await db.transaction("summaries").store.openCursor();
  while (cursor) {
    const row = cursor.value;
    const id = getChessComGameIdFromPgn(row.pgn);
    if (id) {
      const prev = map.get(id);
      const info = row.eval
        ? { ...summarizeGameEval(row.eval), reviewedAt: Date.parse(row.eval.settings?.date ?? "") || 0 }
        : undefined;
      // Several rows of the same game: the better analysis wins
      if (!prev || (info && (!prev.info || isEvalNewer(info, prev.info)))) map.set(id, { dbId: row.id, info });
    }
    cursor = await cursor.continue();
  }
  return map;
};

export default function BulkRunner() {
  const store = useStore();
  const [request, setRequest] = useAtom(bulkRequestAtom);
  const stopCount = useAtomValue(bulkStopAtom);
  const [state, setState] = useAtom(bulkStateAtom);
  const setReviewed = useSetAtom(reviewedGamesAtom);
  const { addGame, setGameEval } = useGameDatabase();
  const cancelRef = useRef(false);
  const engineRef = useRef<UciEngine | null>(null);
  const runningRef = useRef(false);
  const patch = (p: Partial<BulkState>) => setState((s) => ({ ...s, ...p }));

  // Keep the PC awake while a run is active (desktop app only)
  const token = useRef(Math.random().toString(36).slice(2));
  useEffect(() => {
    if (!state.running) return;
    const desktop = (window as unknown as { chessAnalyzerDesktop?: { setKeepAwake?: (on: boolean, token?: string) => void } })
      .chessAnalyzerDesktop;
    const t = token.current;
    desktop?.setKeepAwake?.(true, t);
    return () => desktop?.setKeepAwake?.(false, t);
  }, [state.running]);

  useEffect(() => {
    if (!stopCount || !runningRef.current) return;
    cancelRef.current = true;
    patch({ status: "Stopping…" });
    void engineRef.current?.stopAllCurrentJobs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stopCount]);

  useEffect(() => {
    if (!request || runningRef.current) return;
    setRequest(null);
    void run(request);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request]);

  const run = async (req: BulkRequest) => {
    const mainAccount = store.get(mainAccountAtom).trim();
    const engineName = store.get(engineNameAtom);
    if (!mainAccount || !engineName || !StockfishNative.isSupported()) return;
    const multiPv = store.get(engineMultiPvAtom);
    const workersNb = resolveWorkersNb(store.get(engineWorkersNbAtom));
    const { depth, criticalDepth, skipDone } = req;
    const accounts = ownAccounts(mainAccount);

    runningRef.current = true;
    cancelRef.current = false;
    setState({ ...IDLE, running: true, status: "Loading games from Chess.com…", secondsPerGame: req.secondsPerGame, href: req.href });

    try {
      // Only the own account's games are collected (the Chess.com archive is the account's own), and only those are kept here too
      const all = (await collectGames(mainAccount, req.range, req.timeClass)).filter((g) => !!ownColor(g, accounts));
      const dbGames = await loadDbGames();
      const idOf = (g: HistoryGame) => historyGameKey(g, (k) => dbGames.has(k));
      const prevOf = (g: HistoryGame) => dbGames.get(idOf(g))?.info;

      let todo: HistoryGame[];
      let upgrades = 0;
      if (!skipDone) {
        // No skip: everything again, but never replace a deeper analysis by a shallower one
        todo = all.filter((g) => !isEvalNewer(prevOf(g), { ...CURRENT_EVAL_VERSION, depth, criticalDepth }));
      } else {
        const fresh = all.filter((g) => !prevOf(g));
        const up = all.filter((g) => prevOf(g) && !isAnalysisGoodEnough(prevOf(g), engineName, depth, criticalDepth));
        todo = [...fresh, ...up];
        upgrades = up.length;
      }
      patch({ total: todo.length, planned: { todo: todo.length, upgrades } });

      if (!todo.length) {
        patch({
          status: all.length
            ? `All ${all.length} games in this range are already analyzed with ${req.modeLabel} or better.`
            : "No games found in this range.",
        });
        return;
      }

      patch({ status: "Starting engine…" });
      const engine = await StockfishNative.create();
      engineRef.current = engine;

      const startedAt = Date.now();
      let failStreak = 0;
      for (let i = 0; i < todo.length; i++) {
        if (cancelRef.current) break;
        const g = todo[i];
        const opponent = g.white.name.toLowerCase() === mainAccount.toLowerCase() ? g.black.name : g.white.name;
        const isUpgrade = !!dbGames.get(idOf(g))?.info;
        patch({
          status: `Game ${i + 1} of ${todo.length}: vs ${opponent}${isUpgrade ? " (re-analyzing deeper)" : ""}`,
          gameProgress: 0,
        });

        try {
          const chess = getGameFromPgn(g.pgn);
          const params = getEvaluateGameParams(chess);
          if (!params.fens.length) continue;

          const gameEval = await engine.evaluateGame({
            ...params,
            depth,
            criticalDepth,
            multiPv,
            workersNb,
            setEvaluationProgress: (p: number) => patch({ gameProgress: p }),
            playersRatings: { white: g.white.rating, black: g.black.rating },
          });
          if (cancelRef.current) break;

          const gameId = idOf(g);
          const previous = dbGames.get(gameId);

          // Never replace a better analysis (newer version, deeper at equal version)
          if (previous?.info && isEvalNewer(previous.info, gameEval)) {
            patch({ done: i + 1 });
            continue;
          }

          // Save to the local database; update an existing row instead of adding the game twice
          let dbId = previous?.dbId;
          let saved: boolean;
          try {
            if (dbId === undefined) throw new Error("no db entry");
            saved = await setGameEval(dbId, gameEval);
          } catch {
            dbId = await addGame(chess);
            saved = await setGameEval(dbId, gameEval);
          }

          // DB kept a better analysis: don't let the summary differ (useReconcileReviewed aligns it to the DB)
          if (saved) {
            const summary = summarizeGameEval(
              gameEval,
              { dbId, endTime: g.endTime, whiteName: g.white.name, blackName: g.black.name },
              startsWithBlack(chess)
            );
            setReviewed((prev) => upsertReviewed(prev, gameId, summary));
          }

          const perGame = (Date.now() - startedAt) / 1000 / (i + 1);
          patch({ done: i + 1, eta: perGame * (todo.length - i - 1) });
        } catch (e) {
          // One broken game (bad PGN, DB error) must not end the run; it stays "not done". A dead engine still stops it.
          if (cancelRef.current) break;
          console.error(e);
          if (++failStreak >= 3) throw e;
          continue;
        }
        failStreak = 0;
      }

      patch({
        status: cancelRef.current ? "Stopped." : `Done! ${todo.length} game${todo.length === 1 ? "" : "s"} analyzed.`,
      });
    } catch (e) {
      if (cancelRef.current) patch({ status: "Stopped." });
      else {
        console.error(e);
        patch({ status: `Error: ${(e as Error).message}` });
      }
    } finally {
      engineRef.current?.shutdown();
      engineRef.current = null;
      runningRef.current = false;
      patch({ running: false, gameProgress: 0 });
    }
  };

  return null;
}
