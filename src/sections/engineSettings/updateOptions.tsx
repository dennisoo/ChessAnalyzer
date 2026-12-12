import ExtensionLinks from "@/components/extensionLinks";
import { UpdateState, getDesktopBridge } from "@/lib/desktop";
import { useUpdateState } from "../layout/updateNotice";
import {
  Button,
  FormControlLabel,
  Link,
  Stack,
  Switch,
  Typography,
} from "@mui/material";

const SOURCE_URL = "https://github.com/dennisoo/ChessAnalyzer";

const statusText = (s: UpdateState): string => {
  switch (s.status) {
    case "dev":
      return "Updates are off in development builds.";
    case "disabled":
      return "Automatic updates are off.";
    case "checking":
      return "Checking for updates…";
    case "downloading":
      return `Downloading version ${s.newVersion ?? ""} in the background (${s.percent ?? 0}%).`;
    case "downloaded":
      return `Version ${s.newVersion ?? ""} is ready to install.`;
    case "available":
      return `Version ${s.newVersion ?? ""} is available. Download it, then open the file to update. Your data stays.`;
    case "none":
      return "You have the latest version.";
    case "error":
      return /^404\b/.test(s.error ?? "")
        ? "No published release found on GitHub yet."
        : `Could not check for updates (${s.error?.trim() || "offline?"}).`;
    default:
      return "Not checked yet.";
  }
};

/** Updates (nur Desktop) und Hinweise zu Lizenz/Quellcode */
export default function UpdateOptions() {
  const updates = getDesktopBridge()?.updates;
  const state = useUpdateState();

  return (
    <Stack gap={1.5}>
      {updates && state && (
        <>
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            gap={2}
            flexWrap="wrap"
          >
            <FormControlLabel
              control={
                <Switch
                  checked={state.enabled}
                  disabled={state.status === "dev"}
                  onChange={(e) => updates.setEnabled(e.target.checked)}
                />
              }
              label="Check for updates automatically"
            />
            {state.status === "downloaded" ? (
              <Button variant="contained" onClick={() => updates.install()}>
                Restart to update
              </Button>
            ) : state.status === "available" ? (
              <Button variant="contained" onClick={() => updates.install()}>
                Download update
              </Button>
            ) : (
              <Button
                variant="outlined"
                color="inherit"
                disabled={["dev", "checking", "downloading"].includes(
                  state.status
                )}
                onClick={() => updates.check()}
              >
                Check now
              </Button>
            )}
          </Stack>
          <Typography variant="body2" sx={{ opacity: 0.8 }}>
            Version {state.version}. {statusText(state)}
          </Typography>
        </>
      )}
      <ExtensionLinks />
      <Typography variant="body2">
        Chess Analyzer is free software under the GNU AGPL v3, based on{" "}
        <Link
          href="https://github.com/GuillaumeSD/Chesskit"
          target="_blank"
          rel="noopener noreferrer"
        >
          Chesskit
        </Link>{" "}
        by GuillaumeSD. Source code, license and asset credits:{" "}
        <Link href={SOURCE_URL} target="_blank" rel="noopener noreferrer">
          {SOURCE_URL.replace("https://", "")}
        </Link>
        . Engine: Stockfish 19 (GPLv3). Puzzles: Lichess puzzle database (CC0).
        Not affiliated with Chess.com or Lichess.
      </Typography>
    </Stack>
  );
}
