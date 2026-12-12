import { UpdateState, getDesktopBridge } from "@/lib/desktop";
import { isPhone } from "@/lib/phone";
import { Alert, Button, LinearProgress, Snackbar, Stack } from "@mui/material";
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

/** Meldet ein neues Update schon beim Herunterladen, danach "Restart to update" */
export default function UpdateNotice() {
  const state = useUpdateState();
  // pro Version und Phase wegklickbar
  const [dismissed, setDismissed] = useState<string>();
  const key = `${state?.status}:${state?.newVersion}`;
  const downloading = state?.status === "downloading";
  const ready = state?.status === "downloaded";
  const available = state?.status === "available";
  const open = (downloading || ready || available) && dismissed !== key;

  return (
    <Snackbar
      open={open}
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      sx={isPhone() ? { bottom: "calc(var(--ca-nav-h) + 8px)" } : undefined}
    >
      <Alert
        severity={ready ? "success" : "info"}
        variant="filled"
        onClose={() => setDismissed(key)}
        action={
          available ? (
            <Stack gap={1}>
              <Button color="inherit" variant="outlined" size="small" onClick={() => getDesktopBridge()?.updates?.install()}>
                Download
              </Button>
              <Button color="inherit" size="small" onClick={() => setDismissed(key)}>
                Later
              </Button>
            </Stack>
          ) : ready ? (
            <Button
              color="inherit"
              variant="outlined"
              size="small"
              onClick={() => getDesktopBridge()?.updates?.install()}
            >
              Restart to update
            </Button>
          ) : undefined
        }
        sx={{ minWidth: 320 }}
      >
        {available ? (
          `Chess Analyzer ${state?.newVersion} is available. Download it, then open the file to update. Your data stays.`
        ) : ready ? (
          <>
            Chess Analyzer {state?.newVersion} is ready. Restart to install it,
            or it installs when you quit.
          </>
        ) : (
          <>
            {`Downloading Chess Analyzer ${state?.newVersion ?? "update"} (${state?.percent ?? 0}%). You can keep using the app.`}
            <LinearProgress
              variant="determinate"
              color="inherit"
              value={state?.percent ?? 0}
              sx={{ mt: 1, borderRadius: 1 }}
            />
          </>
        )}
      </Alert>
    </Snackbar>
  );
}
