// Per-move features of one analyzed game (main account's moves), derived only from the stored DB analysis.

import { Chess } from "chess.js";
import { Game } from "@/types/game";
import { LineEval } from "@/types/eval";
import { MoveClassification } from "@/types/enums";
import { getPositionPhases } from "@/lib/engine/helpers/gamePhases";
import { getPositionWinPercentage } from "@/lib/engine/helpers/winPercentage";
import { isClassificationOutdated, upgradeGameEval } from "@/lib/engine/helpers/upgradeGameEval";
import { familyOfOpeningName, getOpeningFromPgn } from "@/lib/openingName";
import { getOpeningByFen } from "@/data/openings";
import { getGameTime } from "@/sections/training/mistakes";
import { findIdea, moverView } from "@/sections/training/ideaRules";
import { detectMotif } from "./motifs";
import { causeOf } from "./causes";
import { endgameTypeOf, structuresOf } from "./structure";
import type { GameFeatures, MoveFeature, PieceType, TimeClass } from "./types";

/** Bump when the extraction logic changes (part of the cache signature) */
export const FEATURE_VERSION = 6;
export const ERROR_LOSS = 8;
const MISSED_OPP_LOSS = 15;
const MISSED_OWN_LOSS = 10;
/** Only-move position: best line at least this much (win-%) ahead of the second */
const CRITICAL_GAP = 10;

const timeClassOf = (tc?: string): TimeClass => {
  if (tc?.includes("/")) return "daily";
  const [base, inc] = (tc ?? "").split("+").map(Number);
  const est = (base || 600) + 40 * (inc || 0);
  return est < 180 ? "bullet" : est < 600 ? "blitz" : "rapid";
};

const toSan = (fen: string, uci?: string): string | undefined => {
  if (!uci) return undefined;
  try {
    return new Chess(fen).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san;
  } catch {
    return undefined;
  }
};

/** Mate score of a stored line (White's view) from the view of the side to move */
const mateFor = (line: LineEval | undefined, turn: "w" | "b") =>
  line?.mate === undefined ? undefined : turn === "w" ? line.mate : -line.mate;

const clocksOf = (pgn: string): number[] =>
  [...pgn.matchAll(/\[%clk (\d+):(\d{2}):(\d{2}(?:\.\d+)?)\]/g)].map((m) => +m[1] * 3600 + +m[2] * 60 + +m[3]);

export const extractGameFeatures = (game: Game, color: "white" | "black"): GameFeatures | undefined => {
  try {
    if (!game.eval?.positions?.length) return undefined;
    // Outdated move ratings are only upgraded in memory (never written to the DB)
    const gameEval = isClassificationOutdated(game.eval) ? upgradeGameEval(game.eval, game.pgn) : game.eval;
    const positions = gameEval.positions;

    const chess = new Chess();
    chess.loadPgn(game.pgn);
    const history = chess.history({ verbose: true });
    const fens = [history.length ? history[0].before : chess.fen(), ...history.map((m) => m.after)];
    if (fens.length !== positions.length || history.length < 2) return undefined;

    const result = game.result ?? game.pgn.match(/\[Result "(.*?)"\]/)?.[1];
    const white = color === "white";
    const score = result === "1/2-1/2" ? 0.5 : result === "1-0" ? (white ? 1 : 0) : result === "0-1" ? (white ? 0 : 1) : undefined;
    if (score === undefined) return undefined;

    // White-view win-% per position
    const wWin = positions.map((p) => {
      try {
        return getPositionWinPercentage(p);
      } catch {
        return undefined;
      }
    });
    const winOf = (idx: number, forWhite: boolean) => (wWin[idx] === undefined ? undefined : forWhite ? wWin[idx]! : 100 - wWin[idx]!);

    const phases = getPositionPhases(fens, gameEval);
    const tcHeader = game.timeControl ?? game.pgn.match(/\[TimeControl "(.*?)"\]/)?.[1];
    const baseRaw = tcHeader && !tcHeader.includes("/") ? Number(tcHeader.split("+")[0]) : NaN;
    const baseTime = Number.isFinite(baseRaw) && baseRaw > 0 ? baseRaw : undefined;
    const inc = tcHeader && !tcHeader.includes("/") ? Number(tcHeader.split("+")[1]) || 0 : 0;
    const elo = (tag: string) => Number(game.pgn.match(new RegExp("\\[" + tag + ' "(\\d+)"\\]'))?.[1]) || undefined;
    const allClocks = clocksOf(game.pgn);
    const clocks = allClocks.length === history.length ? allClocks : undefined;

    const moves: MoveFeature[] = [];
    let maxWin = 0;
    let minWin = 100;
    let theoryExitPly: number | undefined;
    let winAtTheoryExit: number | undefined;
    let exitBy: "me" | "opp" | undefined;
    positions.forEach((_, i) => {
      const w = winOf(i, white);
      if (w !== undefined) {
        maxWin = Math.max(maxWin, w);
        minWin = Math.min(minWin, w);
      }
    });

    history.forEach((m, i) => {
      const ply = i + 1;
      if ((m.color === "w") !== white) return; // not ply parity: custom FENs can start with Black
      const cls = positions[ply]?.moveClassification;
      const before = winOf(ply - 1, white);
      const after = winOf(ply, white);
      if (theoryExitPly === undefined && cls !== MoveClassification.Book) {
        theoryExitPly = ply;
        winAtTheoryExit = after;
        // The opponent's move just before was already out of book: they left theory, not the user
        exitBy = ply >= 2 && positions[ply - 1]?.moveClassification !== MoveClassification.Book ? "opp" : "me";
      }
      if (before === undefined || after === undefined) return;
      // The engine's own best move or a forced move is never an error (search variance between the two evals)
      const bestUci = positions[ply - 1].bestMove ?? positions[ply - 1].lines?.[0]?.pv?.[0];
      const isBest = cls === MoveClassification.Forced || cls === MoveClassification.Best || bestUci === `${m.from}${m.to}${m.promotion ?? ""}`;
      const loss = isBest ? 0 : Math.max(0, before - after);
      const prev = i > 0 ? history[i - 1] : undefined;
      const fenBefore = fens[ply - 1];

      let clock: number | undefined;
      if (clocks) clock = i >= 2 ? clocks[i - 2] : baseTime;

      // Opponent's previous move: win-% it lost from the opponent's view
      const oppBefore = ply >= 2 ? winOf(ply - 2, !white) : undefined;
      const oppAfter = ply >= 2 ? winOf(ply - 1, !white) : undefined;
      const oppLoss = oppBefore !== undefined && oppAfter !== undefined ? Math.max(0, oppBefore - oppAfter) : 0;
      const missedPunish = oppLoss >= MISSED_OPP_LOSS && loss >= MISSED_OWN_LOSS;

      const f: MoveFeature = {
        ply,
        phase: phases[ply - 1],
        cls,
        loss,
        winBefore: before,
        piece: m.piece as PieceType,
        capture: !!m.captured,
        check: /[+#]/.test(m.san),
        afterCapture: !!prev?.captured,
        afterCheck: !!prev && /[+#]/.test(prev.san),
        clock,
        structures: structuresOf(fenBefore, white ? "w" : "b"),
        endgame: endgameTypeOf(fenBefore),
      };
      if (missedPunish) f.missedPunish = true;
      // Seconds spent: own clock before the move minus after it, plus the increment
      if (clock !== undefined && clocks) f.think = Math.max(0, clock - clocks[i] + inc);
      const ls = positions[ply - 1].lines;
      if (ls?.[0] && ls[1] && moverView(ls[0], white).win - moverView(ls[1], white).win >= CRITICAL_GAP) f.critical = true;

      if (loss >= ERROR_LOSS) {
        f.fen = fenBefore;
        f.san = m.san;
        f.bestSan = toSan(fenBefore, bestUci);
        const idea = findIdea(positions[ply - 1].lines, white, after);
        if (idea) f.idea = idea;
        const reply = positions[ply]?.lines?.[0];
        f.cause = causeOf({
          fen: fenBefore,
          san: m.san,
          reply: reply?.pv,
          oppMate: mateFor(reply, white ? "b" : "w"),
          missed: cls === MoveClassification.Miss || missedPunish,
        });
        if (cls === MoveClassification.Miss || missedPunish) {
          const line = positions[ply - 1].lines?.[0];
          if (line?.pv?.length) f.motif = detectMotif(fenBefore, line.pv, mateFor(line, white ? "w" : "b"));
        } else {
          const line = positions[ply]?.lines?.[0];
          if (line?.pv?.length) f.motif = detectMotif(fens[ply], line.pv, mateFor(line, white ? "b" : "w"));
        }
      }
      moves.push(f);
    });

    // No ECOUrl header (lichess / manual PGNs): last named position in the first 20 plies
    let opening = getOpeningFromPgn(game.pgn);
    if (!opening) {
      const named = fens.slice(1, 21).map((f) => getOpeningByFen(f.split(" ")[0])?.name).filter(Boolean).pop();
      if (named) opening = { family: familyOfOpeningName(named), line: named };
    }
    return {
      dbId: game.id,
      time: getGameTime(game),
      color,
      score,
      ownRating: elo(white ? "WhiteElo" : "BlackElo"),
      oppRating: elo(white ? "BlackElo" : "WhiteElo"),
      accuracy: gameEval.accuracy[color],
      timeClass: timeClassOf(tcHeader),
      baseTime,
      opening: opening?.line,
      family: opening?.family,
      eco: game.pgn.match(/\[ECO "(.*?)"\]/)?.[1],
      theoryExitPly,
      winAtTheoryExit,
      exitBy,
      maxWin,
      minWin,
      sans: history.map((m) => m.san),
      moves,
    };
  } catch {
    return undefined;
  }
};
