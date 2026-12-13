import { getMaterialDifference } from "@/lib/chess";
import { Color } from "@/types/enums";
import { Box, Stack, Typography } from "@mui/material";
import { useMemo } from "react";

export interface Props {
  fen: string;
  color: Color;
}

// Sprite (eigenes SVG, Layout wie zuvor; 1rem = 10px): Gruppen geschlagener Figuren.
// Schlüssel: "<farbe der geschlagenen Figur>-<anzahl>-<figur>"
// Werte: [breite, höhe, x, y] in px
const SPRITE: Record<string, [number, number, number, number]> = {
  "b-1-p": [13, 17, 0, -594], "w-1-p": [13, 17, -360, -594],
  "b-2-p": [20, 17, 0, -569], "w-2-p": [20, 17, -360, -569],
  "b-3-p": [27, 17, 0, -544], "w-3-p": [27, 17, -360, -544],
  "b-4-p": [34, 17, 0, -519], "w-4-p": [34, 17, -360, -519],
  "b-5-p": [41, 17, 0, -494], "w-5-p": [41, 17, -360, -494],
  "b-6-p": [48, 17, 0, -469], "w-6-p": [48, 17, -360, -469],
  "b-7-p": [55, 17, 0, -444], "w-7-p": [55, 17, -360, -444],
  "b-8-p": [62, 17, 0, -419], "w-8-p": [62, 17, -360, -419],
  "b-1-b": [15, 18, -67, -443], "w-1-b": [15, 18, -427, -443],
  "b-2-b": [23, 19, -67, -417], "w-2-b": [23, 19, -427, -417],
  "b-1-n": [16, 19, -95, -442], "w-1-n": [16, 19, -454, -442],
  "b-2-n": [23, 19, -95, -417], "w-2-n": [23, 19, -454, -417],
  "b-1-r": [15, 17, -120, -444], "w-1-r": [15, 17, -480, -444],
  "b-2-r": [23, 17, -120, -419], "w-2-r": [23, 17, -480, -419],
  "b-1-q": [18, 19, -145, -417], "w-1-q": [18, 19, -504, -417],
};

const START_COUNTS: Record<string, number> = { p: 8, b: 2, n: 2, r: 2, q: 1 };
const ORDER = ["p", "b", "n", "r", "q"];

/** Geschlagene Figuren gruppiert mit Materialvorteil */
export default function CapturedPieces({ fen, color }: Props) {
  // Neben Weiß stehen die geschlagenen schwarzen Figuren und umgekehrt
  const capturedColor = color === Color.White ? "b" : "w";

  const groups = useMemo(() => {
    const placement = fen.split(" ")[0];
    const count = (piece: string) => {
      const symbol = capturedColor === "w" ? piece.toUpperCase() : piece;
      return placement.split("").filter((c) => c === symbol).length;
    };
    // Pieces beyond the start count are promoted pawns: those pawns are gone but not captured
    const promoted = ORDER.slice(1).reduce((s, piece) => s + Math.max(count(piece) - START_COUNTS[piece], 0), 0);
    return ORDER.flatMap((piece) => {
      const missing = START_COUNTS[piece] - count(piece) - (piece === "p" ? promoted : 0);
      const captured = Math.min(Math.max(missing, 0), START_COUNTS[piece]);
      return captured > 0 ? [`${capturedColor}-${captured}-${piece}`] : [];
    });
  }, [fen, capturedColor]);

  const materialDiff = useMemo(() => {
    const diff = getMaterialDifference(fen);
    return color === Color.White ? diff : -diff;
  }, [fen, color]);

  return (
    <Stack direction="row" alignItems="flex-end" gap="3px" minHeight={19}>
      {groups.map((key) => {
        const sprite = SPRITE[key];
        if (!sprite) return null;
        const [w, h, x, y] = sprite;
        return (
          <Box
            key={key}
            sx={{
              width: w,
              height: h,
              flexShrink: 0,
              // Dunkles Theme: Sprite-Variante, deren schwarze Figuren einen hellgrauen Vektor-Umriss haben
              backgroundImage: (t) =>
                t.palette.mode === "dark"
                  ? "url(/icons/captured-pieces-dark.svg)"
                  : "url(/icons/captured-pieces.svg)",
              backgroundRepeat: "no-repeat",
              backgroundSize: "683px 611px",
              backgroundPosition: `${x}px ${y}px`,
            }}
          />
        );
      })}

      {materialDiff > 0 && (
        <Typography fontSize="0.8rem" fontWeight={600} lineHeight="17px" ml="2px" sx={{ opacity: 0.6 }}>
          +{materialDiff}
        </Typography>
      )}
    </Stack>
  );
}
