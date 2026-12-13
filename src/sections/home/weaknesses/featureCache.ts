// Derived cache of per-game weakness features (IndexedDB "weakness-cache"). The analyses in the
// game DB stay the single source of truth: an entry is only reused while its signature matches.

import { openDB, DBSchema } from "idb";
import { ownAccounts, ownColor } from "@/sections/mainAccount/states";
import { getGameDb } from "@/hooks/useGameDatabase";
import { CLASSIFICATION_VERSION } from "@/lib/engine/helpers/classificationVersion";
import { extractGameFeatures, FEATURE_VERSION } from "./features";
import type { GameFeatures } from "./types";
import type { Game } from "@/types/game";

interface CacheSchema extends DBSchema {
  features: { key: number; value: { sig: string; f: GameFeatures } };
}

let cacheDb: ReturnType<typeof openDB<CacheSchema>> | undefined;
const getCacheDb = () => (cacheDb ??= openDB<CacheSchema>("weakness-cache", 1, {
    upgrade: (db) => void db.createObjectStore("features"),
    // a backup restore deletes this DB: close and reopen on next use instead of blocking it
    blocking: (_c, _b, e) => {
      (e.target as IDBDatabase).close();
      cacheDb = undefined;
    },
  }));

const yieldUi = () => new Promise<void>((r) => setTimeout(r, 0));

/** Features of all analyzed games of `me`, newest first. Reuses cached features, extracts the rest in chunks. */
export const loadGameFeatures = async (
  me: string,
  onProgress?: (done: number, total: number) => void
): Promise<GameFeatures[]> => {
  const name = me.toLowerCase();
  const [db, cdb] = await Promise.all([getGameDb(), getCacheDb()]);
  const cached = new Map<number, { sig: string; f: GameFeatures }>();
  let cc = await cdb.transaction("features").store.openCursor();
  while (cc) {
    cached.set(cc.key, cc.value);
    cc = await cc.continue();
  }

  const result: GameFeatures[] = [];
  const todo: { id: number; color: "white" | "black"; sig: string }[] = [];
  const seen = new Set<number>();
  // Slim "summaries" store (same rows without eval.positions): the full game is only read for games to extract
  let cursor = await db.transaction("summaries").store.openCursor();
  while (cursor) {
    const g = cursor.value;
    const color = ownColor(g, ownAccounts(name));
    if (color && g.eval?.settings) {
      seen.add(g.id);
      const s = g.eval.settings;
      const sig = `${FEATURE_VERSION}:${name}:${s?.date ?? ""}:${s?.depth ?? ""}:${s?.criticalDepth ?? ""}:${g.eval.classificationVersion ?? ""}:${CLASSIFICATION_VERSION}`;
      const hit = cached.get(g.id);
      if (hit?.sig === sig) result.push(hit.f);
      else todo.push({ id: g.id, color, sig });
    }
    cursor = await cursor.continue();
  }

  // Drop entries whose game (analysis) is gone
  const stale = [...cached.keys()].filter((id) => !seen.has(id));
  if (stale.length) {
    const tx = cdb.transaction("features", "readwrite");
    stale.forEach((id) => tx.store.delete(id));
    await tx.done;
  }

  // Extraction (chess.js replays) runs in a few parallel workers; inline in idle chunks if workers are unavailable
  const workers = todo.length > 3 ? startWorkers(Math.min(4, Math.max(1, (navigator.hardwareConcurrency ?? 4) - 2))) : [];
  let done = 0;
  let last = performance.now();
  const extract = async (w: Worker | undefined, game: Game, color: "white" | "black", onDead: () => void) => {
    if (!w) {
      const f = extractGameFeatures(game, color);
      if (performance.now() - last > 12) {
        await yieldUi();
        last = performance.now();
      }
      return f;
    }
    return new Promise<GameFeatures | undefined>((resolve) => {
      w.onmessage = (e) => resolve(e.data.f);
      // a crashed worker is dead: this game is done inline and the lane gets a fresh worker
      let failed = false;
      const fail = () => {
        if (failed) return;
        failed = true;
        onDead();
        resolve(extractGameFeatures(game, color));
      };
      w.onerror = fail;
      w.onmessageerror = fail;
      w.postMessage({ id: game.id, game, color });
    });
  };
  let next = 0;
  const lane = async (first?: Worker) => {
    let w = first;
    while (next < todo.length) {
      const { id, color, sig } = todo[next++];
      const game = await db.get("games", id);
      const f =
        game &&
        (await extract(w, game, color, () => {
          if (!w) return;
          w.terminate();
          pool.delete(w);
          w = startWorkers(1)[0]; // none left -> inline
          if (w) pool.add(w);
        }));
      if (f) {
        result.push(f);
        await cdb.put("features", { sig, f }, id).catch(() => {});
      } else if (cached.has(id)) await cdb.delete("features", id).catch(() => {});
      onProgress?.(++done, todo.length);
    }
  };
  const pool = new Set(workers);
  try {
    await Promise.all(workers.length ? workers.map(lane) : [lane()]);
  } finally {
    pool.forEach((w) => w.terminate());
  }

  return result.sort((a, b) => b.time - a.time || b.dbId - a.dbId);
};

const startWorkers = (n: number): Worker[] => {
  try {
    return Array.from({ length: n }, () => new Worker(new URL("./features.worker.ts", import.meta.url)));
  } catch {
    return [];
  }
};
