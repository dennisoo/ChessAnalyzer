import { keyframes } from "@emotion/react";
import { Box } from "@mui/material";
import type { CoachMood } from "./coachFace";

// Eigener Anime-Coach "Mira" (Originalfigur): lavendelfarbene Haare,
// violette Augen, Stern-Haarspange, weißer Hoodie.

const blink = keyframes`
  0%, 93%, 100% { transform: scaleY(1); }
  96% { transform: scaleY(0.08); }
`;
const twinkle = keyframes`
  0%, 100% { opacity: 0; transform: scale(0.4) rotate(0deg); }
  50% { opacity: 1; transform: scale(1) rotate(25deg); }
`;
const drop = keyframes`
  0% { opacity: 0; transform: translateY(-3px); }
  30% { opacity: 1; }
  100% { opacity: 0; transform: translateY(7px); }
`;

const SKIN = "#fde3d3";
const SKIN_SHADE = "#f2c4ae";
const HAIR = "#b7a3ea";
const HAIR_DARK = "#8f78d4";
const HAIR_LIGHT = "#d8ccf7";
const IRIS = "#7a58d6";
const IRIS_DARK = "#3d2a80";
const INK = "#3a2a48";
const HOODIE = "#f6f4ff";
const HOODIE_SHADE = "#d9d4f0";

const noMotion = { "@media (prefers-reduced-motion: reduce)": { animation: "none" } };

function CoachEye({ cx, mood, side }: { cx: number; mood: CoachMood; side: "l" | "r" }) {
  const cy = 52;
  const outer = side === "l" ? -1 : 1;

  // Lachend geschlossene Augen
  if (mood === "happy") {
    return (
      <g>
        <path d={`M ${cx - 6} ${cy + 1} Q ${cx} ${cy - 6} ${cx + 6} ${cy + 1}`} stroke={INK} strokeWidth={2.4} fill="none" strokeLinecap="round" />
        <path d={`M ${cx + outer * 6} ${cy + 1} l ${outer * 2} -1.5`} stroke={INK} strokeWidth={1.6} strokeLinecap="round" />
      </g>
    );
  }

  const irisRx = 4.6;
  const irisRy = mood === "shocked" ? 4.2 : 5.6;
  const pupilR = mood === "shocked" ? 1.2 : 2.2;
  const lidY = mood === "skeptical" ? cy - 1.5 : cy - 4.5;

  return (
    <Box
      component="g"
      sx={{
        transformBox: "fill-box",
        transformOrigin: "center",
        animation: mood === "neutral" || mood === "hello" || mood === "worried" ? `${blink} 4.6s infinite` : undefined,
        ...noMotion,
      }}
    >
      {/* Augenweiß */}
      <ellipse cx={cx} cy={cy + 1} rx={5.6} ry={mood === "amazed" || mood === "shocked" ? 6.4 : 5.8} fill="#fff" />
      {/* Iris + Pupille */}
      <ellipse cx={cx} cy={cy + 1.3} rx={irisRx} ry={irisRy} fill={IRIS} />
      <ellipse cx={cx} cy={cy + 2.6} rx={irisRx * 0.8} ry={irisRy * 0.45} fill="#a68cf0" opacity={0.7} />
      <ellipse cx={cx} cy={cy + 1} rx={pupilR} ry={pupilR * 1.25} fill={IRIS_DARK} />
      {/* Glanzlichter */}
      <circle cx={cx + 1.8} cy={cy - 1.6} r={mood === "amazed" ? 2.1 : 1.6} fill="#fff" />
      <circle cx={cx - 1.9} cy={cy + 3.4} r={0.85} fill="#fff" />
      {mood === "amazed" && (
        <path d={`M ${cx - 1} ${cy + 0.2} l 0.6 -1.6 l 0.6 1.6 l 1.6 0.6 l -1.6 0.6 l -0.6 1.6 l -0.6 -1.6 l -1.6 -0.6 Z`} fill="#fff" />
      )}
      {mood === "worried" && <ellipse cx={cx} cy={cy + 6.2} rx={4} ry={1.1} fill="#bfe6ff" opacity={0.9} />}
      {/* Oberlid / Wimpern */}
      <path
        d={`M ${cx - 6.4} ${lidY + 2} Q ${cx} ${lidY - 3.5} ${cx + 6.4} ${lidY + 2}`}
        stroke={INK}
        strokeWidth={2.4}
        fill={mood === "skeptical" ? SKIN : "none"}
        strokeLinecap="round"
      />
      <path d={`M ${cx + outer * 6.2} ${lidY + 1.8} l ${outer * 2.2} -1.2`} stroke={INK} strokeWidth={1.6} strokeLinecap="round" />
    </Box>
  );
}

const BROWS: Record<CoachMood, [number, number]> = {
  // [innen-y, außen-y]
  hello: [42, 41.5],
  amazed: [39, 39.5],
  happy: [42, 41.5],
  neutral: [42.5, 42.5],
  skeptical: [43, 43],
  worried: [40, 44],
  shocked: [38.5, 40],
};

function AnimeMouth({ mood }: { mood: CoachMood }) {
  switch (mood) {
    case "hello":
      return <path d="M 46 66 Q 50 69.5 54 66" stroke={INK} strokeWidth={1.8} fill="none" strokeLinecap="round" />;
    case "happy":
      return (
        <g>
          <path d="M 44.5 65 Q 50 73 55.5 65 Z" fill="#d9566b" stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />
          <path d="M 47 68.6 Q 50 70.6 53 68.6" fill="#f59aa6" />
        </g>
      );
    case "amazed":
      return <ellipse cx={50} cy={67} rx={2.6} ry={3.2} fill="#d9566b" stroke={INK} strokeWidth={1.3} />;
    case "shocked":
      return <path d="M 45.5 69.5 L 50 63.5 L 54.5 69.5 Z" fill="#d9566b" stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />;
    case "worried":
      return <path d="M 45.5 68 Q 47.75 65.6 50 67.6 Q 52.25 65.6 54.5 68" stroke={INK} strokeWidth={1.7} fill="none" strokeLinecap="round" />;
    case "skeptical":
      return <path d="M 46 67 L 53.5 65.8" stroke={INK} strokeWidth={1.8} strokeLinecap="round" />;
    default:
      return <path d="M 46.5 66 Q 50 68.2 53.5 66" stroke={INK} strokeWidth={1.7} fill="none" strokeLinecap="round" />;
  }
}

/** Anime-Coach mit Gesichtsausdruck */
export default function AnimeCoachFace({ mood, size = 64 }: { mood: CoachMood; size?: number }) {
  const [browIn, browOut] = BROWS[mood];
  const blush = mood !== "shocked" && mood !== "skeptical";

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={`Coach Mira (${mood})`}>
      {/* Haare hinten */}
      <path d="M 22 44 Q 17 78 24 100 L 76 100 Q 83 78 78 44 Q 77 13 50 13 Q 23 13 22 44 Z" fill={HAIR_DARK} />

      {/* Hoodie */}
      <path d="M 16 100 Q 20 83 37 79 L 63 79 Q 80 83 84 100 Z" fill={HOODIE} />
      <path d="M 37 79 Q 50 88 63 79 Q 58 84 50 85 Q 42 84 37 79 Z" fill={HOODIE_SHADE} />
      <path d="M 45 84 L 44 95 M 55 84 L 56 95" stroke={HAIR_DARK} strokeWidth={1.4} strokeLinecap="round" />
      <circle cx={44} cy={96} r={1.3} fill={HAIR_DARK} />
      <circle cx={56} cy={96} r={1.3} fill={HAIR_DARK} />

      {/* Hals */}
      <path d="M 45 70 L 45 80 Q 50 82 55 80 L 55 70 Z" fill={SKIN_SHADE} />

      {/* Gesicht */}
      <path d="M 28 42 Q 28 66 50 76 Q 72 66 72 42 Q 72 22 50 22 Q 28 22 28 42 Z" fill={SKIN} />

      {/* Seitensträhnen */}
      <path d="M 28 38 Q 23 60 27 80 Q 31 66 32 46 Z" fill={HAIR} />
      <path d="M 72 38 Q 77 60 73 80 Q 69 66 68 46 Z" fill={HAIR} />

      {/* Pony */}
      <path
        d="M 26 46 Q 24 16 50 15 Q 76 16 74 46 Q 70 35 64 31 L 62 42 Q 58 31 51 30 L 48 41 Q 45 31 39 31 L 37 43 Q 32 36 26 46 Z"
        fill={HAIR}
      />
      <path d="M 36 22 Q 46 17 58 20" stroke={HAIR_LIGHT} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.9} />

      {/* Stern-Haarspange */}
      <path d="M 66 24 l 1.8 3.8 l 4.2 0.5 l -3.1 2.9 l 0.8 4.1 l -3.7 -2 l -3.7 2 l 0.8 -4.1 l -3.1 -2.9 l 4.2 -0.5 Z" fill="#f7c631" stroke="#d9a514" strokeWidth={0.8} />

      {/* Wangen */}
      {blush && (
        <g opacity={mood === "happy" || mood === "amazed" ? 0.6 : 0.35}>
          <ellipse cx={36} cy={61} rx={4.5} ry={2.4} fill="#ff9fb0" />
          <ellipse cx={64} cy={61} rx={4.5} ry={2.4} fill="#ff9fb0" />
        </g>
      )}

      {/* Augenbrauen */}
      <path d={`M 35 ${browOut} Q 39.5 ${Math.min(browIn, browOut) - 1.5} 45 ${browIn}`} stroke={HAIR_DARK} strokeWidth={1.8} fill="none" strokeLinecap="round" />
      <path d={`M 55 ${mood === "skeptical" ? 39 : browIn} Q 60.5 ${(mood === "skeptical" ? 37 : Math.min(browIn, browOut)) - 1.5} 65 ${mood === "skeptical" ? 40 : browOut}`} stroke={HAIR_DARK} strokeWidth={1.8} fill="none" strokeLinecap="round" />

      <CoachEye cx={40.5} mood={mood} side="l" />
      <CoachEye cx={59.5} mood={mood} side="r" />

      {/* Nase */}
      <path d="M 50 59.5 l -0.8 1.6" stroke={SKIN_SHADE} strokeWidth={1.4} strokeLinecap="round" />

      <AnimeMouth mood={mood} />

      {/* Extras je Stimmung */}
      {mood === "amazed" &&
        [
          [15, 30, 0],
          [86, 40, 0.4],
          [84, 16, 0.8],
        ].map(([x, y, delay]) => (
          <Box
            key={`${x}-${y}`}
            component="path"
            d={`M ${x} ${y - 6} L ${x + 1.6} ${y - 1.6} L ${x + 6} ${y} L ${x + 1.6} ${y + 1.6} L ${x} ${y + 6} L ${x - 1.6} ${y + 1.6} L ${x - 6} ${y} L ${x - 1.6} ${y - 1.6} Z`}
            fill="#ffe27a"
            sx={{ transformBox: "fill-box", transformOrigin: "center", animation: `${twinkle} 1.4s ease-in-out ${delay}s infinite`, ...noMotion }}
          />
        ))}
      {mood === "happy" && (
        <path d="M 80 30 q 3 -4 6 0 q 3 4 -3 8 q -6 -4 -3 -8 Z" fill="#ff7c96" opacity={0.9} />
      )}
      {(mood === "worried" || mood === "shocked") && (
        <Box
          component="path"
          d="M 73 33 Q 78 41 73 44 Q 68 41 73 33 Z"
          fill="#8fd3ff"
          sx={{ animation: `${drop} 1.6s ease-in infinite`, ...noMotion }}
        />
      )}
      {mood === "shocked" && (
        // Anime-"Schock"-Linien auf der Stirn
        <g stroke="#7f8fd9" strokeWidth={1.3} strokeLinecap="round" opacity={0.85}>
          <path d="M 42 33 L 42 38" />
          <path d="M 47 32 L 47 38" />
          <path d="M 52 32 L 52 38" />
          <path d="M 57 33 L 57 38" />
        </g>
      )}
      {mood === "skeptical" && (
        <text x={79} y={30} fontSize={17} fontWeight={800} fill="#f7c631" fontFamily="sans-serif">?</text>
      )}
    </svg>
  );
}
