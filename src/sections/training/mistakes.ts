// "Learn from your mistakes": eigene Fehlzüge (Mistake/Blunder/Miss) aus den
// analysierten Partien der lokalen Datenbank (IndexedDB) als Aufgaben.

import { getGameDb } from "@/hooks/useGameDatabase";
import { useAtomValue } from "jotai";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { isLegalPosition, uciMoveParams } from "@/lib/chess";
import { mainAccountAtom, ownAccounts, ownColor } from "@/sections/mainAccount/states";
import { Chess } from "chess.js";
import { openDB, IDBPDatabase } from "idb";
import { CLASSIFICATION_VERSION } from "@/lib/engine/helpers/classificationVersion";
import { Game } from "@/types/game";
import { LineEval } from "@/types/eval";
import { MoveClassification } from "@/types/enums";
import {
  isClassificationOutdated,
  upgradeGameEval,
} from "@/lib/engine/helpers/upgradeGameEval";

export interface MistakeItem {
  /** `${dbId}:${ply}` */
  key: string;
  dbId: number;
  /** ms seit Epoche (0 = unbekannt) */
  gameDate: number;
  fenBefore: string;
  playedSan: string;
  bestMove: string;
  /** Bester Zug + gleichwertige Alternativen (UCI) */
  acceptable: string[];
  classification: MoveClassification;
  opponent: string;
  userColor: "white" | "black";
  moveNumber: number;
  ply: number;
}

const BAD = [
  MoveClassification.Mistake,
  MoveClassification.Blunder,
  MoveClassification.Miss,
];
/** Alternativen bis so viele Bauerneinheiten schlechter als der beste Zug */
const TOLERANCE_CP = 30;

// Linien-cp/mate sind aus Weiß-Sicht gespeichert; "besser" für Schwarz = kleiner.
const sameEval = (best: LineEval, other: LineEval, whiteToMove: boolean): boolean => {
  if (best.mate !== undefined) {
    return other.mate !== undefined && Math.sign(other.mate) === Math.sign(best.mate);
  }
  if (best.cp === undefined || other.cp === undefined) return false;
  const loss = whiteToMove ? best.cp - other.cp : other.cp - best.cp;
  return loss <= TOLERANCE_CP;
};

export const getAcceptableMoves = (
  bestMove: string,
  lines: LineEval[],
  whiteToMove: boolean
): string[] => {
  const best = lines.find((l) => l.pv?.[0] === bestMove);
  const out = [bestMove];
  if (!best) return out;
  for (const l of lines) {
    const m = l.pv?.[0];
    if (m && !out.includes(m) && sameEval(best, l, whiteToMove)) out.push(m);
  }
  return out;
};

/** Datum aus PGN-Headern (Date + EndTime/UTCTime), sonst game.date, sonst 0 */
export const getGameTime = (game: Game): number => {
  const h = (n: string) => game.pgn.match(new RegExp(`\\[${n} "(.*?)"\\]`))?.[1];
  const date = h("Date") ?? game.date;
  const m = date?.match(/^(\d{4})[.-](\d{2})[.-](\d{2})/);
  if (!m) return 0;
  const t = (h("EndTime") ?? h("UTCTime"))?.match(/^(\d{1,2}):(\d{2}):(\d{2})/);
  const ts = Date.UTC(+m[1], +m[2] - 1, +m[3], t ? +t[1] : 0, t ? +t[2] : 0, t ? +t[3] : 0);
  return Number.isNaN(ts) ? 0 : ts;
};

const extract = (game: Game, color: "white" | "black"): MistakeItem[] => {
  if (!game.eval?.positions?.length) return [];
  const gameEval = isClassificationOutdated(game.eval)
    ? upgradeGameEval(game.eval, game.pgn)
    : game.eval;
  const positions = gameEval.positions;

  const chess = new Chess();
  try {
    chess.loadPgn(game.pgn);
  } catch {
    return [];
  }
  const gameDate = getGameTime(game);
  const opponent = (color === "white" ? game.black : game.white).name;
  const items: MistakeItem[] = [];

  chess.history({ verbose: true }).forEach((move, i) => {
    const ply = i + 1;
    if ((ply % 2 === 1) !== (color === "white")) return;
    const cls = positions[ply]?.moveClassification;
    if (!cls || !BAD.includes(cls)) return;
    const prev = positions[ply - 1];
    if (!prev?.bestMove) return;
    items.push({
      key: `${game.id}:${ply}`,
      dbId: game.id,
      gameDate,
      fenBefore: move.before,
      playedSan: move.san,
      bestMove: prev.bestMove,
      acceptable: getAcceptableMoves(prev.bestMove, prev.lines ?? [], color === "white"),
      classification: cls,
      opponent,
      userColor: color,
      moveNumber: Math.ceil(ply / 2),
      ply,
    });
  });
  return items.filter(isMistakeValid);
};

// Nur Einträge mit legaler Stellung, spielbarem besten und gespieltem Zug (sonst würfe der Board-Setup);
// hier statt in der UI, damit es im Cache steckt und nicht bei jedem Öffnen 1000+ Mal läuft
const isMistakeValid = (m: MistakeItem): boolean => {
  if (!isLegalPosition(m.fenBefore)) return false;
  try {
    new Chess(m.fenBefore).move(uciMoveParams(m.bestMove));
    new Chess(m.fenBefore).move(m.playedSan);
    return true;
  } catch {
    return false;
  }
};

// Persistenter Cache pro Partie; MISTAKES_CACHE_VERSION erhöhen, wenn extract() sich ändert
const MISTAKES_CACHE_VERSION = 2;
const CACHE_STORE = "mistakes";
interface CacheEntry {
  sig: string;
  items: MistakeItem[];
}
const openCacheDb = () =>
  openDB("training-cache", 1, {
    upgrade(db) {
      db.createObjectStore(CACHE_STORE);
    },
  });

const byNewest = (a: MistakeItem, b: MistakeItem) =>
  b.gameDate - a.gameDate || b.dbId - a.dbId || a.ply - b.ply;

/**
 * Alle Fehlzüge des Accounts, neueste Partie zuerst, innerhalb einer Partie nach Zug.
 * `onPartial` liefert bei kalter Berechnung Zwischenstände, damit die UI nicht auf alle Partien wartet.
 */
export const loadMistakes = async (
  username: string,
  onPartial?: (items: MistakeItem[]) => void
): Promise<MistakeItem[]> => {
  const me = username.toLowerCase();
  const db = await getGameDb();

  // "summaries" = Partien ohne eval.positions (billig); Kandidaten daraus ableiten
  const todo: { id: number; color: "white" | "black"; sig: string }[] = [];
  for (const g of await db.getAll("summaries")) {
    const color = ownColor(g, ownAccounts(me));
    if (!g.eval || !color) continue;
    const s = g.eval.settings;
    const sig = `${MISTAKES_CACHE_VERSION}|${CLASSIFICATION_VERSION}|${s?.date}|${s?.depth}|${g.eval.classificationVersion}|${g.pgn.length}|${color}`;
    todo.push({ id: g.id, color, sig });
  }

  // Persistenter Cache; jeder Fehler hier -> einfach neu berechnen
  let cache: IDBPDatabase | undefined;
  const cached = new Map<number, CacheEntry>();
  try {
    cache = await openCacheDb();
    const tx = cache.transaction(CACHE_STORE);
    const [keys, vals] = await Promise.all([tx.store.getAllKeys(), tx.store.getAll()]);
    keys.forEach((k, i) => cached.set(k as number, vals[i]));
  } catch {
    cache = undefined;
  }

  const items: MistakeItem[] = [];
  const fresh: [number, CacheEntry][] = [];
  let computed = 0;
  const save = async (stale?: Set<number>) => {
    if (!cache) return;
    try {
      const tx = cache.transaction(CACHE_STORE, "readwrite");
      if (stale) for (const k of cached.keys()) if (!stale.has(k)) tx.store.delete(k);
      for (const [id, e] of fresh.splice(0)) tx.store.put(e, id);
      await tx.done;
    } catch {
      /* Cache ist optional */
    }
  };

  todo.sort((a, b) => b.id - a.id); // neueste zuerst: erste Aufgabe früh da
  let emitted = 0;
  for (const t of todo) {
    const hit = cached.get(t.id);
    if (hit?.sig === t.sig) {
      items.push(...hit.items);
      continue;
    }
    const game = await db.get("games", t.id);
    const mine = game ? extract(game, t.color) : [];
    items.push(...mine);
    fresh.push([t.id, { sig: t.sig, items: mine }]);
    computed++;
    await new Promise((r) => setTimeout(r, 0)); // UI nie am Stück blockieren
    // Zwischenstand: sobald die erste Aufgabe da ist, dann alle 50 Partien
    if (items.length && (!emitted || computed % 50 === 0)) {
      emitted++;
      onPartial?.([...items].sort(byNewest));
      await save();
    }
  }

  await save(new Set(todo.map((t) => t.id)));
  return items.sort(byNewest);
};

/** Geteilte Query (Übersicht + Modus) */
export const useMistakes = () => {
  const account = useAtomValue(mainAccountAtom).trim();
  const qc = useQueryClient();
  const queryKey = ["trainingMistakes", account.toLowerCase()];
  const query = useQuery({
    queryKey,
    queryFn: () => loadMistakes(account, (items) => qc.setQueryData(queryKey, items)),
    enabled: !!account,
    staleTime: Infinity,
  });
  return { account, ...query };
};
