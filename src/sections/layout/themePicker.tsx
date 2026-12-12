import { useRef, useState } from "react";
import { useAtom } from "jotai";
import {
  ButtonBase,
  Divider,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Tooltip,
} from "@mui/material";
import { Icon } from "@/components/icon";
import { isPhone } from "@/lib/phone";
import { APP_THEMES, AppThemeName, appThemeAtom } from "./themes";
import {
  backgroundImageUrlAtom,
  deleteBackgroundImage,
  saveBackgroundImage,
} from "./backgroundImage";

const THEME_ICONS: Record<AppThemeName, string> = {
  classic: "mdi:chess-pawn",
  anime: "mdi:eye-circle",
  light: "mdi:white-balance-sunny",
  midnight: "mdi:weather-night",
  wood: "mdi:tree",
  forest: "mdi:pine-tree",
};

export default function ThemePicker() {
  const phone = isPhone(); // a labelled row in the "More" sheet instead of an icon
  const [themeName, setThemeName] = useAtom(appThemeAtom);
  const [backgroundUrl, setBackgroundUrl] = useAtom(backgroundImageUrlAtom);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const onFile = async (file?: File) => {
    if (!file) return;
    await saveBackgroundImage(file);
    if (backgroundUrl) URL.revokeObjectURL(backgroundUrl);
    setBackgroundUrl(URL.createObjectURL(file));
    setThemeName("anime");
  };

  const removeBackground = async () => {
    await deleteBackgroundImage();
    if (backgroundUrl) URL.revokeObjectURL(backgroundUrl);
    setBackgroundUrl(undefined);
  };

  return (
    <>
      <Tooltip title="Theme" placement="right">
        <ButtonBase
          onClick={(e) => setAnchor(e.currentTarget)}
          aria-label="Theme"
          sx={{
            p: 0.9,
            borderRadius: 1.5,
            color: "text.secondary",
            transition: "background-color 120ms, color 120ms",
            "&:hover": { backgroundColor: "var(--ca-hover)", color: "text.primary" },
            ...(phone && {
              width: "100%",
              minHeight: 56,
              px: 2,
              gap: 2,
              justifyContent: "flex-start",
              color: "text.primary",
              fontFamily: "var(--ca-heading-font)",
              fontWeight: 800,
              fontSize: "1.05rem",
            }),
          }}
        >
          <Icon icon="mdi:palette-outline" width={phone ? 32 : undefined} height={22} />
          {phone && "Theme"}
        </ButtonBase>
      </Tooltip>

      <Menu
        anchorEl={anchor}
        open={!!anchor}
        onClose={() => setAnchor(null)}
        // Scroll-Sperre aus, sonst verschiebt sich das fixierte Hintergrundbild
        disableScrollLock
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "bottom", horizontal: "left" }}
      >
        {(Object.keys(APP_THEMES) as AppThemeName[]).map((name) => (
          <MenuItem
            key={name}
            selected={name === themeName}
            onClick={() => {
              setThemeName(name);
              setAnchor(null);
            }}
          >
            <ListItemIcon>
              <Icon icon={THEME_ICONS[name]} height={20} />
            </ListItemIcon>
            <ListItemText primary={APP_THEMES[name].label} />
            {name === themeName && <Icon icon="mdi:check" style={{ marginLeft: 12 }} />}
          </MenuItem>
        ))}

        <Divider />

        <MenuItem onClick={() => fileInput.current?.click()}>
          <ListItemIcon>
            <Icon icon="mdi:image" height={20} />
          </ListItemIcon>
          <ListItemText
            primary={backgroundUrl ? "Change background image…" : "Set background image…"}
            secondary="Used by the Anime theme"
          />
        </MenuItem>

        {backgroundUrl && (
          <MenuItem onClick={removeBackground}>
            <ListItemIcon>
              <Icon icon="mdi:image-remove" height={20} />
            </ListItemIcon>
            <ListItemText primary="Remove background image" />
          </MenuItem>
        )}
      </Menu>

      <input
        ref={fileInput}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          onFile(e.target.files?.[0]);
          e.target.value = "";
          setAnchor(null);
        }}
      />
    </>
  );
}
