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
  status: "dev" | "disabled" | "idle" | "checking" | "downloading" | "downloaded" | "none" | "error";
  version: string;
  enabled: boolean;
  newVersion?: string;
  percent?: number;
  error?: string;
}

interface DesktopBridge {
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
    openFolder: () => Promise<void>;
  };
  /** Ordner-Coaches (coaches/<id>/), Bilder unter /coaches/<id>/<stimmung> */
  coaches?: {
    list: () => Promise<FolderCoach[]>;
    openFolder: () => Promise<void>;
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
