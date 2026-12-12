import { useEffect, useState } from "react";
import { Box, Button, Checkbox, FormControlLabel, MenuItem, Select, Stack, Typography } from "@mui/material";
import { useRouter } from "next/router";
import { atomWithStorage } from "jotai/utils";
import { atom, useAtom, useAtomValue, useSetAtom } from "jotai";
import Image from "next/image";
import { APP_NAME } from "@/constants";
import { APP_THEMES, AppThemeName, appThemeAtom } from "../layout/themes";
import { backgroundImageUrlAtom } from "../layout/backgroundImage";
import CoachOptions from "../engineSettings/coachOptions";
import ReviewModePicker from "../engineSettings/reviewModePicker";
import MainAccountButton from "../mainAccount/mainAccountButton";
import ExtensionLinks from "@/components/extensionLinks";
import { pendingWeaknessScanAtom } from "../home/weaknesses/states";
import { mainAccountAtom } from "../mainAccount/states";
import { coachStyleAtom } from "../analysis/review/states";
import { CoachAvatar } from "../analysis/review/coachBubble";
import { isPhone } from "@/lib/phone";
import { useCustomCoachImages } from "../analysis/review/customCoach";

export const onboardingDoneAtom = atomWithStorage("onboardingDone", false, undefined, { getOnInit: true });

// DEBUG: test onboarding (not persisted; finish/skip only closes it)
export const onboardingTestAtom = atom(false);
const TEST_SNAPSHOT = "onboardingTestSnapshot";
export const startTestOnboarding = () => sessionStorage.setItem(TEST_SNAPSHOT, JSON.stringify({ ...localStorage }));
const discardTestOnboarding = () => {
  const snap = sessionStorage.getItem(TEST_SNAPSHOT);
  sessionStorage.removeItem(TEST_SNAPSHOT);
  if (!snap) return window.location.reload();
  localStorage.clear();
  for (const [k, v] of Object.entries(JSON.parse(snap) as Record<string, string>)) localStorage.setItem(k, v);
  window.location.reload(); // Atome neu aus dem alten Stand laden
};

const STEPS = 6;
const STEP_ICONS = ["", "settings", "coach", "link", "settings", "training"];
const SCAN_OPTIONS = [25, 50, 100];
const ui = (n: string) => `/icons/sidebar/${n}.svg`;

const TIPS = [
  { icon: "binoculars", text: "Game analysis: every move classified, with accuracy for both sides." },
  { icon: "lessons", text: "Database & stats: all your games, openings and results in one place." },
  { icon: "puzzle-piece", text: "Training: puzzles, sprint, openings and your own mistakes." },
  { icon: "explorer", text: "Weaknesses: what costs you the most points, a weekly plan, and positions from your own games to fix it." },
];

function ThemeStep() {
  const [theme, setTheme] = useAtom(appThemeAtom);
  return (
    <Stack direction="row" gap={2} flexWrap="wrap" justifyContent="center">
      {(Object.keys(APP_THEMES) as AppThemeName[]).map((name) => {
        const t = APP_THEMES[name];
        return (
          <Box
            key={name}
            component="button"
            onClick={() => setTheme(name)}
            sx={{
              width: 150,
              p: 1,
              cursor: "pointer",
              borderRadius: 2,
              color: "text.primary",
              background: "transparent",
              border: 3,
              borderColor: name === theme ? "primary.main" : "divider",
            }}
          >
            <Box sx={{ height: 80, borderRadius: 1, display: "flex", background: t.background, overflow: "hidden" }}>
              <Box sx={{ width: "30%", background: t.panel }} />
              <Stack flexGrow={1} p={1} gap={0.7} justifyContent="center">
                <Box sx={{ height: 8, borderRadius: 1, background: t.panelAlt }} />
                <Box sx={{ height: 8, width: "60%", borderRadius: 1, background: t.accent }} />
              </Stack>
            </Box>
            <Typography fontWeight={700} fontSize="0.85rem" mt={1}>{t.label}</Typography>
          </Box>
        );
      })}
    </Stack>
  );
}

function CoachPreview() {
  const style = useAtomValue(coachStyleAtom);
  const { urls } = useCustomCoachImages();
  return (
    <Stack direction="row" alignItems="center" gap={2}>
      <CoachAvatar style={style} mood="happy" customUrls={urls} size={96} />
      <Box sx={{ p: 1.5, borderRadius: 3, background: "var(--ca-panel-alt)" }}>
        <Typography fontWeight={600}>Hi! I&apos;ll be your coach.</Typography>
      </Box>
    </Stack>
  );
}

function ExplainStep({
  scan,
  setScan,
  startAfter,
  setStartAfter,
  hasAccount,
}: {
  scan: number;
  setScan: (n: number) => void;
  startAfter: boolean;
  setStartAfter: (v: boolean) => void;
  hasAccount: boolean;
}) {
  const style = useAtomValue(coachStyleAtom);
  const { urls } = useCustomCoachImages();
  return (
    <Stack direction="row" gap={2} alignItems="flex-start" justifyContent="center" flexWrap="wrap">
      <CoachAvatar style={style} mood="happy" customUrls={urls} size={96} />
      <Stack gap={1.2} maxWidth={420}>
        {TIPS.map((t) => (
          <Stack key={t.icon} direction="row" gap={1.5} alignItems="center" sx={{ p: 1.5, borderRadius: 3, background: "var(--ca-panel-alt)" }}>
            <Image src={ui(t.icon)} alt="" width={32} height={32} />
            <Typography fontSize="0.95rem">{t.text}</Typography>
          </Stack>
        ))}
        <Stack gap={1} sx={{ p: 1.5, borderRadius: 3, background: "var(--ca-panel-alt)" }}>
          <Typography fontWeight={700}>Find your weaknesses</Typography>
          <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
            <Typography fontSize="0.95rem">Analyze my last</Typography>
            <Select size="small" value={scan} onChange={(e) => setScan(Number(e.target.value))}>
              {SCAN_OPTIONS.map((n) => (
                <MenuItem key={n} value={n}>{n}</MenuItem>
              ))}
            </Select>
            <Typography fontSize="0.95rem">games.</Typography>
          </Stack>
          <Typography fontSize="0.85rem" color="text.secondary">
            More games give better insight; it takes a while (runs in the background of the Weaknesses tab). The report looks at the last 90 days by default; you can change the time window there.
          </Typography>
          {hasAccount && (
            <FormControlLabel
              control={<Checkbox checked={startAfter} onChange={(e) => setStartAfter(e.target.checked)} />}
              label="Start after setup"
            />
          )}
        </Stack>
      </Stack>
    </Stack>
  );
}

export default function Onboarding() {
  const [realDone, setRealDone] = useAtom(onboardingDoneAtom);
  const [testMode, setTestMode] = useAtom(onboardingTestAtom); // DEBUG: test onboarding
  const done = realDone && !testMode;
  const setDone = (v: boolean) => (testMode ? setTestMode(false) : setRealDone(v));
  // Account at init only: linking one during the flow must not close it.
  const [hadAccount] = useState(!!useAtomValue(mainAccountAtom));
  const [step, setStep] = useState(0);
  const router = useRouter();
  const mainAccount = useAtomValue(mainAccountAtom);
  const setPendingScan = useSetAtom(pendingWeaknessScanAtom);
  const [scan, setScan] = useState(25);
  const [startAfter, setStartAfter] = useState(true);

  // Existing users (account already linked) never see the flow.
  useEffect(() => {
    if (hadAccount && !realDone) setRealDone(true);
  }, [hadAccount, realDone, setRealDone]);

  const themeName = useAtomValue(appThemeAtom);
  const bgUrl = useAtomValue(backgroundImageUrlAtom);
  if (done || (hadAccount && !testMode)) return null;

  // Same background the app body uses (see layout/index.tsx)
  const t = APP_THEMES[themeName] ?? APP_THEMES.classic;
  const bgImage = bgUrl ?? t.defaultBackgroundImage;
  const overlayBg =
    t.usesBackgroundImage && bgImage
      ? `linear-gradient(${t.backgroundOverlay}, ${t.backgroundOverlay}), url("${bgImage}") center / cover no-repeat`
      : t.background;

  const title = [`Welcome to ${APP_NAME}`, "Pick your theme", "Choose your coach", "Link your Chess.com account", "How deep should analyses go?", "Here is what you can do"][step];
  const finish = () => setDone(true);
  const getStarted = () => {
    finish();
    if (mainAccount && startAfter) {
      setPendingScan(scan);
      router.push("/home?tab=weaknesses");
    }
  };

  return (
    <Box
      sx={{
        position: "fixed",
        top: "var(--ca-titlebar-h)",
        left: 0,
        right: 0,
        height: "var(--ca-app-h)",
        zIndex: (th) => th.zIndex.modal,
        background: overlayBg,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        overflow: "auto",
        p: 2,
      }}
    >
      <Box
        sx={{
          width: "100%",
          maxWidth: 820,
          maxHeight: "100%",
          display: "flex",
          flexDirection: "column",
          overflow: "auto",
          borderRadius: 3,
          background: "var(--ca-panel)",
          boxShadow: "var(--ca-shadow, 0 8px 32px rgba(0,0,0,0.4))",
          border: "1px solid var(--ca-hover)",
        }}
      >
      <Stack direction="row" justifyContent="flex-end" p={1.5}>
        {/* DEBUG: test onboarding - Skip verwirft die im Test gewählten Einstellungen */}
        <Button color="inherit" onClick={testMode ? discardTestOnboarding : finish}>Skip</Button>
      </Stack>

      <Stack flexGrow={1} alignItems="center" justifyContent="center" gap={3} px={3} pb={2}>
        <Stack
          key={step}
          alignItems="center"
          gap={3}
          sx={{
            "@keyframes ob-in": { from: { opacity: 0, transform: "translateX(24px)" }, to: { opacity: 1, transform: "none" } },
            animation: "ob-in 200ms ease-out backwards",
            "@media (prefers-reduced-motion: reduce)": { animation: "none" },
          }}
        >
          {step === 0 && <Image src="/app-icon-512.png" alt={APP_NAME} width={140} height={140} priority />}
          {step === 2 && <CoachPreview />}
          {step !== 2 && STEP_ICONS[step] && <Image src={ui(STEP_ICONS[step])} alt="" width={64} height={64} />}
          <Typography variant="h5" fontSize="1.9rem" textAlign="center">{title}</Typography>
          {step === 0 && (
            <Typography color="text.secondary" textAlign="center">
              Analyze your games, find your mistakes and train to improve.
            </Typography>
          )}
          {step === 1 && <ThemeStep />}
          {step === 2 && <CoachOptions />}
          {step === 3 && (
            <Stack alignItems="center" gap={1.5}>
              <Typography color="text.secondary" textAlign="center">
                Your games will load from this account. You can skip this and link it later.
              </Typography>
              <MainAccountButton />
              <Box mt={2}>
                <ExtensionLinks center />
              </Box>
            </Stack>
          )}
          {step === 4 && (
            <Stack alignItems="center" gap={1.5} width="100%" maxWidth={640}>
              <Typography color="text.secondary" textAlign="center">
                Used when you start a game analysis. Deeper is more accurate but slower. You can
                change it later in Settings, or re-analyze a single game from the analysis.
              </Typography>
              <ReviewModePicker />
            </Stack>
          )}
          {step === 5 && <ExplainStep scan={scan} setScan={setScan} startAfter={startAfter} setStartAfter={setStartAfter} hasAccount={!!mainAccount} />}
        </Stack>
      </Stack>

      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        p={2.5}
        // Phone: Back/Next stay visible while a long step scrolls
        sx={isPhone() ? { position: "sticky", bottom: 0, zIndex: 1, mt: "auto", background: "var(--ca-panel)", borderTop: "1px solid var(--ca-border)" } : undefined}
      >
        <Button variant="outlined" onClick={() => setStep(step - 1)} sx={{ visibility: step ? "visible" : "hidden" }}>
          Back
        </Button>
        <Stack direction="row" gap={1}>
          {Array.from({ length: STEPS }, (_, i) => (
            <Box
              key={i}
              sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: i === step ? "primary.main" : "divider", transition: "background-color 200ms" }}
            />
          ))}
        </Stack>
        <Button variant="contained" onClick={() => (step === STEPS - 1 ? getStarted() : setStep(step + 1))}>
          {step === STEPS - 1 ? "Get started" : "Next"}
        </Button>
      </Stack>
      </Box>
    </Box>
  );
}
