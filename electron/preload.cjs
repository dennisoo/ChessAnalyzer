// Schmale Brücke zur Seite: eigene Titelleiste in Theme-Farben
const { contextBridge, ipcRenderer } = require("electron");

const outputSubs = new Map();
ipcRenderer.on("native-engine-output", (_event, id, line) => {
  for (const cb of outputSubs.values()) cb(id, line);
});

contextBridge.exposeInMainWorld("chessAnalyzerDesktop", {
  /** Höhe der eigenen Titelleiste in px (Fensterknöpfe zeichnet Windows selbst) */
  titleBarHeight: 34,
  /** Farbe der nativen Minimieren/Maximieren/Schließen-Knöpfe an das Theme anpassen */
  setTitleBarColors: (color, symbolColor) =>
    ipcRenderer.send("title-bar-colors", { color, symbolColor }),
  /** Standby des PCs verhindern (z. B. während der Massenanalyse) */
  setKeepAwake: (on, token) => ipcRenderer.invoke("keep-awake", on === true, token),
  /** Alle gespeicherten App-Daten löschen und neu laden */
  clearAllData: () => ipcRenderer.invoke("clear-all-data"),
  /** Backup-Datei speichern/öffnen (Dialog), Sicherheitskopie vor Import, Datei im Explorer zeigen */
  backup: {
    save: (bytes, name) => ipcRenderer.invoke("backup-save", bytes, name),
    open: () => ipcRenderer.invoke("backup-open"),
    auto: (bytes, name) => ipcRenderer.invoke("backup-auto", bytes, name),
    show: (file) => ipcRenderer.invoke("backup-show", file),
  },
  /** Optionale Asset-Packs aus dem Ordner asset-packs/ (Modus off | partial | full) */
  assetPack: {
    status: () => ipcRenderer.invoke("asset-pack-status"),
    set: (id, mode) => ipcRenderer.invoke("asset-pack-set", id, mode),
    openFolder: () => ipcRenderer.invoke("asset-pack-open-folder"),
  },
  /** Coaches aus dem Ordner coaches/ (ein Bild pro Stimmung) */
  coaches: {
    list: () => ipcRenderer.invoke("coaches-list"),
    openFolder: () => ipcRenderer.invoke("coaches-open-folder"),
  },

  /** Auto-Update: Status, Prüfen, an/aus, neu starten und installieren */
  updates: {
    state: () => ipcRenderer.invoke("update-state"),
    check: () => ipcRenderer.invoke("update-check"),
    setEnabled: (on) => ipcRenderer.invoke("update-set-enabled", on === true),
    install: () => ipcRenderer.invoke("update-install"),
    onState: (callback) => {
      const handler = (_event, state) => callback(state);
      ipcRenderer.on("update-state", handler);
      return () => ipcRenderer.removeListener("update-state", handler);
    },
  },

  /** Native Stockfish (engines-native/stockfish.exe) über den Hauptprozess */
  nativeEngine: {
    available: ipcRenderer.sendSync("native-engine-available") === true,
    start: () => ipcRenderer.invoke("native-engine-start"),
    send: (id, command) => ipcRenderer.send("native-engine-command", id, command),
    stop: (id) => ipcRenderer.send("native-engine-stop", id),
    // Ein einziger IPC-Listener; Zeilen werden per Map<Subscription, cb> verteilt
    onOutput: (callback) => {
      const key = Symbol("native-engine-output");
      outputSubs.set(key, callback);
      return () => {
        outputSubs.delete(key);
      };
    },
  },
});
