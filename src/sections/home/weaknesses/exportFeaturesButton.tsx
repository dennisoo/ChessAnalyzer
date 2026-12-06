import { useState } from "react";
import { Box, Button, Typography } from "@mui/material";
import { useAtomValue } from "jotai";
import { mainAccountAtom } from "@/sections/mainAccount/states";
import { loadGameFeatures } from "./featureCache";

// DEBUG (dev builds only): exports the cached weakness features for scripts/weakness-lab.mjs
export default function ExportFeaturesButton() {
  const account = useAtomValue(mainAccountAtom).trim();
  const [state, setState] = useState("");
  if (process.env.NODE_ENV === "production") return null;
  const run = async () => {
    setState("Reading games...");
    const fs = await loadGameFeatures(account);
    const url = URL.createObjectURL(new Blob([JSON.stringify(fs)], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "weakness-features.json" });
    a.click();
    URL.revokeObjectURL(url);
    setState(`${fs.length} games exported.`);
  };
  return (
    <Box sx={{ mt: 2, p: 2, border: 1, borderColor: "warning.main", borderRadius: 1, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, flexWrap: "wrap" }}>
      <Box>
        <Typography variant="subtitle2" color="warning.main">Debug</Typography>
        <Typography variant="body2">Export the weakness features of your analyzed games for the stability lab. {state}</Typography>
      </Box>
      <Button variant="outlined" color="warning" disabled={!account} onClick={run}>
        Export weakness features
      </Button>
    </Box>
  );
}
