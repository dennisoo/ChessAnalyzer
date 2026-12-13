// Pure texts for "why this move works": evaluation words, motif explanations, pattern line. Used by Fix your mistakes.

import { Chess } from "chess.js";
import { uciMoveParams } from "@/lib/chess";
import { detectMotif } from "@/sections/home/weaknesses/motifs";
import type { Motif, Weakness } from "@/sections/home/weaknesses/types";
import type { TrainingPosition } from "@/sections/home/weaknesses/mine";
import { describeIdea, forkTargetTypes } from "./ideaWords";
import { cpFromWin, evalWord, fmtEval, View } from "./ideaRules";

export const san = (fen: string, uci: string) => {
  try {
    return new Chess(fen).move(uciMoveParams(uci)).san;
  } catch {
    return uci;
  }
};

/** "23.Nxe5 dxe5 24.Qd5+" */
export const lineSan = (fen: string, pv: string[]) => {
  const g = new Chess(fen);
  let no = Number(fen.split(" ")[5]) || 1;
  const out: string[] = [];
  for (const [i, m] of pv.entries()) {
    try {
      const white = g.turn() === "w";
      const s = g.move(uciMoveParams(m)).san;
      out.push(white ? `${no}.${s}` : i === 0 ? `${no}...${s}` : s);
      if (!white) no++;
    } catch {
      break;
    }
  }
  return out.join(" ");
};

const VAL: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
export const material = (g: Chess, c: "w" | "b") => g.board().flat().reduce((s, p) => s + (p ? (p.color === c ? 1 : -1) * VAL[p.type] : 0), 0);
/** Material the mover gains along the line, judged after the opponent's reply */
export const materialGain = (fen: string, pv: string[]) => {
  const g = new Chess(fen);
  const me = g.turn();
  const start = material(g, me);
  let n = Math.min(pv.length, 8);
  if (n > 1 && n % 2) n--;
  try {
    pv.slice(0, n).forEach((m) => g.move(uciMoveParams(m)));
  } catch {
    return 0;
  }
  return material(g, me) - start;
};
export const MAT_WORD = (n: number) => (n >= 9 ? "the queen" : n >= 5 ? "a rook" : n >= 3 ? "a piece" : n >= 2 ? "two pawns" : "a pawn");

export const MOTIF_WHY: Record<Exclude<Motif, "other">, string> = {
  mate: "It starts a mating attack: the enemy king runs out of squares.",
  backRankMate: "The enemy back rank is sealed by its own pawns, so a heavy piece landing there decides.",
  fork: "It sets up a fork: one piece hits two targets at once and only one can be saved.",
  pin: "It uses a pin: the pinned piece cannot move without exposing something bigger behind it.",
  skewer: "It is a skewer: the valuable piece in front has to step aside and the piece behind it falls.",
  hangingPiece: "It takes or attacks material that is not properly defended.",
};
export const MOTIF_HINT: Record<Motif, string> = {
  mate: "Look at checks: the enemy king is short of squares.",
  backRankMate: "Look at the enemy back rank.",
  fork: "Look for a move that attacks two things at once.",
  pin: "Look for a piece that cannot move because of what stands behind it.",
  skewer: "Look along open lines for two pieces standing in a row.",
  hangingPiece: "Check which enemy pieces are not defended.",
  other: "Look for the most forcing move: checks, captures and threats first.",
};

/** Evaluation from the mover's view: "+4.5" from a stored win-%, "mate in 3" / "+2.1" from an engine view */
export const ev = (win: number) => fmtEval(cpFromWin(win));
export const word = (win: number) => evalWord(cpFromWin(win));
export const evView = (v: View) => (v.mate === undefined ? fmtEval(v.cp) : v.mate > 0 ? `mate in ${v.mate}` : "getting mated");
/** What the move played in the game did to the evaluation */
export const dropText = (p: TrainingPosition) => {
  const idea = p.m.idea!;
  return idea.mate
    ? `You had a forced mate in ${idea.mate}; ${p.san} let it go.`
    : `${p.san} gave the advantage away (${word(idea.winPlayed)} afterwards).`;
};
/** How clearly the idea stands out: "everything else is +0.8 at best (a small edge)" */
export const restText = (idea: NonNullable<TrainingPosition["m"]["idea"]>) => {
  const rest = idea.win - idea.gap;
  return `every other move is ${ev(rest)} at best (${word(rest)})`;
};

export const NAME: Record<string, string> = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" };
export const list = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);

/** One line on the pattern: which piece lands where and what it hits (so the motif sticks, not just the move) */
export function patternLine(fen: string, pv: string[], motif: Motif): string | undefined {
  try {
    const g = new Chess(fen);
    const m = g.move(uciMoveParams(pv[0]));
    const piece = `The ${NAME[m.promotion ?? m.piece]} on ${m.to}`;
    if (motif === "hangingPiece" && m.captured) return `Pattern: ${piece} takes a ${NAME[m.captured]} that nobody defended.`;
    if (motif !== "fork" && motif !== "pin" && motif !== "skewer") return undefined;
    // Same position with the mover to move again: what the landed piece attacks
    const parts = g.fen().split(" ");
    parts[1] = parts[1] === "w" ? "b" : "w";
    parts[3] = "-";
    const t = new Chess(parts.join(" "), { skipValidation: true });
    // a checked king shows up as a capture target too; pawns and defended pieces that are not worth more than the attacker are no targets
    const won = forkTargetTypes(g, m.to);
    const hits = t.moves({ square: m.to, verbose: true }).filter((x) => x.captured && x.captured !== "p" && (motif !== "fork" || won.has(x.to)));
    const targets = [...new Set(hits.map((x) => `${NAME[x.captured!]} on ${x.to}`))];
    if (!targets.length) return undefined;
    const tail = motif === "fork" ? " at once" : ", and what stands behind it on the same line is the real target";
    return `Pattern (${motif}): ${piece} attacks the ${list(targets)}${tail}.`;
  } catch {
    return undefined;
  }
}

export function explain(p: TrainingPosition, w?: Weakness) {
  const idea = p.m.idea!;
  const best = san(p.fen, idea.pv[0]);
  const motif = detectMotif(p.fen, idea.pv, idea.mate);
  return [
    `# Why ${best} works`,
    `${describeIdea(p.fen, idea.pv)} In the game, ${dropText(p)}`,
    ...(idea.mate ? [] : [patternLine(p.fen, idea.pv, motif)].filter((x): x is string => !!x)),
    ...(w ? [`This is your weakness "${w.title}". ${w.advice}`] : []),
  ].join("\n\n");
}
