// Infos aus der Electron-Hülle (electron/preload.cjs); im Browser alles undefined

export interface NativeEngineBridge {
  available: boolean;
  start: () => Promise<number>;
  send: (id: number, command: string) => void;
  stop: (id: number) => void;
  /** Liefert alle Ausgabezeilen aller Instanzen; gibt eine Abmelde-Funktion zurück */
  onOutput: (callback: (id: number, line: string) => void) => () => void;
}

export type AssetPackMode = "off" | "partial" | "full";
export interface AssetPackStatus {
  packs: { id: string; name: string; hasPartial: boolean }[];
  active: { id: string; mode: AssetPackMode } | null;
  folder: string;
}

export interface FolderCoach {
  id: string;
  name: string;
  sub: string;
}

export interface UpdateState {
  /** "available" only on Android: the user downloads and installs the APK */
  status: "dev" | "disabled" | "idle" | "checking" | "downloading" | "downloaded" | "available" | "none" | "error";
  version: string;
  enabled: boolean;
  newVersion?: string;
  percent?: number;
  error?: string;
}

interface DesktopBridge {
  /** Only set by the Android app; the Windows app has no platform field */
  platform?: "android";
  /** Auto-Update über GitHub Releases; fehlt bei einem älteren Preload */
  updates?: {
    state: () => Promise<UpdateState>;
    check: () => Promise<void>;
    setEnabled: (on: boolean) => Promise<void>;
    install: () => Promise<void>;
    onState: (callback: (state: UpdateState) => void) => () => void;
  };
  titleBarHeight: number;
  setTitleBarColors: (color: string, symbolColor: string) => void;
  /** Keep the screen on (Android) or the PC awake (Windows) while the token is held */
  setKeepAwake?: (on: boolean, token?: string) => void;
  /** Android: board area where an edge swipe moves a piece instead of going back */
  setBoardArea?: (top: number, bottom: number) => void;
  nativeEngine?: NativeEngineBridge;
  /** Fehlt bei einem älteren Preload */
  clearAllData?: () => Promise<void>;
  /** Backup-Datei: save/open zeigen den Dialog (null = abgebrochen), auto schreibt nach userData/backups */
  backup?: {
    save: (bytes: Uint8Array, name: string) => Promise<string | null>;
    open: () => Promise<{ name: string; bytes: Uint8Array } | null>;
    auto: (bytes: Uint8Array, name: string) => Promise<string>;
    show: (file: string) => Promise<void>;
  };
  /** Asset-Packs: gefundene Packs, aktives Pack + Modus; set() lädt die Seite neu */
  assetPack?: {
    status: () => Promise<AssetPackStatus>;
    set: (id: string | null, mode: AssetPackMode) => Promise<void>;
    openFolder?: () => Promise<void>;
    /** Android instead of openFolder: pick a ZIP, use the pack, reload the page */
    importZip?: () => Promise<void>;
    remove?: (id: string) => Promise<void>;
  };
  /** Ordner-Coaches (coaches/<id>/), Bilder unter /coaches/<id>/<stimmung> */
  coaches?: {
    list: () => Promise<FolderCoach[]>;
    openFolder?: () => Promise<void>;
    /** Android instead of openFolder: pick a ZIP; the id of the new coach, null = cancelled */
    importZip?: () => Promise<string | null>;
    remove?: (id: string) => Promise<void>;
    reload?: () => Promise<void>;
  };
}

declare global {
  interface Window {
    chessAnalyzerDesktop?: DesktopBridge;
  }
}

export const getDesktopBridge = (): DesktopBridge | undefined =>
  typeof window === "undefined" ? undefined : window.chessAnalyzerDesktop;

/** Höhe der eigenen Titelleiste (0 im Browser) */
export const getTitleBarHeight = (): number => getDesktopBridge()?.titleBarHeight ?? 0;

/** Native Stockfish der Desktop-App (undefined im Browser oder ohne Binary) */
export const getNativeEngineBridge = (): NativeEngineBridge | undefined => {
  const bridge = getDesktopBridge()?.nativeEngine;
  return bridge?.available ? bridge : undefined;
};
