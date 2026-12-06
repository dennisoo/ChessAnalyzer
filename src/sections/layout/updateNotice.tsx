import { UpdateState, getDesktopBridge } from "@/lib/desktop";
import { Alert, Button, Snackbar } from "@mui/material";
import { useEffect, useState } from "react";

/** Update-Status aus dem Hauptprozess (undefined im Browser) */
export function useUpdateState(): UpdateState | undefined {
  const updates = getDesktopBridge()?.updates;
  const [state, setState] = useState<UpdateState>();
  useEffect(() => {
    if (!updates) return;
    updates
      .state()
      .then(setState)
      .catch(() => undefined);
    return updates.onState(setState);
  }, [updates]);
  return state;
}

/** "Restart to update", sobald ein Update im Hintergrund fertig geladen ist */
export default function UpdateNotice() {
  const state = useUpdateState();
  const [dismissed, setDismissed] = useState<string>();
  const ready =
    state?.status === "downloaded" && dismissed !== state.newVersion;

  return (
    <Snackbar
      open={ready}
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
    >
      <Alert
        severity="success"
        variant="filled"
        onClose={() => setDismissed(state?.newVersion)}
        action={
          <Button
            color="inherit"
            variant="outlined"
            size="small"
            onClick={() => getDesktopBridge()?.updates?.install()}
          >
            Restart to update
          </Button>
        }
      >
        Chess Analyzer {state?.newVersion} is ready. Restart to install it, or
        it installs when you quit.
      </Alert>
    </Snackbar>
  );
}
