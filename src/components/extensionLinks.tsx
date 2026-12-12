import { Button, Stack, Typography } from "@mui/material";
import { Icon } from "@/components/icon";
import { isPhone } from "@/lib/phone";

export const EXTENSION_LINKS = [
  { label: "Chrome Web Store", href: "https://chromewebstore.google.com/detail/chess-analyzer/mdebdadmbhccembfaogocdmldabpbfhn", color: "#4a90d9" },
  { label: "Firefox Add-ons", href: "https://addons.mozilla.org/firefox/addon/chess-analyzer-extension/", color: "#e8833a" },
] as const;

/** Hint + store links for the browser extension; the app opens target=_blank links in the external browser */
export default function ExtensionLinks({ center }: { center?: boolean }) {
  if (isPhone()) return null; // desktop browsers only
  return (
    <Stack gap={1} alignItems={center ? "center" : "flex-start"}>
      <Typography variant="body2" color="text.secondary" textAlign={center ? "center" : "left"}>
        Get the browser extension to send games from Chess.com or Lichess with one click.
      </Typography>
      <Stack direction="row" gap={1} flexWrap="wrap" justifyContent={center ? "center" : "flex-start"}>
        {EXTENSION_LINKS.map((l) => (
          <Button
            key={l.label}
            size="small"
            variant="outlined"
            color="inherit"
            href={l.href}
            target="_blank"
            rel="noopener noreferrer"
            startIcon={<Icon icon="mdi:puzzle" color={l.color} />}
          >
            {l.label}
          </Button>
        ))}
      </Stack>
    </Stack>
  );
}
