import { useRouter } from "next/router";
import Image from "next/image";
import { Icon } from "@/components/icon";
import { Box, Stack, Typography } from "@mui/material";
import NavLink from "@/components/NavLink";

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

/** Top bar on all training pages (replaces the old "back to Training" link) */
export default function TrainingNav() {
  const router = useRouter();
  const current = typeof router.query.mode === "string" ? router.query.mode : undefined;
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
              {t.svg ? <Image src={t.icon} alt="" width={22} height={22} /> : <Icon icon={t.icon} width={22} height={22} />}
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
