import { Icon } from "@/components/icon";
import { Stack, Typography } from "@mui/material";
import { Color } from "@/types/enums";

export const formatClock = (ms: number) => {
  // under 20 s with tenths
  if (ms < 20000) return `0:${`${Math.floor(ms / 1000)}`.padStart(2, "0")}.${Math.floor((ms % 1000) / 100)}`;
  const s = Math.ceil(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = `${Math.floor((s % 3600) / 60)}`;
  return `${h ? `${h}:${m.padStart(2, "0")}` : m}:${`${s % 60}`.padStart(2, "0")}`;
};

/** Clock in a player row (Play and Game Analysis); the side to move is highlighted */
export default function ClockBox({
  color,
  ms,
  active,
  dimmed = false,
}: {
  color: Color;
  ms: number;
  active: boolean;
  /** fades the clock of the side not to move */
  dimmed?: boolean;
}) {
  const low = ms < 20000;
  return (
    <Stack
      direction="row"
      alignItems="center"
      gap={0.8}
      px={1.2}
      py={0.6}
      borderRadius="5px"
      aria-label={active ? "Clock running" : undefined}
      sx={{
        minWidth: "6.2rem",
        justifyContent: "space-between",
        background: color === Color.White ? "#ffffff" : "#262421",
        color: color === Color.White ? "#262421" : "#ffffff",
        border: "1px solid #424242",
        opacity: dimmed ? 0.75 : 1,
        boxShadow: active ? `0 0 0 3px ${low ? "#e53935" : "var(--ca-accent)"}` : "none",
        transition: "opacity .2s, box-shadow .2s",
      }}
    >
      <Icon icon={active ? "mdi:timer-sand" : "mdi:clock-outline"} width={18} style={{ opacity: active ? 1 : 0.5 }} />
      <Typography
        fontFamily="var(--ca-heading-font)"
        fontWeight={800}
        fontSize="1.15rem"
        sx={{ fontVariantNumeric: "tabular-nums", color: active && low ? "#e53935" : undefined }}
      >
        {formatClock(ms)}
      </Typography>
    </Stack>
  );
}
