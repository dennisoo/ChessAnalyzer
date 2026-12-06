import { Box, Button, Typography } from "@mui/material";
import { useSetAtom } from "jotai";
import { onboardingTestAtom, startTestOnboarding } from "./index";

// DEBUG: test onboarding - delete this file and its use in engineSettingsDialog to drop it
export default function DebugTestOnboarding({ onStart }: { onStart: () => void }) {
  const setTest = useSetAtom(onboardingTestAtom);
  return (
    <Box sx={{ mt: 4, p: 2, border: 1, borderColor: "warning.main", borderRadius: 1, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, flexWrap: "wrap" }}>
      <Box>
        <Typography variant="subtitle2" color="warning.main">Debug</Typography>
        <Typography variant="body2">Replay the first-run onboarding. Nothing is deleted. Skip discards choices made in the test; finishing keeps them.</Typography>
      </Box>
      <Button variant="outlined" color="warning" onClick={() => { startTestOnboarding(); setTest(true); onStart(); }}>
        Test onboarding
      </Button>
    </Box>
  );
}
