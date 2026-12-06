
export interface OpeningInfo {
  /** Eröffnung, z. B. "Sicilian Defense" */
  family: string;
  /** Genaue Variante ohne Zugfolge, z. B. "Sicilian Defense: Alapin Variation" */
  line: string;
}

// Slugs haben keine Apostrophe/Bindestriche mehr -> die häufigsten zurückholen
const FIXES: [RegExp, string][] = [
  [/\bCaro Kann\b/g, "Caro-Kann"],
  [/\bQueens\b/g, "Queen's"],
  [/\bKings\b/g, "King's"],
  [/\bBishops\b/g, "Bishop's"],
  [/\bOwens\b/g, "Owen's"],
  [/\bAlekhines\b/g, "Alekhine's"],
  [/\bPetrovs\b/g, "Petrov's"],
  [/\bPhilidors\b/g, "Philidor's"],
  [/\bBirds\b/g, "Bird's"],
  [/\bLarsens\b/g, "Larsen's"],
  [/\bVan Geets\b/g, "Van Geet's"],
  [/\bVan t Kruijs\b/g, "Van 't Kruijs"],
  [/\bMieses Kotroc\b/g, "Mieses-Kotroc"],
  [/\bNimzo Indian\b/g, "Nimzo-Indian"],
  [/\bBogo Indian\b/g, "Bogo-Indian"],
  [/\bNimzo Larsen\b/g, "Nimzo-Larsen"],
  [/\bRuy Lopez Opening\b/g, "Ruy Lopez"],
];

// Das Wort, mit dem der Eröffnungsname endet; alles danach ist die Variante
const FAMILY_END = /^(Defense|Game|Opening|Gambit|Attack|System|Lopez)$/;

const cache = new Map<string, OpeningInfo | null>();

/** Eröffnung aus dem ECOUrl-Header (oder undefined, wenn keiner da ist) */
export const getOpeningFromPgn = (pgn: string): OpeningInfo | undefined => {
  const url = pgn.match(/\[ECOUrl "[^"]*\/openings\/([^"]+)"\]/)?.[1];
  if (!url) return undefined;
  if (cache.has(url)) return cache.get(url) ?? undefined;

  // Zugfolge abschneiden: "...-3...dxe4-4.Nxe4" / "...2.g3-g6"
  const slug = url.replace(/(\.\.\.|-\d+\.).*$/, "");
  let name = decodeURIComponent(slug).replace(/-/g, " ").trim();
  for (const [re, to] of FIXES) name = name.replace(re, to);

  const words = name.split(" ");
  const end = words.findIndex((w) => FAMILY_END.test(w));
  // "Queen's Pawn Opening: Accelerated London System" is played and trained as the London
  const family = name.includes("London System") ? "London System" : end >= 0 ? words.slice(0, end + 1).join(" ") : name;
  const rest = end >= 0 ? words.slice(end + 1).join(" ") : "";
  const info = name
    ? { family, line: rest ? `${family}: ${rest}` : family }
    : null;

  cache.set(url, info);
  return info ?? undefined;
};

// Names in data/openings that differ from the ECOUrl family names
const FAMILY_ALIAS: Record<string, string> = {
  "Russian Game": "Petrov's Defense",
  "Grünfeld Defense": "Grunfeld Defense",
  "Alekhine Defense": "Alekhine's Defense",
  "Semi-Slav Defense": "Slav Defense",
};

/** Family of a data/openings name like "Queen's Gambit Declined: Orthodox Defense" -> "Queen's Gambit" */
export const familyOfOpeningName = (name: string): string => {
  if (name.includes("London System")) return "London System";
  const head = name.split(":")[0].trim();
  if (FAMILY_ALIAS[head]) return FAMILY_ALIAS[head];
  const words = head.split(" ");
  const end = words.findIndex((w) => FAMILY_END.test(w));
  return end >= 0 ? words.slice(0, end + 1).join(" ") : head;
};
