import { isPhone } from "@/lib/phone";
import { useMemo, useState } from "react";
import { DEFAULT_POSITION, validateFen } from "chess.js";
import { isLegalPosition } from "@/lib/chess";
import {
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import { Icon } from "@/components/icon";
import PhoneScreen, { PhoneDrawer, PhoneTitle, PhoneTool, phoneBoardSize } from "@/components/phone/phoneScreen";
import { useScreenSize } from "@/hooks/useScreenSize";
import { CLASSIC_COLORS, getPieceImageUrl } from "@/constants";
import { useAtomValue } from "jotai";
import { BOARD_COLORS, boardColorAtom, pieceSetAtom } from "@/components/board/states";

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];
const PIECES = ["K", "Q", "R", "B", "N", "P"];
const EMPTY_FEN = "8/8/8/8/8/8/8/8 w - - 0 1";

type Placement = Record<string, string>; // "e4" -> "wP"
type Tool = string | "delete"; // "wK" ... oder Radierer

const placementFromFen = (fen: string): Placement => {
  const placement: Placement = {};
  fen
    .trim()
    .split(/\s+/)[0]
    .split("/")
    .forEach((row, r) => {
      let f = 0;
      for (const ch of row) {
        if (/\d/.test(ch)) {
          f += Number(ch);
        } else {
          const color = ch === ch.toUpperCase() ? "w" : "b";
          placement[`${FILES[f]}${8 - r}`] = `${color}${ch.toUpperCase()}`;
          f++;
        }
      }
    });
  return placement;
};

const fenFromPlacement = (placement: Placement): string =>
  Array.from({ length: 8 }, (_, r) => {
    let row = "";
    let empty = 0;
    for (let f = 0; f < 8; f++) {
      const piece = placement[`${FILES[f]}${8 - r}`];
      if (!piece) {
        empty++;
        continue;
      }
      if (empty) row += empty;
      empty = 0;
      row += piece[0] === "w" ? piece[1] : piece[1].toLowerCase();
    }
    return row + (empty ? empty : "");
  }).join("/");

interface Props {
  initialFen: string;
  onApply: (fen: string) => void;
  /** Phone: leaves the editor */
  onBack?: () => void;
}

/** Stellungseditor: Figuren setzen/entfernen, Zugrecht, Rochade, FEN */
export default function BoardEditor({ initialFen, onApply, onBack }: Props) {
  const pieceSet = useAtomValue(pieceSetAtom);
  const boardColors = BOARD_COLORS[useAtomValue(boardColorAtom)] ?? BOARD_COLORS.green;
  const [placement, setPlacement] = useState<Placement>(() => placementFromFen(initialFen));
  const [turn, setTurn] = useState<"w" | "b">((initialFen.trim().split(/\s+/)[1] as "w" | "b") ?? "w");
  const [castling, setCastling] = useState(() => initialFen.trim().split(/\s+/)[2] ?? "KQkq");
  const [tool, setTool] = useState<Tool>("wP");
  const [flipped, setFlipped] = useState(false);
  const [fenInput, setFenInput] = useState("");
  const [more, setMore] = useState(false);
  useScreenSize(); // phone: new board size after a resize

  // Rochaderechte nur, wenn König und Turm noch stehen (Checkboxen zeigen genau das)
  const canCastle = useMemo(() => {
    const ok = (sq: string, p: string) => placement[sq] === p;
    return {
      K: ok("e1", "wK") && ok("h1", "wR"),
      Q: ok("e1", "wK") && ok("a1", "wR"),
      k: ok("e8", "bK") && ok("h8", "bR"),
      q: ok("e8", "bK") && ok("a8", "bR"),
    };
  }, [placement]);
  const fen = useMemo(() => {
    const rights = (["K", "Q", "k", "q"] as const).filter((f) => castling.includes(f) && canCastle[f]).join("");
    return `${fenFromPlacement(placement)} ${turn} ${rights || "-"} - 0 1`;
  }, [placement, turn, castling, canCastle]);

  const validation = useMemo(() => {
    const v = validateFen(fen);
    if (!v.ok) return v.error;
    return isLegalPosition(fen) ? undefined : "Illegal position: the side not to move is in check, or there are too many pieces.";
  }, [fen]);

  const loadFen = (newFen: string) => {
    setPlacement(placementFromFen(newFen));
    const parts = newFen.trim().split(/\s+/);
    setTurn((parts[1] as "w" | "b") ?? "w");
    setCastling(parts[2] ?? "-");
  };

  const clickSquare = (square: string, remove = false) => {
    setPlacement((prev) => {
      const next = { ...prev };
      if (remove || tool === "delete" || prev[square] === tool) {
        delete next[square];
      } else {
        // Nur ein König pro Farbe
        if (tool[1] === "K") {
          for (const [sq, p] of Object.entries(next)) if (p === tool) delete next[sq];
        }
        next[square] = tool;
      }
      return next;
    });
  };

  const ranks = flipped ? [1, 2, 3, 4, 5, 6, 7, 8] : [8, 7, 6, 5, 4, 3, 2, 1];
  const files = flipped ? [...FILES].reverse() : FILES;

  const toggleCastle = (flag: string) =>
    setCastling((c) => (c.includes(flag) ? c.replace(flag, "") : c.replace("-", "") + flag));

  const phone = isPhone();
  const help = (
      <Typography fontSize="0.85rem" sx={{ opacity: 0.8 }}>
        {phone
          ? "Pick a piece, then tap squares to place it. Pick the eraser, then tap a piece to remove it."
          : "Pick a piece, then click squares to place it. Right-click removes a piece."}
      </Typography>
  );

  const palette = (
    <>
      {(["w", "b"] as const).map((color) => (
        <Stack key={color} direction="row" gap={0.5}>
          {PIECES.map((p) => (
            <PaletteButton
              key={p}
              active={tool === `${color}${p}`}
              onClick={() => setTool(`${color}${p}`)}
            >
              <img src={getPieceImageUrl(pieceSet, `${color}${p}`)} alt="" width={40} height={40} />
            </PaletteButton>
          ))}
          {color === "b" && (
            <PaletteButton active={tool === "delete"} onClick={() => setTool("delete")}>
              <Icon icon="mdi:eraser" height={28} />
            </PaletteButton>
          )}
        </Stack>
      ))}

    </>
  );

  const grid = (
      <Box
        display="grid"
        gridTemplateColumns="repeat(8, 1fr)"
        // flexShrink 0: sonst staucht das Panel das Brett und die Felder werden rechteckig
        sx={{ width: "100%", maxWidth: phone ? undefined : 400, aspectRatio: "1", flexShrink: 0, gridTemplateRows: "repeat(8, 1fr)", borderRadius: "4px", overflow: "hidden", alignSelf: "center" }}
      >
        {ranks.map((rank) =>
          files.map((file) => {
            const square = `${file}${rank}`;
            // a1 (Linie 0 + Reihe 1 = ungerade) ist ein dunkles Feld
            const dark = (FILES.indexOf(file) + rank) % 2 === 1;
            const piece = placement[square];
            return (
              <Box
                key={square}
                onClick={() => clickSquare(square)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  clickSquare(square, true);
                }}
                sx={{
                  cursor: "pointer",
                  backgroundColor: dark ? boardColors.dark : boardColors.light,
                  backgroundImage: piece ? `url(${getPieceImageUrl(pieceSet, piece)})` : undefined,
                  backgroundSize: "contain",
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "center",
                  minWidth: 0,
                  minHeight: 0,
                  "&:hover": { boxShadow: "inset 0 0 0 3px rgba(255,255,255,0.6)" },
                }}
              />
            );
          })
        )}
      </Box>
  );

  const side = (
      <Stack direction="row" alignItems="center" gap={1} flexWrap={phone ? "nowrap" : "wrap"}>
        <ToggleButtonGroup
          size="small"
          exclusive
          value={turn}
          onChange={(_, v) => v && setTurn(v)}
        >
          <ToggleButton value="w" sx={{ fontWeight: 700, textTransform: "none" }}>
            White to move
          </ToggleButton>
          <ToggleButton value="b" sx={{ fontWeight: 700, textTransform: "none" }}>
            Black to move
          </ToggleButton>
        </ToggleButtonGroup>

        <Button size="small" variant="outlined" onClick={() => setFlipped((f) => !f)} startIcon={<Icon icon="eva:flip-fill" />}>
          Flip
        </Button>
      </Stack>
  );

  const options = (
    <>

      <Stack direction="row" flexWrap="wrap" columnGap={1}>
        {[
          ["K", "White O-O"],
          ["Q", "White O-O-O"],
          ["k", "Black O-O"],
          ["q", "Black O-O-O"],
        ].map(([flag, label]) => (
          <FormControlLabel
            key={flag}
            control={<Checkbox size="small" checked={castling.includes(flag) && canCastle[flag as keyof typeof canCastle]} disabled={!canCastle[flag as keyof typeof canCastle]} onChange={() => toggleCastle(flag)} />}
            label={<Typography fontSize="0.85rem">{label}</Typography>}
          />
        ))}
      </Stack>

      <Stack direction="row" gap={1} flexWrap="wrap">
        <Button size="small" variant="outlined" onClick={() => loadFen(DEFAULT_POSITION)}>
          Starting position
        </Button>
        <Button size="small" variant="outlined" onClick={() => loadFen(EMPTY_FEN)}>
          Clear board
        </Button>
        <Button
          size="small"
          variant="outlined"
          onClick={() => navigator.clipboard?.writeText(fen)}
          startIcon={<Icon icon="mdi:content-copy" />}
        >
          Copy FEN
        </Button>
      </Stack>

      <Stack direction="row" gap={1}>
        <TextField
          size="small"
          fullWidth
          placeholder="Paste FEN…"
          value={fenInput}
          onChange={(e) => setFenInput(e.target.value)}
        />
        <Button
          variant="outlined"
          disabled={!validateFen(fenInput.trim()).ok}
          onClick={() => {
            loadFen(fenInput.trim());
            setFenInput("");
          }}
        >
          Load
        </Button>
      </Stack>

      <Typography fontSize="0.8rem" sx={{ opacity: 0.7, wordBreak: "break-all" }}>
        {fen}
      </Typography>

    </>
  );

  const error = validation && (
        <Typography fontSize="0.85rem" color="warning.main">
          {validation}
        </Typography>
  );

  const apply = (
      <Button
        variant="contained"
        size="large"
        disabled={!!validation}
        onClick={() => onApply(fen)}
        sx={phone ? { flexGrow: 1, height: 48, fontWeight: 800 } : { mt: 0.5, fontWeight: 800 }}
      >
        Analyze this position
      </Button>
  );

  if (phone)
    return (
      <PhoneScreen
        title={error || <PhoneTitle>Set up a position</PhoneTitle>}
        onBack={onBack}
        coach={
          <Stack mt="auto" gap={0.75}>
            {palette}
          </Stack>
        }
        board={<Box width={phoneBoardSize(40)}>{grid}</Box>}
        strip={<Box px={1} pt={1} pb={0.75}>{side}</Box>}
        footer={
          <>
            <PhoneTool icon="mdi:dots-horizontal" label="More" active={more} onClick={() => setMore(true)} />
            {apply}
            <PhoneDrawer open={more} onClose={() => setMore(false)}>
              {help}
              {options}
            </PhoneDrawer>
          </>
        }
      />
    );

  return (
    <Stack gap={1.5} width="100%" sx={{ overflowY: "auto", pr: 0.5 }}>
      {help}
      {palette}
      {grid}
      {side}
      {options}
      {error}
      {apply}
    </Stack>
  );
}

const PaletteButton = ({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) => (
  <Box
    onClick={onClick}
    sx={{
      width: 46,
      height: 46,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 1,
      cursor: "pointer",
      backgroundColor: active ? CLASSIC_COLORS.green : "rgba(255,255,255,0.08)",
      "&:hover": { backgroundColor: active ? CLASSIC_COLORS.green : "var(--ca-hover)" },
    }}
  >
    {children}
  </Box>
);
