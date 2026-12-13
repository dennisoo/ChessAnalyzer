// Zusammenfassungen der analysierten Partien aus der lokalen Datenbank (IndexedDB):
// pro eigenem Zug Klassifikation + Spielphase. Das Nachspielen mit chess.js ist
// teuer, daher werden die Ergebnisse pro Partie in localStorage gemerkt.

import { getGameDb } from "@/hooks/useGameDatabase";
import { ownAccounts, ownColor } from "@/sections/mainAccount/states";
import { Chess } from "chess.js";
import { Game } from "@/types/game";
import { MoveClassification } from "@/types/enums";
import { getChessComGameIdFromPgn } from "@/lib/reviewedGames";
import { ELO_SCALE } from "@/lib/engine/helpers/estimateElo";
import { CLASSIFICATION_VERSION } from "@/lib/engine/helpers/classificationVersion";
import {
  isClassificationOutdated,
  upgradeGameEval,
} from "@/lib/engine/helpers/upgradeGameEval";
import { getPositionPhases } from "@/lib/engine/helpers/gamePhases";
import { getGameTime } from "@/sections/training/mistakes";

export type Phase = "opening" | "middlegame" | "endgame";
export const PHASES: Phase[] = ["opening", "middlegame", "endgame"];

type Counts = Partial<Record<MoveClassification, number>>;

export interface Highlight {
  ply: number;
  san: string;
  cls: MoveClassification.Brilliant | MoveClassification.Great;
}

export interface AnalyzedGameSummary {
  dbId: number;
  ccId?: string;
  color: "white" | "black";
  /** Eigene Züge pro Phase */
  moves: Record<Phase, number>;
  counts: Record<Phase, Counts>;
  highlights: Highlight[];
  /** Partiedatum in ms (0 = unbekannt) */
  time: number;
  accuracy: number;
  /** Game Rating auf der aktuellen Skala */
  elo?: number;
}

const CACHE_KEY = "homeInsightsCache";
const CACHE_VERSION = 3;

type Cache = { version: number; entries: Record<string, AnalyzedGameSummary> };

const readCache = (): Cache => {
  try {
    const c = JSON.parse(localStorage.getItem(CACHE_KEY) ?? "") as Cache;
    if (c?.version === CACHE_VERSION && c.entries) return c;
  } catch {
    // leer/kaputt -> neu
  }
  return { version: CACHE_VERSION, entries: {} };
};

const summarize = (
  game: Game,
  color: "white" | "black"
): AnalyzedGameSummary | undefined => {
  if (!game.eval?.positions?.length) return undefined;
  // Alte Zugbewertung nur im Speicher aktualisieren (nie in die DB schreiben)
  const gameEval = isClassificationOutdated(game.eval)
    ? upgradeGameEval(game.eval, game.pgn)
    : game.eval;
  const positions = gameEval.positions;

  const chess = new Chess();
  try {
    chess.loadPgn(game.pgn);
  } catch {
    return undefined;
  }
  const history = chess.history({ verbose: true });

  const moves: Record<Phase, number> = {
    opening: 0,
    middlegame: 0,
    endgame: 0,
  };
  const counts: Record<Phase, Counts> = {
    opening: {},
    middlegame: {},
    endgame: {},
  };
  const highlights: Highlight[] = [];
  // Gleiche Phasen wie Game Analysis / Phasen-Accuracy; Phase eines Zuges = Phase der Stellung davor
  const fens = history.length ? [history[0].before, ...history.map((m) => m.after)] : [];
  const phases = getPositionPhases(fens, gameEval);

  history.forEach((move, i) => {
    const ply = i + 1;
    const cls = positions[ply]?.moveClassification;
    const phase: Phase = phases[i];

    const mine = move.color === (color === "white" ? "w" : "b");
    if (!mine) return;
    moves[phase]++;
    if (!cls) return;
    counts[phase][cls] = (counts[phase][cls] ?? 0) + 1;
    if (
      cls === MoveClassification.Brilliant ||
      cls === MoveClassification.Great
    )
      highlights.push({ ply, san: move.san, cls });
  });

  return {
    dbId: game.id,
    ccId: getChessComGameIdFromPgn(game.pgn),
    color,
    moves,
    counts,
    highlights,
    time: getGameTime(game),
    accuracy: gameEval.accuracy[color],
    elo:
      gameEval.estimatedElo?.scale === ELO_SCALE
        ? gameEval.estimatedElo[color]
        : undefined,
  };
};

/** Alle analysierten Partien des Accounts zusammenfassen (mit Cache) */
export const loadAnalyzedGames = async (
  username: string
): Promise<AnalyzedGameSummary[]> => {
  const me = username.toLowerCase();
  const db = await getGameDb();

  const todo: { id: number; color: "white" | "black"; key: string }[] = [];
  const cache = readCache();
  const fresh: Record<string, AnalyzedGameSummary> = {};
  const result: AnalyzedGameSummary[] = [];

  // Die schlanke summaries-Store (ohne eval.positions); die volle Partie wird nur für Cache-Treffer-Lücken geladen
  let cursor = await db.transaction("summaries").store.openCursor();
  while (cursor) {
    const game = cursor.value;
    const color = ownColor(game, ownAccounts(me));
    if (game.eval && color) {
      const key = `${me}:${game.id}:${game.eval.settings?.date ?? ""}:${game.eval.settings?.depth ?? ""}:${game.eval.classificationVersion ?? ""}:${CLASSIFICATION_VERSION}:${ELO_SCALE}`;
      const hit = cache.entries[key];
      if (hit) {
        fresh[key] = hit;
        result.push(hit);
      } else {
        todo.push({ id: game.id, color, key });
      }
    }
    cursor = await cursor.continue();
  }

  // In kleinen Portionen nachspielen, damit die Oberfläche flüssig bleibt
  for (let i = 0; i < todo.length; i++) {
    const { id, color, key } = todo[i];
    const game = await db.get("games", id);
    const s = game && summarize(game, color);
    if (s) {
      fresh[key] = s;
      result.push(s);
    }
    if (i % 15 === 14) await new Promise((r) => setTimeout(r, 0));
  }

  // Nur aktuelle Einträge behalten (gelöschte/neu analysierte Partien fliegen raus)
  try {
    localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ version: CACHE_VERSION, entries: fresh })
    );
  } catch {
    // Speicher voll -> beim nächsten Mal eben neu berechnen
  }
  return result;
};
