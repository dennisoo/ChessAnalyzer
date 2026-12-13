// Plain-words coach text for a stored idea (describeIdea) and the play-out stopping rule (shouldContinue).
// Import-light (chess.js only) so scripts/check-ideaWords.mjs can run it with plain node.

import { Chess, Move, Square } from "chess.js";

const VAL: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const NAME: Record<string, string> = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" };
const uci = (u: string) => ({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
const bal = (g: Chess, me: "w" | "b") => g.board().flat().reduce((s, p) => s + (p ? (p.color === me ? 1 : -1) * VAL[p.type] : 0), 0);
const a = (t: string) => `a ${t}`;
const UP = (n: number) => (n >= 9 ? "a queen" : n >= 5 ? "a rook" : n >= 3 ? "a piece" : n >= 2 ? "two pawns" : "a pawn");

/** Replays `moves` (UCI) from `fen`; stops silently at the first illegal one */
function replay(fen: string, moves: string[]) {
  const g = new Chess(fen);
  const made: Move[] = [];
  for (const m of moves) {
    try {
      made.push(g.move(uci(m)));
    } catch {
      break;
    }
  }
  return { g, made };
}

const forcing = (m: Move) => m.san.includes("+") || m.san.includes("#") || !!m.captured || !!m.promotion;

/** Drops the last ply of an odd cut when it is a capture the opponent can answer (the net would count a trade as a win) */
function evenCut(fen: string, pv: string[], n: number) {
  if (n < 2 || n % 2 === 0) return n;
  const { g, made } = replay(fen, pv.slice(0, n));
  const last = made[n - 1];
  return last?.captured && g.attackers(last.to, g.turn()).length ? n - 1 : n;
}

/** Material (mover's view) after the first `n` plies of the line, ending on the opponent's reply when possible */
function balanceAfter(fen: string, pv: string[], n: number, me: "w" | "b") {
  const { g, made } = replay(fen, pv.slice(0, n));
  return { g, bal: bal(g, me), made };
}

/**
 * Play-out stopping rule: after the user's move (played = all plies so far, ending with the user's move),
 * is another user move still part of the idea? Never beyond `userMoves`. Continue when
 *  - the line is a forced mate (until mate),
 *  - the user is still behind the starting material (a sacrifice not yet recouped), or
 *  - the user is on the stored line, less than a piece is won so far, the line still gains and its next move is forcing.
 * Otherwise the idea has been executed and the exercise ends ("Nxh4 wins the queen" ends after one move).
 */
export function shouldContinue(fen: string, played: string[], pv: string[], onPv: boolean, userMoves: number): boolean {
  if (Math.ceil(played.length / 2) >= userMoves) return false;
  const start = new Chess(fen);
  const me = start.turn();
  const { g: now } = replay(fen, played);
  if (now.isGameOver()) return false;
  if (onPv) {
    const full = replay(fen, pv);
    if (full.g.isCheckmate() && full.g.turn() !== me) return true;
  }
  // After the opponent's reply (the stored one while on the line; recaptures would otherwise be missed)
  const reply = onPv ? pv[played.length] : undefined;
  const after = reply ? replay(fen, [...played, reply]).g : now;
  const b0 = bal(start, me);
  if (bal(after, me) < b0) return true;
  if (!onPv) return false;
  const next = pv[played.length + 1];
  if (!next) return false;
  if (bal(after, me) - b0 >= 3) return false; // a piece or more is already won: the rest is cashing in
  const nextMove = replay(after.fen(), [next]).made[0];
  if (!nextMove || !forcing(nextMove)) return false;
  const horizon = evenCut(fen, pv, Math.min(pv.length, userMoves * 2));
  return bal(after, me) < balanceAfter(fen, pv, horizon, me).bal;
}

/** How many user moves the exercise will ask for when the user follows the stored line */
export function plannedUserMoves(fen: string, pv: string[], userMoves: number): number {
  let k = 1;
  while (k < userMoves && shouldContinue(fen, pv.slice(0, 2 * k - 1), pv, true, userMoves)) k++;
  return k;
}

/** Pieces on `sq`'s attack list that are really won or threatened (king, worth more than the attacker, or undefended), as square -> piece letter */
export function forkTargetTypes(g: Chess, sq: string): Map<string, string> {
  const parts = g.fen().split(" ");
  parts[1] = parts[1] === "w" ? "b" : "w";
  parts[3] = "-";
  try {
    const t = new Chess(parts.join(" "), { skipValidation: true });
    const hits = new Map<string, string>();
    const own = VAL[g.get(sq as Square)?.type ?? "k"];
    for (const x of t.moves({ square: sq as Square, verbose: true }))
      if (x.captured && x.captured !== "p" && (x.captured === "k" || VAL[x.captured] > own || !g.isAttacked(x.to, g.turn()))) hits.set(x.to, x.captured);
    const rank = (c: string) => (c === "k" ? 99 : VAL[c]);
    return new Map([...hits].sort((x, y) => rank(y[1]) - rank(x[1])));
  } catch {
    return new Map();
  }
}

const joinNames = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);

/**
 * 1-2 short plain sentences on what the stored line achieves, derived from the PV with chess.js.
 * `userPlies` = how many plies of the line to net the material over (default 4).
 */
export function describeIdea(fen: string, pv: string[], userPlies?: number): string {
  const { g: end, made } = replay(fen, pv);
  if (!made.length) return "This move keeps a clear advantage.";
  const me = made[0].color;
  const first = made[0];
  const key = first.san.replace("#", "");
  const mateIn = end.isCheckmate() && end.turn() !== me ? Math.ceil(made.length / 2) : 0;
  if (mateIn === 1) return `${key} is checkmate.`;
  if (mateIn) return `${key} starts a forced mate in ${mateIn}.`;

  const n = evenCut(fen, pv, Math.min(made.length, userPlies ?? 4));
  const net = bal(replay(fen, pv.slice(0, n)).g, me) - bal(new Chess(fen), me);
  const gain = net >= 1 ? ` You end up ${UP(net)} up.` : "";

  const after = replay(fen, pv.slice(0, 1)).g;
  if (first.promotion) return `${key} promotes the pawn to a ${NAME[first.promotion]}.${gain}`;
  if (first.captured) {
    const recapture = after.moves({ verbose: true }).some((m) => m.to === first.to && m.captured);
    const what = first.captured === "q" ? "the queen" : a(NAME[first.captured]);
    if (!recapture) return `${key} wins ${what}: nothing can take back.${net > VAL[first.captured] ? gain : ""}`;
  }
  const later = made.slice(1, n).find((m) => m.color === me && m.promotion);
  if (later) return `${key} leads to a ${NAME[later.promotion!]} for you: ${later.san} promotes the pawn.${gain}`;
  const targets = [...forkTargetTypes(after, first.to).values()].map((c) => NAME[c]);
  if (targets.length >= 2) return `${key} forks ${joinNames(targets)}.${gain || " You win one of them."}`;
  if (net >= 1) return `${key} wins material by force.${gain}`;
  return `${key} is the key move: it keeps your clear advantage while everything else lets it slip.`;
}
