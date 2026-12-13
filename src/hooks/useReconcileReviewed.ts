import { useEffect } from "react";
import { useSetAtom } from "jotai";
import { getGameDb } from "@/hooks/useGameDatabase";
import { pgnStartsWithBlack } from "@/lib/chess";
import {
  ReviewedGame,
  getChessComGameIdFromPgn,
  reviewedGamesAtom,
  summarizeGameEval,
} from "@/lib/reviewedGames";

let started = false;

/** Weicht die Zusammenfassung von der gespeicherten DB-Analyse ab? (DB ist die Quelle) */
export const isSummaryOutOfSync = (
  s: ReviewedGame,
  dbEval: {
    accuracy: { white: number; black?: number };
    estimatedElo?: { white: number; black: number; scale?: string };
    classificationVersion?: string;
    settings?: { depth?: number; criticalDepth?: number };
  }
) =>
  s.depth !== dbEval.settings?.depth ||
  (s.criticalDepth ?? 0) !== (dbEval.settings?.criticalDepth ?? 0) ||
  s.classificationVersion !== dbEval.classificationVersion ||
  Math.abs(s.white - dbEval.accuracy.white) > 0.01 ||
  Math.abs(s.black - (dbEval.accuracy.black ?? s.black)) > 0.01 ||
  s.eloWhite !== dbEval.estimatedElo?.white ||
  s.eloBlack !== dbEval.estimatedElo?.black ||
  s.eloScale !== dbEval.estimatedElo?.scale;

const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Partie-Ende (Unix-Sekunden) aus den PGN-Headern, falls vorhanden */
const endTimeFromPgn = (pgn: string): number | undefined => {
  const h = (n: string) => pgn.match(new RegExp(`\\[${n} "(.*?)"\\]`))?.[1];
  const date = h("UTCDate") ?? h("EndDate") ?? h("Date");
  const time = h("EndTime") ?? h("UTCTime");
  const ms = Date.parse(`${date?.replace(/\./g, "-")}T${time ?? "00:00:00"}Z`);
  return Number.isNaN(ms) ? undefined : Math.floor(ms / 1000);
};

/**
 * Einmal pro App-Start: Home-Zusammenfassungen (localStorage "reviewedGames") und die
 * Analysen in der DB (Quelle der Wahrheit) in beide Richtungen angleichen:
 *  a) abweichende Zusammenfassungen an die DB-Analyse angleichen
 *  b) Zusammenfassungen, deren DB-Zeile fehlt oder keine Analyse mehr hat, entfernen
 *  c) DB-Analysen mit Chess.com-Link ohne Zusammenfassung ergänzen
 */
export const useReconcileReviewed = () => {
  const setReviewed = useSetAtom(reviewedGamesAtom);
  useEffect(() => {
    if (started) return;
    started = true;
    (async () => {
      const reviewed: Record<string, ReviewedGame> = JSON.parse(
        localStorage.getItem("reviewedGames") ?? "{}"
      );
      const db = await getGameDb();
      const fixes: [string, ReviewedGame, ReviewedGame][] = [];
      const drops: [string, number][] = [];
      for (const [ccId, s] of Object.entries(reviewed)) {
        if (s.dbId === undefined) continue;
        const row = await db.get("summaries", s.dbId);
        if (!row?.eval) {
          drops.push([ccId, s.dbId]);
          continue;
        }
        // Alter Schlüssel (UUID-Link auf führende Ziffern gekürzt, z. B. "841"): entfernen,
        // c) legt den Eintrag unter der richtigen ID aus dem PGN-Link neu an
        const rowCcId = getChessComGameIdFromPgn(row.pgn);
        // A row without a link may still be this game (matched by signature): drop only when the known players clearly differ
        const otherPlayers =
          !rowCcId &&
          !!s.whiteName &&
          !!s.blackName &&
          !!row.white.name &&
          !!row.black.name &&
          (!sameName(s.whiteName, row.white.name) || !sameName(s.blackName, row.black.name));
        if ((rowCcId && rowCcId !== ccId) || otherPlayers) {
          drops.push([ccId, s.dbId]);
          delete reviewed[ccId];
          continue;
        }
        if (!isSummaryOutOfSync(s, row.eval)) continue;
        const full = await db.get("games", s.dbId);
        if (!full?.eval?.positions?.length) continue;
        const next = summarizeGameEval(
          full.eval,
          { dbId: s.dbId, endTime: s.endTime, whiteName: s.whiteName, blackName: s.blackName },
          pgnStartsWithBlack(full.pgn)
        );
        next.reviewedAt = Date.parse(full.eval.settings?.date ?? "") || next.reviewedAt;
        fixes.push([ccId, next, s]);
      }

      // c) Cursor über die schlanke summaries-Store; volle Partie nur für Kandidaten
      // Erst Kandidaten sammeln: ein await auf eine andere Abfrage beendet die Cursor-Transaktion
      const missing: [string, number][] = [];
      let cursor = await db.transaction("summaries").store.openCursor();
      while (cursor) {
        const row = cursor.value;
        const ccId = row.eval ? getChessComGameIdFromPgn(row.pgn) : undefined;
        if (ccId && !reviewed[ccId]) missing.push([ccId, row.id]);
        cursor = await cursor.continue();
      }
      const adds: [string, ReviewedGame][] = [];
      for (const [ccId, id] of missing) {
        const full = await db.get("games", id);
        if (!full?.eval?.positions?.length) continue;
        const next = summarizeGameEval(
          full.eval,
          { dbId: id, endTime: endTimeFromPgn(full.pgn), whiteName: full.white.name, blackName: full.black.name },
          pgnStartsWithBlack(full.pgn)
        );
        next.reviewedAt = Date.parse(full.eval.settings?.date ?? "") || next.reviewedAt;
        adds.push([ccId, next]);
      }

      if (fixes.length || drops.length || adds.length) {
        console.info(
          `reviewedGames: ${fixes.length} angeglichen, ${drops.length} entfernt (DB-Analyse fehlt), ${adds.length} ergänzt`
        );
        setReviewed((prev) => {
          const next = { ...prev };
          // Skip a fix when the entry changed meanwhile (fresh analysis / dedupe remap wrote it)
          for (const [k, v, orig] of fixes) {
            const p = prev[k];
            if (p && p.reviewedAt === orig.reviewedAt && p.dbId === orig.dbId) next[k] = v;
          }
          for (const [k, dbId] of drops) if (prev[k]?.dbId === dbId) delete next[k];
          for (const [k, v] of adds) if (!next[k]) next[k] = v;
          return next;
        });
      }
    })().catch((e) => console.error("reviewedGames abgleichen:", e));
  }, [setReviewed]);
};
