import { PageTitle } from "@/components/pageTitle";
import Board from "@/sections/play/board";
import GameInProgress from "@/sections/play/gameInProgress";
import GameRecap from "@/sections/play/gameRecap";
import GameSetup from "@/sections/play/gameSetup";
import GameInfo from "@/sections/play/gameInfo";
import {
  coachLineAtom,
  gameAtom,
  isGameInProgressAtom,
} from "@/sections/play/states";
import CoachPanel from "@/sections/training/coachPanel";
import { Box, Stack } from "@mui/material";
import { useAtomValue } from "jotai";
import { isPhone } from "@/lib/phone";

export default function Play() {
  const isGameInProgress = useAtomValue(isGameInProgressAtom);
  const hasMoves = useAtomValue(gameAtom).history().length > 0;
  const coachLine = useAtomValue(coachLineAtom);
  const phone = isPhone();

  return (
    <Stack
      direction="row"
      flexWrap="wrap"
      gap={phone ? 1 : { xs: 4, md: 3 }}
      justifyContent="center"
      // stretch: like the game review, the panel spans the whole board column
      alignItems="stretch"
    >
      <PageTitle title="Chess Analyzer - Play" />

      <Board />

      <Box
        flex="1 1 260px"
        minWidth={0}
        maxWidth={520}
        position="relative"
        borderRadius={2}
        // as tall as the Game Analysis panel (down to the window edge), at least as tall as the board column
        minHeight={{ md: "calc(var(--ca-app-h) - 30px)" }}
        sx={{ background: "var(--ca-panel)", boxShadow: "0 4px 0 0 var(--ca-shadow)" }}
      >
      {/* md+: absolute, so the content never makes the row taller than the board column; it scrolls instead */}
      <Stack
        gap={2}
        p={phone ? 1.5 : 2.5}
        position={{ xs: "relative", md: "absolute" }}
        sx={{ inset: { md: 0 }, overflowY: phone ? undefined : "auto" }}
      >
        {(isGameInProgress || hasMoves) && (
          <CoachPanel
            text={coachLine?.text ?? "Good luck!"}
            mood={coachLine?.mood ?? "neutral"}
            minHeight={90}
            avatarSize={72}
          />
        )}
        {(isGameInProgress || hasMoves) && <GameInfo />}
        {/* GameInProgress stays mounted (renders nothing when idle): it watches for the game end */}
        <GameInProgress />
        {!isGameInProgress && (hasMoves ? <GameRecap /> : <GameSetup />)}
      </Stack>
      </Box>
    </Stack>
  );
}
