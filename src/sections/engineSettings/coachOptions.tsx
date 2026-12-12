import { useRef, useState } from "react";
import { Box, Button, Grid2 as Grid, IconButton, Stack, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import { Icon } from "@/components/icon";
import { useAtom } from "jotai";
import { CoachStyle, coachStyleAtom } from "../analysis/review/states";
import CoachFace, { CoachMood } from "../analysis/review/coachFace";
import AnimeCoachFace from "../analysis/review/animeCoachFace";
import FolderCoachFace, {
  BUILTIN_COACH,
  FOLDER_COACH_PREFIX,
  MaidCoachFace,
  useFolderCoaches,
} from "../analysis/review/folderCoachFace";
import { getDesktopBridge } from "@/lib/desktop";
import RemoveButton from "./removeButton";
import { COACH_MOODS, useCustomCoachImages } from "../analysis/review/customCoach";

const OPTIONS: { value: CoachStyle; label: string; sub: string }[] = [
  { value: BUILTIN_COACH, label: "Maid", sub: "anime coach" },
  { value: "cartoon", label: "Expressive", sub: "cartoon coach" },
  { value: "anime", label: "Mira", sub: "anime coach" },
  { value: "custom", label: "Custom", sub: "your own images" },
];

const Preview = ({ value }: { value: CoachStyle }) => {
  if (value === BUILTIN_COACH) return <MaidCoachFace mood="happy" size={40} />;
  if (value.startsWith(FOLDER_COACH_PREFIX))
    return <FolderCoachFace id={value.slice(FOLDER_COACH_PREFIX.length)} mood="happy" size={40} />;
  if (value === "cartoon") return <CoachFace mood="happy" size={40} />;
  if (value === "anime") return <AnimeCoachFace mood="happy" size={40} />;
  return <Icon icon="mdi:image-plus" height={32} />;
};

/** Auswahl, welcher Coach in der Analyse spricht (+ eigene Bilder hochladen) */
export default function CoachOptions() {
  const [coachStyle, setCoachStyle] = useAtom(coachStyleAtom);
  const folderCoaches = useFolderCoaches();
  const coachesBridge = getDesktopBridge()?.coaches;
  const [error, setError] = useState("");
  const selected = folderCoaches.find((c) => coachStyle === `${FOLDER_COACH_PREFIX}${c.id}`);

  // Android: the new coach is selected right away, the reload fetches list and images again
  const importCoach = async () => {
    setError("");
    try {
      const id = await coachesBridge?.importZip?.();
      if (!id) return;
      setCoachStyle(`${FOLDER_COACH_PREFIX}${id}`);
      await coachesBridge?.reload?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };
  const removeCoach = async (id: string) => {
    await coachesBridge?.remove?.(id);
    setCoachStyle("cartoon");
    await coachesBridge?.reload?.();
  };
  // Eingebaute Coaches + jeder Ordner unter coaches/ als weiterer Coach (Name = Ordnername)
  const options = [
    ...OPTIONS,
    ...folderCoaches.map((c) => ({ value: `${FOLDER_COACH_PREFIX}${c.id}` as CoachStyle, label: c.name, sub: c.sub })),
  ];

  return (
    <Grid container justifyContent="center" alignItems="center" size={12} gap={1.5} direction="column">
      <Stack direction="row" alignItems="center" gap={2} flexWrap="wrap" justifyContent="center">
        <Typography fontWeight={600}>Coach</Typography>
        <ToggleButtonGroup
          exclusive
          sx={{
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 1,
            "& .MuiToggleButtonGroup-grouped": {
              border: "1px solid var(--ca-hover) !important",
              borderRadius: "8px !important",
              m: "0 !important",
            },
          }}
          value={coachStyle}
          onChange={(_, v: CoachStyle | null) => v && setCoachStyle(v)}
        >
          {options.map((o) => (
            <ToggleButton key={o.value} value={o.value} sx={{ textTransform: "none", gap: 1, py: 0.5 }}>
              <Preview value={o.value} />
              <Stack alignItems="flex-start">
                <Typography fontWeight={600} fontSize="0.9rem">{o.label}</Typography>
                <Typography fontSize="0.72rem" sx={{ opacity: 0.7 }}>{o.sub}</Typography>
              </Stack>
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Stack>

      {coachStyle === "custom" && <CustomCoachUploads />}
      {coachesBridge?.openFolder && (
        <Button size="small" variant="text" color="inherit" onClick={() => coachesBridge.openFolder?.().catch(() => {})}>
          Open coaches folder
        </Button>
      )}
      {coachesBridge?.importZip && (
        <>
          <Stack direction="row" gap={1} flexWrap="wrap" justifyContent="center">
            <Button variant="outlined" color="inherit" onClick={importCoach}>
              Import coach
            </Button>
            {selected && <RemoveButton name={selected.name} onRemove={() => removeCoach(selected.id)} />}
          </Stack>
          <Typography variant="body2" textAlign="center">
            Pick a ZIP of a folder with one image per mood, e.g. happy.png.
          </Typography>
          {error && (
            <Typography variant="body2" color="error" textAlign="center">
              {error}
            </Typography>
          )}
        </>
      )}
    </Grid>
  );
}

function CustomCoachUploads() {
  const { urls, setImage } = useCustomCoachImages();

  return (
    <Box textAlign="center">
      <Typography fontSize="0.8rem" sx={{ opacity: 0.75 }} mb={1}>
        Upload an image for each reaction. One image is enough: missing reactions use a similar one.
      </Typography>
      <Stack direction="row" gap={1.2} flexWrap="wrap" justifyContent="center">
        {COACH_MOODS.map(({ mood, label, hint }) => (
          <MoodSlot key={mood} mood={mood} label={label} hint={hint} url={urls[mood]} onChange={setImage} />
        ))}
      </Stack>
    </Box>
  );
}

function MoodSlot({
  mood,
  label,
  hint,
  url,
  onChange,
}: {
  mood: CoachMood;
  label: string;
  hint: string;
  url?: string;
  onChange: (mood: CoachMood, file: Blob | undefined) => Promise<void>;
}) {
  const input = useRef<HTMLInputElement>(null);

  return (
    <Stack alignItems="center" gap={0.4} width={84}>
      <Box
        onClick={() => input.current?.click()}
        title={`Choose image for "${label}" (${hint})`}
        sx={{
          position: "relative",
          width: 72,
          height: 72,
          borderRadius: 1.5,
          cursor: "pointer",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: url ? "none" : "2px dashed rgba(255,255,255,0.3)",
          backgroundColor: "rgba(255,255,255,0.06)",
          "&:hover": { backgroundColor: "var(--ca-hover)" },
        }}
      >
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt={label} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <Icon icon="mdi:plus" height={26} />
        )}
        {url && (
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              onChange(mood, undefined);
            }}
            sx={{ position: "absolute", top: 2, right: 2, p: 0.2, backgroundColor: "rgba(0,0,0,0.55)", color: "#fff" }}
            title="Remove"
          >
            <Icon icon="mdi:close" height={14} />
          </IconButton>
        )}
      </Box>
      <Typography fontSize="0.75rem" fontWeight={600}>{label}</Typography>
      <Typography fontSize="0.65rem" sx={{ opacity: 0.6 }} textAlign="center" lineHeight={1.1}>
        {hint}
      </Typography>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onChange(mood, file);
          e.target.value = "";
        }}
      />
    </Stack>
  );
}
