import { useAtom } from "jotai";
import {
  REVIEW_MODES,
  ReviewModeId,
  reviewModeAtom,
} from "@/lib/analysisModes";
import ChoiceCards from "./choiceCards";

const formatTime = (s: number) =>
  s < 60 ? `~${s} s` : `~${Math.round(s / 60)} min`;

/** Standard-Tiefe für "Start Analysis": drei Karten Fast / Balanced / Deep */
export default function ReviewModePicker() {
  const [modeId, setModeId] = useAtom(reviewModeAtom);
  return (
    <ChoiceCards
      ariaLabel="Default analysis depth"
      value={modeId}
      onChange={(v) => setModeId(v as ReviewModeId)}
      choices={Object.values(REVIEW_MODES).map((m) => ({
        value: m.id,
        label: m.label,
        hint: `${formatTime(m.secondsPerGame)} / game`,
        description: m.description,
      }))}
    />
  );
}
