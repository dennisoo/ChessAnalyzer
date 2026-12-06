// Game Analysis: where this (own) game left the user's repertoire, with a button to train or fill the gap.
import { useMemo } from "react";
import { useAtomValue } from "jotai";
import { useRouter } from "next/router";
import { Button, Stack, Typography } from "@mui/material";
import { Icon } from "@/components/icon";
import { gameAtom } from "@/sections/analysis/states";
import { mainAccountAtom, ownAccounts, ownColor } from "@/sections/mainAccount/states";
import { ALL_LINES, familySlug, seqText } from "../openingsFamily";
import { slotOf } from "./coachRepertoire";
import { repertoireExit } from "./holes";
import { myRepertoireAtom } from "./states";

export default function RepertoireRow() {
  const game = useAtomValue(gameAtom);
  const account = useAtomValue(mainAccountAtom);
  const mine = useAtomValue(myRepertoireAtom);
  const router = useRouter();
  const info = useMemo(() => {
    const h = game.getHeaders();
    const color = ownColor({ white: { name: h.White }, black: { name: h.Black } }, ownAccounts(account));
    const sans = game.history();
    if (!color || !sans.length) return undefined;
    const slot = slotOf(color, sans[0]);
    const lines = (mine[slot]?.lineIds ?? []).map((id) => ALL_LINES.find((l) => l.id === id)).filter((l) => !!l && l.color === color);
    if (!lines.length) return undefined;
    const exit = repertoireExit(sans, lines as NonNullable<(typeof lines)[number]>[]);
    if (!exit.lineId) return undefined;
    const own = exit.ply !== undefined && exit.ply % 2 === (color === "white" ? 0 : 1);
    return { slot, exit, own, move: exit.ply !== undefined ? seqText(sans, exit.ply, exit.ply + 1) : undefined };
  }, [game, account, mine]);
  if (!info) return null;
  const { exit, own, move, slot } = info;
  const line = ALL_LINES.find((l) => l.id === exit.lineId)!;
  const text =
    exit.ply === undefined
      ? "You stayed in your repertoire until your lines ended"
      : own
        ? `You left your repertoire with ${move}`
        : `Your opponent left your repertoire with ${move}`;
  const train = () => router.push(`/training?mode=openings&family=${familySlug(line.family)}&line=${line.id}`);
  const fill = () => router.push(`/training?mode=openings&rep=${slot}`);
  return (
    <Stack direction="row" alignItems="center" justifyContent="center" gap={1} flexWrap="wrap">
      <Icon icon="mdi:book-open-page-variant" width={18} color="#81b64c" />
      <Typography fontSize="0.85rem">{text}</Typography>
      <Button size="small" onClick={exit.ply !== undefined && !own ? fill : train}>
        {exit.ply !== undefined && !own ? "Add an answer" : "Train this line"}
      </Button>
    </Stack>
  );
}
