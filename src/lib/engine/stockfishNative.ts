import { EngineName } from "@/types/enums";
import { getNativeEngineBridge } from "@/lib/desktop";
import { UciEngine } from "./uciEngine";
import { NATIVE_ENGINE_PATH } from "./worker";

/**
 * Natives Stockfish 19 (offizielles Release von github.com/official-stockfish)
 * aus engines-native/stockfish.exe, gestartet vom Electron-Hauptprozess.
 * Im Browser nicht verfügbar -> dort bleiben die WASM-Engines.
 */
export class StockfishNative {
  public static async create(): Promise<UciEngine> {
    if (!StockfishNative.isSupported()) {
      throw new Error("Native Stockfish is not available");
    }
    return UciEngine.create(EngineName.Stockfish19Native, NATIVE_ENGINE_PATH);
  }

  public static isSupported() {
    return !!getNativeEngineBridge();
  }
}
