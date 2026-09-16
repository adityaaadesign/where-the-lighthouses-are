/**
 * Generates the whole sound language.
 *
 *   node scripts/make-sounds.mjs
 *
 * Pixabay has no audio API and hand-picked library clips are a licensing and
 * taste lottery, so every cue on this site is synthesised from first principles
 * and committed as a file. That keeps them ours, keeps them tiny, and — more
 * than either — keeps them *related*: twenty-seven cues that have to sound like
 * one instrument cannot be assembled from twenty-seven separate downloads. The
 * numbers below are the sound design.
 *
 * Mono 16-bit PCM WAV at 22.05 kHz. Nothing here carries content above about
 * 5 kHz — every tick is band-passed well under that — so the 11 kHz ceiling
 * throws away nothing audible and halves every file. The whole language costs
 * less than one compressed second of music.
 */

import { writeFileSync, mkdirSync, rmSync, existsSync } from "node:fs";

const RATE = 22050;
const OUT = "public/audio";

/* ---- signal helpers ---------------------------------------------------- */

const noise = () => Math.random() * 2 - 1;
const seconds = (s) => new Array(Math.floor(s * RATE)).fill(0);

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
  const a0 = 1 + alpha;
  const a1 = -2 * Math.cos(w);
  const a2 = 1 - alpha;
  let x1 = 0,
    x2 = 0,
    y1 = 0,
    y2 = 0;
  return buf.map((x) => {
    const y = (alpha * x - alpha * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
    return y;
  });
}

/**
 * A band pass whose centre travels while the sound plays. Coefficients are
 * recomputed per sample — this is the difference between something that
 * *moves* and two static filters crossfaded, and it is what makes open and
 * close read as directions rather than as two unrelated noises.
 */
function bandsweep(buf, f0, f1, q = 2.2) {
  const n = buf.length;
  let x1 = 0,
    x2 = 0,
    y1 = 0,
    y2 = 0;
  return buf.map((x, i) => {
    const f = f0 * Math.pow(f1 / f0, i / n);
    const w = (2 * Math.PI * f) / RATE;
    const alpha = Math.sin(w) / (2 * q);
    const a0 = 1 + alpha;
    const y =
      (alpha * x - alpha * x2 + 2 * Math.cos(w) * y1 - (1 - alpha) * y2) / a0;
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
    return y;
  });
}

/** Raised-cosine attack, exponential release. Nothing clicks at the edges. */
function shape(buf, attack, release, curve = 4) {
  const a = Math.max(1, Math.floor(attack * RATE));
  return buf.map((x, i) => {
    const rise = i < a ? 0.5 - 0.5 * Math.cos((Math.PI * i) / a) : 1;
    const fall = Math.exp((-curve * Math.max(0, i - a)) / (release * RATE));
    return x * rise * fall;
  });
}

/** A swell that rises and falls once across the whole buffer. */
const swell = (buf, curve = 2) =>
  buf.map((x, i) => x * Math.pow(Math.sin((Math.PI * i) / buf.length), curve));

const sine = (buf, f) =>
  buf.map((_, i) => Math.sin((2 * Math.PI * f * i) / RATE));

/** A sine whose pitch travels. Phase is accumulated, so it never breaks. */
function chirp(buf, f0, f1, curve = 1) {
  let ph = 0;
  return buf.map((_, i) => {
    const f = f0 + (f1 - f0) * Math.pow(i / buf.length, curve);
    ph += (2 * Math.PI * f) / RATE;
    return Math.sin(ph);
  });
}

const gain = (buf, g) => buf.map((x) => x * g);

/** Place a layer later in time, inside a buffer of `length` samples. */
function at(layer, offset, length) {
  const start = Math.floor(offset * RATE);
  const out = new Array(length).fill(0);
  for (let i = 0; i < layer.length && start + i < length; i++) {
    out[start + i] = layer[i];
  }
  return out;
}

/** Sum any number of layers, to the length of the longest. */
function mix(...layers) {
  const n = layers.reduce((m, l) => Math.max(m, l.length), 0);
  const out = new Array(n).fill(0);
  for (const l of layers) for (let i = 0; i < l.length; i++) out[i] += l[i];
  return out;
}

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

/* -------------------------------------------------------------------------
 * The language
 *
 * Five families, and every cue belongs to one of them by construction:
 *
 *   ticks      band-passed noise, milliseconds long — hover, detents, scroll
 *   taps       a tick with a low sine body under it — presses and clicks
 *   bells      stacked sines with a warm decay — choices and confirmations
 *   movements  a band pass and a pitch travelling together — open, close
 *   air        band-limited noise swelling and falling — sections, the beam
 *
 * Family is what makes twenty-seven sounds feel like one instrument. Pitch,
 * length and brightness are what keep them apart.
 * ---------------------------------------------------------------------- */

/** A tick: pitched noise, over almost before it starts. */
const tick = (freq, q, dur, release, peak) =>
  level(
    shape(bandpass(seconds(dur).map(noise), freq, q), 0.0015, release, 6),
    peak
  );

/** A tap: a tick with a body, the way a good switch has a body. */
function tap(freq, body, dur, peak, bodyGain = 0.55, bodyRelease = 0.05) {
  const n = seconds(dur);
  return level(
    mix(
      shape(bandpass(n.map(noise), freq, 7), 0.001, 0.016, 6),
      gain(shape(sine(n, body), 0.002, bodyRelease, 5), bodyGain)
    ),
    peak
  );
}

/** A bell: a fundamental and quiet partials, each decaying at its own rate. */
function bell(
  f,
  dur,
  peak,
  partials = [
    [1.5, 0.34, 0.1],
    [2, 0.12, 0.06],
  ]
) {
  const n = seconds(dur);
  return level(
    mix(
      shape(sine(n, f), 0.004, dur * 0.3, 4),
      ...partials.map(([r, g, rel]) =>
        gain(shape(sine(n, f * r), 0.004, rel, 5), g)
      )
    ),
    peak
  );
}

const CUES = {
  /* ---- interface ------------------------------------------------------- */

  /** Hover: barely a sound. A dull tick you notice only when it stops. */
  "ui/hover": () => tick(2100, 9, 0.05, 0.014, 0.1),

  /** Click: the standard press. Soft transient, a little body under it. */
  "ui/click": () => tap(1500, 190, 0.09, 0.17),

  /** Press: the same gesture with weight behind it, for things that matter. */
  "ui/press": () => tap(900, 120, 0.13, 0.19, 0.7, 0.07),

  /** Release: the other half of a press. Almost nothing, on purpose. */
  "ui/release": () => tick(2600, 7, 0.03, 0.009, 0.05),

  /**
   * Primary action: a tap, then a tonal tail a breath later. One file rather
   * than two scheduled sounds — a confirmation that can arrive late is a
   * confirmation that can arrive at the wrong time.
   */
  "ui/cta": () => {
    const n = seconds(0.42).length;
    return level(
      mix(
        at(tap(1250, 150, 0.12, 1, 0.75, 0.06), 0, n),
        at(gain(bell(523, 0.3, 1, [[1.5, 0.22, 0.08]]), 0.3), 0.045, n)
      ),
      0.2
    );
  },

  /** Disabled: a dull knock with no high end. Nothing happened. */
  "ui/disabled": () => {
    const n = seconds(0.1);
    return level(
      mix(
        shape(lowpass(n.map(noise), 320), 0.003, 0.018, 7),
        gain(shape(sine(n, 95), 0.004, 0.03, 6), 0.8)
      ),
      0.09
    );
  },

  /** On: a tactile tap with the pitch walking up out of it. */
  "ui/toggle-on": () => {
    const n = seconds(0.22);
    return level(
      mix(
        shape(bandpass(n.map(noise), 1400, 8), 0.001, 0.012, 7),
        gain(shape(chirp(n, 420, 700, 0.6), 0.004, 0.07, 4), 0.85)
      ),
      0.15
    );
  },

  /** Off: the same gesture, walking back down. */
  "ui/toggle-off": () => {
    const n = seconds(0.22);
    return level(
      mix(
        shape(bandpass(n.map(noise), 1100, 8), 0.001, 0.012, 7),
        gain(shape(chirp(n, 700, 400, 0.6), 0.004, 0.065, 4), 0.85)
      ),
      0.15
    );
  },

  /** Detent: one notch of a slider. The smallest sound on the site. */
  "ui/detent": () => tick(3200, 11, 0.022, 0.006, 0.055),

  /** Focus: a field waking up. Soft enough to be deniable. */
  "ui/focus": () => level(shape(sine(seconds(0.14), 880), 0.012, 0.04, 4), 0.05),

  /** Select: a warm, short bell. Used when something is actually chosen. */
  "ui/select": () => bell(658, 0.55, 0.15),

  /** Expand: a band pass and a pitch travelling up together. */
  "ui/expand": () => {
    const n = seconds(0.34);
    return level(
      mix(
        swell(bandsweep(n.map(noise), 520, 2100, 2.4), 1.4),
        gain(shape(chirp(n, 330, 495, 0.8), 0.02, 0.11, 3), 0.5)
      ),
      0.13
    );
  },

  /** Collapse: the same movement, reversed and a little shorter. */
  "ui/collapse": () => {
    const n = seconds(0.3);
    return level(
      mix(
        swell(bandsweep(n.map(noise), 2100, 520, 2.4), 1.4),
        gain(shape(chirp(n, 495, 330, 0.8), 0.014, 0.09, 3), 0.5)
      ),
      0.12
    );
  },

  /** Copy: a tap, and a small high bell that means "it is on the clipboard". */
  "ui/copy": () => {
    const n = seconds(0.3).length;
    return level(
      mix(
        at(tap(1800, 220, 0.07, 1, 0.5), 0, n),
        at(gain(bell(1480, 0.24, 1, [[1.5, 0.2, 0.05]]), 0.34), 0.03, n)
      ),
      0.14
    );
  },

  /* ---- navigation ------------------------------------------------------ */

  /** A link, hovered. The same tick as the interface, lower and softer. */
  "navigation/hover": () => tick(1350, 8, 0.055, 0.016, 0.085),

  /** A link, taken. Deeper than a button, because it takes you somewhere. */
  "navigation/click": () => tap(1100, 155, 0.11, 0.18, 0.65, 0.06),

  /** Open: air and pitch moving up, over half a second. Something arrived. */
  "navigation/open": () => {
    const n = seconds(0.5);
    return level(
      mix(
        swell(lowpass(bandsweep(n.map(noise), 300, 1500, 1.8), 3200), 1.6),
        gain(shape(chirp(n, 196, 294, 0.7), 0.05, 0.16, 3), 0.55)
      ),
      0.13
    );
  },

  /** Close: down a fifth, and shorter. Endings are quicker than beginnings. */
  "navigation/close": () => {
    const n = seconds(0.44);
    return level(
      mix(
        swell(lowpass(bandsweep(n.map(noise), 1500, 300, 1.8), 3200), 1.6),
        gain(shape(chirp(n, 294, 196, 0.7), 0.035, 0.13, 3), 0.55)
      ),
      0.12
    );
  },

  /**
   * External: two notes up and a breath of air. The only cue that says
   * something about the world outside the page, so it is the only one built
   * as a figure rather than a gesture.
   */
  "navigation/external": () => {
    const n = seconds(0.5).length;
    return level(
      mix(
        at(gain(bell(523, 0.3, 1, [[2, 0.14, 0.05]]), 0.85), 0, n),
        at(bell(784, 0.34, 1, [[1.5, 0.2, 0.07]]), 0.085, n),
        at(
          gain(swell(bandpass(seconds(0.45).map(noise), 1800, 1.4), 2), 0.28),
          0.02,
          n
        )
      ),
      0.14
    );
  },

  /** Transition: low air moving, for arriving somewhere new. */
  "navigation/transition": () => {
    const n = seconds(0.8);
    return level(
      mix(
        swell(lowpass(n.map(noise), 900), 1),
        gain(shape(sine(n, 84), 0.06, 0.26, 3), 0.5)
      ),
      0.12
    );
  },

  /* ---- scroll ---------------------------------------------------------- */

  /**
   * Scroll: fourteen milliseconds of pitched air. Played at a rate set by how
   * fast the page is moving, so a flick is brighter than a nudge — and a slow
   * read never reaches the speed at which it plays at all.
   */
  "scroll/tick": () => tick(5200, 6, 0.014, 0.005, 0.035),

  /** A section boundary: the room changes. Air, and no transient anywhere. */
  "scroll/section": () => {
    const n = seconds(1.1);
    return level(
      mix(
        swell(bandpass(n.map(noise), 640, 1.5), 1.8),
        gain(shape(sine(n, 110), 0.14, 0.4, 2.4), 0.45)
      ),
      0.1
    );
  },

  /* ---- three dimensions ------------------------------------------------ */

  /**
   * Entering something you can reach into. Air with a slow front, so it feels
   * like proximity rather than a hit — this is the only cue that has to work
   * while panned hard to one side, which is why it has no transient.
   */
  "3d/enter": () => {
    const n = seconds(0.42);
    return level(
      mix(
        swell(bandpass(n.map(noise), 1750, 2.6), 1.6),
        gain(shape(sine(n, 1316), 0.05, 0.12, 4), 0.22)
      ),
      0.1
    );
  },

  /**
   * The beam going past: band-passed air that swells and falls, long enough
   * to travel across the stereo field while it plays.
   */
  "3d/sweep": () => {
    const n = seconds(1.5);
    return level(
      lowpass(swell(bandpass(n.map(noise), 760, 1.6), 2.1), 2600),
      0.13
    );
  },

  /** Snap: something reached the position it wanted. Tight, and done. */
  "3d/snap": () => tap(1600, 240, 0.08, 0.16, 0.6, 0.035),

  /* ---- notification ---------------------------------------------------- */

  /** Right: a fifth, arriving in two stages. Pleasant, and over quickly. */
  "notification/success": () => {
    const n = seconds(0.6).length;
    return level(
      mix(
        at(gain(bell(659, 0.34, 1), 0.8), 0, n),
        at(bell(988, 0.42, 1, [[1.5, 0.26, 0.1]]), 0.09, n)
      ),
      0.15
    );
  },

  /**
   * Wrong: two low sines with a soft front and no high end anywhere. A beep
   * would be louder and would tell you the same thing less kindly.
   */
  "notification/error": () => {
    const n = seconds(0.46);
    return level(
      lowpass(
        mix(
          shape(sine(n, 165), 0.02, 0.14, 3),
          gain(shape(sine(n, 110), 0.028, 0.18, 2.6), 0.75)
        ),
        700
      ),
      0.13
    );
  },
};

/* ---- write -------------------------------------------------------------- */

// The flat layout this replaced would otherwise leave five stale files behind
// that nothing references and nothing would ever notice.
for (const old of ["hover", "click", "select", "transition", "sweep"]) {
  const p = `${OUT}/${old}.wav`;
  if (existsSync(p)) rmSync(p);
}

let total = 0;
for (const [name, make] of Object.entries(CUES)) {
  const path = `${OUT}/${name}.wav`;
  mkdirSync(path.slice(0, path.lastIndexOf("/")), { recursive: true });
  const buf = wav(make());
  writeFileSync(path, buf);
  total += buf.length;
  console.log(`  ${name}.wav`.padEnd(30), `${(buf.length / 1024).toFixed(1)} KB`);
}
console.log(
  `\n  ${Object.keys(CUES).length} cues, ${(total / 1024).toFixed(1)} KB total\n`
);
