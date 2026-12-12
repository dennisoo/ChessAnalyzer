import { CssBaseline, LinearProgress, ThemeProvider, createTheme } from "@mui/material";
import { useIsFetching } from "@tanstack/react-query";
import { PropsWithChildren, useEffect, useMemo, useState } from "react";
import { useAtom, useAtomValue } from "jotai";
import { useRouter } from "next/router";
import SideBar from "./SideBar";
import PhoneNav, { PHONE_NAV_HEIGHT } from "./phoneNav";
import SharedGame from "./sharedGame";
import { isAndroidApp, isPhone } from "@/lib/phone";
import TitleBar from "./titleBar";
import { getTitleBarHeight } from "@/lib/desktop";
import { Box } from "@mui/material";
import { CLASSIC_COLORS } from "@/constants";
import { APP_THEMES, appThemeAtom } from "./themes";
import Onboarding from "../onboarding";
import { backgroundImageUrlAtom, loadBackgroundImage } from "./backgroundImage";
import BulkRunner from "@/sections/database/bulkRunner";
import UpdateNotice from "./updateNotice";
import { useReconcileReviewed } from "@/hooks/useReconcileReviewed";

// Fließtext in der Systemschrift, Überschriften/Buttons in "CA Heading"
const FONT_STACK =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, Helvetica, Arial, sans-serif';
export const HEADING_FONT = `"CA Heading", ${FONT_STACK}`;

// Dünne Fortschrittsleiste unter der Titelleiste: Routenwechsel oder laufende Queries, erst nach 150 ms
function GlobalProgress() {
  const router = useRouter();
  const fetching = useIsFetching() > 0;
  const [routing, setRouting] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const start = () => setRouting(true);
    const end = () => setRouting(false);
    router.events.on("routeChangeStart", start);
    router.events.on("routeChangeComplete", end);
    router.events.on("routeChangeError", end);
    return () => {
      router.events.off("routeChangeStart", start);
      router.events.off("routeChangeComplete", end);
      router.events.off("routeChangeError", end);
    };
  }, [router.events]);

  const busy = routing || fetching;
  useEffect(() => {
    if (!busy) return setVisible(false);
    const id = setTimeout(() => setVisible(true), 150);
    return () => clearTimeout(id);
  }, [busy]);

  if (!visible) return null;
  return (
    <LinearProgress
      sx={{
        position: "fixed",
        top: "var(--ca-titlebar-h)",
        left: 0,
        right: 0,
        height: 3,
        zIndex: (th) => th.zIndex.appBar + 1,
        backgroundColor: "transparent",
        "& .MuiLinearProgress-bar": { backgroundColor: CLASSIC_COLORS.green },
      }}
    />
  );
}

export default function Layout({ children }: PropsWithChildren) {
  const themeName = useAtomValue(appThemeAtom);
  useReconcileReviewed();
  const phone = isPhone();
  const router = useRouter();
  const t = APP_THEMES[themeName] ?? APP_THEMES.classic;
  const [backgroundUrl, setBackgroundUrl] = useAtom(backgroundImageUrlAtom);

  // Erst im Browser rendern (Board & Co. brauchen window/document)
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Gespeichertes Hintergrundbild einmalig laden
  useEffect(() => {
    let url: string | undefined;
    loadBackgroundImage()
      .then((blob) => {
        if (!blob) return;
        url = URL.createObjectURL(blob);
        setBackgroundUrl(url);
      })
      .catch((e) => console.error("Hintergrundbild:", e));
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [setBackgroundUrl]);

  const effectiveBackground = backgroundUrl ?? t.defaultBackgroundImage;
  const showBackgroundImage = t.usesBackgroundImage && !!effectiveBackground;

  const theme = useMemo(() => {
    const dark = t.mode === "dark";
    const c = CLASSIC_COLORS;

    return createTheme({
      palette: {
        mode: t.mode,
        primary: {
          main: c.green,
          dark: c.greenShadow,
          light: c.greenHover,
          contrastText: "#ffffff",
        },
        secondary: { main: dark ? "#3c3a37" : "#ffffff" },
        error: { main: c.blunder },
        warning: { main: c.mistake },
        success: { main: c.green },
        background: { default: t.background, paper: themeName === "anime" ? "#262522" : t.panel },
        text: dark
          ? { primary: "#ffffff", secondary: t.textMuted }
          : { primary: "#312e2b", secondary: t.textMuted },
        divider: t.border,
        action: { hover: t.hover },
      },
      shape: { borderRadius: 6 },
      typography: {
        fontFamily: FONT_STACK,
        fontWeightRegular: 500,
        h5: { fontWeight: 800, fontFamily: HEADING_FONT },
        h6: { fontWeight: 800, fontFamily: HEADING_FONT },
        button: { fontWeight: 700, textTransform: "none", fontFamily: HEADING_FONT },
      },
      components: {
        MuiCssBaseline: {
          styleOverrides: {
            // Theme-Farben als CSS-Variablen, damit alle Komponenten mitziehen
            ":root": {
              "--ca-heading-font": HEADING_FONT,
              // Desktop-App: eigene Titelleiste oben -> nutzbare Höhe darunter
              "--ca-titlebar-h": `${getTitleBarHeight()}px`,
              "--ca-nav-h": phone ? `${PHONE_NAV_HEIGHT}px` : "0px",
              "--ca-app-h": phone ? "calc(100dvh - var(--ca-nav-h))" : "calc(100vh - var(--ca-titlebar-h))",
              "--ca-bg": t.background,
              "--ca-panel": t.panel,
              "--ca-panel-alt": t.panelAlt,
              "--ca-panel-hi": t.panelHi,
              "--ca-border": t.border,
              "--ca-navbar": t.navbar,
              // Seitenleiste: wie im Anime-CSS Verlauf über dem Hintergrundbild
              "--ca-sidebar": showBackgroundImage
                ? `linear-gradient(rgba(27, 1, 30, .98), rgba(67, 5, 77, .9)), url("${effectiveBackground}")`
                : t.navbar,
              "--ca-button-secondary": t.buttonSecondary,
              "--ca-button-secondary-shadow": t.buttonSecondaryShadow,
              "--ca-shadow": t.shadow,
              "--ca-hover": t.hover,
              "--ca-accent": t.accent,
            },
            // Scrollbar-Platz immer reservieren: sonst ändert sich die Fensterbreite,
            // sobald eine Seite (nicht) scrollt, und das Hintergrundbild springt
            html: phone
              ? { scrollPaddingBottom: "var(--ca-nav-h)", WebkitTapHighlightColor: "transparent" }
              : { scrollbarGutter: "stable" },
            body: { backgroundColor: t.background, ...(phone ? { overscrollBehaviorY: "none" } : {}) },
            // Hintergrundbild auf eigener, fester Ebene statt am body: bleibt stehen,
            // egal ob Dialoge/Menüs aufgehen oder die Seite wechselt
            ...(showBackgroundImage
              ? {
                  "body::before": {
                    content: '""',
                    position: "fixed",
                    inset: 0,
                    zIndex: -1,
                    pointerEvents: "none",
                    backgroundImage: `linear-gradient(${t.backgroundOverlay}, ${t.backgroundOverlay}), url("${effectiveBackground}")`,
                    backgroundPosition: "center center",
                    backgroundSize: "cover",
                    backgroundRepeat: "no-repeat",
                  },
                }
              : {}),
            // Seitenwechsel: reines Einblenden (nur opacity). Kein transform: ein
            // transform/Animation auf einem Vorfahren macht position:fixed-Elemente
            // (Drag-Ghost der Schachfiguren) relativ zu ihm und verschiebt sie.
            // fill-mode "backwards": nach dem Ende bleibt keine Animation am Element haengen.
            "@keyframes ca-page-in": {
              from: { opacity: 0 },
              to: { opacity: 1 },
            },
            ".ca-page": { animation: "ca-page-in 200ms ease-out backwards" },
            "@media (prefers-reduced-motion: reduce)": {
              ".ca-page": { animation: "none" },
            },
            // Chrome-UI (Buttons, Tabs, Sidebar) nicht markierbar; Textfelder/Zuglisten bleiben kopierbar
            "button, [role='tab'], nav, .MuiButtonBase-root": {
              userSelect: "none",
              WebkitUserSelect: "none",
            },
            "img": { WebkitUserDrag: "none" },
            "*::-webkit-scrollbar": { width: 8, height: 8 },
            "*::-webkit-scrollbar-thumb": {
              backgroundColor: dark ? "rgba(255,255,255,0.22)" : "#c8c6c3",
              borderRadius: 4,
            },
          },
        },
        // Phone: touch targets of at least 44px, dialogs use the width
        ...(phone
          ? {
              MuiIconButton: { styleOverrides: { root: { minWidth: 44, minHeight: 44 } } },
              MuiMenuItem: { styleOverrides: { root: { minHeight: 48, whiteSpace: "normal" } } },
              MuiToggleButton: { styleOverrides: { root: { minHeight: 44 } } },
              MuiChip: { styleOverrides: { clickable: { height: 40, borderRadius: 20 } } },
            }
          : {}),
        MuiButton: {
          defaultProps: { disableElevation: true },
          styleOverrides: {
            root: { borderRadius: 6, fontWeight: 700, ...(phone ? { minHeight: 44 } : {}) },
            containedPrimary: {
              backgroundColor: c.green,
              boxShadow: `0 4px 0 0 ${c.greenShadow}`,
              "&:hover": {
                backgroundColor: c.greenHover,
                boxShadow: `0 4px 0 0 ${c.greenShadow}`,
              },
              "&:active": {
                transform: "translateY(2px)",
                boxShadow: `0 2px 0 0 ${c.greenShadow}`,
              },
            },
            outlined: {
              backgroundColor: t.buttonSecondary,
              borderColor: t.border,
              color: dark ? "#ffffff" : "#312e2b",
              boxShadow: `0 3px 0 0 ${t.buttonSecondaryShadow}`,
              "&:hover": {
                backgroundColor: t.hover,
                borderColor: t.border,
              },
            },
          },
        },
        MuiPaper: {
          // Paper inside Paper = nested surface: lighter level + border (menus/popovers excluded)
          styleOverrides: {
            root: {
              backgroundImage: "none",
              "& .MuiPaper-root:not(.MuiMenu-paper):not(.MuiPopover-paper):not(.MuiDialog-paper)": {
                backgroundColor: t.panelAlt,
                border: `1px solid ${t.border}`,
              },
            },
          },
        },
        // Kein Scroll-Lock: der versteckt die Scrollbar und schiebt per Padding
        // alles zur Seite (Hintergrund und Inhalt zucken beim Öffnen)
        MuiModal: { defaultProps: { disableScrollLock: true } },
        MuiPopover: { defaultProps: { disableScrollLock: true } },
        MuiDialog: {
          defaultProps: { disableScrollLock: true },
          styleOverrides: {
            paper: {
              background: dark ? (themeName === "anime" ? "rgb(32, 3, 38)" : t.panel) : "#ffffff",
              ...(phone ? { margin: 12, width: "calc(100% - 24px)", maxHeight: "calc(100% - 24px)", "&.MuiDialog-paperFullScreen": { margin: 0, width: "100%", maxHeight: "none", borderRadius: 0 } } : {}),
            },
          },
        },
        MuiMenu: {
          defaultProps: { disableScrollLock: true },
          styleOverrides: {
            paper: {
              background: dark ? (themeName === "anime" ? "rgb(32, 3, 38)" : t.panel) : "#ffffff",
            },
          },
        },
        MuiDrawer: {
          styleOverrides: {
            paper: {
              background: dark ? (themeName === "anime" ? "rgb(27, 1, 30)" : t.panel) : "#ffffff",
            },
          },
        },
        MuiTab: {
          styleOverrides: {
            root: { fontWeight: 600, textTransform: "none", fontFamily: FONT_STACK },
          },
        },
        MuiTabs: {
          styleOverrides: {
            indicator: { backgroundColor: dark ? "#ffffff" : c.green },
          },
        },
        MuiOutlinedInput: {
          styleOverrides: {
            root: { ...(dark ? { backgroundColor: t.panelAlt } : {}), ...(phone ? { fontSize: 16 } : {}) },
          },
        },
      },
    });
  }, [t, themeName, showBackgroundImage, effectiveBackground, phone]);

  // Dunkler Platzhalter statt leerer Seite (Theme ist hier noch nicht bereit, daher feste Farbe)
  if (!mounted) return <div style={{ minHeight: "100vh", background: "#161512" }} />;

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <TitleBar theme={t} />
      <GlobalProgress />
      <Onboarding />
      <BulkRunner />
      <UpdateNotice />
      {isAndroidApp() && <SharedGame />}
      <Box display="flex" minHeight="var(--ca-app-h)" pt="var(--ca-titlebar-h)">
        {!phone && <SideBar />}
        <Box
          component="main"
          flexGrow={1}
          minWidth={0}
          px={phone ? 1 : 2.5}
          pt={phone ? 1 : 1.5}
          pb={phone ? "calc(var(--ca-nav-h) + 12px)" : 1.5}
        >
          {/* key = Seite -> beim Seitenwechsel spielt die Einblend-Animation neu */}
          <Box key={router.pathname} className="ca-page">
            {children}
          </Box>
        </Box>
        {phone && <PhoneNav />}
      </Box>
    </ThemeProvider>
  );
}
