import { keyframes } from "@emotion/react";
import { Box } from "@mui/material";
import { MoveClassification } from "@/types/enums";

/** Stimmungen des Cartoon-Coaches (eigene Zeichnung) */
export type CoachMood =
  | "hello"
  | "amazed"
  | "happy"
  | "neutral"
  | "skeptical"
  | "worried"
  | "shocked";

export const getCoachMood = (
  c?: MoveClassification,
  hasMove = true,
  byOpponent = false
): CoachMood => {
  if (!hasMove) return "hello";
  // Gegner patzt: Coach freut sich für den Nutzer
  if (
    byOpponent &&
    (c === MoveClassification.Blunder ||
      c === MoveClassification.Mistake ||
      c === MoveClassification.Miss ||
      c === MoveClassification.Inaccuracy)
  ) {
    return c === MoveClassification.Blunder ? "amazed" : "happy";
  }
  switch (c) {
    case MoveClassification.Brilliant:
    case MoveClassification.Great:
      return "amazed";
    case MoveClassification.Best:
    case MoveClassification.Excellent:
      return "happy";
    case MoveClassification.Inaccuracy:
      return "skeptical";
    case MoveClassification.Mistake:
    case MoveClassification.Miss:
      return "worried";
    case MoveClassification.Blunder:
      return "shocked";
    default:
      return "neutral";
  }
};

// Blinzeln (nur bei offenen Augen)
const blink = keyframes`
  0%, 92%, 100% { transform: scaleY(1); }
  95% { transform: scaleY(0.1); }
`;
const sparkle = keyframes`
  0%, 100% { opacity: 0; transform: scale(0.4) rotate(0deg); }
  50% { opacity: 1; transform: scale(1) rotate(20deg); }
`;
const drip = keyframes`
  0% { opacity: 0; transform: translateY(-4px); }
  30% { opacity: 1; }
  100% { opacity: 0; transform: translateY(6px); }
`;

const SKIN = "#f3c9a2";
const SKIN_SHADE = "#e3ac84";
const HAIR = "#4a3226";
const INK = "#2b2522";
const SHIRT = "#81b64c";
const SHIRT_DARK = "#5d8c34";

/** Augen je Stimmung (Koordinaten relativ zur Augenmitte) */
function Eye({ cx, mood }: { cx: number; mood: CoachMood }) {
  const cy = 50;
  if (mood === "happy") {
    // geschlossene, lachende Augen ^ ^
    return (
      <path
        d={`M ${cx - 5} ${cy + 1.5} Q ${cx} ${cy - 5} ${cx + 5} ${cy + 1.5}`}
        stroke={INK}
        strokeWidth={2.6}
        fill="none"
        strokeLinecap="round"
      />
    );
  }
  if (mood === "amazed" || mood === "shocked") {
    const pupil = mood === "shocked" ? 1.8 : 3.2;
    return (
      <g>
        <circle cx={cx} cy={cy} r={5.6} fill="#fff" stroke={INK} strokeWidth={1.4} />
        <circle cx={cx} cy={cy + 0.5} r={pupil} fill={INK} />
        {mood === "amazed" && <circle cx={cx + 1.4} cy={cy - 1.2} r={1.1} fill="#fff" />}
      </g>
    );
  }
  // neutral / skeptisch / besorgt: ovale Augen, die blinzeln
  return (
    <Box
      component="g"
      sx={{
        transformBox: "fill-box",
        transformOrigin: "center",
        animation: `${blink} 4.2s infinite`,
        "@media (prefers-reduced-motion: reduce)": { animation: "none" },
      }}
    >
      <ellipse cx={cx} cy={cy} rx={3.1} ry={mood === "skeptical" && cx > 50 ? 2.4 : 4} fill={INK} />
      <circle cx={cx + 1} cy={cy - 1.4} r={0.9} fill="#fff" />
    </Box>
  );
}

/** Augenbrauen: [links, rechts] als (innen-y, außen-y) */
const BROWS: Record<CoachMood, [[number, number], [number, number]]> = {
  hello: [[40, 39], [40, 39]],
  amazed: [[36, 37], [36, 37]],
  happy: [[40, 39.5], [40, 39.5]],
  neutral: [[41, 41], [41, 41]],
  skeptical: [[42, 42], [36, 39]],
  worried: [[38, 43], [38, 43]],
  shocked: [[35, 37], [35, 37]],
};

function Mouth({ mood }: { mood: CoachMood }) {
  switch (mood) {
    case "hello":
    case "happy":
      // breites Lachen mit Zähnen
      return (
        <g>
          <path d="M 39 64 Q 50 77 61 64 Z" fill="#7a2e2a" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
          <path d="M 41 64.4 L 59 64.4 L 58 67 Q 50 68.5 42 67 Z" fill="#fff" />
        </g>
      );
    case "amazed":
      return <ellipse cx={50} cy={67} rx={6} ry={7} fill="#7a2e2a" stroke={INK} strokeWidth={1.6} />;
    case "shocked":
      return (
        <g>
          <path d="M 41 72 Q 50 58 59 72 Q 50 75 41 72 Z" fill="#7a2e2a" stroke={INK} strokeWidth={1.6} />
          <path d="M 44 70.5 Q 50 67 56 70.5" stroke="#fff" strokeWidth={1.6} fill="none" />
        </g>
      );
    case "worried":
      return <path d="M 42 69 Q 50 63 58 69" stroke={INK} strokeWidth={2.6} fill="none" strokeLinecap="round" />;
    case "skeptical":
      return <path d="M 43 67 L 56 65" stroke={INK} strokeWidth={2.6} fill="none" strokeLinecap="round" />;
    default:
      return <path d="M 42 65 Q 50 70.5 58 65" stroke={INK} strokeWidth={2.6} fill="none" strokeLinecap="round" />;
  }
}

/** Gezeichneter Coach mit Gesichtsausdruck */
export default function CoachFace({ mood, size = 64 }: { mood: CoachMood; size?: number }) {
  const [browL, browR] = BROWS[mood];
  const blush = mood === "happy" || mood === "amazed" || mood === "hello";

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={`Coach (${mood})`}>
      {/* Oberkörper: grünes Polo-Shirt */}
      <path d="M 14 100 Q 16 80 34 76 L 66 76 Q 84 80 86 100 Z" fill={SHIRT} />
      <path d="M 42 76 L 50 88 L 58 76 Z" fill={SHIRT_DARK} />
      <path d="M 44 76 L 50 84 L 56 76" fill={SKIN} />
      {/* Hals */}
      <rect x={44} y={68} width={12} height={10} rx={3} fill={SKIN_SHADE} />

      {/* Ohren */}
      <ellipse cx={25} cy={53} rx={5} ry={7} fill={SKIN_SHADE} />
      <ellipse cx={75} cy={53} rx={5} ry={7} fill={SKIN_SHADE} />

      {/* Kopf */}
      <ellipse cx={50} cy={52} rx={25} ry={27} fill={SKIN} />

      {/* Haare */}
      <path
        d="M 25 48 Q 22 22 46 21 Q 66 18 74 34 Q 77 41 75 48 Q 70 33 56 33 Q 44 37 33 32 Q 28 38 25 48 Z"
        fill={HAIR}
      />

      {/* Wangen */}
      {blush && (
        <g opacity={0.45}>
          <ellipse cx={34} cy={61} rx={5} ry={3} fill="#f08b7a" />
          <ellipse cx={66} cy={61} rx={5} ry={3} fill="#f08b7a" />
        </g>
      )}

      {/* Augenbrauen */}
      <path d={`M 34 ${browL[1]} L 45 ${browL[0]}`} stroke={HAIR} strokeWidth={3} strokeLinecap="round" />
      <path d={`M 55 ${browR[0]} L 66 ${browR[1]}`} stroke={HAIR} strokeWidth={3} strokeLinecap="round" />

      {/* Augen */}
      <Eye cx={40} mood={mood} />
      <Eye cx={60} mood={mood} />

      {/* Nase */}
      <path d="M 50 53 Q 47.5 59 50.5 60" stroke={SKIN_SHADE} strokeWidth={2} fill="none" strokeLinecap="round" />

      <Mouth mood={mood} />

      {/* Extras */}
      {mood === "amazed" &&
        [
          [14, 26, 0],
          [86, 22, 0.35],
          [88, 48, 0.7],
        ].map(([x, y, delay]) => (
          <Box
            key={`${x}-${y}`}
            component="path"
            d={`M ${x} ${y - 6} L ${x + 1.6} ${y - 1.6} L ${x + 6} ${y} L ${x + 1.6} ${y + 1.6} L ${x} ${y + 6} L ${x - 1.6} ${y + 1.6} L ${x - 6} ${y} L ${x - 1.6} ${y - 1.6} Z`}
            fill="#f7c631"
            sx={{
              transformBox: "fill-box",
              transformOrigin: "center",
              animation: `${sparkle} 1.4s ease-in-out ${delay}s infinite`,
              "@media (prefers-reduced-motion: reduce)": { animation: "none", opacity: 1 },
            }}
          />
        ))}
      {(mood === "worried" || mood === "shocked") && (
        <Box
          component="path"
          d="M 74 30 Q 79 38 74 41 Q 69 38 74 30 Z"
          fill="#6cc3f0"
          sx={{
            animation: `${drip} 1.6s ease-in infinite`,
            "@media (prefers-reduced-motion: reduce)": { animation: "none", opacity: 1 },
          }}
        />
      )}
      {mood === "skeptical" && (
        <text x={80} y={30} fontSize={18} fontWeight={800} fill="#f7c631" fontFamily="sans-serif">
          ?
        </text>
      )}
    </svg>
  );
}
