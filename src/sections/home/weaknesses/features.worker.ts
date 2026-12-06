// Runs extractGameFeatures off the main thread (see featureCache.ts, several of these run in parallel).
import { extractGameFeatures } from "./features";
import type { Game } from "@/types/game";

self.onmessage = (e: MessageEvent<{ id: number; game: Game; color: "white" | "black" }>) => {
  const { id, game, color } = e.data;
  let f;
  try {
    f = extractGameFeatures(game, color);
  } catch {
    f = undefined;
  }
  self.postMessage({ id, f });
};
