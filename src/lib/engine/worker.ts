import { EngineWorker } from "@/types/engine";
import { isIosDevice, isMobileDevice } from "./shared";
import { getNativeEngineBridge } from "@/lib/desktop";
import { isAndroidApp } from "@/lib/phone";

/** enginePath für die native Engine der Desktop-App (statt einer .js-Datei) */
export const NATIVE_ENGINE_PATH = "native:stockfish";

export const getEngineWorker = (enginePath: string): EngineWorker => {
  console.log(`Creating worker from ${enginePath}`);
  if (enginePath === NATIVE_ENGINE_PATH) return getNativeEngineWorker();

  const worker = new window.Worker(enginePath);

  const engineWorker: EngineWorker = {
    isReady: false,
    uci: (command: string) => worker.postMessage(command),
    listen: () => null,
    terminate: () => worker.terminate(),
  };

  worker.onmessage = (event) => {
    engineWorker.listen(event.data);
  };

  return engineWorker;
};

/**
 * Native Stockfish als "Worker": Befehle werden gepuffert, bis der Prozess
 * im Hauptprozess gestartet ist; Ausgabezeilen kommen per IPC zurück.
 */
const getNativeEngineWorker = (): EngineWorker => {
  const bridge = getNativeEngineBridge();
  if (!bridge) throw new Error("Native engine not available");

  let id: number | undefined;
  let stopped = false;
  const pending: string[] = [];

  const engineWorker: EngineWorker = {
    isReady: false,
    uci: (command: string) => {
      if (id === undefined) pending.push(command);
      else bridge.send(id, command);
    },
    listen: () => null,
    terminate: () => {
      stopped = true;
      unsubscribe();
      if (id !== undefined) bridge.stop(id);
    },
  };

  const unsubscribe = bridge.onOutput((engineId, line) => {
    if (engineId === id) engineWorker.listen(line);
  });

  bridge
    .start()
    .then((newId) => {
      id = newId;
      if (stopped) {
        bridge.stop(newId);
        return;
      }
      // Ein Thread pro Instanz: parallel wird über mehrere Instanzen analysiert
      bridge.send(newId, "setoption name Threads value 1");
      bridge.send(newId, `setoption name Hash value ${isAndroidApp() ? 32 : 64}`);
      for (const command of pending.splice(0)) bridge.send(newId, command);
    })
    .catch((error) => {
      console.error("Native engine start failed:", error);
      stopped = true;
      unsubscribe();
    });

  return engineWorker;
};

export const sendCommandsToWorker = (
  worker: EngineWorker,
  commands: string[],
  finalMessage: string,
  onNewMessage?: (messages: string[]) => void
): Promise<string[]> => {
  return new Promise((resolve) => {
    const messages: string[] = [];

    worker.listen = (data) => {
      messages.push(data);
      onNewMessage?.(messages);

      if (data.startsWith(finalMessage)) {
        worker.listen = () => null;
        resolve(messages);
      }
    };

    for (const command of commands) {
      worker.uci(command);
    }
  });
};

export const getRecommendedWorkersNb = (): number => {
  const maxWorkersNbFromThreads = Math.max(
    1,
    Math.round(navigator.hardwareConcurrency - 4),
    Math.floor((navigator.hardwareConcurrency * 2) / 3)
  );

  const maxWorkersNbFromMemory =
    "deviceMemory" in navigator && typeof navigator.deviceMemory === "number"
      ? // Android: each engine process needs about 180 MB of its own
        Math.max(1, Math.round(navigator.deviceMemory / (isAndroidApp() ? 2 : 1)))
      : 4;

  const maxWorkersNbFromDevice = isIosDevice() ? 2 : isMobileDevice() ? 4 : 8;

  return Math.min(
    maxWorkersNbFromThreads,
    maxWorkersNbFromMemory,
    maxWorkersNbFromDevice
  );
};
