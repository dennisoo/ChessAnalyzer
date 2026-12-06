// Gezeichnetes Standard-Profilbild für Spieler ohne eigenes Bild.
// Aus dem Namen abgeleitet -> derselbe Gegner sieht immer gleich aus.

const SKINS = [
  ["#fde3d3", "#f2c4ae"],
  ["#f6d2b8", "#e6b393"],
  ["#e9b98f", "#d29d72"],
  ["#c98c5f", "#ad7247"],
  ["#9a643f", "#7f4f30"],
  ["#6e4529", "#57351f"],
];
const HAIRS = ["#2b2220", "#4a3326", "#7a4b2a", "#b5793e", "#e2c27a", "#a83a2c", "#5a5f78", "#d9d4ce", "#7b5bd6", "#2f6fbf"];
const SHIRTS = ["#81b64c", "#3d8fd6", "#e0533d", "#f0a830", "#8b5cf6", "#1f9e8f", "#d14f8c", "#5b6270"];
const BACKS = ["#dfe6ee", "#e9e1f3", "#f3e6d8", "#dcebdc", "#f1dfe3", "#e4e4e0"];

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

// Haare: [hinten (optional), vorne]
const HAIR_STYLES: [string | null, string][] = [
  // kurz
  [null, "M27 47 Q25 19 50 18 Q75 19 73 47 Q69 33 57 30 Q46 37 31 37 Z"],
  // Seitenscheitel
  [null, "M27 49 Q24 17 52 17 Q77 19 73 49 Q72 34 64 28 Q50 35 35 29 Q29 37 27 49 Z"],
  // stachelig
  [null, "M26 45 L27 27 L35 30 L37 16 L45 26 L51 12 L57 25 L65 15 L66 28 L74 26 L74 45 Q67 32 50 32 Q33 32 26 45 Z"],
  // lang
  [
    "M24 47 Q21 15 50 15 Q79 15 76 47 L80 88 Q67 83 64 72 L36 72 Q33 83 20 88 Z",
    "M27 47 Q28 19 50 19 Q72 19 73 47 Q65 35 58 28 Q52 37 40 35 Q32 39 27 47 Z",
  ],
  // Dutt
  [
    "M50 4 a10 10 0 1 1 -0.1 0 Z",
    "M27 46 Q26 19 50 19 Q74 19 73 46 Q66 31 50 30 Q34 31 27 46 Z",
  ],
  // sehr kurz
  [null, "M28 41 Q29 21 50 21 Q71 21 72 41 Q63 29 50 29 Q37 29 28 41 Z"],
  // Bob
  [
    "M23 50 Q20 15 50 15 Q80 15 77 50 L77 64 Q70 66 68 58 L32 58 Q30 66 23 64 Z",
    "M27 46 Q27 19 50 19 Q73 19 73 46 Q70 32 50 33 Q30 32 27 46 Z",
  ],
];

export default function HumanAvatar({
  name,
  size = 40,
  radius = 4,
}: {
  name: string;
  size?: number;
  radius?: number;
}) {
  const h = hash(name.toLowerCase());
  const pickN = (n: number, shift: number) => Math.floor(h / 7 ** shift) % n;

  const [skin, skinShade] = SKINS[pickN(SKINS.length, 0)];
  const hair = HAIRS[pickN(HAIRS.length, 1)];
  const shirt = SHIRTS[pickN(SHIRTS.length, 2)];
  const back = BACKS[pickN(BACKS.length, 3)];
  const [hairBack, hairFront] = HAIR_STYLES[pickN(HAIR_STYLES.length, 4)];
  const glasses = pickN(5, 5) === 0;
  const beard = !hairBack && pickN(6, 6) === 0;
  const smile = pickN(3, 7);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label={name}
      style={{ display: "block", flexShrink: 0, borderRadius: radius }}
    >
      <rect width="100" height="100" fill={back} />
      {hairBack && <path d={hairBack} fill={hair} />}
      {/* Schultern + Hals */}
      <path d="M10 102 Q12 76 50 73 Q88 76 90 102 Z" fill={shirt} />
      <path d="M38 76 Q50 86 62 76 L60 73 Q50 78 40 73 Z" fill="#00000022" />
      <rect x="42" y="58" width="16" height="18" rx="6" fill={skinShade} />
      {/* Kopf */}
      <ellipse cx="28" cy="50" rx="4" ry="5.5" fill={skinShade} />
      <ellipse cx="72" cy="50" rx="4" ry="5.5" fill={skinShade} />
      <ellipse cx="50" cy="46" rx="22" ry="25" fill={skin} />
      {beard && <path d="M30 52 Q32 74 50 75 Q68 74 70 52 Q66 62 58 63 Q50 60 42 63 Q34 62 30 52 Z" fill={hair} />}
      <path d={hairFront} fill={hair} />
      {/* Gesicht */}
      <path d="M36 42 Q41 39.5 46 42" stroke="#3a2a28" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M54 42 Q59 39.5 64 42" stroke="#3a2a28" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <ellipse cx="41" cy="49" rx="3" ry="3.8" fill="#2b2220" />
      <ellipse cx="59" cy="49" rx="3" ry="3.8" fill="#2b2220" />
      <circle cx="42" cy="47.6" r="1.1" fill="#fff" />
      <circle cx="60" cy="47.6" r="1.1" fill="#fff" />
      {glasses && (
        <g stroke="#2b2220" strokeWidth="1.6" fill="#ffffff22">
          <circle cx="41" cy="49" r="7" />
          <circle cx="59" cy="49" r="7" />
          <path d="M48 49 L52 49" />
        </g>
      )}
      <ellipse cx="35" cy="57" rx="3.5" ry="2" fill="#f08c8c" opacity="0.35" />
      <ellipse cx="65" cy="57" rx="3.5" ry="2" fill="#f08c8c" opacity="0.35" />
      <path d="M48.5 53 Q50 55.5 51.5 53" stroke={skinShade} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      {smile === 0 ? (
        <path d="M43 60 Q50 67 57 60 Z" fill="#c9505f" />
      ) : smile === 1 ? (
        <path d="M44 61 Q50 65 56 61" stroke="#7a3a3a" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      ) : (
        <path d="M45 62 Q50 63.5 55 62" stroke="#7a3a3a" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      )}
    </svg>
  );
}
