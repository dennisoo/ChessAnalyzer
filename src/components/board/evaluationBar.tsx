import { CLASSIC_COLORS } from "@/constants";
import { Box, Grid2 as Grid, Typography } from "@mui/material";
import { PrimitiveAtom, atom, useAtomValue } from "jotai";
import { useEffect, useState } from "react";
import { getEvaluationBarValue } from "@/lib/chess";
import { Color } from "@/types/enums";
import { CurrentPosition, LineEval } from "@/types/eval";

interface Props {
  height: number;
  boardOrientation?: Color;
  currentPositionAtom?: PrimitiveAtom<CurrentPosition>;
  /** Horizontal bar above the board (phone); the side at the bottom of the board fills from the left */
  flat?: boolean;
}

const EMPTY_POSITION_ATOM = atom<CurrentPosition>({});

const evalTextSx = {
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  fontSize: "11px",
  fontWeight: 700,
  letterSpacing: 0,
  fontVariantNumeric: "tabular-nums",
  lineHeight: 1,
  textAlign: "center",
  width: "100%",
  py: "7px",
} as const;

/** Matt-/Pattstellung der Partie-Analyse: Tiefe 0, keine Folge, aber ein fester Wert */
const isTerminal = (line: LineEval) => line.depth === 0 && !line.pv.length;

// Matt auf dem Brett (keine Folge): Ergebnis statt "M1"
const barValue = (p: NonNullable<CurrentPosition["eval"]>) => {
  const v = getEvaluationBarValue(p);
  const l = p.lines[0];
  return isTerminal(l) && l.mate ? { ...v, label: l.mate > 0 ? "1-0" : "0-1" } : v;
};

const TEXT_ON_WHITE = "#5c5a57";
const TEXT_ON_DARK = "#a7a6a2";

export default function EvaluationBar({
  height,
  boardOrientation,
  currentPositionAtom = EMPTY_POSITION_ATOM,
  flat = false,
}: Props) {
  const position = useAtomValue(currentPositionAtom);
  // Startwert direkt aus der aktuellen Stellung: sonst startet die Bar bei 50 %
  // und faehrt nach jedem Seitenwechsel per Transition auf den echten Wert.
  const [evalBar, setEvalBar] = useState(() => {
    const bestLine = position?.eval?.lines?.[0];
    if (position?.eval && bestLine && (bestLine.depth >= 6 || isTerminal(bestLine))) {
      return barValue(position.eval);
    }
    return { whiteBarPercentage: 50, label: "0.0" };
  });
  // Transition erst nach dem ersten Paint aktivieren
  const [animate, setAnimate] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setAnimate(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const bestLine = position?.eval?.lines[0];
    if (!position.eval || !bestLine || (bestLine.depth < 6 && !isTerminal(bestLine))) return;

    const evalBar = barValue(position.eval);
    setEvalBar((prev) =>
      prev.whiteBarPercentage === evalBar.whiteBarPercentage && prev.label === evalBar.label ? prev : evalBar
    );
  }, [position]);

  if (flat) {
    const white = boardOrientation === Color.White;
    const share = white ? evalBar.whiteBarPercentage : 100 - evalBar.whiteBarPercentage;
    // The label sits on the side that is better, like in the vertical bar
    const labelLeft = evalBar.whiteBarPercentage >= 50 === white;
    return (
      <Box
        role="img"
        aria-label={`Evaluation ${evalBar.label}`}
        sx={{
          position: "relative",
          width: "100%",
          height: 20,
          borderRadius: "4px",
          overflow: "hidden",
          backgroundColor: white ? CLASSIC_COLORS.evalBlack : CLASSIC_COLORS.evalWhite,
        }}
      >
        <Box
          sx={{
            height: "100%",
            width: "100%",
            transformOrigin: "left",
            transform: `scaleX(${share / 100})`,
            transition: animate ? "transform 0.6s ease-out" : "none",
            backgroundColor: white ? CLASSIC_COLORS.evalWhite : CLASSIC_COLORS.evalBlack,
          }}
        />
        <Typography
          color={evalBar.whiteBarPercentage >= 50 ? TEXT_ON_WHITE : TEXT_ON_DARK}
          sx={{ ...evalTextSx, py: 0, px: 1, width: "auto", position: "absolute", top: "50%", transform: "translateY(-50%)", [labelLeft ? "left" : "right"]: 0 }}
        >
          {evalBar.label}
        </Typography>
      </Box>
    );
  }

  return (
    <Grid
      container
      justifyContent="center"
      alignItems="center"
      width={{ xs: "1.6rem", sm: "2rem" }}
      height={height}
      overflow="hidden"
      borderRadius={{ xs: "3px", sm: "5px" }}
    >
      <Box
        sx={{
          backgroundColor:
            boardOrientation === Color.White ? CLASSIC_COLORS.evalBlack : CLASSIC_COLORS.evalWhite,
          transition: animate ? "height 1s" : "none",
        }}
        height={`${
          boardOrientation === Color.White
            ? 100 - evalBar.whiteBarPercentage
            : evalBar.whiteBarPercentage
        }%`}
        width="100%"
        borderRadius={
          evalBar.whiteBarPercentage === 100
            ? { xs: "3px", sm: "5px" }
            : { xs: "3px 3px 0 0", sm: "5px 5px 0 0" }
        }
      >
        <Typography
          color={boardOrientation === Color.White ? TEXT_ON_DARK : TEXT_ON_WHITE}
          sx={evalTextSx}
        >
          {(evalBar.whiteBarPercentage < 50 &&
            boardOrientation === Color.White) ||
          (evalBar.whiteBarPercentage >= 50 && boardOrientation === Color.Black)
            ? evalBar.label
            : ""}
        </Typography>
      </Box>

      <Box
        sx={{
          backgroundColor:
            boardOrientation === Color.White ? CLASSIC_COLORS.evalWhite : CLASSIC_COLORS.evalBlack,
          transition: animate ? "height 1s" : "none",
        }}
        height={`${
          boardOrientation === Color.White
            ? evalBar.whiteBarPercentage
            : 100 - evalBar.whiteBarPercentage
        }%`}
        width="100%"
        display="flex"
        alignItems="flex-end"
        borderRadius={
          evalBar.whiteBarPercentage === 100
            ? { xs: "3px", sm: "5px" }
            : { xs: "0 0 3px 3px", sm: "0 0 5px 5px" }
        }
      >
        <Typography
          color={boardOrientation === Color.White ? TEXT_ON_WHITE : TEXT_ON_DARK}
          sx={evalTextSx}
        >
          {(evalBar.whiteBarPercentage >= 50 &&
            boardOrientation === Color.White) ||
          (evalBar.whiteBarPercentage < 50 && boardOrientation === Color.Black)
            ? evalBar.label
            : ""}
        </Typography>
      </Box>
    </Grid>
  );
}
