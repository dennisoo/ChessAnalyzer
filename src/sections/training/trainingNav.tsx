import { useRouter } from "next/router";
import Image from "next/image";
import { Icon } from "@/components/icon";
import { Box, Stack, Typography } from "@mui/material";
import NavLink from "@/components/NavLink";
import { isPhone } from "@/lib/phone";

const H = "var(--ca-heading-font)";

const TABS: { mode?: string; label: string; icon: string; svg?: boolean }[] = [
  { label: "Overview", icon: "mdi:view-dashboard-outline" },
  { mode: "courses", label: "Courses", icon: "/icons/sidebar/lessons.svg", svg: true },
  { mode: "coach", label: "Coach", icon: "/icons/sidebar/coach.svg", svg: true },
  { mode: "puzzles", label: "Puzzles", icon: "/icons/sidebar/puzzle-piece.svg", svg: true },
  { mode: "rush", label: "Puzzle Sprint", icon: "/icons/sidebar/puzzle-sprint.svg", svg: true },
  { mode: "fix", label: "Fix your mistakes", icon: "/icons/sidebar/fix-mistakes.svg", svg: true },
  { mode: "mistakes", label: "All mistakes", icon: "/icons/sidebar/binoculars.svg", svg: true },
  { mode: "openings", label: "Openings", icon: "/icons/sidebar/library.svg", svg: true },
  { mode: "mates", label: "Checkmates", icon: "mdi:chess-king" },
];

export const trainingLabel = (mode: unknown) => TABS.find((t) => t.mode && t.mode === mode)?.label ?? "Training";

const phoneTileSx = { background: "var(--ca-panel)", boxShadow: "0 3px 0 0 var(--ca-shadow)", borderRadius: 2 } as const;

const TabIcon = ({ tab, size }: { tab: (typeof TABS)[number]; size: number }) =>
  tab.svg ? (
    <Image src={tab.icon} alt="" width={size} height={size} style={{ flexShrink: 0 }} />
  ) : (
    <Icon icon={tab.icon} width={size} height={size} style={{ flexShrink: 0 }} />
  );

/** Top bar on all training pages (replaces the old "back to Training" link) */
export default function TrainingNav() {
  const router = useRouter();
  const current = typeof router.query.mode === "string" ? router.query.mode : undefined;
  // Phone: inside a mode only a slim way back; the overview lists all modes as tiles
  if (isPhone()) {
    const tab = TABS.find((t) => t.mode && t.mode === current);
    if (!tab)
      return (
        <Box display="grid" gridTemplateColumns="repeat(2, minmax(0, 1fr))" gap={1} mb={1}>
          {TABS.filter((t) => t.mode).map((t) => (
            <NavLink key={t.label} href={`/training?mode=${t.mode}`}>
              <Stack direction="row" alignItems="center" gap={1.2} px={1.5} minHeight={56} sx={phoneTileSx}>
                <TabIcon tab={t} size={28} />
                <Box component="span" fontFamily={H} fontWeight={800} fontSize="0.95rem" lineHeight={1.2}>
                  {t.label}
                </Box>
              </Stack>
            </NavLink>
          ))}
        </Box>
      );
    return (
      <NavLink href={current === "mates" && (router.query.lesson || router.query.pattern) ? "/training?mode=mates" : "/training"}>
        <Stack direction="row" alignItems="center" gap={1} px={1} mb={1} minHeight={44} sx={phoneTileSx}>
          <Icon icon="mdi:chevron-left" height={26} />
          <TabIcon tab={tab} size={24} />
          <Box component="span" fontFamily={H} fontWeight={800} fontSize="1.05rem">
            {tab.label}
          </Box>
        </Stack>
      </NavLink>
    );
  }
  return (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="flex-start"
      gap={0.5}
      mb={2}
      p={0.75}
      sx={{
        background: "var(--ca-panel)",
        boxShadow: "0 4px 0 0 var(--ca-shadow)",
        borderRadius: 2,
        overflowX: "auto",
        flexWrap: "nowrap",
      }}
    >
      <Typography fontFamily={H} fontWeight={800} fontSize="1.2rem" px={1.5} sx={{ display: { xs: "none", md: "block" } }}>
        Training
      </Typography>
      {TABS.map((t) => {
        const active = t.mode === current || (!t.mode && !TABS.some((x) => x.mode === current));
        return (
          <NavLink key={t.label} href={t.mode ? `/training?mode=${t.mode}` : "/training"}>
            <Stack
              direction="row"
              alignItems="center"
              gap={0.8}
              px={1.5}
              py={0.8}
              sx={{
                borderRadius: "8px",
                whiteSpace: "nowrap",
                flexShrink: 0,
                background: active ? "var(--ca-hover)" : "transparent",
                opacity: active ? 1 : 0.75,
                transition: "background 150ms ease, opacity 150ms ease",
                "&:hover": { background: "var(--ca-hover)", opacity: 1 },
              }}
            >
              <TabIcon tab={t} size={22} />
              <Box component="span" fontFamily={H} fontWeight={active ? 800 : 600} fontSize="0.95rem">
                {t.label}
              </Box>
            </Stack>
          </NavLink>
        );
      })}
    </Stack>
  );
}
