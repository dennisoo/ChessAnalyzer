import { Box, ButtonBase, Divider, Drawer, Typography } from "@mui/material";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { useAtomValue, useSetAtom } from "jotai";
import { Icon } from "@/components/icon";
import NavLink from "@/components/NavLink";
import MainAccountButton from "@/sections/mainAccount/mainAccountButton";
import { settingsDialogOpenAtom } from "@/sections/engineSettings/states";
import EngineSettingsButton from "@/sections/engineSettings/engineSettingsButton";
import { evaluationProgressAtom } from "@/sections/analysis/states";
import { getDesktopBridge } from "@/lib/desktop";
import ThemePicker from "./themePicker";
import { BulkProgress, MENU } from "./SideBar";

export const PHONE_NAV_HEIGHT = 60;

/** In the bar; the other sections are behind "More" */
const BAR = ["/home", "/", "/training", "/play"];
const bar = BAR.map((href) => MENU.find((m) => m.href === href)!);
const more = MENU.filter((m) => !BAR.includes(m.href));

const tabSx = (active: boolean) => ({
  width: "100%",
  height: "100%",
  flexDirection: "column",
  gap: 0.25,
  borderTop: "3px solid",
  borderTopColor: active ? "var(--ca-accent)" : "transparent",
  opacity: active ? 1 : 0.8,
});

const Label = ({ children }: { children: string }) => (
  // fixed size: the bar has a fixed height, whatever the system font size is
  <Typography noWrap sx={{ fontSize: "11px", lineHeight: "14px", fontWeight: 700 }}>
    {children}
  </Typography>
);

const rowSx = {
  width: "100%",
  minHeight: 56,
  px: 2,
  gap: 2,
  justifyContent: "flex-start",
  fontFamily: "var(--ca-heading-font)",
  fontWeight: 800,
  fontSize: "1.05rem",
} as const;

/** Android back button: close the top dialog or menu, else go one page back. False = leave the app. */
const handleBack = (): boolean => {
  const open = Array.from(document.querySelectorAll(".MuiModal-root:not(.MuiModal-hidden)")).at(-1);
  if (open) {
    (open.contains(document.activeElement) ? document.activeElement! : open).dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true })
    );
    return true;
  }
  // board screen: same as its back arrow (e.g. from the board to the overview)
  const back = document.querySelector<HTMLElement>("[data-phone-back]");
  if (back) {
    back.click();
    return true;
  }
  if (window.location.pathname === "/home" || window.history.length < 2) return false;
  window.history.back();
  return true;
};

/** What the phone needs from the page: back button, screen on while analyzing, board area without edge swipes */
function usePhoneSystem() {
  const analyzing = useAtomValue(evaluationProgressAtom) > 0;
  useEffect(() => {
    if (!analyzing) return;
    getDesktopBridge()?.setKeepAwake?.(true, "analysis");
    return () => getDesktopBridge()?.setKeepAwake?.(false, "analysis");
  }, [analyzing]);

  useEffect(() => {
    const w = window as Window & { __androidBack?: () => boolean };
    w.__androidBack = handleBack;
    const setBoardArea = getDesktopBridge()?.setBoardArea;
    let last = "";
    const timer =
      setBoardArea &&
      setInterval(() => {
        // a board inside a hidden PhoneScreen measures 0: take the visible one
        const r = Array.from(document.querySelectorAll("[data-boardid]")).map((b) => b.getBoundingClientRect()).find((b) => b.height > 0);
        const area = r ? [Math.round(r.top), Math.round(r.bottom)] : [0, 0];
        if (String(area) === last) return;
        last = String(area);
        setBoardArea(area[0], area[1]);
      }, 500);
    return () => {
      delete w.__androidBack;
      clearInterval(timer);
    };
  }, []);
}

/** The keyboard is open: leave the little remaining space to the page */
function useKeyboardOpen() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const update = () =>
      setOpen(
        window.innerHeight < window.screen.height * 0.7 && !!document.activeElement?.matches("input, textarea")
      );
    // focusout: the keyboard can be dismissed without a resize event
    const events = ["resize", "focusin", "focusout"] as const;
    events.forEach((e) => window.addEventListener(e, update));
    return () => events.forEach((e) => window.removeEventListener(e, update));
  }, []);
  return open;
}

/** Bottom navigation of the phone layout (replaces the side bar) */
export default function PhoneNav() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const openSettings = useSetAtom(settingsDialogOpenAtom);
  usePhoneSystem();
  const keyboard = useKeyboardOpen();

  useEffect(() => setOpen(false), [router.asPath]);

  return (
    <Box
      component="nav"
      sx={{
        position: "fixed",
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: (th) => th.zIndex.appBar,
        color: "text.primary",
        background: "var(--ca-bg)", // the navbar color of some themes is translucent
      }}
    >
      <BulkProgress />
      <Box
        display={keyboard ? "none" : "grid"}
        gridTemplateColumns="repeat(5, minmax(0, 1fr))"
        height="var(--ca-nav-h)"
        sx={{ background: "var(--ca-navbar)", borderTop: "1px solid var(--ca-border)" }}
      >
        {bar.map(({ text, icon, href }) => {
          const active = router.pathname === href;
          return (
            <NavLink key={href} href={href}>
              <ButtonBase component="span" sx={tabSx(active)} aria-current={active ? "page" : undefined}>
                <Image src={icon} alt="" width={26} height={26} />
                <Label>{text}</Label>
              </ButtonBase>
            </NavLink>
          );
        })}
        <ButtonBase
          sx={tabSx(open || more.some((m) => m.href === router.pathname))}
          onClick={() => setOpen(true)}
        >
          <Icon icon="mdi:menu" height={26} />
          <Label>More</Label>
        </ButtonBase>
      </Box>

      <Drawer
        anchor="bottom"
        open={open}
        onClose={() => setOpen(false)}
        slotProps={{ paper: { sx: { borderRadius: "16px 16px 0 0", pb: 1.5, pt: 1 } } }}
      >
        {more.map(({ text, icon, href }) => (
          <NavLink key={href} href={href}>
            <ButtonBase component="span" sx={rowSx}>
              <Image src={icon} alt="" width={30} height={30} />
              {text}
            </ButtonBase>
          </NavLink>
        ))}
        <ButtonBase
          sx={rowSx}
          onClick={() => {
            setOpen(false);
            openSettings(true);
          }}
        >
          <Icon icon="mdi:cog-outline" width={30} height={26} />
          Settings
        </ButtonBase>
        <Divider sx={{ my: 1 }} />
        <MainAccountButton />
        <ThemePicker />
      </Drawer>
      <EngineSettingsButton />
    </Box>
  );
}
