import { useEffect, useState } from "react";
import { FolderCoach, getDesktopBridge } from "@/lib/desktop";
import CoachFace, { CoachMood } from "./coachFace";

/** Präfix im gespeicherten Coach-Stil für Coaches aus dem Ordner coaches/<id>/ */
export const FOLDER_COACH_PREFIX = "folder:";
/** Eingebauter Coach „Maid“: eigene Bilder in public/coach/maid/ */
export const BUILTIN_COACH = "maid";

export function MaidCoachFace({ mood, size = 64 }: { mood: CoachMood; size?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/coach/${BUILTIN_COACH}/${mood}.svg`}
      alt="Coach Maid"
      width={size}
      height={size}
      draggable={false}
      style={{ display: "block", objectFit: "contain" }}
    />
  );
}

let coachesPromise: Promise<FolderCoach[]> | null = null;

/** Gefundene Ordner-Coaches (nur Desktop); einmal pro Sitzung abgefragt */
export const useFolderCoaches = (): FolderCoach[] => {
  const [coaches, setCoaches] = useState<FolderCoach[]>([]);
  useEffect(() => {
    const bridge = getDesktopBridge()?.coaches;
    if (!bridge) return;
    let alive = true;
    (coachesPromise ??= bridge.list().catch(() => [])).then((c) => alive && setCoaches(c));
    return () => {
      alive = false;
    };
  }, []);
  return coaches;
};

/** Coach aus dem Ordner coaches/<id>/: ein Bild pro Stimmung; fehlt der Ordner, springt der Cartoon-Coach ein */
export default function FolderCoachFace({ id, mood, size = 64 }: { id: string; mood: CoachMood; size?: number }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <CoachFace mood={mood} size={Math.round((size * 64) / 72)} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/coaches/${id}/${mood}`}
      alt={`Coach ${id}`}
      width={size}
      height={size}
      draggable={false}
      onError={() => setFailed(true)}
      style={{ display: "block", objectFit: "contain" }}
    />
  );
}
