import { EvaluateGameParams, LineEval, PositionEval } from "@/types/eval";
import { Game, Player } from "@/types/game";
import { Chess, PieceSymbol, Square, validateFen } from "chess.js";
import { getPositionWinPercentage } from "./engine/helpers/winPercentage";
import { Color } from "@/types/enums";

export const getEvaluateGameParams = (game: Chess): EvaluateGameParams => {
  const history = game.history({ verbose: true });
  // 0-move game (headers only): nothing to evaluate, callers check fens.length
  if (!history.length) return { fens: [], uciMoves: [] };

  const fens = history.map((move) => move.before);
  fens.push(history[history.length - 1].after);

  const uciMoves = history.map(
    (move) => move.from + move.to + (move.promotion || "")
  );

  return { fens, uciMoves };
};

export const getGameFromPgn = (pgn: string): Chess => {
  const game = new Chess();
  game.loadPgn(pgn);

  return game;
};

export const formatGameToDatabase = (game: Chess): Omit<Game, "id"> => {
  const headers: Record<string, string | undefined> = game.getHeaders();

  return {
    pgn: game.pgn(),
    event: headers.Event,
    site: headers.Site,
    date: headers.Date,
    round: headers.Round ?? "?",
    white: {
      name: headers.White || "White",
      rating: headers.WhiteElo ? Number(headers.WhiteElo) : undefined,
    },
    black: {
      name: headers.Black || "Black",
      rating: headers.BlackElo ? Number(headers.BlackElo) : undefined,
    },
    result: headers.Result,
    termination: headers.Termination,
    timeControl: headers.TimeControl,
  };
};

export const getGameToSave = (game: Chess, board: Chess): Chess => {
  if (game.history().length) return game;
  return setGameHeaders(board);
};

export const setGameHeaders = (
  game: Chess,
  params: { white?: Player; black?: Player; resigned?: Color } = {}
): Chess => {
  game.setHeader("Event", "Chess Analyzer Game");
  game.setHeader("Site", "Chess Analyzer");
  game.setHeader(
    "Date",
    new Date().toISOString().split("T")[0].replace(/-/g, ".")
  );

  const { white, black, resigned } = params;

  const whiteHeader = game.getHeaders().White;
  const blackHeader = game.getHeaders().Black;
  const whiteName =
    white?.name || (whiteHeader !== "?" ? whiteHeader : "White");
  const blackName =
    black?.name || (blackHeader !== "?" ? blackHeader : "Black");

  game.setHeader("White", whiteName);
  game.setHeader("Black", blackName);

  if (white?.rating) game.setHeader("WhiteElo", `${white.rating}`);
  if (black?.rating) game.setHeader("BlackElo", `${black.rating}`);

  if (resigned) {
    game.setHeader("Result", resigned === "w" ? "0-1" : "1-0");
    game.setHeader(
      "Termination",
      `${resigned === "w" ? blackName : whiteName} won by resignation`
    );
  }

  if (!game.isGameOver()) return game;

  if (game.isCheckmate()) {
    game.setHeader("Result", game.turn() === "w" ? "0-1" : "1-0");
    game.setHeader(
      "Termination",
      `${game.turn() === "w" ? blackName : whiteName} won by checkmate`
    );
  }

  // Not a forced end: an imported game that went on (resignation, flag) keeps its recorded result
  const result = game.getHeaders().Result;
  if (!game.isCheckmate() && game.isDrawByFiftyMoves() && (!result || result === "*" || result === "?")) {
    game.setHeader("Result", "1/2-1/2");
    game.setHeader("Termination", "Draw by fifty-move rule");
  }

  if (game.isInsufficientMaterial()) {
    game.setHeader("Result", "1/2-1/2");
    game.setHeader("Termination", "Draw by insufficient material");
  }

  if (game.isStalemate()) {
    game.setHeader("Result", "1/2-1/2");
    game.setHeader("Termination", "Draw by stalemate");
  }

  if (game.isThreefoldRepetition()) {
    game.setHeader("Result", "1/2-1/2");
    game.setHeader("Termination", "Draw by threefold repetition");
  }

  return game;
};

export const moveLineUciToSan = (
  fen: string
): ((moveUci: string) => string) => {
  const game = new Chess(fen);

  return (moveUci: string): string => {
    try {
      const move = game.move(uciMoveParams(moveUci));
      return move.san;
    } catch {
      return moveUci;
    }
  };
};

export const getEvaluationBarValue = (
  position: PositionEval
): { whiteBarPercentage: number; label: string } => {
  const whiteBarPercentage = getPositionWinPercentage(position);
  const bestLine = position.lines[0];

  if (bestLine.mate) {
    return { label: `M${Math.abs(bestLine.mate)}`, whiteBarPercentage };
  }

  const cp = bestLine.cp;
  if (!cp) return { whiteBarPercentage, label: "0.0" };

  const pEval = Math.abs(cp) / 100;
  let label = pEval.toFixed(1);

  if (label.toString().length > 3) {
    label = pEval.toFixed(0);
  }

  return { whiteBarPercentage, label };
};

export const getIsStalemate = (fen: string): boolean => {
  const game = new Chess(fen);
  return game.isStalemate();
};

export const getWhoIsCheckmated = (fen: string): "w" | "b" | null => {
  const game = new Chess(fen);
  if (!game.isCheckmate()) return null;
  return game.turn();
};

export const uciMoveParams = (
  uciMove: string
): {
  from: Square;
  to: Square;
  promotion?: string | undefined;
} => ({
  from: uciMove.slice(0, 2) as Square,
  to: uciMove.slice(2, 4) as Square,
  promotion: uciMove.slice(4, 5) || undefined,
});

export const isSimplePieceRecapture = (
  fen: string,
  uciMoves: [string, string]
): boolean => {
  const game = new Chess(fen);
  const moves = uciMoves.map((uciMove) => uciMoveParams(uciMove));

  if (moves[0].to !== moves[1].to) return false;

  const piece = game.get(moves[0].to);
  if (piece) return true;

  return false;
};

export const getIsPieceSacrifice = (
  fen: string,
  playedMove: string,
  bestLinePvToPlay: string[],
  /** Mindest-Materialverlust (Bauerneinheiten), damit es als Opfer zählt */
  minMaterialLoss = 1
): boolean => {
  if (!bestLinePvToPlay.length) return false;

  const game = new Chess(fen);
  const whiteToPlay = game.turn() === "w";
  const startingMaterialDifference = getMaterialDifference(fen);

  let moves = [playedMove, ...bestLinePvToPlay];
  if (moves.length % 2 === 1) {
    moves = moves.slice(0, -1);
  }
  let nonCapturingMovesTemp = 1;

  const capturedPieces: { w: PieceSymbol[]; b: PieceSymbol[] } = {
    w: [],
    b: [],
  };
  for (const move of moves) {
    try {
      const fullMove = game.move(uciMoveParams(move));
      if (fullMove.captured) {
        capturedPieces[fullMove.color].push(fullMove.captured);
        nonCapturingMovesTemp = 1;
      } else {
        nonCapturingMovesTemp--;
        if (nonCapturingMovesTemp < 0) break;
      }
    } catch (e) {
      console.error(e);
      return false;
    }
  }

  for (const p of capturedPieces["w"].slice(0)) {
    if (capturedPieces["b"].includes(p)) {
      capturedPieces["b"].splice(capturedPieces["b"].indexOf(p), 1);
      capturedPieces["w"].splice(capturedPieces["w"].indexOf(p), 1);
    }
  }

  if (
    Math.abs(capturedPieces["w"].length - capturedPieces["b"].length) <= 1 &&
    capturedPieces["w"].concat(capturedPieces["b"]).every((p) => p === "p")
  ) {
    return false;
  }

  const endingMaterialDifference = getMaterialDifference(game.fen());

  const materialDiff = endingMaterialDifference - startingMaterialDifference;
  const materialDiffPlayerRelative = whiteToPlay ? materialDiff : -materialDiff;

  return materialDiffPlayerRelative <= -minMaterialLoss;
};

export const getMaterialDifference = (fen: string): number => {
  const game = new Chess(fen);
  const board = game.board().flat();

  return board.reduce((acc, square) => {
    if (!square) return acc;
    const piece = square.type;

    if (square.color === "w") {
      return acc + getPieceValue(piece);
    }

    return acc - getPieceValue(piece);
  }, 0);
};

const getPieceValue = (piece: PieceSymbol): number => {
  switch (piece) {
    case "p":
      return 1;
    case "n":
      return 3;
    case "b":
      return 3;
    case "r":
      return 5;
    case "q":
      return 9;
    default:
      return 0;
  }
};

export const isCheck = (fen: string): boolean => {
  const game = new Chess(fen);
  return game.inCheck();
};

export const getLineEvalLabel = (
  line: Pick<LineEval, "cp" | "mate">
): string => {
  if (line.cp !== undefined) {
    return `${line.cp > 0 ? "+" : ""}${(line.cp / 100).toFixed(2)}`;
  }

  if (line.mate) {
    return `${line.mate > 0 ? "+" : "-"}M${Math.abs(line.mate)}`;
  }

  return "?";
};

export const formatUciPv = (fen: string, uciMoves: string[]): string[] => {
  const castlingRights = fen.split(" ")[2];

  let canWhiteCastleKingSide = castlingRights.includes("K");
  let canWhiteCastleQueenSide = castlingRights.includes("Q");
  let canBlackCastleKingSide = castlingRights.includes("k");
  let canBlackCastleQueenSide = castlingRights.includes("q");

  return uciMoves.map((uci) => {
    if (uci === "e1h1" && canWhiteCastleKingSide) {
      canWhiteCastleKingSide = false;
      return "e1g1";
    }
    if (uci === "e1a1" && canWhiteCastleQueenSide) {
      canWhiteCastleQueenSide = false;
      return "e1c1";
    }

    if (uci === "e8h8" && canBlackCastleKingSide) {
      canBlackCastleKingSide = false;
      return "e8g8";
    }
    if (uci === "e8a8" && canBlackCastleQueenSide) {
      canBlackCastleQueenSide = false;
      return "e8c8";
    }

    return uci;
  });
};

const PIECE_VALUES: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

/**
 * Lässt der Zug eine Figur (ab Leichtfigur) "hängen"? D. h. der Gegner kann sie
 * schlagen und gewinnt dabei Material (ungedeckt oder von billigerer Figur
 * angegriffen). Solche angebotenen Figuren werden auch als Opfer gezählt, wenn
 * die beste Antwort sie gar nicht nimmt.
 */
export const getIsPieceLeftEnPrise = (fen: string, playedMove: string): boolean => {
  try {
    const game = new Chess(fen);
    const me = game.turn();
    // Was hing schon vor dem Zug? (Gegner am Zug gedacht) – das ist kein Opfer
    const hangingBefore = getHangingSquares(flipTurn(fen), me);
    const move = game.move(uciMoveParams(playedMove));
    const gained = move.captured ? PIECE_VALUES[move.captured] : 0;
    // Promotion, Matt oder Königszug -> kein Opfer im eigentlichen Sinn
    if (move.promotion || game.isCheckmate() || move.piece === "k") return false;

    // Nur die gezogene Figur selbst zählt (eine Figur, die durch den Zug ihre
    // Deckung verliert, ist meist ein Versehen und kein Opfer)
    return getHangingSquares(game.fen(), me).some(
      ({ square, value }) =>
        // Abtausch bzw. gerade gleichwertig selbst geschlagen -> kein Opfer
        value > gained && square === move.to && !hangingBefore.some((h) => h.square === move.from)
    );
  } catch {
    return false;
  }
};

/** Seitenwechsel in einer FEN (für "was hängt gerade?"); undefined wenn ungültig */
const flipTurn = (fen: string): string | undefined => {
  const parts = fen.split(" ");
  parts[1] = parts[1] === "w" ? "b" : "w";
  parts[3] = "-";
  const flipped = parts.join(" ");
  try {
    new Chess(flipped);
    return flipped;
  } catch {
    return undefined;
  }
};

/** Figuren (ab Leichtfigur) von `color`, die der Gegner am Zug gewinnbringend schlagen kann */
const getHangingSquares = (
  fen: string | undefined,
  color: "w" | "b"
): { square: Square; value: number }[] => {
  if (!fen) return [];
  const game = new Chess(fen);
  if (game.turn() === color) return [];
  const result: { square: Square; value: number }[] = [];
  for (const reply of game.moves({ verbose: true })) {
    if (!reply.captured || reply.captured === "p") continue;
    if (result.some((r) => r.square === reply.to)) continue;
    const victim = PIECE_VALUES[reply.captured];
    const attacker = PIECE_VALUES[reply.piece];
    let hanging = attacker < victim;
    if (!hanging) {
      // Gleich- oder höherwertiger Angreifer: nur wenn ungedeckt
      game.move(reply);
      hanging = !game.moves({ verbose: true }).some((m) => m.to === reply.to && m.color === color);
      game.undo();
    }
    if (hanging) result.push({ square: reply.to, value: victim });
  }
  return result;
};

/** Piece counts reachable in a real game: at most 8 pawns, 16 pieces, extra pieces only from missing pawns */
const hasPlausibleMaterial = (placement: string): boolean =>
  (["w", "b"] as const).every((c) => {
    const n = (ch: string) => placement.split(c === "w" ? ch.toUpperCase() : ch).length - 1;
    const [p, q, r, b, kn] = [n("p"), n("q"), n("r"), n("b"), n("n")];
    const extra = Math.max(0, q - 1) + Math.max(0, r - 2) + Math.max(0, b - 2) + Math.max(0, kn - 2);
    return p <= 8 && p + q + r + b + kn + 1 <= 16 && p + extra <= 8;
  });

/** Every castling flag needs the king and that rook on their home squares (chess.js would otherwise offer castling) */
const castlingMatches = (placement: string, flags = "-"): boolean => {
  const rows = placement.split("/").map((r) => r.replace(/\d/g, (d) => ".".repeat(Number(d))));
  const at = (sq: string) => rows[8 - Number(sq[1])]?.[sq.charCodeAt(0) - 97];
  const need: Record<string, [string, string][]> = {
    K: [["e1", "K"], ["h1", "R"]],
    Q: [["e1", "K"], ["a1", "R"]],
    k: [["e8", "k"], ["h8", "r"]],
    q: [["e8", "k"], ["a8", "r"]],
  };
  return [...flags].every((f) => f === "-" || need[f]?.every(([sq, p]) => at(sq) === p));
};

/** Gültige, tatsächlich erreichbare Grundform: validateFen deckt Syntax, Könige, Bauern auf Rand ab; hier kommt "Gegner steht im Schach" dazu */
export const isLegalPosition = (fen: string): boolean => {
  try {
    if (!validateFen(fen).ok) return false;
    const t = fen.trim().split(/\s+/);
    if (!hasPlausibleMaterial(t[0]) || !castlingMatches(t[0], t[2])) return false;
    t[1] = t[1] === "w" ? "b" : "w";
    t[3] = "-";
    return !new Chess(t.join(" ")).isCheck();
  } catch {
    return false;
  }
};

/** Does the game's first move belong to Black (game set up from a FEN with Black to move)? */
export const startsWithBlack = (game: Chess): boolean =>
  game.history({ verbose: true })[0]?.color === "b";

/** Same for a PGN text: its [FEN] header has Black to move (no game object needed) */
export const pgnStartsWithBlack = (pgn: string): boolean => /\[FEN "\S+ b /.test(pgn);
