import { PIECE_SETS } from "@/constants";
import { atomWithStorage } from "jotai/utils";

// Gespeichertes, inzwischen entferntes Set (z. B. "neo") -> zurück auf den Standard
if (typeof window !== "undefined") {
  try {
    const saved = JSON.parse(window.localStorage.getItem("pieceSet") ?? "null");
    if (saved && !(PIECE_SETS as readonly string[]).includes(saved)) window.localStorage.removeItem("pieceSet");
  } catch {
    window.localStorage.removeItem("pieceSet");
  }
}

export const pieceSetAtom = atomWithStorage<(typeof PIECE_SETS)[number]>(
  "pieceSet",
  "cburnett"
);

export const BOARD_COLORS = {
  green: { label: "Green", light: "#ebecd0", dark: "#739552" },
  brown: { label: "Brown", light: "#f0d9b5", dark: "#b58863" },
  blue: { label: "Blue", light: "#dee3e6", dark: "#8ca2ad" },
  gray: { label: "Gray", light: "#e2e2e2", dark: "#8b8b8b" },
  purple: { label: "Purple", light: "#e8dff0", dark: "#8877b2" },
} as const;
export type BoardColorName = keyof typeof BOARD_COLORS;

// Altes Farbton-Regler-Setting (boardHue) einmalig auf die nächste Voreinstellung abbilden
if (typeof window !== "undefined") {
  try {
    const hue = Number(JSON.parse(window.localStorage.getItem("boardHue") ?? "0"));
    if (window.localStorage.getItem("boardHue") !== null) {
      window.localStorage.removeItem("boardHue");
      if (hue && !window.localStorage.getItem("boardColor"))
        window.localStorage.setItem(
          "boardColor",
          JSON.stringify(hue < 60 ? "green" : hue < 165 ? "blue" : hue < 260 ? "purple" : "brown")
        );
    }
  } catch {
    window.localStorage.removeItem("boardHue");
  }
}

export const boardColorAtom = atomWithStorage<BoardColorName>("boardColor", "green");
