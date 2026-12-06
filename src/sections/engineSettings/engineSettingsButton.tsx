import { useAtom } from "jotai";
import EngineSettingsDialog from "./engineSettingsDialog";
import { settingsDialogOpenAtom } from "./states";

/**
 * Früher ein schwebendes Zahnrad unten rechts. Geöffnet wird jetzt über
 * "Settings" in der Seitenleiste; hier hängt nur noch der Dialog.
 */
export default function EngineSettingsButton() {
  const [open, setOpen] = useAtom(settingsDialogOpenAtom);

  return <EngineSettingsDialog open={open} onClose={() => setOpen(false)} />;
}
