/**
 * Generates the interface sounds.
 *
 * Pixabay has no audio API and hand-picked library clips are a licensing and
 * taste lottery, so these are synthesised from first principles and committed
 * as files. That keeps them ours, keeps them tiny, and makes them tunable: the
 * numbers below *are* the sound design.
 *
 *   node scripts/make-sounds.mjs
 *
 * Mono 16-bit PCM WAV at 44.1 kHz. Uncompressed is the right call here — every
 * interface cue is under half a second, so a WAV is a few kilobytes and costs
 * nothing to decode. Only the sweep is long enough to be worth compressing.
 */

import { writeFileSync, mkdirSync } from "node:fs";

const RATE = 44100;
const OUT = "public/audio";

/* ---- signal helpers ---------------------------------------------------- */

const noise = () => Math.random() * 2 - 1;

/** One-pole low pass. `f` is the cutoff in Hz. */
function lowpass(buf, f) {
  const a = Math.exp((-2 * Math.PI * f) / RATE);
  let y = 0;
  return buf.map((x) => (y = (1 - a) * x + a * y));
}

/** Two-pole resonant band pass, the kind that gives a tick its pitch. */
function bandpass(buf, f, q = 6) {
  const w = (2 * Math.PI * f) / RATE;
  const alpha = Math.sin(w) / (2 * q);
  const b0 = alpha,
    b1 = 0,
    b2 = -alpha,
    a0 = 1 + alpha,
    a1 = -2 * Math.cos(w),
    a2 = 1 - alpha;
  let x1 = 0,
    x2 = 0,
    y1 = 0,
    y2 = 0;
  return buf.map((x) => {
    const y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
    return y;
  });
}

/** Raised-cosine attack, exponential release. Nothing clicks at the edges. */
function shape(buf, attack, release, curve = 4) {
  const n = buf.length;
  const a = Math.max(1, Math.floor(attack * RATE));
  return buf.map((x, i) => {
    const rise = i < a ? 0.5 - 0.5 * Math.cos((Math.PI * i) / a) : 1;
    const fall = Math.exp((-curve * Math.max(0, i - a)) / (release * RATE));
    return x * rise * fall;
  });
}

const seconds = (s) => new Array(Math.floor(s * RATE)).fill(0);
const sine = (buf, f, phase = 0) =>
  buf.map((_, i) => Math.sin((2 * Math.PI * f * i) / RATE + phase));
const mix = (...layers) =>
  layers[0].map((_, i) => layers.reduce((sum, l) => sum + (l[i] ?? 0), 0));

/** Normalise to a peak, then hard-guard against any stray sample. */
function level(buf, peak) {
  const max = buf.reduce((m, x) => Math.max(m, Math.abs(x)), 0) || 1;
  return buf.map((x) => Math.max(-1, Math.min(1, (x / max) * peak)));
}

function wav(samples) {
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((s, i) => data.writeInt16LE(Math.round(s * 32767), i * 2));
  const head = Buffer.alloc(44);
  head.write("RIFF", 0);
  head.writeUInt32LE(36 + data.length, 4);
  head.write("WAVE", 8);
  head.write("fmt ", 12);
  head.writeUInt32LE(16, 16);
  head.writeUInt16LE(1, 20); // PCM
  head.writeUInt16LE(1, 22); // mono
  head.writeUInt32LE(RATE, 24);
  head.writeUInt32LE(RATE * 2, 28);
  head.writeUInt16LE(2, 32);
  head.writeUInt16LE(16, 34);
  head.write("data", 36);
  head.writeUInt32LE(data.length, 40);
  return Buffer.concat([head, data]);
}

/* ---- the cues ----------------------------------------------------------- */

/** Hover: barely a sound. A dull tick you notice only when it stops. */
function hover() {
  const b = bandpass(seconds(0.05).map(noise), 2100, 9);
  return level(shape(b, 0.0015, 0.014, 6), 0.1);
}

/** Click: a soft transient with a little body under it, like a good switch. */
function click() {
  const n = seconds(0.09);
  const tick = bandpass(n.map(noise), 1500, 7);
  const body = sine(n, 190);
  return level(
    mix(
      shape(tick, 0.001, 0.016, 6),
      shape(body, 0.002, 0.05, 5).map((x) => x * 0.55)
    ),
    0.17
  );
}

/** Select: a warm, short bell. Used when something is actually chosen. */
function select() {
  const n = seconds(0.55);
  return level(
    mix(
      shape(sine(n, 658), 0.004, 0.16, 4),
      shape(sine(n, 987), 0.004, 0.1, 5).map((x) => x * 0.34),
      shape(sine(n, 1316), 0.004, 0.06, 6).map((x) => x * 0.12)
    ),
    0.15
  );
}

/** Transition: low air moving, for arriving somewhere new. */
function transition() {
  const n = seconds(0.8);
  const air = lowpass(
    n.map((_, i) => noise() * (0.35 + 0.65 * Math.sin((Math.PI * i) / n.length))),
    900
  );
  const sub = sine(n, 84);
  return level(
    mix(air, shape(sub, 0.06, 0.26, 3).map((x) => x * 0.5)),
    0.12
  );
}

/**
 * Sweep: the beam going past. Band-passed air that swells and falls, long
 * enough to pan across the stereo field while it plays.
 */
function sweep() {
  const n = seconds(1.5);
  const air = bandpass(n.map(noise), 760, 1.6);
  const swell = air.map((x, i) => {
    const t = i / n.length;
    return x * Math.pow(Math.sin(Math.PI * t), 2.1);
  });
  return level(lowpass(swell, 2600), 0.13);
}

/* ---- write -------------------------------------------------------------- */

mkdirSync(OUT, { recursive: true });
const cues = { hover, click, select, transition, sweep };
let total = 0;
for (const [name, make] of Object.entries(cues)) {
  const buf = wav(make());
  writeFileSync(`${OUT}/${name}.wav`, buf);
  total += buf.length;
  console.log(`  ${name}.wav`.padEnd(20), `${(buf.length / 1024).toFixed(1)} KB`);
}
console.log(`\n  ${Object.keys(cues).length} cues, ${(total / 1024).toFixed(1)} KB total`);
