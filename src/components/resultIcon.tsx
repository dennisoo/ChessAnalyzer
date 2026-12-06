export type ResultOutcome = "win" | "loss" | "draw";

const BG: Record<ResultOutcome, string> = {
  win: "#81b64c",
  loss: "#e02828",
  draw: "#9e9e9e",
};

// Symbole als Rechtecke in viewBox 20x20, exakt um (10,10) zentriert
const GLYPH: Record<ResultOutcome, { x: number; y: number; w: number; h: number }[]> = {
  win: [
    { x: 4.5, y: 8.5, w: 11, h: 3 },
    { x: 8.5, y: 4.5, w: 3, h: 11 },
  ],
  loss: [{ x: 4.5, y: 8.5, w: 11, h: 3 }],
  draw: [
    { x: 5, y: 6.5, w: 10, h: 2.6 },
    { x: 5, y: 10.9, w: 10, h: 2.6 },
  ],
};

/** Farbiges Quadrat mit Symbol: grün + (Sieg), rot − (Niederlage), grau = (Remis) */
export default function ResultIcon({
  result,
  size = 16,
}: {
  result: ResultOutcome;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      style={{ display: "block", flexShrink: 0 }}
      aria-hidden
    >
      <rect width={20} height={20} rx={4} fill={BG[result]} />
      {GLYPH[result].map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} fill="#fff" />
      ))}
    </svg>
  );
}
