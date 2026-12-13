// Electron-Hülle für Chesskit.
// - Stellt den statischen Next.js-Export (./out) über das interne Protokoll app://chesskit bereit
// - Registriert chesskit:// bei Windows, damit die Browser-Extension Partien an die App schicken kann
//   Format: chesskit://analyze?pgn=<urlencoded PGN>&orientation=white|black
//   Lange Partien: pgnz=<deflate-raw, base64url> statt pgn (Chrome kappt Links über 2048 Zeichen),
//   sehr lange: clipboard=<SHA-256 der PGN> -> PGN liegt in der Zwischenablage (nur bei passendem Hash gelesen)

const {
  app,
  BrowserWindow,
  clipboard,
  dialog,
  ipcMain,
  powerMonitor,
  powerSaveBlocker,
  protocol,
  net,
  shell,
  session,
} = require("electron");
const path = require("node:path");
const fs = require("node:fs");
const { pathToFileURL } = require("node:url");
const { spawn } = require("node:child_process");
const zlib = require("node:zlib");
const crypto = require("node:crypto");

const APP_SCHEME = "app";
const APP_HOST = "chesskit";
// Im Dev-Modus (CHESS_ANALYZER_DEV_URL=http://localhost:3000) lädt die App
// direkt vom Next.js-Dev-Server -> Änderungen erscheinen sofort (Hot Reload).
// Nur unverpackt: eine installierte App lädt nie eine fremde URL per Umgebungsvariable
const DEV_URL = app.isPackaged ? undefined : process.env.CHESS_ANALYZER_DEV_URL?.replace(/\/+$/, "");
const APP_ORIGIN = DEV_URL || `${APP_SCHEME}://${APP_HOST}`;
const DEEP_LINK_SCHEME = "chesskit";
const OUT_DIR = path.join(__dirname, "..", "out");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".wasm": "application/wasm",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".txt": "text/plain; charset=utf-8",
};

protocol.registerSchemesAsPrivileged([
  {
    scheme: APP_SCHEME,
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true,
      codeCache: true,
    },
  },
]);

// Eigener Name -> eigener Datenordner (%APPDATA%\Chess Analyzer), auch im Dev-Modus
app.setName("Chess Analyzer");

// ---------- Deep-Link-Registrierung ----------
if (process.defaultApp) {
  // Entwicklungsmodus ("electron ."): übernimmt chesskit:// nur auf Wunsch, sonst würden Links
  // aus der Extension nach dem Dev-Lauf ins Leere gehen statt die installierte App zu öffnen.
  if (process.env.CHESS_ANALYZER_DEV_PROTOCOL === "1") {
    app.setAsDefaultProtocolClient(DEEP_LINK_SCHEME, process.execPath, [
      path.resolve(process.argv[1]),
    ]);
  }
} else {
  app.setAsDefaultProtocolClient(DEEP_LINK_SCHEME);
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
  process.exit(0);
}

/** @type {BrowserWindow | null} */
let mainWindow = null;
/** @type {{pgn: string, orientation: string} | null} */
let pendingGame = null;

const findDeepLink = (argv) =>
  argv.find((arg) => arg.toLowerCase().startsWith(`${DEEP_LINK_SCHEME}://`));

const parseDeepLink = async (link) => {
  try {
    const url = new URL(link);
    const packed = url.searchParams.get("pgnz");
    const clipHash = url.searchParams.get("clipboard");
    let pgn = url.searchParams.get("pgn");
    if (packed) {
      pgn = zlib
        .inflateRawSync(Buffer.from(packed, "base64url"), { maxOutputLength: 1 << 20 })
        .toString("utf8");
    } else if (clipHash) {
      // Hash muss passen: eine fremde Seite kann so keine beliebige Zwischenablage in die App laden
      const text = (await clipboard.readText()).replace(/\r\n/g, "\n"); // Windows-Zwischenablage speichert CRLF
      if (crypto.createHash("sha256").update(text, "utf8").digest("hex") === clipHash) pgn = text;
    }
    if (!pgn) return null;
    const orientation =
      url.searchParams.get("orientation") === "black" ? "black" : "white";
    return { pgn, orientation };
  } catch {
    return null;
  }
};

const analysisUrl = (game) => {
  // Ohne Partie: Startseite mit Spielverlauf
  if (!game) return `${APP_ORIGIN}/home`;
  const params = new URLSearchParams({
    pgn: game.pgn,
    orientation: game.orientation,
  });
  return `${APP_ORIGIN}/?${params.toString()}`;
};

const openGame = (game) => {
  if (!game) return;
  if (!mainWindow) {
    pendingGame = game;
    return;
  }
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.focus();
  // Immer frisch laden: so landet die Partie auch dann in der Analyse,
  // wenn der Nutzer gerade auf einer anderen Seite (/play, /database) ist.
  mainWindow.loadURL(analysisUrl(game));
};

app.on("second-instance", (_event, argv) => {
  parseDeepLink(findDeepLink(argv) ?? "").then(openGame);
});

// macOS
app.on("open-url", (event, url) => {
  event.preventDefault();
  parseDeepLink(url).then(openGame);
});

// ---------- Statische Dateien ausliefern ----------
/** decodeURIComponent, aber null statt URIError bei kaputter %-Kodierung */
const safeDecode = (s) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return null;
  }
};

/** true, wenn file echt unterhalb von dir liegt (path.relative: kein Präfix-Trick, Windows-Schreibweise egal) */
const isInside = (dir, file) => {
  const rel = path.relative(dir, file);
  return rel !== "" && rel !== ".." && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel);
};

const resolveFile = (pathname) => {
  const decoded = safeDecode(pathname);
  if (decoded === null) return null;
  let rel = decoded.replace(/^\/+/, "");
  if (rel === "") rel = "index.html";

  const candidates = [rel];
  if (!path.extname(rel)) candidates.push(`${rel}.html`, path.join(rel, "index.html"));

  for (const candidate of candidates) {
    const full = path.normalize(path.join(OUT_DIR, candidate));
    if (!isInside(OUT_DIR, full)) return null; // kein Ausbrechen aus ./out
    if (fs.existsSync(full) && fs.statSync(full).isFile()) return full;
  }
  return null;
};

// ---------- Optionales Asset-Pack ----------
// Ein Pack ist ein Unterordner von asset-packs/ mit manifest.json:
//   { "name": "...", "files": { "/icons/x.svg": "datei.png", ... }, "partial": ["/piece/", ...] }
// Schlüssel = URL-Pfad eines Standard-Assets; ist er im aktiven Pack, wird die Pack-Datei ausgeliefert.
// Modus "full" nutzt alle Einträge, "partial" nur die, deren Schlüssel mit einem "partial"-Präfix beginnt.
const PACK_PREFIX = "/__asset-pack__";
const PACK_MODES = ["off", "partial", "full"];
/** Suchorte für Nutzer-Ordner (asset-packs, coaches): Repo (Entwicklung), neben der .exe, userData */
const userRoots = (name) => [
  path.join(__dirname, "..", name),
  path.join(path.dirname(process.execPath), name),
  path.join(app.getPath("userData"), name),
];
const packRoots = () => userRoots("asset-packs");
const packSettingsFile = () => path.join(app.getPath("userData"), "asset-pack.json");
let pack = { id: null, name: null, mode: "off", files: new Map() };

// Nur Medien aus einem Pack ausliefern, nie Seiten/Skripte (der app://-Ursprung hat die Desktop-Bridge)
const PACK_EXT = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".svg", ".mp3", ".wav", ".ogg", ".woff2", ".woff", ".ttf", ".otf"]);

const readPack = (dir, mode) => {
  const root = path.resolve(dir);
  const realRoot = fs.realpathSync(root); // der Pack-Ordner selbst darf ein Junction/Symlink sein
  const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.json"), "utf8"));
  if (!manifest || typeof manifest.files !== "object") throw new Error('manifest.json has no "files" map');
  const partial = Array.isArray(manifest.partial) ? manifest.partial.filter((p) => typeof p === "string") : [];
  const files = new Map();
  for (const [key, rel] of Object.entries(manifest.files)) {
    if (typeof rel !== "string" || !key.startsWith("/")) continue;
    if (mode === "partial" && !partial.some((p) => key.startsWith(p))) continue;
    if (!PACK_EXT.has(path.extname(rel).toLowerCase())) continue;
    try {
      const full = fs.realpathSync(path.resolve(root, rel)); // folgt Symlinks/Junctions vor der Prüfung
      if (isInside(realRoot, full) && fs.statSync(full).isFile()) files.set(key, full);
    } catch {
      /* Datei fehlt */
    }
  }
  return { name: String(manifest.name || path.basename(root)), files, hasPartial: partial.length > 0 };
};

/** Alle gültigen Packs (Unterordner mit lesbarer manifest.json), erster Fund je Ordnername gewinnt */
const listPacks = () => {
  const found = new Map();
  for (const root of packRoots()) {
    let entries = [];
    try {
      entries = fs.readdirSync(root, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const e of entries) {
      if (!e.isDirectory() || found.has(e.name)) continue;
      const dir = path.join(root, e.name);
      try {
        const p = readPack(dir, "full");
        if (p.files.size) found.set(e.name, { id: e.name, name: p.name, dir, hasPartial: p.hasPartial });
      } catch {
        /* kein gültiges Pack */
      }
    }
  }
  return [...found.values()];
};

const readPackSettings = () => {
  try {
    const s = JSON.parse(fs.readFileSync(packSettingsFile(), "utf8"));
    if (PACK_MODES.includes(s?.mode)) return { id: typeof s.id === "string" ? s.id : null, mode: s.mode };
  } catch {
    /* noch nichts gespeichert */
  }
  return null;
};

const loadActivePack = () => {
  pack = { id: null, name: null, mode: "off", files: new Map() };
  const packs = listPacks();
  const saved = readPackSettings();
  const chosen = saved
    ? packs.find((p) => p.id === saved.id)
    : packs[0];
  if (!chosen) return;
  const mode = saved?.mode ?? (chosen.hasPartial ? "partial" : "full");
  if (mode === "off") return;
  try {
    const p = readPack(chosen.dir, mode);
    pack = { id: chosen.id, name: p.name, mode, files: p.files };
  } catch (e) {
    console.warn("Asset-Pack nicht lesbar:", e.message);
  }
};

const SVG_CSP = "default-src 'none'; style-src 'unsafe-inline'; img-src data:; sandbox";

const packResponse = async (file) => {
  const res = await net.fetch(pathToFileURL(file).toString());
  const type = MIME[path.extname(file).toLowerCase()] ?? "application/octet-stream";
  // CORS-Header: im Dev-Modus kommt die Anfrage per Umleitung von http://localhost (Fonts, fetch)
  const headers = { "content-type": type, "access-control-allow-origin": "*" };
  // SVG kann Skripte enthalten: als Bild ok, als eigenes Dokument gesperrt
  if (path.extname(file).toLowerCase() === ".svg") headers["content-security-policy"] = SVG_CSP;
  return new Response(res.body, { headers });
};

// Dev-Modus: Seite kommt vom Next-Server -> überschriebene Pfade auf app:// umleiten
const registerPackRedirect = () => {
  if (!DEV_URL) return;
  session.defaultSession.webRequest.onBeforeRequest({ urls: [`${DEV_URL}/*`] }, (details, callback) => {
    const { pathname } = new URL(details.url);
    const decoded = safeDecode(pathname);
    if (decoded === null || !resolveOverride(decoded)) return callback({});
    callback({ redirectURL: `${APP_SCHEME}://${APP_HOST}${PACK_PREFIX}${pathname}` });
  });
};

const reloadWithoutCache = async (wc) => {
  await wc.session.clearCache();
  wc.reloadIgnoringCache();
};

ipcMain.handle("asset-pack-status", () => ({
  packs: listPacks().map(({ id, name, hasPartial }) => ({ id, name, hasPartial })),
  active: pack.id ? { id: pack.id, mode: pack.mode } : null,
  folder: packRoots()[app.isPackaged ? 2 : 0],
}));

// Pack + Modus wählen ("off" = eigene Standard-Assets); wird gespeichert, dann neu laden
ipcMain.handle("asset-pack-set", async (event, id, mode) => {
  if (!PACK_MODES.includes(mode)) throw new Error(`Unknown mode: ${mode}`);
  if (mode !== "off" && !listPacks().some((p) => p.id === id)) throw new Error(`Asset pack "${id}" not found`);
  fs.writeFileSync(packSettingsFile(), JSON.stringify({ id: typeof id === "string" ? id : null, mode }));
  loadActivePack();
  await reloadWithoutCache(event.sender);
});

ipcMain.handle("asset-pack-open-folder", async () => {
  const folder = packRoots()[app.isPackaged ? 2 : 0];
  fs.mkdirSync(folder, { recursive: true });
  const err = await shell.openPath(folder);
  if (err) throw new Error(err);
});

// ---------- Ordner-Coaches ----------
// coaches/<id>/ mit einem Bild pro Stimmung (hello.png, happy.png, ...), optional coach.json { "name", "sub" }.
// Wird automatisch erkannt und unter /coaches/<id>/<stimmung> ausgeliefert (Endung egal, fehlende
// Stimmungen fallen auf neutral/happy bzw. das erste Bild zurück).
const COACH_IMAGE_EXT = [".png", ".webp", ".jpg", ".jpeg", ".gif", ".svg"];
const coachRoots = () => userRoots("coaches");
const coachFolder = () => coachRoots()[app.isPackaged ? 2 : 0];

const listCoaches = () => {
  const found = new Map();
  for (const root of coachRoots()) {
    let entries = [];
    try {
      entries = fs.readdirSync(root, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const e of entries) {
      if (!e.isDirectory() || found.has(e.name) || !/^[\w-]+$/.test(e.name)) continue;
      const dir = path.join(root, e.name);
      const images = fs.readdirSync(dir).filter((f) => COACH_IMAGE_EXT.includes(path.extname(f).toLowerCase()));
      if (!images.length) continue;
      let meta = {};
      try {
        meta = JSON.parse(fs.readFileSync(path.join(dir, "coach.json"), "utf8")) ?? {};
      } catch {
        /* optional */
      }
      found.set(e.name, {
        id: e.name,
        name: typeof meta.name === "string" ? meta.name : e.name.charAt(0).toUpperCase() + e.name.slice(1),
        sub: typeof meta.sub === "string" ? meta.sub : "custom coach",
        dir,
        images,
      });
    }
  }
  return [...found.values()];
};

const resolveCoachFile = (pathname) => {
  const m = /^\/coaches\/([\w-]+)\/([a-z]+)$/.exec(pathname);
  if (!m) return null;
  const coach = listCoaches().find((c) => c.id === m[1]);
  if (!coach) return null;
  const byMood = (mood) => coach.images.find((f) => path.parse(f).name.toLowerCase() === mood);
  const file = byMood(m[2]) ?? byMood("neutral") ?? byMood("happy") ?? coach.images[0];
  return path.join(coach.dir, file);
};

/** Datei, die statt des normalen Pfads ausgeliefert wird (Asset-Pack oder Ordner-Coach) */
const resolveOverride = (pathname) => pack.files.get(pathname) ?? resolveCoachFile(pathname);

ipcMain.handle("coaches-list", () => listCoaches().map(({ id, name, sub }) => ({ id, name, sub })));

ipcMain.handle("coaches-open-folder", async () => {
  fs.mkdirSync(coachFolder(), { recursive: true });
  const err = await shell.openPath(coachFolder());
  if (err) throw new Error(err);
});

const registerAppProtocol = () => {
  protocol.handle(APP_SCHEME, async (request) => {
    const { pathname: rawPath } = new URL(request.url);
    const packKey = rawPath.startsWith(PACK_PREFIX) ? rawPath.slice(PACK_PREFIX.length) : rawPath;
    const decodedKey = safeDecode(packKey);
    const packFile = decodedKey === null ? null : resolveOverride(decodedKey);
    if (packFile) return packResponse(packFile);
    const resolved = resolveFile(rawPath);
    const file = resolved ?? path.join(OUT_DIR, "404.html");
    const status = resolved ? 200 : 404;
    const res = await net.fetch(pathToFileURL(file).toString());
    const type = MIME[path.extname(file).toLowerCase()] ?? "application/octet-stream";
    return new Response(res.body, {
      status,
      headers: { "content-type": type },
    });
  });
};

// ---------- Native Engine (Stockfish 19, offizielles Windows-Release) ----------
// Viel schneller als WASM. Jede Instanz ist ein eigener Prozess (ein "Worker"
// im Renderer); die UCI-Zeilen laufen per IPC hin und her.
const NATIVE_ENGINE_PATH = app.isPackaged
  ? path.join(process.resourcesPath, "engines-native", "stockfish.exe")
  : path.join(__dirname, "..", "engines-native", "stockfish.exe");
const nativeEngines = new Map(); // id -> { proc, sender }
let nextEngineId = 1;

ipcMain.on("native-engine-available", (event) => {
  event.returnValue = process.platform === "win32" && fs.existsSync(NATIVE_ENGINE_PATH);
});

ipcMain.handle("native-engine-start", (event) => {
  const id = nextEngineId++;
  const proc = spawn(NATIVE_ENGINE_PATH, [], { windowsHide: true, stdio: ["pipe", "pipe", "ignore"] });
  const sender = event.sender;
  let buffer = "";
  proc.stdout.setEncoding("utf8");
  proc.stdout.on("data", (chunk) => {
    buffer += chunk;
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? "";
    if (!sender.isDestroyed()) {
      for (const line of lines) if (line) sender.send("native-engine-output", id, line);
    }
  });
  // Fenster weg -> Engine-Prozesse beenden
  const onDestroyed = () => killNativeEngine(id);
  proc.on("exit", () => {
    nativeEngines.delete(id);
    sender.removeListener("destroyed", onDestroyed);
  });
  proc.on("error", (e) => console.error("Native Engine:", e));
  proc.stdin.on("error", () => {}); // Schreiben nach Engine-Ende (EPIPE) darf den Hauptprozess nicht beenden
  nativeEngines.set(id, { proc, sender, onDestroyed });
  sender.once("destroyed", onDestroyed);
  return id;
});

ipcMain.on("native-engine-command", (_event, id, command) => {
  const engine = nativeEngines.get(id);
  if (!engine || typeof command !== "string" || /[\r\n]/.test(command)) return;
  if (engine.proc.stdin.writable) engine.proc.stdin.write(command + "\n");
});

// now: sofort töten (beim Beenden läuft ein Timer nicht mehr)
const killNativeEngine = (id, now = false) => {
  const engine = nativeEngines.get(id);
  if (!engine) return;
  nativeEngines.delete(id);
  engine.sender.removeListener("destroyed", engine.onDestroyed);
  try {
    if (engine.proc.stdin.writable) engine.proc.stdin.write("quit\n");
  } catch {
    /* schon beendet */
  }
  if (now) return void engine.proc.kill();
  const timer = setTimeout(() => engine.proc.kill(), 500);
  engine.proc.once("exit", () => clearTimeout(timer));
};
/** Alle Engines einer Seite beenden (Reload/Navigation/Absturz: der Renderer kann sie nicht mehr selbst stoppen) */
const killEnginesOf = (sender) => {
  for (const [id, engine] of nativeEngines) if (engine.sender === sender) killNativeEngine(id);
};
ipcMain.on("native-engine-stop", (_event, id) => killNativeEngine(id));
app.on("before-quit", () => [...nativeEngines.keys()].forEach((id) => killNativeEngine(id, true)));

// ---------- Fenster ----------
const TITLE_BAR_HEIGHT = 34;

ipcMain.on("title-bar-colors", (event, colors) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  const valid = (c) => typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c);
  if (!win || !valid(colors?.color) || !valid(colors?.symbolColor)) return;
  try {
    win.setTitleBarOverlay({ color: colors.color, symbolColor: colors.symbolColor, height: TITLE_BAR_HEIGHT });
  } catch {
    /* ältere Plattformen ohne Overlay */
  }
});

// ---------- Standby verhindern (idempotent) ----------
// Referenzgezählt: Set aus "<webContentsId>:<token>"; Blocker läuft, solange das Set nicht leer ist
let keepAwakeId = null;
const keepAwakeTokens = new Set();
const syncKeepAwake = () => {
  if (keepAwakeTokens.size > 0 && keepAwakeId === null) {
    keepAwakeId = powerSaveBlocker.start("prevent-app-suspension");
  } else if (keepAwakeTokens.size === 0 && keepAwakeId !== null) {
    powerSaveBlocker.stop(keepAwakeId);
    keepAwakeId = null;
  }
};
const releaseKeepAwake = (wcId) => {
  for (const t of keepAwakeTokens) if (t.startsWith(`${wcId}:`)) keepAwakeTokens.delete(t);
  syncKeepAwake();
};
ipcMain.handle("keep-awake", (event, on, token) => {
  const key = `${event.sender.id}:${typeof token === "string" ? token.slice(0, 64) : ""}`;
  if (on) keepAwakeTokens.add(key);
  else keepAwakeTokens.delete(key);
  syncKeepAwake();
  return keepAwakeId !== null;
});

// Alle gespeicherten Daten (localStorage, IndexedDB, Cache ...) löschen und neu laden
ipcMain.handle("clear-all-data", async (event) => {
  await event.sender.session.clearStorageData();
  await event.sender.session.clearCache();
  event.sender.reloadIgnoringCache();
});

// ---------- Backup (Settings -> Backup) ----------
// Die Seite liefert/erhält nur Bytes; Pfade wählt der Nutzer im Dialog.
const BACKUP_MAX_BYTES = 1024 * 1024 * 1024;
const BACKUP_NAME = /^chess-analyzer-backup-[\w-]+\.json(\.gz)?$/;
const toBuffer = (bytes) => {
  if (!(bytes instanceof Uint8Array)) throw new Error("Invalid backup data");
  return Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
};

ipcMain.handle("backup-save", async (event, bytes, name) => {
  const data = toBuffer(bytes);
  const gz = typeof name === "string" && name.endsWith(".gz");
  const { canceled, filePath } = await dialog.showSaveDialog(BrowserWindow.fromWebContents(event.sender), {
    title: "Save backup",
    defaultPath: path.join(app.getPath("documents"), BACKUP_NAME.test(name) ? name : "chess-analyzer-backup.json"),
    filters: [gz ? { name: "Backup (gzip)", extensions: ["gz"] } : { name: "Backup", extensions: ["json"] }],
  });
  if (canceled || !filePath) return null;
  await fs.promises.writeFile(filePath, data);
  return filePath;
});

ipcMain.handle("backup-open", async (event) => {
  const { canceled, filePaths } = await dialog.showOpenDialog(BrowserWindow.fromWebContents(event.sender), {
    title: "Open backup",
    properties: ["openFile"],
    filters: [{ name: "Backup", extensions: ["json", "gz"] }],
  });
  if (canceled || !filePaths[0]) return null;
  const { size } = await fs.promises.stat(filePaths[0]);
  if (size > BACKUP_MAX_BYTES) throw new Error("File is too large for a backup.");
  return { name: path.basename(filePaths[0]), bytes: new Uint8Array(await fs.promises.readFile(filePaths[0])) };
});

// Sicherheitskopie vor einem Import, ohne Dialog: <userData>/backups/, die 5 neuesten bleiben
ipcMain.handle("backup-auto", async (_event, bytes, name) => {
  const data = toBuffer(bytes);
  if (typeof name !== "string" || !BACKUP_NAME.test(name)) throw new Error("Invalid backup name");
  const dir = path.join(app.getPath("userData"), "backups");
  await fs.promises.mkdir(dir, { recursive: true });
  const file = path.join(dir, name.replace(".json", `-before-import-${Date.now()}.json`));
  await fs.promises.writeFile(file, data);
  const old = (await fs.promises.readdir(dir)).filter((f) => f.includes("-before-import-")).sort().slice(0, -5);
  await Promise.all(old.map((f) => fs.promises.rm(path.join(dir, f), { force: true })));
  return file;
});

ipcMain.handle("backup-show", (_event, file) => {
  if (typeof file === "string" && path.isAbsolute(file)) shell.showItemInFolder(file);
});

// ---------- Auto-Update (GitHub Releases von dennisoo/ChessAnalyzer, siehe "publish" in package.json) ----------
// Prüft beim Start, lädt im Hintergrund, die Seite bietet "Restart to update" an. Im Dev-Modus nichts.
const updateSettingsFile = () => path.join(app.getPath("userData"), "update.json");
const updatesEnabled = () => {
  try {
    return JSON.parse(fs.readFileSync(updateSettingsFile(), "utf8")).enabled !== false;
  } catch {
    return true;
  }
};
// status: dev | disabled | idle | checking | downloading | downloaded | none | error
let updateState = { status: "idle" };
const updateSnapshot = () => ({ ...updateState, version: app.getVersion(), enabled: updatesEnabled() });
const setUpdateState = (next) => {
  updateState = next;
  for (const w of BrowserWindow.getAllWindows()) w.webContents.send("update-state", updateSnapshot());
};
let autoUpdater = null;
const checkForUpdates = () => {
  if (!app.isPackaged) return setUpdateState({ status: "dev" });
  if (!updatesEnabled()) return setUpdateState({ status: "disabled" });
  if (["checking", "downloading", "downloaded"].includes(updateState.status)) return;
  if (!autoUpdater) {
    ({ autoUpdater } = require("electron-updater"));
    autoUpdater.autoDownload = true;
    autoUpdater.autoInstallOnAppQuit = true;
    autoUpdater.on("checking-for-update", () => setUpdateState({ status: "checking" }));
    autoUpdater.on("update-available", (info) =>
      setUpdateState({ status: "downloading", newVersion: info.version, percent: 0 }),
    );
    autoUpdater.on("download-progress", (p) =>
      setUpdateState({ ...updateState, status: "downloading", percent: Math.round(p.percent) }),
    );
    autoUpdater.on("update-not-available", () => setUpdateState({ status: "none" }));
    autoUpdater.on("update-downloaded", (info) => setUpdateState({ status: "downloaded", newVersion: info.version }));
    // Kein Release, offline, GitHub nicht erreichbar: nur als Status in den Einstellungen, nie als Dialog
    autoUpdater.on("error", (e) =>
      setUpdateState({ status: "error", error: String(e?.message ?? e).split("\n")[0].slice(0, 200) }),
    );
  }
  autoUpdater.checkForUpdates().catch(() => {
    /* landet auch im "error"-Event */
  });
};
ipcMain.handle("update-state", () => updateSnapshot());
ipcMain.handle("update-check", () => checkForUpdates());
ipcMain.handle("update-set-enabled", (_event, on) => {
  fs.writeFileSync(updateSettingsFile(), JSON.stringify({ enabled: on === true }));
  if (autoUpdater) autoUpdater.autoInstallOnAppQuit = on === true;
  if (on === true) checkForUpdates();
  else setUpdateState(updateState.status === "downloaded" ? updateState : { status: "disabled" });
});
ipcMain.handle("update-install", () => {
  if (updateState.status === "downloaded" && autoUpdater) autoUpdater.quitAndInstall(true, true); // still installieren, danach automatisch neu starten
});

// ---------- Absturz-/Standby-Wiederherstellung ----------
// Nach Standby sterben oft GPU-/Renderer-Prozess oder der Dev-Server-Socket -> graues Fenster.
let reloadTimer = null;
let reloadCount = 0;
const recover = (reason, delay = 500) => {
  console.warn("Fenster-Recovery:", reason);
  if (reloadTimer) return;
  reloadTimer = setTimeout(() => {
    reloadTimer = null;
    if (!mainWindow || mainWindow.isDestroyed()) {
      if (app.isReady()) createWindow();
      return;
    }
    // shortcut: kein dauerhaftes Backoff-Limit außer Zähler; Zähler wird bei erfolgreichem Laden zurückgesetzt
    if (++reloadCount > 5) return;
    mainWindow.webContents.reloadIgnoringCache();
  }, delay);
};

app.on("child-process-gone", (_event, details) => {
  if (details.type === "GPU") recover(`GPU-Prozess weg (${details.reason})`);
});

powerMonitor.on("resume", () => {
  const wc = mainWindow?.webContents;
  if (!wc || wc.isDestroyed()) return recover("resume: Fenster weg");
  if (wc.isCrashed()) return recover("resume: Renderer abgestürzt");
  // Ping: antwortet der Renderer nicht binnen 5 s, ist er tot
  Promise.race([
    wc.executeJavaScript("1"),
    new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 5000)),
  ]).catch((e) => {
    reloadCount = 0;
    recover(`resume: Ping fehlgeschlagen (${e.message})`, 1000);
  });
});

// Protokoll + Host vergleichen (URL.origin ist bei app:// "null"); startsWith ließe app://chesskit.evil durch
const isInternalUrl = (url) => {
  try {
    const u = new URL(url);
    const a = new URL(APP_ORIGIN);
    return u.protocol === a.protocol && u.host === a.host;
  } catch {
    return false;
  }
};

// Nur http(s) ans Betriebssystem: file:, ms-msdt:, UNC usw. wären ShellExecute
const openExternalSafe = (url) => {
  try {
    const { protocol } = new URL(url);
    if (protocol === "https:" || protocol === "http:") shell.openExternal(url);
  } catch {
    /* ungültige URL */
  }
};

const createWindow = () => {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: "#14201a",
    autoHideMenuBar: true,
    // Eigene Titelleiste in Theme-Farben; die Fensterknöpfe bleiben nativ (Snap Layouts usw.)
    titleBarStyle: "hidden",
    titleBarOverlay: { color: "#08100c", symbolColor: "#ffffff", height: TITLE_BAR_HEIGHT },
    title: "Chess Analyzer",
    // Dev: aktuelles Icon aus public/ (out/ ist ein evtl. veralteter Export)
    icon: path.join(DEV_URL ? path.join(__dirname, "..", "public") : OUT_DIR, "app-icon-512.png"),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      preload: path.join(__dirname, "preload.cjs"),
    },
  });

  // Externe Links im normalen Browser öffnen
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (!isInternalUrl(url)) openExternalSafe(url);
    return { action: "deny" };
  });
  mainWindow.webContents.on("will-navigate", (event, url) => {
    if (!isInternalUrl(url)) {
      event.preventDefault();
      openExternalSafe(url);
    }
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  const wc = mainWindow.webContents;
  const wcId = wc.id; // nach "closed" nicht mehr abrufbar
  wc.on("render-process-gone", (_e, details) => recover(`Renderer weg (${details.reason})`));
  // Hängt die Seite nur kurz (z. B. große Berechnung), nicht neu laden: erst nach 20 s ohne "responsive"
  // Eigener Timer: "responsive" darf keine Recovery nach Absturz/GPU-Verlust abbrechen
  let unresponsiveTimer = null;
  wc.on("unresponsive", () => {
    if (unresponsiveTimer) return;
    unresponsiveTimer = setTimeout(() => {
      unresponsiveTimer = null;
      if (!wc.isDestroyed()) recover("unresponsive", 0);
    }, 20000);
  });
  wc.on("responsive", () => {
    clearTimeout(unresponsiveTimer);
    unresponsiveTimer = null;
  });
  // Renderer-Reload/-Absturz/Fenster zu: Standby-Blocker kann nicht mehr vom Renderer freigegeben werden
  wc.on("did-start-navigation", (_e, _url, isInPlace, isMainFrame) => {
    if (isMainFrame && !isInPlace) releaseKeepAwake(wcId);
  });
  // Erst beim Seitenwechsel selbst: erfasst auch Engines, die die alte Seite noch während des Ladens gestartet hat
  wc.on("did-navigate", () => killEnginesOf(wc));
  wc.on("render-process-gone", () => {
    releaseKeepAwake(wcId);
    killEnginesOf(wc);
  });
  mainWindow.on("closed", () => releaseKeepAwake(wcId));
  wc.on("did-finish-load", () => {
    reloadCount = 0;
    loadRetries = 0;
  });
  let loadRetries = 0;
  wc.on("did-fail-load", (_e, code, desc, url, isMainFrame) => {
    if (!isMainFrame || code === -3 || loadRetries >= 5) return; // -3 = abgebrochen
    loadRetries++;
    console.warn("did-fail-load:", code, desc, url);
    setTimeout(() => {
      if (!wc.isDestroyed()) wc.loadURL(url || analysisUrl(null));
    }, 1500 * loadRetries);
  });

  mainWindow.loadURL(analysisUrl(pendingGame));
  pendingGame = null;
};

app.whenReady().then(async () => {
  loadActivePack();
  registerAppProtocol();
  registerPackRedirect();
  pendingGame = await parseDeepLink(findDeepLink(process.argv) ?? "");
  createWindow();
  checkForUpdates();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
