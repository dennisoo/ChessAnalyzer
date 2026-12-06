import { memo, useEffect, useMemo, useRef, useState } from "react";
import { Box, Skeleton } from "@mui/material";
import { useAtomValue } from "jotai";
import { getPieceImageUrl } from "@/constants";
import { BOARD_COLORS, boardColorAtom, pieceSetAtom } from "./states";

interface Props {
  fen: string;
  size: number;
  orientation?: "white" | "black";
  lastMove?: [string, string];
  /** Squares to ring (teaching diagrams) */
  marks?: string[];
  /** Arrows from -> to (teaching diagrams) */
  arrows?: [string, string][];
}

interface Piece {
  code: string;
  file: number; // 0..7 (a..h)
  rank: number; // 0..7 (rank 1..8)
}

/** Liest das Figurenplatzierungsfeld einer FEN; ungueltig/leer -> leeres Brett, wirft nie. */
export function parseFenPlacement(fen: string): Piece[] {
  const pieces: Piece[] = [];
  const rows = (fen ?? "").split(" ")[0].split("/");
  if (rows.length !== 8) return pieces;
  rows.forEach((row, i) => {
    let file = 0;
    for (const ch of row) {
      if (ch >= "1" && ch <= "8") file += Number(ch);
      else if (file < 8 && /[pnbrqkPNBRQK]/.test(ch)) {
        const white = ch === ch.toUpperCase();
        pieces.push({ code: (white ? "w" : "b") + ch.toUpperCase(), file, rank: 7 - i });
        file++;
      } else return;
    }
  });
  return pieces;
}

// Mini self-check (laeuft einmal im Dev-Modus)
if (process.env.NODE_ENV !== "production") {
  const start = parseFenPlacement("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w - - 0 1");
  console.assert(start.length === 32, "parseFenPlacement: start position");
  console.assert(
    start.some((p) => p.code === "wK" && p.file === 4 && p.rank === 0),
    "parseFenPlacement: white king on e1"
  );
  console.assert(parseFenPlacement("garbage").length === 0, "parseFenPlacement: invalid");
}

const HIGHLIGHT = "rgba(255,235,59,0.45)";
const sqCoords = (sq: string) => {
  const file = sq.charCodeAt(0) - 97;
  const rank = Number(sq[1]) - 1;
  return file >= 0 && file < 8 && rank >= 0 && rank < 8 ? { file, rank } : null;
};

/** Kleine statische Brettvorschau (SVG), rendert erst wenn sichtbar */
function MiniBoard({ fen, size, orientation = "white", lastMove, marks, arrows }: Props) {
  const pieceSet = useAtomValue(pieceSetAtom);
  const boardColors = BOARD_COLORS[useAtomValue(boardColorAtom)] ?? BOARD_COLORS.green;
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "200px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [visible]);

  const flip = orientation === "black";
  const px = (file: number) => (flip ? 7 - file : file);
  const py = (rank: number) => (flip ? rank : 7 - rank);
  const lm0 = lastMove?.[0];
  const lm1 = lastMove?.[1];

  const squares = useMemo(() => {
    const out = [];
    for (let r = 0; r < 8; r++)
      for (let f = 0; f < 8; f++) {
        const x = px(f);
        const y = py(r);
        out.push(
          <rect
            key={`${f}${r}`}
            x={x}
            y={y}
            width={1}
            height={1}
            fill={(f + r) % 2 === 0 ? boardColors.dark : boardColors.light}
          />
        );
      }
    for (const sq of [lm0, lm1]) {
      const c = sq ? sqCoords(sq) : null;
      if (c)
        out.push(
          <rect key={`h${sq}`} x={px(c.file)} y={py(c.rank)} width={1} height={1} fill={HIGHLIGHT} />
        );
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orientation, lm0, lm1, boardColors]);

  const pieces = useMemo(
    () =>
      parseFenPlacement(fen).map((p) => (
        <image
          key={`${p.file}${p.rank}`}
          href={getPieceImageUrl(pieceSet, p.code)}
          x={px(p.file)}
          y={py(p.rank)}
          width={1}
          height={1}
        />
      )),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fen, orientation, pieceSet]
  );

  return (
    <Box
      ref={ref}
      width={size}
      height={size}
      borderRadius="6px"
      overflow="hidden"
      lineHeight={0}
      sx={{
        boxShadow: "0 4px 0 0 var(--ca-shadow)",
        pointerEvents: "none",
      }}
    >
      {visible ? (
        <svg viewBox="0 0 8 8" width={size} height={size} shapeRendering="crispEdges">
          {squares}
          {pieces}
          {(marks?.length || arrows?.length) && (
            <g shapeRendering="geometricPrecision">
              {marks?.map((sq) => {
                const c = sqCoords(sq);
                return c ? <circle key={`m${sq}`} cx={px(c.file) + 0.5} cy={py(c.rank) + 0.5} r={0.44} fill="none" stroke="#2f7de1" strokeWidth={0.08} /> : null;
              })}
              {arrows?.map(([a, b]) => {
                const s0 = sqCoords(a);
                const s1 = sqCoords(b);
                if (!s0 || !s1) return null;
                const x0 = px(s0.file) + 0.5, y0 = py(s0.rank) + 0.5, x1 = px(s1.file) + 0.5, y1 = py(s1.rank) + 0.5;
                const len = Math.hypot(x1 - x0, y1 - y0) || 1;
                const ux = (x1 - x0) / len, uy = (y1 - y0) / len;
                const hx = x1 - ux * 0.38, hy = y1 - uy * 0.38; // arrow head base
                return (
                  <g key={`a${a}${b}`} opacity={0.85}>
                    <line x1={x0} y1={y0} x2={hx} y2={hy} stroke="#f08c00" strokeWidth={0.16} strokeLinecap="round" />
                    <polygon points={`${x1},${y1} ${hx - uy * 0.22},${hy + ux * 0.22} ${hx + uy * 0.22},${hy - ux * 0.22}`} fill="#f08c00" />
                  </g>
                );
              })}
            </g>
          )}
        </svg>
      ) : (
        <Skeleton variant="rounded" width={size} height={size} />
      )}
    </Box>
  );
}

export default memo(MiniBoard);
