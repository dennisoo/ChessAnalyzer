// Erzeugt die eigenen Standard-Sounds (public/sounds/*.wav) synthetisch.
// Usage: node scripts/generate-sounds.cjs
const fs = require("node:fs");
const path = require("node:path");

const RATE = 22050;
const OUT = path.join(__dirname, "..", "public", "sounds");

// Deterministisches Rauschen, damit die Dateien reproduzierbar sind
let seed = 1;
const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

/** Holz-Klick: gefiltertes Rauschen + tiefer Body, schnell abklingend */
const click = (buf, at, { gain = 1, pitch = 1, len = 0.07, noiseAmt = 0.55, knockAmt = 0.35, decay = 90 } = {}) => {
  const start = Math.round(at * RATE);
  let lp = 0;
  for (let i = 0; i < len * RATE; i++) {
    const t = i / RATE;
    lp += (noise() - lp) * 0.35; // einfacher Tiefpass
    const env = Math.exp(-t * decay);
    const body = Math.sin(2 * Math.PI * 190 * pitch * t) * Math.exp(-t * 55);
    const knock = Math.sin(2 * Math.PI * 820 * pitch * t) * Math.exp(-t * 160);
    buf[start + i] = (buf[start + i] ?? 0) + gain * (noiseAmt * lp * env + 0.6 * body + knockAmt * knock);
  }
};

/** Ton mit weichem Einsatz und exponentiellem Abklingen (Sinus + leichter Oberton) */
const tone = (buf, at, freq, { gain = 0.4, len = 0.25, decay = 9, square = false } = {}) => {
  const start = Math.round(at * RATE);
  for (let i = 0; i < len * RATE; i++) {
    const t = i / RATE;
    const env = Math.min(1, t / 0.005) * Math.exp(-t * decay);
    const ph = 2 * Math.PI * freq * t;
    const w = square ? Math.sign(Math.sin(ph)) * 0.5 + Math.sin(ph) * 0.5 : Math.sin(ph) + 0.25 * Math.sin(2 * ph);
    buf[start + i] = (buf[start + i] ?? 0) + gain * env * w;
  }
};

/** Weicher Klick: hoeher, weniger Tiefton, 3 ms Anstieg, kurzer dumpfer Rauschstoss (eigener Rauschstrom) */
let seed2 = 7;
const noise2 = () => ((seed2 = (seed2 * 16807) % 2147483647) / 2147483647) * 2 - 1;
const soft = (buf, at, { gain = 1, pitch = 1, len = 0.06, noiseAmt = 0.3, knockAmt = 0.3, bodyAmt = 0.3, decay = 110 } = {}) => {
  const start = Math.round(at * RATE);
  let lp = 0;
  for (let i = 0; i < len * RATE; i++) {
    const t = i / RATE;
    const atk = Math.min(1, t / 0.003);
    lp += (noise2() - lp) * 0.2;
    const body = Math.sin(2 * Math.PI * 300 * pitch * t) * Math.exp(-t * 60);
    const knock = Math.sin(2 * Math.PI * 900 * pitch * t) * Math.exp(-t * 130);
    buf[start + i] = (buf[start + i] ?? 0) + gain * atk * (noiseAmt * lp * Math.exp(-t * decay) + bodyAmt * body + knockAmt * knock);
  }
};

// ---- Physikalisch angelehnte Holz-Sounds (44.1 kHz) ----
const R2 = 44100;
const rngFor = (name) => {
  let h = 2166136261;
  for (const c of name) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = ((h >>> 0) % 2147483646) + 1;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647) * 2 - 1;
};
/*
 * Kurze, gedämpfte Holz-"Tocks": wenige Moden, die in ~15 ms um 20 dB abklingen,
 * Grundton ~460 Hz mit Oktave + leiser Body, fast kein Hall. Lange Nachklänge und
 * helle Obertöne (über ~2 kHz) wirken synthetisch und nerven bei vielen Zügen.
 */
const knock = (buf, at, rnd, { modes, gain = 1, noise = 0.2, noiseLp = 0.25, attack = 0.0008 }) => {
  const st = Math.round(at * R2), n = Math.round(0.25 * R2);
  const ms = modes.map(([f, a, tau]) => ({ f: f * (1 + 0.006 * rnd()), a: a * (0.92 + 0.08 * rnd()), tau: tau * PRESENCE_TAU, ph: Math.PI * 0.5 * rnd() }));
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / R2;
    let v = 0;
    for (const m of ms) v += m.a * Math.sin(2 * Math.PI * m.f * t + m.ph) * Math.exp(-t / m.tau);
    v *= t < attack ? 0.5 - 0.5 * Math.cos((Math.PI * t) / attack) : 1; // weicher Einsatz
    lp += (rnd() - lp) * noiseLp; // dumpfer Kontakt (Filz auf Holz), 1.5 ms
    v += noise * lp * (t < 0.0015 ? Math.sin((Math.PI * t) / 0.0015) : 0);
    buf[st + i] = (buf[st + i] ?? 0) + gain * v;
  }
};

/** Leises Schleifen über das Brett (Rochade: Turm rutscht), tiefes gefiltertes Rauschen */
const slide = (buf, at, rnd, { len = 0.08, gain = 0.12 } = {}) => {
  const st = Math.round(at * R2);
  let a = 0, b = 0;
  for (let i = 0; i < len * R2; i++) {
    const t = i / R2;
    a += (rnd() - a) * 0.08; b += (a - b) * 0.08; // ~150-600 Hz
    buf[st + i] = (buf[st + i] ?? 0) + gain * 4 * (a - b) * Math.sin((Math.PI * t) / len);
  }
};

/** Marimba-artiger Ton (Grundton + 4:1-Oberton), kurz und warm */
const pluck = (buf, at, f, { gain = 0.5, tau = 0.06, len = 0.35 } = {}) => {
  const st = Math.round(at * R2);
  for (let i = 0; i < len * R2; i++) {
    const t = i / R2, w = 2 * Math.PI * f * t;
    const env = Math.min(1, t / 0.002);
    const v = Math.sin(w) * Math.exp(-t / tau) + 0.18 * Math.sin(4 * w) * Math.exp(-t / (tau * 0.25)) + 0.12 * Math.sin(1.003 * w) * Math.exp(-t / (tau * 1.6));
    buf[st + i] = (buf[st + i] ?? 0) + gain * env * v;
  }
};

/** Tiefpass 4.5 kHz, nur ein Hauch Raum (früh, kurz), DC-Filter, Fade-out */
const finish = (x, wet = 0.05) => {
  const n = x.length + Math.round(0.06 * R2);
  const dry = Array.from({ length: n }, (_, i) => x[i] ?? 0);
  const a = 1 - Math.exp((-2 * Math.PI * 5500) / R2);
  let l1 = 0, l2 = 0;
  for (let i = 0; i < n; i++) { l1 += (dry[i] - l1) * a; l2 += (l1 - l2) * a; dry[i] = l2; }
  const out = dry.slice();
  for (const [ms, g] of [[5, 0.6], [11, 0.4], [17, 0.25]]) {
    const d = Math.round((ms / 1000) * R2);
    for (let i = d; i < n; i++) out[i] += wet * g * dry[i - d];
  }
  let px = 0, py = 0;
  for (let i = 0; i < n; i++) { const v = out[i] - px + 0.996 * py; px = out[i]; py = v; out[i] = v; }
  // Stille am Ende abschneiden (unter -60 dB), dann 10 ms ausblenden
  const pk = Math.max(...out.map(Math.abs));
  let end = n; while (end > 1 && Math.abs(out[end - 1]) < pk * 0.001) end--;
  const res = out.slice(0, Math.min(n, end + Math.round(0.01 * R2)));
  const f = Math.round(0.01 * R2);
  for (let i = 0; i < f && i < res.length; i++) res[res.length - 1 - i] *= i / f;
  return res;
};

// [Frequenz, Amplitude, Abklingzeit s]
/** Präsenz: etwas längerer Ausklang aller Moden */
const PRESENCE_TAU = 1.3;
const MOVE = [[465, 1, 0.0075], [930, 1, 0.0065], [700, 0.6, 0.006], [1310, 0.5, 0.0045], [1720, 0.2, 0.003], [194, 0.3, 0.01]];
const play = (name, fn) => (b) => fn(b, rngFor(name));

const SOUNDS = {
  "move-self": play("move-self", (b, r) => knock(b, 0, r, { modes: MOVE })),
  // Gegnerzug klingt wie der eigene Zug (gleicher Seed -> identische Datei)
  "move-opponent": play("move-self", (b, r) => knock(b, 0, r, { modes: MOVE })),
  capture: play("capture", (b, r) => {
    knock(b, 0, r, { modes: MOVE, gain: 0.45 });
    // zweite Figur: hellerer, kurzer "Klack" (Holz auf Holz)
    knock(b, 0.009, r, {
      modes: [[1240, 0.9, 0.011], [1300, 0.7, 0.01], [1450, 1, 0.009], [915, 0.5, 0.008], [465, 0.45, 0.008]],
      noise: 0.35, noiseLp: 0.35,
    });
  }),
  castle: play("castle", (b, r) => {
    slide(b, 0, r, { len: 0.085 });
    knock(b, 0.09, r, { modes: [[237, 1, 0.012], [183, 0.7, 0.014], [465, 0.7, 0.008], [614, 0.5, 0.007], [930, 0.4, 0.006]] });
  }),
  "move-check": play("move-check", (b, r) => {
    knock(b, 0, r, { modes: MOVE, gain: 0.25 });
    // Doppel-Tock mit hellerem Cluster um 1 kHz: deutlich, aber ohne Piepton
    knock(b, 0.01, r, { modes: [[937, 1, 0.011], [1034, 1, 0.011], [872, 0.7, 0.009], [1238, 0.45, 0.006], [657, 0.5, 0.009]] });
  }),
  promote: (b) => {
    for (let i = 0; i < 10146; i++) noise(); // Rauschzustand wie vor Umstellung der Zugsounds -> promote bleibt byte-identisch
    click(b, 0);
    tone(b, 0.03, 659, { gain: 0.2, len: 0.15, decay: 16 });
    tone(b, 0.11, 988, { gain: 0.2, len: 0.25, decay: 12 });
  },
  illegal: (b) => tone(b, 0, 150, { gain: 0.3, len: 0.16, decay: 12, square: true }),
  "game-end": (b) => {
    // zwei warme Marimba-Töne (C5 -> E5)
    pluck(b, 0, 523, { gain: 0.5, tau: 0.07 });
    pluck(b, 0.13, 659, { gain: 0.55, tau: 0.09 });
  },
  "game-start": (b) => {
    // zwei aufsteigende Marimba-Toene (G4 -> C5), kuerzer und ruhiger als game-end
    pluck(b, 0, 392, { gain: 0.45, tau: 0.06 });
    pluck(b, 0.11, 523, { gain: 0.5, tau: 0.08 });
  },
  correct: (b) => {
    tone(b, 0, 784, { gain: 0.22, len: 0.2, decay: 12 });
    tone(b, 0.09, 1175, { gain: 0.22, len: 0.35, decay: 8 });
  },
  incorrect: (b) => {
    tone(b, 0, 330, { gain: 0.25, len: 0.2, decay: 10 });
    tone(b, 0.12, 247, { gain: 0.25, len: 0.35, decay: 8 });
  },
};
const NEW = new Set(["move-self", "move-opponent", "capture", "castle", "move-check", "game-end", "game-start"]);
// Zielpegel (linear): Züge ~-6 dBFS, Gegner etwas leiser, Schach/Ende etwas präsenter
const PEAK_NEW = { "move-self": 0.71, "move-opponent": 0.71, capture: 0.71, castle: 0.71, "move-check": 0.79, "game-end": 0.75, "game-start": 0.7 };

const PEAK = { capture: 0.7 };

const toWav = (samples, target = 0.9, rate = RATE) => {
  const data = Buffer.alloc(samples.length * 2);
  const peak = Math.max(...samples.map(Math.abs), 1e-9);
  const norm = target / peak;
  samples.forEach((s, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s * norm)) * 32767), i * 2));
  const h = Buffer.alloc(44);
  h.write("RIFF", 0);
  h.writeUInt32LE(36 + data.length, 4);
  h.write("WAVEfmt ", 8);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20); // PCM
  h.writeUInt16LE(1, 22); // mono
  h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write("data", 36);
  h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
};

fs.mkdirSync(OUT, { recursive: true });
for (const [name, render] of Object.entries(SOUNDS)) {
  const buf = [];
  render(buf);
  let samples = Array.from(buf, (v) => v ?? 0);
  if (!samples.length) throw new Error(`${name}: leer`);
  const rate = NEW.has(name) ? R2 : RATE;
  if (NEW.has(name)) samples = finish(samples);
  fs.writeFileSync(path.join(OUT, `${name}.wav`), toWav(samples, NEW.has(name) ? PEAK_NEW[name] ?? 0.708 : PEAK[name], rate));
  if (NEW.has(name)) {
    const pk = Math.max(...samples.map(Math.abs));
    const g = (PEAK_NEW[name] ?? 0.708) / pk, rms = Math.sqrt(samples.reduce((a, v) => a + v * v, 0) / samples.length) * g;
    // Spektralschwerpunkt ueber die ersten 4096 Samples (DFT, 64 Bins bis 11 kHz)
    let num = 0, den = 0;
    for (let k = 1; k <= 128; k++) {
      const f = k * 86; let re = 0, im = 0;
      for (let i = 0; i < 4096; i++) { const x = (samples[i] ?? 0) * g, w = 2 * Math.PI * f * i / rate; re += x * Math.cos(w); im -= x * Math.sin(w); }
      const m = Math.hypot(re, im); num += f * m; den += m;
    }
    const mean = samples.reduce((a, v) => a + v, 0) / samples.length * g;
    console.log(`${name}.wav  ${(samples.length / rate).toFixed(3)} s  peak ${(20 * Math.log10(pk * g)).toFixed(1)} dBFS  rms ${(20 * Math.log10(rms)).toFixed(1)} dBFS  centroid ${Math.round(num / den)} Hz  dc ${mean.toExponential(1)}`);
  } else console.log(`${name}.wav  ${(samples.length / rate).toFixed(2)} s (unveraendert)`);
}
