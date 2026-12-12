import { Box, ButtonBase, LinearProgress, Stack, Tooltip, Typography } from "@mui/material";
import Image from "next/image";
import { Icon } from "@/components/icon";
import { useRouter } from "next/router";
import { useAtomValue, useSetAtom } from "jotai";
import { bulkStateAtom } from "@/sections/database/bulkRunner";
import NavLink from "@/components/NavLink";
import { APP_NAME } from "@/constants";
import MainAccountButton from "@/sections/mainAccount/mainAccountButton";
import ThemePicker from "./themePicker";
import { settingsDialogOpenAtom } from "@/sections/engineSettings/states";
import { isPhone } from "@/lib/phone";
import EngineSettingsButton from "@/sections/engineSettings/engineSettingsButton";

export const SIDEBAR_WIDTH = 150;

export const MENU = [
  { text: "Home", icon: "/icons/sidebar/home.svg", href: "/home" },
  { text: "Analysis", icon: "/icons/sidebar/binoculars.svg", href: "/" },
  { text: "Sandbox", icon: "/icons/sidebar/explorer.svg", href: "/analysis" },
  { text: "Training", icon: "/icons/sidebar/lessons.svg", href: "/training" },
  { text: "Play", icon: "/icons/sidebar/coach.svg", href: "/play" },
  { text: "Database", icon: "/icons/sidebar/library.svg", href: "/database" },
];

// Unter md nur Icons (schmale Leiste)
const hideNarrow = { display: { xs: "none", md: "inline" } };

const itemSx = (active: boolean) => ({
  width: "100%",
  minHeight: 48,
  justifyContent: { xs: "center", md: "flex-start" },
  gap: 1.5,
  px: { xs: 0, md: 1.5 },
  py: 0.7,
  fontFamily: "var(--ca-heading-font)",
  fontWeight: 800,
  fontSize: "1.1rem",
  color: "text.primary",
  borderLeft: "3px solid",
  borderLeftColor: active ? "var(--ca-accent)" : "transparent",
  backgroundColor: active ? "var(--ca-hover)" : "transparent",
  transition: "background-color 120ms",
  "&:hover": { backgroundColor: "var(--ca-hover)" },
});

/** Running background analysis: always visible, click leads back to the page it was started on */
export function BulkProgress() {
  const router = useRouter();
  const { running, done, total, gameProgress, status, href } = useAtomValue(bulkStateAtom);
  if (!running) return null;
  const value = total ? ((done + gameProgress / 100) / total) * 100 : undefined;
  if (isPhone())
    // Phone: full-width slim bar above the bottom nav, tap goes back to the analysis
    return (
      <ButtonBase
        aria-label="Analysis running, go back to it"
        onClick={() => router.push(href)}
        sx={{
          width: "100%",
          minHeight: 44,
          px: 1.5,
          gap: 1.2,
          justifyContent: "flex-start",
          background: "var(--ca-panel)",
          borderTop: "1px solid var(--ca-border)",
        }}
      >
        <Icon icon="mdi:lightning-bolt" color="#81b64c" height={20} />
        <Typography fontFamily="var(--ca-heading-font)" fontWeight={800} fontSize="0.85rem" noWrap>
          {total ? `Analyzing ${Math.min(done + 1, total)}/${total}` : "Analyzing…"}
        </Typography>
        <LinearProgress variant={value === undefined ? "indeterminate" : "determinate"} value={value ?? 0} sx={{ flex: 1, height: 6, borderRadius: 3 }} />
        <Icon icon="mdi:chevron-right" height={20} />
      </ButtonBase>
    );
  return (
    <ButtonBase
      aria-label="Analysis running, go back to it"
      onClick={() => router.push(href)}
      sx={{
        mx: 0.8,
        mb: 1,
        p: { xs: 0.8, md: 1 },
        flexDirection: "column",
        alignItems: "stretch",
        gap: 0.6,
        textAlign: "left",
        borderRadius: 1.5,
        background: "var(--ca-panel)",
        border: "1px solid var(--ca-border)",
        boxShadow: "0 3px 0 0 var(--ca-shadow)",
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent={{ xs: "center", md: "flex-start" }} gap={0.8}>
        <Icon icon="mdi:lightning-bolt" color="#81b64c" height={18} />
        <Typography sx={hideNarrow} fontFamily="var(--ca-heading-font)" fontWeight={800} fontSize="0.82rem">
          {total ? `Analyzing ${Math.min(done + 1, total)}/${total}` : "Analyzing…"}
        </Typography>
      </Stack>
      <LinearProgress variant={value === undefined ? "indeterminate" : "determinate"} value={value ?? 0} sx={{ height: 6, borderRadius: 3 }} />
      <Typography sx={{ ...hideNarrow, opacity: 0.75, lineHeight: 1.2 }} fontSize="0.72rem">
        {status.startsWith("Game") ? "Click to open" : status}
      </Typography>
    </ButtonBase>
  );
}

/** Linke Seitenleiste */
export default function SideBar() {
  const router = useRouter();
  const openSettings = useSetAtom(settingsDialogOpenAtom);

  return (
    <Box
      component="nav"
      sx={{
        width: { xs: 72, md: SIDEBAR_WIDTH },
        flexShrink: 0,
        height: "var(--ca-app-h)",
        position: "sticky",
        top: "var(--ca-titlebar-h)",
        display: "flex",
        flexDirection: "column",
        background: "var(--ca-sidebar)",
        backgroundAttachment: "fixed",
        backgroundSize: "cover",
        backgroundPosition: "center center",
        color: "text.primary",
        zIndex: 2,
      }}
    >
      <NavLink href="/home">
        <Stack
          direction="row"
          alignItems="center"
          justifyContent={{ xs: "center", md: "flex-start" }}
          gap={1}
          px={{ xs: 0, md: 1.5 }}
          py={2}
        >
          <Image src="/app-icon-64.png" alt={APP_NAME} width={34} height={34} />
          <Typography
            sx={{ display: { xs: "none", md: "block" } }}
            fontFamily="var(--ca-heading-font)"
            fontWeight={800}
            fontSize="1.05rem"
            lineHeight={1.05}
            letterSpacing="-0.01em"
          >
            Chess
            <br />
            Analyzer
          </Typography>
        </Stack>
      </NavLink>

      <Stack mt={0.5}>
        {MENU.map(({ text, icon, href }) => (
          <NavLink key={href} href={href}>
            <ButtonBase sx={itemSx(router.pathname === href)}>
              <Image src={icon} alt={text} width={32} height={32} />
              <Box component="span" sx={hideNarrow}>
                {text}
              </Box>
            </ButtonBase>
          </NavLink>
        ))}
      </Stack>

      <Box flexGrow={1} />

      <BulkProgress />

      <Stack pb={1.5} gap={0.5} alignItems="stretch">
        <MainAccountButton />

        <Stack direction="row" justifyContent="center" gap={0.5} flexWrap="wrap">
          <Tooltip title="Settings" placement="right">
            <ButtonBase
              aria-label="Settings"
              onClick={() => openSettings(true)}
              sx={{
                p: 0.9,
                borderRadius: 1.5,
                color: "text.secondary",
                transition: "background-color 120ms, color 120ms",
                "&:hover": { backgroundColor: "var(--ca-hover)", color: "text.primary" },
              }}
            >
              <Icon icon="mdi:cog-outline" height={22} />
            </ButtonBase>
          </Tooltip>
          <ThemePicker />
        </Stack>
      </Stack>

      <EngineSettingsButton />
    </Box>
  );
}
