import { memo } from "react";
import tinycolor from "tinycolor2";

export type OverlayArrow = [from: string, to: string, color?: string];

const SHAFT = 0.1; // halbe Schaftbreite (Feldeinheiten) -> 0.2 Feldbreiten
const HEAD_W = 0.225; // halbe Kopfbreite -> 0.45
const HEAD_L = 0.42;
const START_GAP = 0.12;

const center = (sq: string, flipped: boolean): [number, number] => {
  const f = sq.charCodeAt(0) - 97;
  const r = Number(sq[1]);
  return [(flipped ? 7 - f : f) + 0.5, (flipped ? r - 1 : 8 - r) + 0.5];
};

/** Pfeil als EIN Polygon (Schaft + Kopf), Springerzüge als L-Form */
export function arrowPoints(from: string, to: string, flipped: boolean): string {
  const [ax, ay] = center(from, flipped);
  const [bx, by] = center(to, flipped);
  const dx = bx - ax;
  const dy = by - ay;
  const knight = Math.abs(dx * dy) === 2;
  const pts: [number, number][] = [];
  if (!knight) {
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
    const sx = ax + ux * START_GAP, sy = ay + uy * START_GAP;
    const hx = bx - ux * HEAD_L, hy = by - uy * HEAD_L;
    pts.push(
      [sx + nx * SHAFT, sy + ny * SHAFT], [hx + nx * SHAFT, hy + ny * SHAFT],
      [hx + nx * HEAD_W, hy + ny * HEAD_W], [bx, by],
      [hx - nx * HEAD_W, hy - ny * HEAD_W], [hx - nx * SHAFT, hy - ny * SHAFT],
      [sx - nx * SHAFT, sy - ny * SHAFT]
    );
  } else {
    // lange Strecke zuerst, dann kurze (mit Kopf)
    const long = Math.abs(dx) === 2;
    const cx = long ? bx : ax, cy = long ? ay : by;
    const u1x = Math.sign(cx - ax), u1y = Math.sign(cy - ay); // Richtung Strecke 1
    const u2x = Math.sign(bx - cx), u2y = Math.sign(by - cy); // Richtung Strecke 2
    const n1x = -u1y, n1y = u1x, n2x = -u2y, n2y = u2x;
    const sx = ax + u1x * START_GAP, sy = ay + u1y * START_GAP;
    const hx = bx - u2x * HEAD_L, hy = by - u2y * HEAD_L;
    const kx = (n1x + n2x) * SHAFT, ky = (n1y + n2y) * SHAFT;
    pts.push(
      [sx + n1x * SHAFT, sy + n1y * SHAFT], [cx + kx, cy + ky],
      [hx + n2x * SHAFT, hy + n2y * SHAFT], [hx + n2x * HEAD_W, hy + n2y * HEAD_W],
      [bx, by],
      [hx - n2x * HEAD_W, hy - n2y * HEAD_W], [hx - n2x * SHAFT, hy - n2y * SHAFT],
      [cx - kx, cy - ky], [sx - n1x * SHAFT, sy - n1y * SHAFT]
    );
  }
  return pts.map(([x, y]) => `${x.toFixed(3)},${y.toFixed(3)}`).join(" ");
}

/** Liegt außerhalb des (hue-gefilterten) Bretts -> Farben unverändert übergeben. */
function ArrowOverlay({ arrows, flipped }: { arrows: OverlayArrow[]; flipped: boolean }) {
  if (!arrows.length) return null;
  return (
    <svg
      viewBox="0 0 8 8"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 3 }}
    >
      {arrows.map(([from, to, color = "#ffaa00"], i) => {
        const c = tinycolor(color);
        const a = c.getAlpha();
        return (
          <polygon
            key={`${from}${to}${i}`}
            points={arrowPoints(from, to, flipped)}
            fill={c.toHexString()}
            fillOpacity={a < 1 ? Math.max(a, 0.85) : 0.9} // hoch genug, dass hell/dunkle Felder den Pfeil nicht zweifarbig wirken lassen
          />
        );
      })}
    </svg>
  );
}

export default memo(ArrowOverlay);
