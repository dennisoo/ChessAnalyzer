import { createContext, ReactNode, useContext, useEffect } from "react";
import { createPortal } from "react-dom";
import { Box, ButtonBase, Drawer, IconButton, Stack, Typography } from "@mui/material";
import { Icon } from "@/components/icon";

const H = "var(--ca-heading-font)";
const HEADER = 48;
const FOOTER = 64;
const STRIP = 44;

/**
 * Board edge on a PhoneScreen: full width unless header, coach, moves and buttons would not fit any more.
 * `extra` = height of further fixed rows. Callers re-render on resize (useScreenSize).
 */
export const phoneBoardSize = (extra = 0) =>
  Math.max(240, Math.min(window.innerWidth, window.innerHeight - HEADER - FOOTER - STRIP - 100 - extra));

const leave = () => window.history.back();

/** Phone: the board page as one fixed screen. Nothing scrolls except a coach text that is too long. */
export default function PhoneScreen({
  title,
  onBack = leave,
  actions,
  coach,
  board,
  strip,
  footer,
  hidden = false,
}: {
  title: ReactNode;
  /** Back arrow and Android back button; default: previous page */
  onBack?: () => void;
  /** Icons on the right of the header */
  actions?: ReactNode;
  /** Above the board */
  coach: ReactNode;
  board: ReactNode;
  /** One line below the board */
  strip?: ReactNode;
  footer: ReactNode;
  /** Keeps the board (and its state) while the overview is shown */
  hidden?: boolean;
}) {
  useEffect(() => {
    if (hidden) return;
    // the page below must not scroll along with a touch on this screen
    const html = document.documentElement;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = "";
    };
  }, [hidden]);

  return createPortal(
    <Stack
      data-phone-screen
      sx={{
        position: "fixed",
        inset: 0,
        display: hidden ? "none" : undefined,
        zIndex: (th) => th.zIndex.appBar + 2, // above the bottom navigation, below drawers and dialogs
        // panels of some themes are translucent: opaque page color underneath
        background: (t) =>
          // light theme: the white speech bubble needs a darker ground
          t.palette.mode === "light" ? "var(--ca-panel-alt)" : "linear-gradient(var(--ca-panel), var(--ca-panel)), var(--ca-bg)",
        overflow: "hidden",
        // answers to pick from: all spare height goes above the board
        "&:has([data-phone-room]) [data-phone-strip]": { flexGrow: 0 },
      }}
    >
      <Stack direction="row" alignItems="center" height={HEADER} flexShrink={0} gap={0.5} px={0.5}>
        <IconButton aria-label="Back" data-phone-back={hidden ? undefined : ""} onClick={onBack}>
          <Icon icon="mdi:arrow-left" height={26} />
        </IconButton>
        <Box flex={1} minWidth={0}>
          {title}
        </Box>
        {actions}
      </Stack>
      {/* spare height goes half above, half below the board: it sits in the middle, the coach right on top of it */}
      <Box data-phone-coach flex="1 1 120px" minHeight={0} px={1} display="flex" flexDirection="column" sx={{ overflowY: "auto", overscrollBehavior: "contain" }}>
        {coach}
      </Box>
      <Box alignSelf="center" flexShrink={0} pt={0.75}>
        {board}
      </Box>
      {/* height kept when empty: the board never moves */}
      <Stack data-phone-strip flex={`1 0 ${STRIP}px`} justifyContent="center">
        {strip}
      </Stack>
      <Stack direction="row" alignItems="center" flexShrink={0} gap={1} px={1} pb={0.75} minHeight={FOOTER}>
        {footer}
      </Stack>
    </Stack>,
    document.body
  );
}

export const PhoneTitle = ({ children }: { children: ReactNode }) => (
  <Typography noWrap fontFamily={H} fontWeight={800} fontSize="1.15rem">
    {children}
  </Typography>
);

/** Small footer button: icon with a label, highlighted while its panel is open */
export function PhoneTool({ icon, label, onClick, active = false, disabled = false }: { icon: string; label: string; onClick: () => void; active?: boolean; disabled?: boolean }) {
  return (
    <ButtonBase
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      sx={{
        flex: "1 1 0",
        minWidth: 52,
        maxWidth: 84,
        height: 52,
        flexDirection: "column",
        borderRadius: 1.5,
        opacity: disabled ? 0.4 : 1,
        background: active ? "rgba(129,182,76,0.28)" : "var(--ca-button-secondary)",
        boxShadow: active ? "inset 0 0 0 2px #81b64c" : "0 3px 0 0 var(--ca-button-secondary-shadow)",
      }}
    >
      <Icon icon={icon} height={24} />
      <Typography component="span" sx={{ fontSize: "11px", lineHeight: "14px", fontWeight: 700 }}>
        {label}
      </Typography>
    </ButtonBase>
  );
}

/** Everything that does not fit on the board screen, opened from the bottom */
export function PhoneDrawer({ open, onClose, keepMounted = false, children }: { open: boolean; onClose: () => void; keepMounted?: boolean; children: ReactNode }) {
  return (
    <Drawer
      anchor="bottom"
      open={open}
      onClose={onClose}
      ModalProps={{ keepMounted }}
      slotProps={{ paper: { sx: { borderRadius: "16px 16px 0 0", maxHeight: "80%" } } }}
    >
      <Stack direction="row" justifyContent="flex-end" flexShrink={0} px={0.5}>
        <IconButton aria-label="Close" onClick={onClose}>
          <Icon icon="mdi:close" height={24} />
        </IconButton>
      </Stack>
      <Stack gap={1.5} px={1.5} pb={2} sx={{ overflowY: "auto" }}>
        {children}
      </Stack>
    </Drawer>
  );
}

export type PhoneSlots = Partial<Record<"title" | "coach" | "strip" | "footer", HTMLElement | null>>;
/** Places of the board screen that panel content moves to; undefined = no such screen (desktop) */
export const PhoneSlotsContext = createContext<PhoneSlots | undefined>(undefined);

/** Desktop: renders in place. Phone board page: shows the content in that place of the board screen. */
export function PhoneSlot({ name, children }: { name: keyof PhoneSlots; children: ReactNode }) {
  const slots = useContext(PhoneSlotsContext);
  if (!slots) return <>{children}</>;
  const el = slots[name];
  return el ? createPortal(children, el) : null;
}
