import { atomWithStorage } from "jotai/utils";

export type AppThemeName = "classic" | "anime" | "light" | "midnight" | "wood" | "forest";

export const appThemeAtom = atomWithStorage<AppThemeName>(
  "appTheme",
  "forest"
, undefined, { getOnInit: true });

export interface AppThemeColors {
  label: string;
  mode: "dark" | "light";
  /** Seitenhintergrund (hinter allem) */
  background: string;
  /** Seitenleiste / Karten */
  panel: string;
  /** Leicht abgesetzte Flächen in Panels (Graph, Eingaben) */
  panelAlt: string;
  /** Nested surface inside panelAlt (cards in panels, table headers) */
  panelHi: string;
  /** Visible border for panels and nested boxes */
  border: string;
  navbar: string;
  /** Schatten unter Panels/Buttons */
  shadow: string;
  /** Hover auf Listeneinträgen, Zügen ... */
  hover: string;
  /** Sekundär-Buttons (z. B. "Cancel", Toolbar) */
  buttonSecondary: string;
  buttonSecondaryShadow: string;
  /** Akzentfarbe für Überschriften/Highlights */
  accent: string;
  textMuted: string;
  /** Eigene Fenster-Titelleiste (Desktop-App): Hintergrund (CSS) */
  titleBar: string;
  /** Deckende Farbe hinter den nativen Fensterknöpfen (#rrggbb, = rechtes Ende von titleBar) */
  titleBarOverlay: string;
  /** Schrift- und Symbolfarbe (#rrggbb) */
  titleBarText: string;
  titleBarBorder: string;
  /** Hintergrundbild-Unterstützung */
  usesBackgroundImage: boolean;
  /** Overlay über dem Hintergrundbild */
  backgroundOverlay?: string;
  /** Mitgeliefertes Standardbild (eigenes Bild aus dem Menü hat Vorrang) */
  defaultBackgroundImage?: string;
}

export const APP_THEMES: Record<AppThemeName, AppThemeColors> = {
  forest: {
    label: "Forest",
    mode: "dark",
    background: "#0a120e",
    panel: "#16241c",
    panelAlt: "#223a2d",
    panelHi: "#305340",
    border: "rgba(150,255,190,0.22)",
    navbar: "#16241c",
    shadow: "rgba(0,0,0,0.3)",
    hover: "rgba(150,255,190,0.10)",
    buttonSecondary: "#213a2c",
    buttonSecondaryShadow: "#08100c",
    accent: "#5fd68a",
    textMuted: "rgba(255,255,255,0.72)",
    titleBar: "#08100c",
    titleBarOverlay: "#08100c",
    titleBarText: "#e8e6e3",
    titleBarBorder: "rgba(255,255,255,0.06)",
    usesBackgroundImage: false,
  },
  classic: {
    label: "Dark",
    mode: "dark",
    background: "#1c1b19",
    panel: "#2b2a27",
    panelAlt: "#403e3a",
    panelHi: "#524f4b",
    border: "rgba(255,255,255,0.18)",
    navbar: "#2b2a27",
    shadow: "rgba(0,0,0,0.25)",
    hover: "rgba(255,255,255,0.08)",
    buttonSecondary: "#3c3a37",
    buttonSecondaryShadow: "#1f1e1c",
    accent: "#81b64c",
    textMuted: "rgba(255,255,255,0.72)",
    titleBar: "#1f1e1c",
    titleBarOverlay: "#1f1e1c",
    titleBarText: "#e8e6e3",
    titleBarBorder: "rgba(255,255,255,0.05)",
    usesBackgroundImage: false,
  },
  // Farben des Anime-Purple-Themes
  anime: {
    label: "Anime (Purple)",
    mode: "dark",
    background: "rgb(0, 0, 0)",
    panel: "rgba(50, 5, 55, .92)",
    panelAlt: "rgba(92, 24, 118, .92)",
    panelHi: "rgba(128, 48, 160, .95)",
    border: "rgba(200, 110, 255, 0.4)",
    navbar: "linear-gradient(90deg, rgba(27, 1, 30, .96), rgba(67, 5, 77, .9))",
    shadow: "rgba(63, 0, 123, .85)",
    hover: "rgba(149, 0, 255, .45)",
    buttonSecondary: "rgba(118, 38, 150, .95)",
    buttonSecondaryShadow: "rgba(63, 0, 123, .85)",
    accent: "rgb(255, 0, 206)",
    textMuted: "rgba(255,255,255,0.8)",
    titleBar: "linear-gradient(90deg, #14011a, #2a0333 55%, #320440)",
    titleBarOverlay: "#320440",
    titleBarText: "#f3e8ff",
    titleBarBorder: "rgba(190, 80, 255, 0.25)",
    usesBackgroundImage: true,
    backgroundOverlay: "rgba(0, 0, 0, 0.15)",
    defaultBackgroundImage: "/themes/anime-bg.svg",
  },
  light: {
    label: "Light",
    mode: "light",
    background: "#e4e3e0",
    panel: "#ffffff",
    panelAlt: "#e9e8e5",
    panelHi: "#d6d4d0",
    border: "rgba(0,0,0,0.16)",
    navbar: "#ffffff",
    shadow: "rgba(0,0,0,0.12)",
    hover: "rgba(0,0,0,0.06)",
    buttonSecondary: "#e4e3e0",
    buttonSecondaryShadow: "#c8c6c3",
    accent: "#5d9948",
    textMuted: "#6b6965",
    titleBar: "#e6e5e2",
    titleBarOverlay: "#e6e5e2",
    titleBarText: "#312e2b",
    titleBarBorder: "rgba(0,0,0,0.06)",
    usesBackgroundImage: false,
  },
  midnight: {
    label: "Midnight",
    mode: "dark",
    background: "#080d1b",
    panel: "#121c35",
    panelAlt: "#1f2f55",
    panelHi: "#2e4478",
    border: "rgba(140,170,255,0.26)",
    navbar: "#121c35",
    shadow: "rgba(0,0,0,0.3)",
    hover: "rgba(140,170,255,0.12)",
    buttonSecondary: "#1e2d50",
    buttonSecondaryShadow: "#070d1c",
    accent: "#7aa2ff",
    textMuted: "rgba(255,255,255,0.72)",
    titleBar: "#070d1c",
    titleBarOverlay: "#070d1c",
    titleBarText: "#e8e6e3",
    titleBarBorder: "rgba(255,255,255,0.06)",
    usesBackgroundImage: false,
  },
  wood: {
    label: "Wood",
    mode: "dark",
    background: "#1a120b",
    panel: "#2b1f16",
    panelAlt: "#43301f",
    panelHi: "#5a4230",
    border: "rgba(255,215,160,0.22)",
    navbar: "#2b1f16",
    shadow: "rgba(0,0,0,0.3)",
    hover: "rgba(255,215,160,0.10)",
    buttonSecondary: "#3d2c1e",
    buttonSecondaryShadow: "#150e08",
    accent: "#e0a458",
    textMuted: "rgba(255,255,255,0.72)",
    titleBar: "#150e08",
    titleBarOverlay: "#150e08",
    titleBarText: "#e8e6e3",
    titleBarBorder: "rgba(255,255,255,0.06)",
    usesBackgroundImage: false,
  },

};
