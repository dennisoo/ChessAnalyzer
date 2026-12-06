import { useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";
import { getDesktopBridge } from "@/lib/desktop";

/** localStorage keys that are pure settings. Progress, games, accounts and caches are not listed on purpose. */
export const SETTING_KEYS = [
  "appTheme",
  "boardColor",
  "boardHue",
  "pieceSet",
  "coachStyle",
  "show-arrow-best-move",
  "show-arrow-next-best-move",
  "show-icon-player-move",
  "engine-name",
  "engine-depth",
  "engine-multi-pv",
  "engineWorkersNb",
  "reviewMode",
  "bulkAnalysisMode",
  "play-level",
  "play-mode",
  "engine-elo",
];

const RESET = [
  "Theme, board colors and piece set",
  "Coach and arrow/icon options",
  "Engine: game analysis depth, live depth, lines and analysis speed",
  "Play: coach level and mode",
  "Asset pack: Off (built-in look)",
];
const KEPT =
  "Games and analyses, training and course progress, repertoire, weaknesses, linked accounts, backups, and your own background and coach images.";

/** Settings → Restore default settings (only settings, never data) */
export default function RestoreDefaults() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const restore = async () => {
    setBusy(true);
    for (const k of SETTING_KEYS) window.localStorage.removeItem(k);
    const pack = getDesktopBridge()?.assetPack;
    try {
      // reloads the page itself
      if (pack) return await pack.set(null, "off");
    } catch {
      /* no pack support: plain reload below */
    }
    window.location.reload();
  };

  return (
    <Box
      sx={{
        mt: 4,
        p: 2,
        border: 1,
        borderColor: "divider",
        borderRadius: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 2,
        flexWrap: "wrap",
      }}
    >
      <Box>
        <Typography variant="subtitle2">Restore default settings</Typography>
        <Typography variant="body2">
          Resets look, coach and engine settings. Your games and progress stay.
        </Typography>
      </Box>
      <Button variant="outlined" color="inherit" onClick={() => setOpen(true)}>
        Restore defaults
      </Button>
      <Dialog open={open} onClose={() => !busy && setOpen(false)}>
        <DialogTitle>Restore default settings?</DialogTitle>
        <DialogContent>
          <Typography fontWeight={700}>Back to default:</Typography>
          <Box component="ul" sx={{ mt: 0.5, mb: 1.5, pl: 3 }}>
            {RESET.map((r) => (
              <li key={r}>
                <Typography variant="body2">{r}</Typography>
              </li>
            ))}
          </Box>
          <Typography fontWeight={700}>Not touched:</Typography>
          <Typography variant="body2">{KEPT}</Typography>
          <Typography variant="body2" sx={{ mt: 1.5, opacity: 0.8 }}>
            The app reloads afterwards.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button autoFocus disabled={busy} onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button variant="contained" disabled={busy} onClick={restore}>
            {busy ? "Restoring…" : "Restore defaults"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
