import { useAtomValue } from "jotai";
import { coachStyleAtom } from "../analysis/review/states";
import {
  BUILTIN_COACH,
  FOLDER_COACH_PREFIX,
  useFolderCoaches,
} from "../analysis/review/folderCoachFace";

/** Display name of the selected coach (cartoon, anime and custom coaches are just "Coach") */
export const useCoachName = (): string => {
  const style = useAtomValue(coachStyleAtom);
  const folders = useFolderCoaches();
  if (style === BUILTIN_COACH) return "Maid";
  if (style.startsWith(FOLDER_COACH_PREFIX)) {
    return (
      folders.find((c) => c.id === style.slice(FOLDER_COACH_PREFIX.length))
        ?.name ?? "Coach"
    );
  }
  return "Coach";
};
