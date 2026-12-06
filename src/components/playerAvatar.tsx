import { Avatar, Box } from "@mui/material";
import { Icon } from "@/components/icon";
import HumanAvatar from "./humanAvatar";

/**
 * Eckiger Avatar. Ohne Bild ein gezeichnetes Gesicht (aus dem
 * Namen abgeleitet), ohne Namen der graue Bauer.
 */
export default function PlayerAvatar({
  src,
  size = 24,
  radius = 3,
  name,
}: {
  src?: string;
  name?: string;
  size?: number;
  radius?: number;
}) {
  if (src) {
    return (
      <Avatar
        src={src}
        variant="rounded"
        sx={{ width: size, height: size, borderRadius: `${radius}px` }}
      />
    );
  }
  if (name && name !== "?") return <HumanAvatar name={name} size={size} radius={radius} />;
  return (
    <Box
      sx={{
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: `${radius}px`,
        backgroundColor: "#e8e6e3",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      <Icon ssr icon="fa6-solid:chess-pawn" color="#a7a5a2" height={size * 0.8} />
    </Box>
  );
}
