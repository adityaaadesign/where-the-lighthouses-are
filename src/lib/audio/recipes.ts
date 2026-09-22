/**
 * The sound language, as recipes.
 *
 * Every cue on the site is synthesised from the numbers in this file. It is
 * read from two places: `scripts/make-sounds.mjs` renders each recipe to a WAV
 * under `public/audio/`, and the development-only sound lab renders the same
 * recipes live in the browser so a number can be heard as it is dragged.
 * Keeping one copy means the lab can never audition something the build would
 * not produce.
 *
 * Written as erasable TypeScript with no imports, so Node can run it directly
 * (type stripping) as well as the bundler.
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
 */

/**
 * Mono at 22.05 kHz. Nothing here carries content above about 5 kHz — every
 * tick is band-passed well under that — so the 11 kHz ceiling throws away
 * nothing audible and halves every file.
 */
export const RATE = 22050;

type Buf = number[];

/* ---- signal helpers ---------------------------------------------------- */

const noise = () => Math.random() * 2 - 1;
const seconds = (s: number): Buf => new Array(Math.max(1, Math.floor(s * RATE))).fill(0);
const noiseFor = (s: number) => seconds(s).map(noise);

/** One-pole low pass. `f` is the cutoff in Hz. */
function lowpass(buf: Buf, f: number): Buf {
  const a = Math.exp((-2 * Math.PI * f) / RATE);
  let y = 0;
  return buf.map((x) => (y = (1 - a) * x + a * y));
}

/** Two-pole resonant band pass, the kind that gives a tick its pitch. */
function bandpass(buf: Buf, f: number, q = 6): Buf {
  const w = (2 * Math.PI * Math.min(f, RATE * 0.45)) / RATE;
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
function bandsweep(buf: Buf, f0: number, f1: number, q = 2.2): Buf {
  const n = buf.length;
  let x1 = 0,
    x2 = 0,
    y1 = 0,
    y2 = 0;
  return buf.map((x, i) => {
    const f = Math.min(f0 * Math.pow(f1 / f0, i / n), RATE * 0.45);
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
function shape(buf: Buf, attack: number, release: number, curve = 4): Buf {
  const a = Math.max(1, Math.floor(attack * RATE));
  const r = Math.max(0.0005, release);
  return buf.map((x, i) => {
    const rise = i < a ? 0.5 - 0.5 * Math.cos((Math.PI * i) / a) : 1;
    const fall = Math.exp((-curve * Math.max(0, i - a)) / (r * RATE));
    return x * rise * fall;
  });
}

/** A swell that rises and falls once across the whole buffer. */
const swell = (buf: Buf, curve = 2): Buf =>
  buf.map((x, i) => x * Math.pow(Math.sin((Math.PI * i) / buf.length), curve));

const sine = (buf: Buf, f: number): Buf =>
  buf.map((_, i) => Math.sin((2 * Math.PI * f * i) / RATE));

/** A sine whose pitch travels. Phase is accumulated, so it never breaks. */
function chirp(buf: Buf, f0: number, f1: number, curve = 1): Buf {
  let ph = 0;
  return buf.map((_, i) => {
    const f = f0 + (f1 - f0) * Math.pow(i / buf.length, curve);
    ph += (2 * Math.PI * f) / RATE;
    return Math.sin(ph);
  });
}

const gain = (buf: Buf, g: number): Buf => buf.map((x) => x * g);

/** Place a layer later in time, inside a buffer of `length` samples. */
function at(layer: Buf, offset: number, length: number): Buf {
  const start = Math.floor(offset * RATE);
  const out = new Array(length).fill(0);
  for (let i = 0; i < layer.length && start + i < length; i++) {
    out[start + i] = layer[i];
  }
  return out;
}

/** Sum any number of layers, to the length of the longest. */
function mix(...layers: Buf[]): Buf {
  const n = layers.reduce((m, l) => Math.max(m, l.length), 0);
  const out = new Array(n).fill(0);
  for (const l of layers) for (let i = 0; i < l.length; i++) out[i] += l[i];
  return out;
}

/** Normalise to a peak, then hard-guard against any stray sample. */
function level(buf: Buf, peak: number): Buf {
  const max = buf.reduce((m, x) => Math.max(m, Math.abs(x)), 0) || 1;
  return buf.map((x) => Math.max(-1, Math.min(1, (x / max) * peak)));
}

/* ---- the five families ------------------------------------------------- */

/** A tick: pitched noise, over almost before it starts. */
const tick = (freq: number, q: number, dur: number, release: number, peak: number) =>
  level(shape(bandpass(noiseFor(dur), freq, q), 0.0015, release, 6), peak);

/** A tap: a tick with a body, the way a good switch has a body. */
function tap(
  freq: number,
  body: number,
  dur: number,
  peak: number,
  bodyGain = 0.55,
  bodyRelease = 0.05
) {
  const n = seconds(dur);
  return level(
    mix(
      shape(bandpass(n.map(noise), freq, 7), 0.001, 0.016, 6),
      gain(shape(sine(n, body), 0.002, bodyRelease, 5), bodyGain)
    ),
    peak
  );
}

type Partial3 = [number, number, number];

/** A bell: a fundamental and quiet partials, each decaying at its own rate. */
function bell(
  f: number,
  dur: number,
  peak: number,
  partials: Partial3[] = [
    [1.5, 0.34, 0.1],
    [2, 0.12, 0.06],
  ]
) {
  const n = seconds(dur);
  return level(
    mix(
      shape(sine(n, f), 0.004, dur * 0.3, 4),
      ...partials.map(([r, g, rel]) => gain(shape(sine(n, f * r), 0.004, rel, 5), g))
    ),
    peak
  );
}

/* -------------------------------------------------------------------------
 * Parameters
 *
 * Every number a person might want to move is declared with a range and a
 * kind. The kind is what the global voice controls act on: "pitch" scales every
 * `hz`, "brightness" every `filter`, "length" every `time`, "level" every
 * `level`. That is how one slider can retune the whole language at once
 * without breaking the relationships between cues.
 * ---------------------------------------------------------------------- */

export type Kind = "hz" | "filter" | "time" | "q" | "level" | "mix";

export type Param = {
  v: number;
  min: number;
  max: number;
  kind: Kind;
  label: string;
};

export type Family = "tick" | "tap" | "bell" | "movement" | "air";

export type Recipe = {
  family: Family;
  about: string;
  params: Record<string, Param>;
  make: (p: Record<string, number>) => Buf;
};

const hz = (v: number, label = "Pitch", min = 30, max = 6000): Param => ({ v, min, max, kind: "hz", label });
const filt = (v: number, label = "Filter", min = 80, max = 8000): Param => ({ v, min, max, kind: "filter", label });
const time = (v: number, label = "Length", min = 0.003, max = 2): Param => ({ v, min, max, kind: "time", label });
const q = (v: number, label = "Resonance"): Param => ({ v, min: 0.5, max: 20, kind: "q", label });
const peak = (v: number): Param => ({ v, min: 0, max: 0.6, kind: "level", label: "Peak" });
const amt = (v: number, label: string, max = 1.5): Param => ({ v, min: 0, max, kind: "mix", label });

/** The tick, the tap and the bell as reusable recipe shapes. */
const tickRecipe = (about: string, f: number, qq: number, dur: number, rel: number, pk: number): Recipe => ({
  family: "tick",
  about,
  params: {
    freq: hz(f, "Pitch", 200, 8000),
    q: q(qq),
    dur: time(dur, "Length", 0.005, 0.3),
    release: time(rel, "Decay", 0.002, 0.15),
    peak: peak(pk),
  },
  make: (p) => tick(p.freq, p.q, p.dur, p.release, p.peak),
});

const tapRecipe = (
  about: string,
  f: number,
  body: number,
  dur: number,
  pk: number,
  bodyGain = 0.55,
  bodyRelease = 0.05
): Recipe => ({
  family: "tap",
  about,
  params: {
    freq: hz(f, "Click pitch", 200, 6000),
    body: hz(body, "Body pitch", 30, 800),
    bodyGain: amt(bodyGain, "Body amount"),
    bodyRelease: time(bodyRelease, "Body decay", 0.005, 0.4),
    dur: time(dur, "Length", 0.02, 0.5),
    peak: peak(pk),
  },
  make: (p) => tap(p.freq, p.body, p.dur, p.peak, p.bodyGain, p.bodyRelease),
});

/* -------------------------------------------------------------------------
 * The language. Keys are the file paths under public/audio.
 * ---------------------------------------------------------------------- */

export const RECIPES: Record<string, Recipe> = {
  /* ---- interface ------------------------------------------------------- */

  "ui/hover": tickRecipe("Hover: barely a sound. A dull tick you notice only when it stops.", 2100, 9, 0.05, 0.014, 0.1),

  "ui/click": tapRecipe("Click: the standard press. Soft transient, a little body under it.", 1500, 190, 0.09, 0.17),

  "ui/press": tapRecipe("Press: the same gesture with weight behind it.", 900, 120, 0.13, 0.19, 0.7, 0.07),

  "ui/release": tickRecipe("Release: the other half of a press. Almost nothing, on purpose.", 2600, 7, 0.03, 0.009, 0.05),

  /**
   * Primary action: a tap, then a tonal tail a breath later. One file rather
   * than two scheduled sounds — a confirmation that can arrive late is a
   * confirmation that can arrive at the wrong time.
   */
  "ui/cta": {
    family: "tap",
    about: "Primary action: a tap, then a tonal tail a breath later.",
    params: {
      freq: hz(1250, "Click pitch", 200, 6000),
      body: hz(150, "Body pitch", 30, 800),
      note: hz(523, "Tail note", 100, 2000),
      tail: amt(0.3, "Tail amount"),
      delay: time(0.045, "Tail delay", 0, 0.3),
      peak: peak(0.2),
    },
    make: (p) => {
      const n = seconds(0.42 + p.delay).length;
      return level(
        mix(
          at(tap(p.freq, p.body, 0.12, 1, 0.75, 0.06), 0, n),
          at(gain(bell(p.note, 0.3, 1, [[1.5, 0.22, 0.08]]), p.tail), p.delay, n)
        ),
        p.peak
      );
    },
  },

  "ui/disabled": {
    family: "tap",
    about: "Disabled: a dull knock with no high end. Nothing happened.",
    params: {
      cutoff: filt(320, "Knock filter", 80, 3000),
      body: hz(95, "Body pitch", 30, 400),
      dur: time(0.1, "Length", 0.03, 0.4),
      peak: peak(0.09),
    },
    make: (p) => {
      const n = seconds(p.dur);
      return level(
        mix(
          shape(lowpass(n.map(noise), p.cutoff), 0.003, 0.018, 7),
          gain(shape(sine(n, p.body), 0.004, 0.03, 6), 0.8)
        ),
        p.peak
      );
    },
  },

  "ui/toggle-on": {
    family: "movement",
    about: "On: a tactile tap with the pitch walking up out of it.",
    params: {
      click: hz(1400, "Click pitch", 200, 6000),
      from: hz(420, "From", 60, 3000),
      to: hz(700, "To", 60, 3000),
      dur: time(0.22, "Length", 0.05, 0.8),
      peak: peak(0.15),
    },
    make: (p) => {
      const n = seconds(p.dur);
      return level(
        mix(
          shape(bandpass(n.map(noise), p.click, 8), 0.001, 0.012, 7),
          gain(shape(chirp(n, p.from, p.to, 0.6), 0.004, 0.07, 4), 0.85)
        ),
        p.peak
      );
    },
  },

  "ui/toggle-off": {
    family: "movement",
    about: "Off: the same gesture, walking back down.",
    params: {
      click: hz(1100, "Click pitch", 200, 6000),
      from: hz(700, "From", 60, 3000),
      to: hz(400, "To", 60, 3000),
      dur: time(0.22, "Length", 0.05, 0.8),
      peak: peak(0.15),
    },
    make: (p) => {
      const n = seconds(p.dur);
      return level(
        mix(
          shape(bandpass(n.map(noise), p.click, 8), 0.001, 0.012, 7),
          gain(shape(chirp(n, p.from, p.to, 0.6), 0.004, 0.065, 4), 0.85)
        ),
        p.peak
      );
    },
  },

  "ui/detent": tickRecipe("Detent: one notch of a slider. The smallest sound on the site.", 3200, 11, 0.022, 0.006, 0.055),

  "ui/focus": {
    family: "bell",
    about: "Focus: a field waking up. Soft enough to be deniable.",
    params: {
      note: hz(880, "Note", 100, 3000),
      dur: time(0.14, "Length", 0.03, 0.8),
      release: time(0.04, "Decay", 0.005, 0.4),
      peak: peak(0.05),
    },
    make: (p) => level(shape(sine(seconds(p.dur), p.note), 0.012, p.release, 4), p.peak),
  },

  "ui/select": {
    family: "bell",
    about: "Select: a warm, short bell. Used when something is actually chosen.",
    params: {
      note: hz(658, "Note", 100, 3000),
      dur: time(0.55, "Length", 0.08, 2),
      peak: peak(0.205),
    },
    make: (p) => bell(p.note, p.dur, p.peak),
  },

  "ui/expand": {
    family: "movement",
    about: "Expand: a band pass and a pitch travelling up together.",
    params: {
      from: filt(80, "Air from", 80, 6000),
      to: filt(80, "Air to", 80, 6000),
      q: q(2.4),
      tone0: hz(330, "Tone from", 60, 2000),
      tone1: hz(495, "Tone to", 60, 2000),
      toneGain: amt(0.5, "Tone amount"),
      dur: time(0.45, "Length", 0.08, 1.5),
      peak: peak(0.13),
    },
    make: (p) => {
      const n = seconds(p.dur);
      return level(
        mix(
          swell(bandsweep(n.map(noise), p.from, p.to, p.q), 1.4),
          gain(shape(chirp(n, p.tone0, p.tone1, 0.8), 0.02, p.dur * 0.32, 3), p.toneGain)
        ),
        p.peak
      );
    },
  },

  "ui/collapse": {
    family: "movement",
    about: "Collapse: the same movement, reversed and a little shorter.",
    params: {
      from: filt(80, "Air from", 80, 6000),
      to: filt(80, "Air to", 80, 6000),
      q: q(2.4),
      tone0: hz(495, "Tone from", 60, 2000),
      tone1: hz(330, "Tone to", 60, 2000),
      toneGain: amt(0.5, "Tone amount"),
      dur: time(0.415, "Length", 0.08, 1.5),
      peak: peak(0.12),
    },
    make: (p) => {
      const n = seconds(p.dur);
      return level(
        mix(
          swell(bandsweep(n.map(noise), p.from, p.to, p.q), 1.4),
          gain(shape(chirp(n, p.tone0, p.tone1, 0.8), 0.014, p.dur * 0.3, 3), p.toneGain)
        ),
        p.peak
      );
    },
  },

  "ui/copy": {
    family: "bell",
    about: "Copy: a tap, and a small high bell that means it is on the clipboard.",
    params: {
      freq: hz(1800, "Click pitch", 200, 6000),
      body: hz(220, "Body pitch", 30, 800),
      note: hz(1480, "Bell note", 200, 4000),
      bellGain: amt(0.34, "Bell amount"),
      peak: peak(0.14),
    },
    make: (p) => {
      const n = seconds(0.3).length;
      return level(
        mix(
          at(tap(p.freq, p.body, 0.07, 1, 0.5), 0, n),
          at(gain(bell(p.note, 0.24, 1, [[1.5, 0.2, 0.05]]), p.bellGain), 0.03, n)
        ),
        p.peak
      );
    },
  },

  /* ---- navigation ------------------------------------------------------ */

  "navigation/hover": tickRecipe("A link, hovered. The same tick as the interface, lower and softer.", 1350, 8, 0.055, 0.016, 0.085),

  "navigation/click": tapRecipe("A link, taken. Deeper than a button, because it takes you somewhere.", 1100, 155, 0.11, 0.18, 0.65, 0.06),

  "navigation/open": {
    family: "movement",
    about: "Open: air and pitch moving up. Something arrived.",
    params: {
      from: filt(80, "Air from", 80, 6000),
      to: filt(80, "Air to", 80, 6000),
      cutoff: filt(3200, "Top filter", 300, 8000),
      tone0: hz(196, "Tone from", 40, 2000),
      tone1: hz(294, "Tone to", 40, 2000),
      dur: time(0.5, "Length", 0.1, 2),
      peak: peak(0.13),
    },
    make: (p) => {
      const n = seconds(p.dur);
      return level(
        mix(
          swell(lowpass(bandsweep(n.map(noise), p.from, p.to, 1.8), p.cutoff), 1.6),
          gain(shape(chirp(n, p.tone0, p.tone1, 0.7), 0.05, p.dur * 0.32, 3), 0.55)
        ),
        p.peak
      );
    },
  },

  "navigation/close": {
    family: "movement",
    about: "Close: down a fifth, and shorter. Endings are quicker than beginnings.",
    params: {
      from: filt(80, "Air from", 80, 6000),
      to: filt(80, "Air to", 80, 6000),
      cutoff: filt(3200, "Top filter", 300, 8000),
      tone0: hz(294, "Tone from", 40, 2000),
      tone1: hz(196, "Tone to", 40, 2000),
      dur: time(0.44, "Length", 0.1, 2),
      peak: peak(0.12),
    },
    make: (p) => {
      const n = seconds(p.dur);
      return level(
        mix(
          swell(lowpass(bandsweep(n.map(noise), p.from, p.to, 1.8), p.cutoff), 1.6),
          gain(shape(chirp(n, p.tone0, p.tone1, 0.7), 0.035, p.dur * 0.3, 3), 0.55)
        ),
        p.peak
      );
    },
  },

  /**
   * External: two notes up and a breath of air. The only cue that says
   * something about the world outside the page, so it is the only one built
   * as a figure rather than a gesture.
   */
  "navigation/external": {
    family: "bell",
    about: "External: two notes up and a breath of air.",
    params: {
      note1: hz(920, "First note", 100, 3000),
      note2: hz(1120, "Second note", 100, 3000),
      gap: time(0, "Gap", 0, 0.4),
      air: filt(1450, "Air filter", 200, 6000),
      airGain: amt(0, "Air amount"),
      peak: peak(0.14),
    },
    make: (p) => {
      const n = seconds(0.42 + p.gap).length;
      return level(
        mix(
          at(gain(bell(p.note1, 0.3, 1, [[2, 0.14, 0.05]]), 0.85), 0, n),
          at(bell(p.note2, 0.34, 1, [[1.5, 0.2, 0.07]]), p.gap, n),
          at(gain(swell(bandpass(noiseFor(0.45), p.air, 1.4), 2), p.airGain), 0.02, n)
        ),
        p.peak
      );
    },
  },

  "navigation/transition": {
    family: "air",
    about: "Transition: low air moving, for arriving somewhere new.",
    params: {
      cutoff: filt(900, "Air filter", 100, 5000),
      body: hz(84, "Body pitch", 30, 400),
      bodyGain: amt(0.5, "Body amount"),
      dur: time(0.8, "Length", 0.2, 2.5),
      peak: peak(0.12),
    },
    make: (p) => {
      const n = seconds(p.dur);
      return level(
        mix(
          swell(lowpass(n.map(noise), p.cutoff), 1),
          gain(shape(sine(n, p.body), 0.06, p.dur * 0.32, 3), p.bodyGain)
        ),
        p.peak
      );
    },
  },

  /* ---- scroll ---------------------------------------------------------- */

  /**
   * Scroll: fourteen milliseconds of pitched air. Played at a rate set by how
   * fast the page is moving, so a flick is brighter than a nudge — and a slow
   * read never reaches the speed at which it plays at all.
   */
  "scroll/tick": tickRecipe("Scroll: a high, ringing tick, brighter the faster you move. Muted by default.", 7140, 15.5, 0.239, 0.115, 0.46),

  "scroll/section": {
    family: "air",
    about: "A section boundary: the room changes. Air, and no transient anywhere.",
    params: {
      band: filt(640, "Air band", 100, 5000),
      q: q(1.5),
      body: hz(110, "Body pitch", 30, 400),
      bodyGain: amt(0.45, "Body amount"),
      dur: time(1.1, "Length", 0.2, 3),
      peak: peak(0.1),
    },
    make: (p) => {
      const n = seconds(p.dur);
      return level(
        mix(
          swell(bandpass(n.map(noise), p.band, p.q), 1.8),
          gain(shape(sine(n, p.body), 0.14, p.dur * 0.36, 2.4), p.bodyGain)
        ),
        p.peak
      );
    },
  },

  /* ---- three dimensions ------------------------------------------------ */

  "3d/enter": {
    family: "air",
    about: "Entering something you can reach into. Air with a slow front, no transient.",
    params: {
      band: filt(1750, "Air band", 100, 6000),
      q: q(2.6),
      tone: hz(1316, "Tone", 100, 4000),
      toneGain: amt(0.22, "Tone amount"),
      dur: time(0.42, "Length", 0.1, 1.5),
      peak: peak(0.1),
    },
    make: (p) => {
      const n = seconds(p.dur);
      return level(
        mix(
          swell(bandpass(n.map(noise), p.band, p.q), 1.6),
          gain(shape(sine(n, p.tone), 0.05, p.dur * 0.29, 4), p.toneGain)
        ),
        p.peak
      );
    },
  },

  "3d/sweep": {
    family: "air",
    about: "The beam going past: air that swells and falls while it crosses the stereo field.",
    params: {
      band: filt(760, "Air band", 100, 5000),
      q: q(1.6),
      cutoff: filt(2600, "Top filter", 300, 8000),
      dur: time(1.5, "Length", 0.3, 4),
      peak: peak(0.13),
    },
    make: (p) => level(lowpass(swell(bandpass(noiseFor(p.dur), p.band, p.q), 2.1), p.cutoff), p.peak),
  },

  "3d/snap": tapRecipe("Snap: something reached the position it wanted. Tight, and done.", 1600, 240, 0.08, 0.16, 0.6, 0.035),

  /* ---- notification ---------------------------------------------------- */

  "notification/success": {
    family: "bell",
    about: "Right: a fifth, arriving in two stages. Pleasant, and over quickly.",
    params: {
      note1: hz(850, "First note", 100, 3000),
      note2: hz(1460, "Second note", 100, 3000),
      gap: time(0.033, "Gap", 0, 0.4),
      peak: peak(0.15),
    },
    make: (p) => {
      const n = seconds(0.51 + p.gap).length;
      return level(
        mix(
          at(gain(bell(p.note1, 0.34, 1), 0.8), 0, n),
          at(bell(p.note2, 0.42, 1, [[1.5, 0.26, 0.1]]), p.gap, n)
        ),
        p.peak
      );
    },
  },

  /**
   * Wrong: two low sines with a soft front and no high end anywhere. A beep
   * would be louder and would tell you the same thing less kindly.
   */
  "notification/error": {
    family: "bell",
    about: "Wrong: two low sines, a soft front and no high end. Kinder than a beep.",
    params: {
      note1: hz(165, "Upper note", 40, 1000),
      note2: hz(110, "Lower note", 40, 1000),
      cutoff: filt(700, "Filter", 100, 4000),
      dur: time(0.46, "Length", 0.1, 1.5),
      peak: peak(0.225),
    },
    make: (p) => {
      const n = seconds(p.dur);
      return level(
        lowpass(
          mix(
            shape(sine(n, p.note1), 0.02, p.dur * 0.3, 3),
            gain(shape(sine(n, p.note2), 0.028, p.dur * 0.39, 2.6), 0.75)
          ),
          p.cutoff
        ),
        p.peak
      );
    },
  },
};

/* -------------------------------------------------------------------------
 * Borrowed recipes
 *
 * Some cues sound best as another cue's recipe with different numbers — a
 * hover that is a small bell rather than a tick. Each is a copy of its source
 * with new defaults, so tuning it never retunes the original.
 * ---------------------------------------------------------------------- */

function variant(base: Recipe, about: string, over: Record<string, number>): Recipe {
  const params: Record<string, Param> = {};
  for (const [k, p] of Object.entries(base.params)) {
    params[k] = k in over ? { ...p, v: over[k] } : p;
  }
  return { ...base, about, params };
}

RECIPES["ui/hover"] = variant(
  RECIPES["ui/copy"],
  "Hover: a soft tap under a bright little bell.",
  { freq: 1250, bellGain: 1.5, body: 30, note: 1500 }
);
RECIPES["ui/focus"] = variant(
  RECIPES["navigation/hover"],
  "Focus: a link-hover tick. Muted by default.",
  {}
);
RECIPES["navigation/hover"] = variant(
  RECIPES["ui/select"],
  "A link, hovered: a short bell, a little higher than select.",
  { note: 770, dur: 0.34, peak: 0.15 }
);
RECIPES["navigation/click"] = variant(
  RECIPES["ui/select"],
  "A link, taken: the select bell.",
  { peak: 0.15 }
);

/* -------------------------------------------------------------------------
 * Voice: the controls that move the whole language at once
 *
 * What ships is lower, brighter, longer and louder than the recipes as
 * written. Chosen by ear in the sound lab; every recipe is rendered through it.
 * ---------------------------------------------------------------------- */

export type Voice = { pitch: number; bright: number; length: number; level: number };

export const VOICE: Voice = { pitch: 0.75, bright: 1.37, length: 2.03, level: 1.31 };

/** Parameters as written, with nothing applied. */
export const FLAT: Voice = { pitch: 1, bright: 1, length: 1, level: 1 };

/** The value each parameter actually renders at, after the voice is applied. */
export function resolve(
  recipe: Recipe,
  overrides: Record<string, number> = {},
  voice: Voice = VOICE
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [k, p] of Object.entries(recipe.params)) {
    const v = overrides[k] ?? p.v;
    const m =
      p.kind === "hz"
        ? voice.pitch
        : p.kind === "filter"
          ? voice.bright
          : p.kind === "time"
            ? voice.length
            : p.kind === "level"
              ? voice.level
              : 1;
    out[k] = v * m;
  }
  return out;
}

export function render(
  key: string,
  overrides?: Record<string, number>,
  voice?: Voice
): number[] {
  const r = RECIPES[key];
  return r.make(resolve(r, overrides, voice));
}

/** 16-bit mono PCM WAV. A Uint8Array, so it works in Node and in a browser. */
export function wav(samples: number[]): Uint8Array {
  const bytes = new Uint8Array(44 + samples.length * 2);
  const v = new DataView(bytes.buffer);
  const str = (o: number, s: string) => {
    for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i));
  };
  str(0, "RIFF");
  v.setUint32(4, 36 + samples.length * 2, true);
  str(8, "WAVE");
  str(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); // PCM
  v.setUint16(22, 1, true); // mono
  v.setUint32(24, RATE, true);
  v.setUint32(28, RATE * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, "data");
  v.setUint32(40, samples.length * 2, true);
  samples.forEach((s, i) =>
    v.setInt16(44 + i * 2, Math.round(Math.max(-1, Math.min(1, s)) * 32767), true)
  );
  return bytes;
}
