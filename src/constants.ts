import { EngineName, MoveClassification } from "./types/enums";

export const APP_NAME = "Chess Analyzer";

export const CLASSIC_COLORS = {
  background: "#302e2b",
  panel: "#262522",
  panelDark: "#21201d",
  navbar: "#262522",
  input: "#3c3a37",
  textMuted: "rgba(255,255,255,0.72)",
  green: "#81b64c",
  greenHover: "#a3d160",
  greenShadow: "#45753c",
  buttonSecondary: "#3c3a37",
  buttonSecondaryHover: "#454341",
  buttonSecondaryShadow: "#1f1e1c",
  boardLight: "#ebecd0",
  boardDark: "#739552",
  lastMove: "#ffff33",
  evalWhite: "#ffffff",
  evalBlack: "#403d39",
  mistake: "#ffa459",
  blunder: "#fa412d",
} as const;

export const LINEAR_PROGRESS_BAR_COLOR = "#81b64c";

// Farben der Klassifikations-Badges
export const CLASSIFICATION_COLORS: Record<MoveClassification, string> = {
  [MoveClassification.Book]: "#d5a47d",
  [MoveClassification.Forced]: "#81b64c",
  [MoveClassification.Brilliant]: "#26c2a3",
  [MoveClassification.Great]: "#749bbf",
  [MoveClassification.Best]: "#81b64c",
  [MoveClassification.Excellent]: "#81b64c",
  [MoveClassification.Good]: "#95b776",
  [MoveClassification.Inaccuracy]: "#f7c631",
  [MoveClassification.Mistake]: "#ffa459",
  [MoveClassification.Miss]: "#ff7769",
  [MoveClassification.Blunder]: "#fa412d",
};

export const CLASSIFICATION_LABELS: Record<MoveClassification, string> = {
  [MoveClassification.Brilliant]: "Brilliant",
  [MoveClassification.Great]: "Great",
  [MoveClassification.Best]: "Best",
  [MoveClassification.Excellent]: "Excellent",
  [MoveClassification.Good]: "Good",
  [MoveClassification.Book]: "Book",
  [MoveClassification.Forced]: "Forced",
  [MoveClassification.Inaccuracy]: "Inaccuracy",
  [MoveClassification.Mistake]: "Mistake",
  [MoveClassification.Miss]: "Miss",
  [MoveClassification.Blunder]: "Blunder",
};

/** Einzige Engine: natives Stockfish 19 der Desktop-App (engines-native/stockfish.exe) */
export const DEFAULT_ENGINE: EngineName = EngineName.Stockfish19Native;

export const PIECE_SETS = [
  "cburnett",
  "celtic",
  "chessnut",
  "fantasy",
  "firi",
  "kiwen-suwi",
  "letter",
  "merida",
  "mpchess",
  "pirouetti",
  "pixel",
  "rhosgfx",
  "shapes",
  "spatial",
] as const satisfies string[];

export const getPieceImageUrl = (pieceSet: string, pieceCode: string) =>
  `/piece/${pieceSet}/${pieceCode}.svg`;
