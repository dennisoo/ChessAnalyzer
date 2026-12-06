// Small Home card: shows a new Switch/Deepen opening verdict until the user opens it once.
import { useMemo } from "react";
import { useAtom, useAtomValue } from "jotai";
import { Button, Stack, Typography } from "@mui/material";
import { Icon } from "@/components/icon";
import NavLink from "@/components/NavLink";
import { mainAccountAtom } from "@/sections/mainAccount/states";
import { useWeaknessData } from "@/sections/home/weaknesses/useWeaknessData";
import { adviseRepertoire, type Verdict } from "./advice";
import { choiceById, SLOT_LABEL } from "./coachRepertoire";
import { useClubStats, myRepertoireAtom, repertoireLevelAtom, seenVerdictsAtom } from "./states";

const keyOf = (v: Verdict) => `${v.slot}|${v.kind}|${v.current}|${v.suggest}`;

export default function OpeningAdviceHomeCard({ sx }: { sx: object }) {
  const account = useAtomValue(mainAccountAtom);
  const { features, report } = useWeaknessData(account);
  const mine = useAtomValue(myRepertoireAtom);
  const club = useClubStats();
  const levelSel = useAtomValue(repertoireLevelAtom);
  const [seen, setSeen] = useAtom(seenVerdictsAtom);
  const v = useMemo(() => {
    if (!features?.length) return undefined;
    const { verdicts } = adviseRepertoire({ features, report, mine, club, level: levelSel === "auto" ? undefined : levelSel });
    return verdicts.find((x) => (x.kind === "switch" || x.kind === "deepen") && x.confidence === "ok" && !seen.includes(keyOf(x)));
  }, [features, report, mine, levelSel, seen, club]);
  if (!v) return null;
  const c = choiceById(v.suggest);
  const sw = v.kind === "switch";
  return (
    <Stack sx={sx} p={2} gap={1}>
      <Stack direction="row" alignItems="center" gap={1}>
        <Icon icon="mdi:school" width={22} color="#81b64c" />
        <Typography fontFamily="var(--ca-heading-font)" fontWeight={800} fontSize="1.1rem">
          Opening tip
        </Typography>
      </Stack>
      <Typography fontSize="0.8rem" fontWeight={700} sx={{ opacity: 0.8 }}>
        {SLOT_LABEL[v.slot]}
      </Typography>
      <Typography fontWeight={800} lineHeight={1.25}>
        {sw ? `Try the ${c?.title} instead of the ${v.current}` : `Deepen your ${v.current}`}
      </Typography>
      <Typography fontSize="0.85rem" lineHeight={1.35}>
        {v.reasons[0]}
      </Typography>
      <NavLink href="/training?mode=openings">
        <Button
          fullWidth
          variant="contained"
          onClick={() => setSeen([...seen, keyOf(v)].slice(-30))}
          sx={{ fontFamily: "var(--ca-heading-font)", fontWeight: 800, backgroundColor: "#81b64c", "&:hover": { backgroundColor: "#6f9d40" } }}
        >
          See the coach&apos;s advice
        </Button>
      </NavLink>
    </Stack>
  );
}
