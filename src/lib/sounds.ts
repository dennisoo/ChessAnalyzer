import { Chess, Move } from "chess.js";

let audioContext: AudioContext | null = null;
let buffersReady: Promise<void> | null = null;
let timeout: NodeJS.Timeout | null = null;
const soundsCache = new Map<string, AudioBuffer>();

const soundUrls = {
  move: "/sounds/move-self.wav",
  opponentMove: "/sounds/move-opponent.wav",
  capture: "/sounds/capture.wav",
  castle: "/sounds/castle.wav",
  check: "/sounds/move-check.wav",
  promote: "/sounds/promote.wav",
  illegalMove: "/sounds/illegal.wav",
  gameEnd: "/sounds/game-end.wav",
  gameStart: "/sounds/game-start.wav",
  correct: "/sounds/correct.wav",
  incorrect: "/sounds/incorrect.wav",
};
type Sound = keyof typeof soundUrls;

/** Erstellt den Kontext und lädt+dekodiert alle Samples einmalig parallel */
const getCtx = async () => {
  if (!audioContext) {
    const ctx = (audioContext = new AudioContext());
    buffersReady = Promise.all(
      Object.entries(soundUrls).map(async ([, url]) => {
        try {
          const res = await fetch(url);
          soundsCache.set(url, await ctx.decodeAudioData(await res.arrayBuffer()));
        } catch {}
      })
    ).then(() => undefined);
  }
  if (audioContext.state === "suspended") await audioContext.resume();
  await buffersReady;
  return audioContext;
};

const startSample = (ctx: AudioContext, sound: Sound) => {
  const buffer = soundsCache.get(soundUrls[sound]);
  if (!buffer) return;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const volume = ctx.createGain();
  volume.gain.value = 0.3;
  src.connect(volume);
  volume.connect(ctx.destination);
  src.start();
};

/** Entprellt Zugsounds: nur der letzte Aufruf innerhalb von 1 ms spielt */
const debounced = (sound: Sound, then?: Sound) => {
  if (timeout) clearTimeout(timeout);
  timeout = setTimeout(async () => {
    startSample(await getCtx(), sound);
    if (then) setTimeout(() => play(then, false), 350);
  }, 1);
};

/** `debounce: false` spielt sofort (Puzzle-/Spielende-Sounds dürfen nicht verschluckt werden) */
export const play = async (sound: Sound, debounce = true) =>
  debounce ? debounced(sound) : startSample(await getCtx(), sound);

export const playIllegalMoveSound = () => play("illegalMove");
export const playSoundFromMove = (move: Move | null, opts?: { opponent?: boolean; back?: boolean }) => {
  if (!move) return playIllegalMoveSound();
  // goToMove kann ein leeres Objekt liefern -> nur Felder, keine Methoden verwenden
  const san = move.san ?? "";
  const flags = move.flags ?? "";
  const mate = !opts?.back && san.endsWith("#");
  const check = !opts?.back && (mate || san.endsWith("+"));
  const sound: Sound =
    check
      ? "check"
      : move.promotion
        ? "promote"
        : !opts?.back && (flags.includes("k") || flags.includes("q"))
          ? "castle"
          : move.captured
            ? "capture"
            : opts?.opponent
              ? "opponentMove"
              : "move";
  return debounced(sound, !opts?.back && (mate || isDrawAfter(move.after)) ? "gameEnd" : undefined);
};

// shortcut: nur aus der Stellung nach dem Zug (Patt, zu wenig Material, 50 Züge);
// dreifache Wiederholung bräuchte die Partie-Historie
const isDrawAfter = (fen?: string) => {
  if (!fen) return false;
  try {
    return new Chess(fen).isDraw();
  } catch {
    return false;
  }
};

let chimeStop: (() => void) | null = null;

/** Eigener Web-Audio-Klingelton (aufsteigende Töne + kurzes Echo); stoppt den vorherigen. Keine globale Sound-Einstellung vorhanden -> wie die Zugsounds immer an. */
export const playChime = async (kind: "brilliant" | "great") => {
  const ctx = await getCtx();
  chimeStop?.();
  const brilliant = kind === "brilliant";
  const freqs = brilliant ? [1046.5, 1318.5, 1568, 2093] : [1318.5, 1760];
  const peak = brilliant ? 0.1 : 0.05;
  const t0 = ctx.currentTime + 0.02;
  const master = ctx.createGain();
  master.gain.value = 1;
  master.connect(ctx.destination);
  // Echo als billiger Hall
  const delay = ctx.createDelay(0.5);
  delay.delayTime.value = 0.11;
  const fb = ctx.createGain();
  fb.gain.value = 0.35;
  delay.connect(fb);
  fb.connect(delay);
  const wet = ctx.createGain();
  wet.gain.value = 0.4;
  delay.connect(wet);
  wet.connect(master);
  const oscs: OscillatorNode[] = [];
  freqs.forEach((f, i) => {
    const t = t0 + i * 0.07;
    for (const [type, mul] of [["sine", 1], ["triangle", 0.4]] as const) {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = f;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak * mul, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
      o.connect(g);
      g.connect(master);
      g.connect(delay);
      o.start(t);
      o.stop(t + 0.5);
      oscs.push(o);
    }
  });
  const stop = () => {
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.015);
    oscs.forEach((o) => { try { o.stop(ctx.currentTime + 0.1); } catch {} });
    if (chimeStop === stop) chimeStop = null;
  };
  chimeStop = stop;
  setTimeout(() => { if (chimeStop === stop) chimeStop = null; master.disconnect(); }, 1800);
};

/** Leicht verzögert, damit der letzte Zugsound nicht überdeckt wird */
export const playPuzzleSolvedSound = () => {
  setTimeout(() => play("correct", false), 250);
};

export const playPuzzleFailedSound = () => {
  setTimeout(() => play("incorrect", false), 250);
};
