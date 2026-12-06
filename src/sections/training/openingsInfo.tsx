import { ReactNode, useState } from "react";
import { useRouter } from "next/router";
import { Icon } from "@/components/icon";
import { Box, Button, Chip, Stack, Tab, Tabs, Typography } from "@mui/material";
import MiniBoard from "@/components/board/miniBoard";
import { OpeningLine } from "./openingLines";
import { FamilyInfo, seqText, trapFens } from "./openingsFamily";
import { STRUCTURES, Trap, familyTrapList } from "./openingExtras";
import CoachPanel from "./coachPanel";
import { OPENING_PLANS } from "./openingPlans";

const trapComment = (falls: Trap["falls"]) =>
  falls === "both"
    ? "This one is a knife fight: learn it before you walk in."
    : falls
      ? `${falls === "white" ? "White" : "Black"} falls for this, so play it as ${falls === "white" ? "Black" : "White"} and avoid it as ${falls === "white" ? "White" : "Black"}.`
      : "Remember the pattern, it can win you a game.";

const H = "var(--ca-heading-font)";
const GREEN = "#81b64c";
/** Box nested inside the panel: clearly visible in dark themes too. */
export const nestedSx = { background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.16)" } as const;

export const Bullets = ({ items }: { items: string[] }) => (
  <Box component="ul" m={0} pl={2.5} sx={{ fontSize: "0.9rem", lineHeight: 1.5 }}>
    {items.map((k, i) => (
      <li key={`${i}-${k}`}>{k}</li>
    ))}
  </Box>
);

/** "You play White/Black": the side this line is trained from. */
export const SideBadge = ({ color }: { color: "white" | "black" }) => (
  <Chip
    size="small"
    label={`You play ${color === "white" ? "White" : "Black"}`}
    sx={{
      fontWeight: 700,
      border: "1px solid rgba(128,128,128,0.6)",
      ...(color === "white" ? { background: "#f4f1ea", color: "#312e2b" } : { background: "#312e2b", color: "#f4f1ea" }),
    }}
  />
);

export const Sub = ({ children }: { children: ReactNode }) => (
  <Typography fontFamily={H} fontWeight={800} fontSize="0.9rem" mt={0.5}>
    {children}
  </Typography>
);

/** Trap on a read-only board, stepped with Prev/Next. */
export function TrapViewer({ name, moves, explanation, falls }: Trap) {
  const { fens, sans } = trapFens(moves);
  const [i, setI] = useState(0);
  const last = i > 0 ? sans[i - 1] : undefined;
  return (
    <Stack gap={1} p={1.5} borderRadius={2} sx={nestedSx}>
      <Typography fontWeight={800}>{name}</Typography>
      <Stack direction="row" gap={1.5} alignItems="flex-start" flexWrap="wrap">
        <MiniBoard fen={fens[i]} size={150} />
        <Stack gap={1} flex="1 1 160px" minWidth={0}>
          <Typography fontSize="0.8rem" sx={{ opacity: 0.75, wordBreak: "break-word" }}>
            {seqText(sans)}
          </Typography>
          <Stack direction="row" gap={1} alignItems="center">
            <Button size="small" variant="outlined" disabled={i === 0} onClick={() => setI(i - 1)}>
              Prev
            </Button>
            <Button size="small" variant="contained" disabled={i >= sans.length} onClick={() => setI(i + 1)}>
              Next
            </Button>
            <Typography fontSize="0.8rem" fontWeight={700}>
              {last ? seqText(sans, i - 1, i) : "Start"}
            </Typography>
          </Stack>
          <AnalyzeButton fen={fens[i]} />
        </Stack>
      </Stack>
      <Typography fontSize="0.88rem" lineHeight={1.5}>
        {explanation}
      </Typography>
      {i >= sans.length && <CoachPanel text={trapComment(falls)} avatarSize={40} minHeight={0} />}
    </Stack>
  );
}

/** `falls`: only traps this side falls for (the counter view shows those the opening's owner falls for). */
export const FamilyTraps = ({ family, falls }: { family?: FamilyInfo; falls?: "white" | "black" }) => {
  const traps = (family ? familyTrapList(family.family, family.data?.traps) : []).filter((t) => !falls || t.falls === falls);
  return traps.length ? (
    <Stack gap={1.2}>
      {traps.map((t) => (
        <TrapViewer key={t.name} {...t} />
      ))}
    </Stack>
  ) : (
    <Typography fontSize="0.9rem" sx={{ opacity: 0.7 }}>
      No traps for this family yet.
    </Typography>
  );
};

/** Typical pawn structures of a family: board, plans for both sides, one coach sentence. */
export function StructureCards({ family, size = 150, coach = true }: { family?: FamilyInfo; size?: number; coach?: boolean }) {
  const list = STRUCTURES.filter((s) => s.family === family?.family);
  if (!list.length) return null;
  return (
    <Stack gap={1.2}>
      {list.map((s) => (
        <Stack key={s.name} gap={1} p={1.5} borderRadius={2} sx={nestedSx}>
          <Typography fontWeight={800}>{s.name}</Typography>
          <Stack direction="row" gap={1.5} alignItems="flex-start" flexWrap="wrap">
            <MiniBoard fen={s.fen} size={size} />
            <Stack gap={0.6} flex="1 1 200px" minWidth={0}>
              <Sub>White</Sub>
              <Bullets items={s.white} />
              <Sub>Black</Sub>
              <Bullets items={s.black} />
            </Stack>
          </Stack>
          {coach && <CoachPanel text={s.coach} avatarSize={40} minHeight={0} />}
        </Stack>
      ))}
    </Stack>
  );
}

/** Tabs under the coach bubble in the lesson. */
export default function InfoTabs({
  line,
  family,
  moves,
  peek,
  onPeek,
  movesLocked,
}: {
  line: OpeningLine;
  family?: FamilyInfo;
  /** played plies: label + why */
  moves: { label: string; why?: string }[];
  peek?: number;
  onPeek: (i: number) => void;
  movesLocked: boolean;
}) {
  const [tab, setTab] = useState("plan");
  const d = family?.data;
  const own = d?.typicalPlans[line.color] ?? [];
  return (
    <Stack gap={1.2}>
      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        variant="scrollable"
        scrollButtons={false}
        sx={{ minHeight: 34, "& .MuiTab-root": { minHeight: 34, py: 0, fontWeight: 700, textTransform: "none" } }}
        TabIndicatorProps={{ style: { backgroundColor: GREEN } }}
      >
        <Tab value="plan" label="Game plan" />
        <Tab value="ideas" label="Ideas" />
        <Tab value="traps" label="Traps" />
        <Tab value="moves" label="Move list" />
      </Tabs>
      <Box minHeight={140}>
        {tab === "ideas" && (
          <Stack gap={0.8}>
            <Sub>Key ideas</Sub>
            <Bullets items={line.keyIdeas} />
            {line.plans.length > 0 && (
              <>
                <Sub>Plans</Sub>
                <Bullets items={line.plans} />
              </>
            )}
          </Stack>
        )}
        {tab === "plan" &&
          (OPENING_PLANS[family?.family ?? ""] ? (
            <GamePlan family={family} side={line.color} size={120} />
          ) : (
            <Stack gap={0.8}>
              <Typography fontSize="0.9rem" lineHeight={1.5}>
                {d?.structures ?? "No structure notes for this family yet."}
              </Typography>
              {own.length > 0 && <Bullets items={own} />}
            </Stack>
          ))}
        {tab === "traps" && <FamilyTraps family={family} />}
        {tab === "moves" &&
          (movesLocked ? (
            <Typography fontSize="0.9rem" sx={{ opacity: 0.7 }}>
              The move list is hidden during the test.
            </Typography>
          ) : moves.length === 0 ? (
            <Typography fontSize="0.9rem" sx={{ opacity: 0.7 }}>
              No moves played yet.
            </Typography>
          ) : (
            <Stack gap={0.4}>
              {moves.map((m, i) => (
                <Stack
                  key={i}
                  direction="row"
                  gap={1}
                  onClick={() => m.why && onPeek(i)}
                  sx={{
                    px: 1,
                    py: 0.4,
                    borderRadius: 1,
                    cursor: m.why ? "pointer" : "default",
                    background: peek === i ? "rgba(129,182,76,0.35)" : "rgba(255,255,255,0.1)",
                    "&:hover": m.why ? { filter: "brightness(1.2)" } : undefined,
                  }}
                >
                  <Typography fontWeight={800} fontSize="0.85rem" flexShrink={0} minWidth={56}>
                    {m.label}
                  </Typography>
                  <Typography fontSize="0.82rem" sx={{ opacity: 0.85 }}>
                    {m.why ?? ""}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          ))}
      </Box>
    </Stack>
  );
}

/** Opens a position in the Sandbox (analysis board, ?fen=). */
export function AnalyzeButton({ fen }: { fen: string }) {
  const router = useRouter();
  return (
    <Button
      size="small"
      variant="outlined"
      startIcon={<Icon icon="mdi:chart-line" width={18} height={18} />}
      onClick={(e) => {
        e.stopPropagation(); // also used inside clickable cards
        router.push({ pathname: "/analysis", query: { fen } });
      }}
      sx={{ alignSelf: "flex-start", fontWeight: 700, textTransform: "none" }}
    >
      Analyze this position
    </Button>
  );
}

/**
 * Game plan of a family beside the moves: typical structure, where the pieces go, plans and typical mistakes
 * for both sides, the trainee's side (`side`) first.
 */
export function GamePlan({ family, side, size = 150 }: { family?: FamilyInfo; side: "white" | "black"; size?: number }) {
  const p = family ? OPENING_PLANS[family.family] : undefined;
  if (!family || !p) return null;
  const st = STRUCTURES.find((s) => s.family === family.family);
  const plans = family.data?.typicalPlans;
  const sides: ("white" | "black")[] = side === "white" ? ["white", "black"] : ["black", "white"];
  return (
    <Stack gap={1.2}>
      <Stack direction="row" gap={1.5} flexWrap="wrap" alignItems="flex-start">
        {st && (
          <Stack alignItems="center" gap={0.5} width={size}>
            <MiniBoard fen={st.fen} size={size} orientation={side} />
            <Typography fontSize="0.75rem" textAlign="center" sx={{ opacity: 0.85 }}>
              {st.name}
            </Typography>
          </Stack>
        )}
        <Stack flex="1 1 220px" gap={0.4} minWidth={0}>
          <Sub>Pawn structure</Sub>
          <Typography fontSize="0.9rem" lineHeight={1.5}>
            {p.pawns}
          </Typography>
        </Stack>
      </Stack>
      {sides.map((c) => (
        <Stack key={c} gap={0.3} p={1.5} borderRadius={2} sx={nestedSx}>
          <Typography fontWeight={800}>
            {c === side ? "You" : "Your opponent"} ({c === "white" ? "White" : "Black"})
          </Typography>
          <Sub>Where the pieces go</Sub>
          <Bullets items={p.pieces[c]} />
          {plans && plans[c].length > 0 && (
            <>
              <Sub>Plans</Sub>
              <Bullets items={plans[c]} />
            </>
          )}
          <Sub>Typical mistakes</Sub>
          <Bullets items={p.mistakes[c]} />
        </Stack>
      ))}
    </Stack>
  );
}
