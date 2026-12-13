// Backup / restore of all user data in one file (Settings -> Backup).
// What goes in (see README "Backup"):
//  - IndexedDB "games"/games: every game with its full analysis ("summaries" is rebuilt from it)
//  - IndexedDB "chess-analyzer-settings"/files: background + custom coach images (as data URLs)
//  - every localStorage key except caches (isSkippedKey) (progress, repertoire, settings, accounts ...)
//  - the active asset-pack mode (kept by the Electron main process)
// Left out, rebuilt by the app: "games"/summaries, "training-cache", "weakness-cache", "chesscom-archives".
import { getGameDb, resetKeyIndex, toSummary } from "@/hooks/useGameDatabase";
import { findKnownKey, indexEntries } from "@/lib/gameKeys";
import { isEvalNewer } from "@/lib/engine/helpers/evalVersion";
import { getDesktopBridge, type AssetPackMode } from "@/lib/desktop";
import type { Game } from "@/types/game";
import { openDB } from "idb";
import { isObj, isSkippedKey, mergeStorageValue, remapGameRefs } from "@/lib/backupMerge";
import pkg from "../../package.json";

const APP_VERSION: string = pkg.version;

export const BACKUP_FORMAT = "chess-analyzer-backup";
export const BACKUP_VERSION = 1;

/** IndexedDB caches derived from the games; cleared on Replace because game ids change meaning */
const DERIVED_DBS = ["training-cache", "weakness-cache"];
const FILES_DB = "chess-analyzer-settings";
const FILES_STORE = "files";
const FILE_KEY = /^(backgroundImage|coach-[a-z]+)$/;
const IMAGE_DATA_URL = /^data:(image\/(?:png|jpeg|webp|gif|avif|svg\+xml));base64,([A-Za-z0-9+/=]+)$/;

/** Limits for untrusted files */
export const MAX_FILE_BYTES = 1024 * 1024 * 1024;
// shortcut: whole file is parsed as one string (V8 limit ~1 GB unpacked); switch to a streamed format if backups get that big
const MAX_JSON_CHARS = 1000 * 1024 * 1024;
const MAX_VALUE_CHARS = 50 * 1024 * 1024;
const MAX_IMAGE_CHARS = 30 * 1024 * 1024;
const MAX_GAMES = 500_000;

export interface BackupCounts {
  games: number;
  analyzedGames: number;
  settings: number;
  images: number;
}

export interface BackupData {
  format: typeof BACKUP_FORMAT;
  version: number;
  appVersion: string;
  createdAt: string;
  counts: BackupCounts;
  games: Game[];
  localStorage: Record<string, string>;
  files: Record<string, string>;
  assetPack: { id: string | null; mode: AssetPackMode } | null;
}

export type Progress = (label: string, fraction?: number) => void;


const openFiles = () =>
  openDB(FILES_DB, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(FILES_STORE)) db.createObjectStore(FILES_STORE);
    },
  });

const blobToDataUrl = (b: Blob) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(b);
  });

const dataUrlToBlob = (url: string) => {
  const m = url.match(IMAGE_DATA_URL)!;
  const bin = atob(m[2]);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: m[1] });
};

/** Valid base64 (padding, length) — an undecodable image is skipped instead of failing the import half-way */
const isDecodable = (url: string) => {
  try {
    atob(url.match(IMAGE_DATA_URL)![2]);
    return true;
  } catch {
    return false;
  }
};

const countsOf = (games: Game[], ls: Record<string, string>, files: Record<string, string>): BackupCounts => ({
  games: games.length,
  analyzedGames: games.filter((g) => g.eval).length,
  settings: Object.keys(ls).length,
  images: Object.keys(files).length,
});

// ---------- Export ----------

export const collectBackup = async (progress?: Progress): Promise<BackupData> => {
  progress?.("Reading games", 0.05);
  const db = await getGameDb();
  const games = await db.getAll("games");
  progress?.("Reading images and settings", 0.4);
  const fdb = await openFiles();
  const files: Record<string, string> = {};
  for (const key of await fdb.getAllKeys(FILES_STORE)) {
    const v = await fdb.get(FILES_STORE, key);
    if (typeof key === "string" && FILE_KEY.test(key) && v instanceof Blob) files[key] = await blobToDataUrl(v);
  }
  fdb.close();
  const ls: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)!;
    if (!isSkippedKey(k)) ls[k] = localStorage.getItem(k)!;
  }
  const active = (await getDesktopBridge()?.assetPack?.status().catch(() => null))?.active ?? null;
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    appVersion: APP_VERSION,
    createdAt: new Date().toISOString(),
    counts: countsOf(games, ls, files),
    games,
    localStorage: ls,
    files,
    assetPack: active,
  };
};

/** JSON as a Blob built from parts (one string per game), gzipped above 1 MB */
export const encodeBackup = async (data: BackupData): Promise<{ bytes: Uint8Array; gzip: boolean }> => {
  const { games, ...head } = data;
  const parts: string[] = [JSON.stringify(head).slice(0, -1), ',"games":['];
  games.forEach((g, i) => parts.push((i ? "," : "") + JSON.stringify(g)));
  parts.push("]}");
  const blob = new Blob(parts, { type: "application/json" });
  if (blob.size < 1024 * 1024) return { bytes: new Uint8Array(await blob.arrayBuffer()), gzip: false };
  const gz = await new Response(blob.stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer();
  return { bytes: new Uint8Array(gz), gzip: true };
};

export const backupFileName = (gzip: boolean, d = new Date()) =>
  `chess-analyzer-backup-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}.json${gzip ? ".gz" : ""}`;

// ---------- Import: decode + validate (untrusted) ----------

export const decodeBackup = async (bytes: Uint8Array): Promise<BackupData> => {
  if (bytes.byteLength > MAX_FILE_BYTES) throw new Error("File is too large for a backup.");
  const gzip = bytes[0] === 0x1f && bytes[1] === 0x8b;
  let stream: ReadableStream<Uint8Array> = new Blob([bytes]).stream();
  if (gzip) stream = stream.pipeThrough(new DecompressionStream("gzip"));
  // Count unpacked bytes so a small "zip bomb" cannot fill memory
  let total = 0;
  stream = stream.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, ctl) {
        total += chunk.byteLength;
        if (total > MAX_JSON_CHARS) ctl.error(new Error("Backup is too large once unpacked."));
        else ctl.enqueue(chunk);
      },
    })
  );
  let raw: unknown;
  try {
    raw = JSON.parse(await new Response(stream).text());
  } catch (e) {
    if (e instanceof Error && e.message.includes("too large")) throw e;
    throw new Error("This is not a Chess Analyzer backup (unreadable file).");
  }
  return validateBackup(raw);
};

export const validateBackup = (raw: unknown): BackupData => {
  if (!isObj(raw) || raw.format !== BACKUP_FORMAT) throw new Error("This is not a Chess Analyzer backup.");
  if (!Number.isInteger(raw.version) || (raw.version as number) < 1)
    throw new Error("Backup has an invalid format version.");
  if ((raw.version as number) > BACKUP_VERSION)
    throw new Error("This backup was made by a newer app version. Update the app first.");
  if (!Array.isArray(raw.games) || raw.games.length > MAX_GAMES) throw new Error("Backup has no valid game list.");

  const games: Game[] = [];
  for (const g of raw.games) {
    if (!isObj(g) || typeof g.pgn !== "string" || !isObj(g.white) || !isObj(g.black))
      throw new Error("Backup contains an invalid game.");
    if (g.eval !== undefined && (!isObj(g.eval) || !Array.isArray(g.eval.positions)))
      throw new Error("Backup contains an invalid analysis.");
    const id = Number.isSafeInteger(g.id) && (g.id as number) > 0 ? (g.id as number) : undefined;
    // An analysis without accuracy would crash every reader later: keep the game, drop only that analysis (it gets analyzed again)
    const acc = isObj(g.eval) && isObj(g.eval.accuracy) ? g.eval.accuracy : undefined;
    const evalOk = g.eval === undefined || (typeof acc?.white === "number" && typeof acc?.black === "number");
    games.push({ ...(g as unknown as Game), ...(evalOk ? {} : { eval: undefined }), id: id as number });
  }

  const ls: Record<string, string> = {};
  if (!isObj(raw.localStorage)) throw new Error("Backup has no settings block.");
  for (const [k, v] of Object.entries(raw.localStorage)) {
    if (isSkippedKey(k) || k.length > 200 || typeof v !== "string" || v.length > MAX_VALUE_CHARS) continue;
    try {
      JSON.parse(v); // every app key is JSON; anything else would crash the atom that reads it
      ls[k] = v;
    } catch {
      /* skip */
    }
  }

  const files: Record<string, string> = {};
  if (isObj(raw.files))
    for (const [k, v] of Object.entries(raw.files))
      if (FILE_KEY.test(k) && typeof v === "string" && v.length <= MAX_IMAGE_CHARS && IMAGE_DATA_URL.test(v) && isDecodable(v)) files[k] = v;

  const ap = raw.assetPack;
  const assetPack =
    isObj(ap) && ["off", "partial", "full"].includes(ap.mode as string) && (ap.id === null || typeof ap.id === "string")
      ? { id: ap.id as string | null, mode: ap.mode as AssetPackMode }
      : null;

  return {
    format: BACKUP_FORMAT,
    version: raw.version as number,
    appVersion: typeof raw.appVersion === "string" ? raw.appVersion.slice(0, 40) : "?",
    createdAt: typeof raw.createdAt === "string" ? raw.createdAt.slice(0, 40) : "",
    counts: countsOf(games, ls, files),
    games,
    localStorage: ls,
    files,
    assetPack,
  };
};

// ---------- Import: write ----------

export type ImportMode = "merge" | "replace";

export interface ImportResult {
  added: number;
  updated: number;
  kept: number;
}

/**
 * Writes the backup. Order: games (one IndexedDB transaction, all or nothing) -> images (one
 * transaction) -> localStorage (rolled back on error). Caller makes a safety backup first and reloads after.
 */
export const applyBackup = async (data: BackupData, mode: ImportMode, progress?: Progress): Promise<ImportResult> => {
  const result: ImportResult = { added: 0, updated: 0, kept: 0 };
  const remap = new Map<number, number>();
  // Decode before anything is written, so a bad image cannot fail the import after the games are committed
  const blobs = Object.entries(data.files).map(([k, url]) => [k, dataUrlToBlob(url)] as const);
  const db = await getGameDb();

  progress?.("Writing games", 0.2);
  const tx = db.transaction(["games", "summaries"], "readwrite");
  const games = tx.objectStore("games");
  const sums = tx.objectStore("summaries");
  if (mode === "replace") {
    await Promise.all([games.clear(), sums.clear()]);
    for (const g of data.games) {
      const { id, ...rest } = g;
      const newId = id ? await games.put(g) : await games.add(rest as Game);
      await sums.put(toSummary({ ...g, id: newId }));
      result.added++;
    }
  } else {
    const index = new Map<string, number>();
    const byId = new Map<number, Game>();
    for (const g of await games.getAll()) {
      byId.set(g.id, g);
      for (const k of indexEntries(g.pgn)) index.set(k, g.id);
    }
    for (const g of data.games) {
      const hit = findKnownKey((k) => index.has(k), g.pgn);
      const { id: oldId, ...rest } = g;
      if (hit !== undefined) {
        const localId = index.get(hit)!;
        const local = byId.get(localId)!;
        if (oldId) remap.set(oldId, localId);
        if (g.eval && isEvalNewer(g.eval, local.eval)) {
          const next = { ...rest, ...local, eval: g.eval, id: localId } as Game;
          await games.put(next);
          await sums.put(toSummary(next));
          byId.set(localId, next);
          result.updated++;
        } else result.kept++;
        continue;
      }
      const newId = await games.add(rest as Game);
      await sums.put(toSummary({ ...g, id: newId }));
      if (oldId) remap.set(oldId, newId);
      for (const k of indexEntries(g.pgn)) index.set(k, newId);
      byId.set(newId, { ...g, id: newId });
      result.added++;
    }
  }
  await tx.done;
  resetKeyIndex(); // the cached key -> id index no longer matches the store

  progress?.("Writing images", 0.7);
  const fdb = await openFiles();
  const ftx = fdb.transaction(FILES_STORE, "readwrite");
  if (mode === "replace") await ftx.store.clear();
  for (const [k, blob] of blobs) {
    if (mode === "merge" && (await ftx.store.getKey(k)) !== undefined) continue;
    await ftx.store.put(blob, k);
  }
  await ftx.done;
  fdb.close();

  progress?.("Writing progress and settings", 0.85);
  const before = { ...localStorage };
  try {
    if (mode === "replace") localStorage.clear();
    for (const [k, raw] of Object.entries(data.localStorage)) {
      const v = mode === "merge" ? remapGameRefs(k, raw, remap) : raw;
      localStorage.setItem(k, mode === "merge" ? mergeStorageValue(localStorage.getItem(k), v, k) : v);
    }
  } catch (e) {
    localStorage.clear();
    for (const [k, v] of Object.entries(before)) localStorage.setItem(k, v);
    throw e;
  }

  if (mode === "replace")
    await Promise.all(
      DERIVED_DBS.map(
        (name) =>
          new Promise<void>((resolve) => {
            const req = indexedDB.deleteDatabase(name);
            req.onsuccess = req.onerror = req.onblocked = () => resolve();
          })
      )
    );
  progress?.("Done", 1);
  return result;
};

/** Applies the backup's asset-pack mode if that pack exists here (main process then reloads). */
export const applyAssetPack = async (data: BackupData): Promise<boolean> => {
  const pack = getDesktopBridge()?.assetPack;
  if (!pack || !data.assetPack) return false;
  const status = await pack.status().catch(() => null);
  if (!status) return false;
  const cur = status.active;
  if (cur?.id === data.assetPack.id && cur?.mode === data.assetPack.mode) return false;
  if (data.assetPack.mode !== "off" && !status.packs.some((p) => p.id === data.assetPack!.id)) return false;
  await pack.set(data.assetPack.id, data.assetPack.mode);
  return true;
};
