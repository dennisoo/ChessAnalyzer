import type { AnalysisMode } from "@/lib/analysisModes";
import { DEFAULT_ENGINE } from "@/constants";
import { getRecommendedWorkersNb } from "@/lib/engine/worker";
import { EngineName } from "@/types/enums";
import { CurrentPosition, GameEval, SavedEvals } from "@/types/eval";
import { Chess } from "chess.js";
import { atom } from "jotai";
import { atomWithStorage } from "jotai/utils";

export const gameEvalAtom = atom<GameEval | undefined>(undefined);
export const gameAtom = atom(new Chess());
export const boardAtom = atom(new Chess());
export const currentPositionAtom = atom<CurrentPosition>({});

export const boardOrientationAtom = atom(true);
export const showBestMoveArrowAtom = atom(true);
/** Pfeil für den besten nächsten Zug in der aktuellen Stellung */
export const showNextBestMoveArrowAtom = atomWithStorage(
  "show-arrow-next-best-move",
  true
);
export const showPlayerMoveIconAtom = atom(true);

export const engineNameAtom = atom<EngineName>(DEFAULT_ENGINE);
export const engineDepthAtom = atom(14);
export const engineMultiPvAtom = atom(3);
/** Parallel engine processes for game/bulk analysis; 0 = Auto (a number stored by older versions stays a manual choice) */
export const engineWorkersNbAtom = atomWithStorage("engineWorkersNb", 0);
export const resolveWorkersNb = (n: number) => (n > 0 ? n : getRecommendedWorkersNb());
export const evaluationProgressAtom = atom(0);
/** Analyse-Kopfzeile: "mit anderer Tiefe neu analysieren" -> AnalyzeButton führt aus */
export const reanalyzeRequestAtom = atom<AnalysisMode | null>(null);

export const savedEvalsAtom = atom<SavedEvals>({});

// true, solange eine Pfeiltaste gehalten wird -> Brett ohne Figuren-Animation
export const fastSteppingAtom = atom(false);
