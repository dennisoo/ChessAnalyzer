import { StockfishNative } from "@/lib/engine/stockfishNative";
import { UciEngine } from "@/lib/engine/uciEngine";
import { EngineName } from "@/types/enums";
import { useEffect, useState } from "react";

/** Fehlertext, wenn die Desktop-Brücke / das native Stockfish fehlt */
export const NATIVE_ENGINE_MISSING =
  "Stockfish 19 is not available. Analysis only runs in the Chess Analyzer desktop app (engines-native/stockfish.exe). Restart the app; if this stays, the engine file is missing.";

let warnedMissing = false;

export const isNativeEngineAvailable = () => StockfishNative.isSupported();

/**
 * Alle Analysefunktionen laufen über dasselbe native Stockfish 19 der Desktop-App.
 * `engineName` schaltet die Engine nur noch ein/aus (undefined = keine Engine).
 * Kein stiller Rückfall auf WASM: fehlt die Brücke, bleibt die Engine null und die
 * Aufrufer zeigen NATIVE_ENGINE_MISSING.
 */
export const useEngine = (engineName: EngineName | undefined) => {
  const [engine, setEngine] = useState<UciEngine | null>(null);
  const enabled = !!engineName;

  useEffect(() => {
    // Jeder Effect-Lauf besitzt genau "seine" Engine: Cleanup beendet nur diese,
    // nie die Engine eines (StrictMode-)Neustarts des Effekts.
    let isMounted = true;
    let ownEngine: UciEngine | null = null;
    if (!enabled) return;
    if (!StockfishNative.isSupported()) {
      // Im normalen Browser (ohne Desktop-Brücke) erwartbar -> nur einmal warnen
      if (!warnedMissing) console.warn(NATIVE_ENGINE_MISSING);
      warnedMissing = true;
      return;
    }

    StockfishNative.create()
      .then((newEngine) => {
        if (!isMounted) {
          newEngine.shutdown();
          return;
        }
        ownEngine = newEngine;
        setEngine(newEngine);
      })
      .catch((e) => console.error("Native engine:", e));

    return () => {
      isMounted = false;
      if (ownEngine) {
        ownEngine.shutdown();
        ownEngine = null;
        setEngine(null);
      }
    };
  }, [enabled]);

  return engine;
};
