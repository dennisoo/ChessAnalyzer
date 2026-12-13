import { useEffect, useRef } from "react";
import { useAtomValue, useSetAtom } from "jotai";
import { Game } from "@/types/game";
import { getGameDb, useGameDatabase } from "@/hooks/useGameDatabase";
import { pgnStartsWithBlack } from "@/lib/chess";
import { GameEval } from "@/types/eval";
import { ELO_SCALE, computeEstimatedElo } from "@/lib/engine/helpers/estimateElo";
import { isEvalNewer } from "@/lib/engine/helpers/evalVersion";
import {
  isClassificationOutdated,
  upgradeGameEval,
} from "@/lib/engine/helpers/upgradeGameEval";
import {
  getChessComGameIdFromPgn,
  reviewedGamesAtom,
  summarizeGameEval,
} from "@/lib/reviewedGames";

export const getRatingSource = (site?: string) =>
  /lichess/i.test(site ?? "") ? "lichess" : "chesscom";

/**
 * Alte Analysen: Game Rating noch auf Lichess-Skala bzw. alte Zugbewertung
 * (CLASSIFICATION_VERSION). Aus den gespeicherten Stellungen neu berechnen
 * (ohne neue Engine-Analyse) und die Zusammenfassungen (Statistiken) anpassen.
 */
const CHUNK = 50;
const yieldToUi = () => new Promise<void>((r) => setTimeout(r));

export const useEloScaleMigration = (
  games: Game[],
  // Veraltet: die Migration schreibt gebündelt über setGameEvals (Parameter wird ignoriert)
  _setGameEval?: unknown
) => {
  const { setGameEvals, getGame } = useGameDatabase();
  const setReviewed = useSetAtom(reviewedGamesAtom);
  const running = useRef(false);

  useEffect(() => {
    const legacy = games.filter(
      (g) =>
        g.eval &&
        ((g.eval.estimatedElo && g.eval.estimatedElo.scale !== ELO_SCALE) ||
          isClassificationOutdated(g.eval))
    );
    if (!legacy.length || running.current) return;
    running.current = true;

    (async () => {
      const updated = new Map<number, GameEval>();
      const blackFirst = new Set<number>();
      let pending: [number, GameEval][] = [];
      const flush = async (last: boolean) => {
        // Nur der letzte Chunk lädt die Liste neu (einmal statt pro Partie)
        const written = new Set(await setGameEvals(pending, { refresh: last }));
        // Nur geschriebene Analysen anpassen: eine inzwischen neuere in der DB bleibt maßgeblich
        for (const [id, ev] of pending) if (written.has(id)) updated.set(id, ev);
        pending = [];
        if (!last) await yieldToUi();
      };
      for (const summary of legacy) {
        // Die Liste enthält keine eval.positions: volle Partie laden
        const g = await getGame(summary.id);
        if (!g?.eval) continue;
        let gameEval = upgradeGameEval(g.eval!, g.pgn);
        if (gameEval.estimatedElo && gameEval.estimatedElo.scale !== ELO_SCALE) {
          const estimatedElo = computeEstimatedElo(
            gameEval.positions,
            g.white.rating,
            g.black.rating,
            getRatingSource(g.site),
            pgnStartsWithBlack(g.pgn)
          );
          if (estimatedElo) gameEval = { ...gameEval, estimatedElo };
        }
        if (gameEval === g.eval) continue;
        pending.push([g.id, gameEval]);
        if (pgnStartsWithBlack(g.pgn)) blackFirst.add(g.id);
        if (pending.length >= CHUNK) await flush(false);
      }
      if (!updated.size && !pending.length) return;
      await flush(true);

      setReviewed((prev) => {
        const next = { ...prev };
        for (const [key, entry] of Object.entries(prev)) {
          const gameEval = entry.dbId !== undefined ? updated.get(entry.dbId) : undefined;
          if (!gameEval) continue;
          const summary = summarizeGameEval(gameEval, {}, blackFirst.has(entry.dbId!));
          next[key] = {
            ...entry,
            white: summary.white,
            black: summary.black,
            eloWhite: summary.eloWhite ?? entry.eloWhite,
            eloBlack: summary.eloBlack ?? entry.eloBlack,
            eloScale: summary.eloScale ?? entry.eloScale,
            classificationVersion: summary.classificationVersion,
            countsWhite: summary.countsWhite,
            countsBlack: summary.countsBlack,
          };
        }
        return next;
      });
    })()
      .catch((e) => console.error("Elo-Migration:", e))
      .finally(() => {
        running.current = false;
      });
  }, [games, setGameEvals, getGame, setReviewed]);
};

/** Partie-Ende aus PGN-Enddaten ([EndDate] [EndTime], UTC) */
const getEndTime = (pgn: string): number | undefined => {
  const date = pgn.match(/\[EndDate "(\d{4})\.(\d{2})\.(\d{2})"\]/);
  const time = pgn.match(/\[EndTime "(\d{1,2}):(\d{2}):(\d{2})/);
  if (!date) return undefined;
  const [, y, mo, d] = date.map(Number);
  const [, h, mi, s] = time ? time.map(Number) : [0, 0, 0, 0];
  return Date.UTC(y, mo - 1, d, h, mi, s) / 1000;
};

/**
 * Stellt die Zusammenfassungen analysierter Partien (Accuracy auf Home, Statistiken)
 * aus der lokalen Datenbank wieder her, falls sie in localStorage fehlen.
 */
export const useRestoreReviewedGames = (games: Game[]) => {
  const setReviewed = useSetAtom(reviewedGamesAtom);
  const reviewed = useAtomValue(reviewedGamesAtom);

  useEffect(() => {
    // Bereits zugeordnete Partien (dbId gesetzt) ohne Regex überspringen
    const mapped = new Set<number>();
    for (const r of Object.values(reviewed)) if (r.dbId !== undefined) mapped.add(r.dbId);
    const candidates = games.filter((g) => {
      if (!g.eval || mapped.has(g.id)) return false;
      const id = getChessComGameIdFromPgn(g.pgn);
      if (!id) return false;
      const existing = reviewed[id];
      // Vorhandenen Eintrag nur ersetzen, wenn die DB-Analyse neuer ist (Version > Tiefe)
      return !(existing && (existing.dbId !== undefined || !isEvalNewer(g.eval, existing)));
    });
    if (!candidates.length) return;
    let cancelled = false;
    (async () => {
      // summarizeGameEval braucht eval.positions: die Liste hat sie nicht, also einzeln laden
      const db = await getGameDb();
      const full = (await Promise.all(candidates.map((g) => db.get("games", g.id)))).filter(
        (g): g is Game => !!g?.eval
      );
      if (cancelled || !full.length) return;
      setReviewed((prev) => {
        let changed = false;
        const next = { ...prev };
        for (const g of full) {
          const id = getChessComGameIdFromPgn(g.pgn);
          if (!id || !g.eval) continue;
          const existing = prev[id];
          if (existing && (existing.dbId !== undefined || !isEvalNewer(g.eval, existing))) {
            continue;
          }
          next[id] = summarizeGameEval(
            g.eval!,
            {
              dbId: g.id,
              endTime: existing?.endTime ?? getEndTime(g.pgn),
              whiteName: g.white.name,
              blackName: g.black.name,
              reviewedAt: existing?.reviewedAt ?? (Date.parse(g.eval!.settings?.date ?? "") || Date.now()),
            },
            pgnStartsWithBlack(g.pgn)
          );
          changed = true;
        }
        return changed ? next : prev;
      });
    })().catch((e) => console.error("Analysen wiederherstellen:", e));
    return () => {
      cancelled = true;
    };
  }, [games, reviewed, setReviewed]);
};
