import type { IconifyIcon } from "@/components/icon";
import { TIME_CLASS_ICONS } from "@/sections/home/gameHistory";
import { PlayMode, TimeKind } from "./states";

/** Colored icons, same palette as the sidebar and the time-class icons on Home */
export const MODE_ICONS: Record<PlayMode, { icon: string; color: string }> = {
  training: { icon: "mdi:school", color: "#5ca0d3" },
  normal: { icon: "mdi:chess-pawn", color: "#81b64c" },
  challenge: { icon: "mdi:fire", color: "#ee6b2f" },
};

export const TIME_ICONS: Record<TimeKind, { icon: string | IconifyIcon; color: string }> = {
  untimed: { icon: "mdi:infinity", color: "#bebdb9" },
  bullet: TIME_CLASS_ICONS.bullet,
  blitz: TIME_CLASS_ICONS.blitz,
  rapid: TIME_CLASS_ICONS.rapid,
};

export const LEVEL_ICON = { icon: "mdi:stairs", color: "#f7c631" };
export const MAX_ICON = { icon: "mdi:skull", color: "#e02828" };
