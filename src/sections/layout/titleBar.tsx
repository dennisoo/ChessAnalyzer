import { Box, Typography } from "@mui/material";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { getDesktopBridge } from "@/lib/desktop";
import { AppThemeColors } from "./themes";

/**
 * Eigene Fenster-Titelleiste in Theme-Farben (nur in der Desktop-App).
 * Minimieren/Maximieren/Schließen zeichnet Windows selbst rechts darüber
 * (titleBarOverlay), wir färben sie nur passend ein.
 */
export default function TitleBar({ theme }: { theme: AppThemeColors }) {
  const bridge = getDesktopBridge();
  const router = useRouter();
  const [title, setTitle] = useState("Chess Analyzer");

  useEffect(() => {
    bridge?.setTitleBarColors(theme.titleBarOverlay, theme.titleBarText);
  }, [bridge, theme.titleBarOverlay, theme.titleBarText]);

  // Seitentitel (z. B. "Chess Analyzer - Game Analysis") übernehmen
  useEffect(() => {
    const update = () => setTitle(document.title || "Chess Analyzer");
    update();
    const el = document.querySelector("title");
    const observer = new MutationObserver(update);
    if (el) observer.observe(el, { childList: true, characterData: true, subtree: true });
    const t = setTimeout(update, 200);
    return () => {
      observer.disconnect();
      clearTimeout(t);
    };
  }, [router.asPath]);

  if (!bridge?.titleBarHeight) return null;

  const [appName, ...rest] = title.split(" - ");
  const page = rest.join(" - ");

  return (
    <Box
      sx={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        height: bridge.titleBarHeight,
        zIndex: 1400,
        display: "flex",
        alignItems: "center",
        gap: 1,
        pl: 1.5,
        // rechts Platz für die nativen Fensterknöpfe
        pr: "150px",
        background: theme.titleBar,
        color: theme.titleBarText,
        borderBottom: `1px solid ${theme.titleBarBorder}`,
        userSelect: "none",
        WebkitAppRegion: "drag",
      }}
    >
      <Image src="/app-icon-64.png" alt="" width={18} height={18} draggable={false} />
      <Typography
        fontFamily="var(--ca-heading-font)"
        fontWeight={800}
        fontSize="0.82rem"
        noWrap
        sx={{ letterSpacing: "0.01em" }}
      >
        {appName}
      </Typography>
      {page && (
        <Typography fontSize="0.8rem" fontWeight={500} noWrap sx={{ opacity: 0.6 }}>
          {page}
        </Typography>
      )}
    </Box>
  );
}
