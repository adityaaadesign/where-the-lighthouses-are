/**
 * Light characteristics, and the machinery for turning admiralty notation
 * into an actual rhythm.
 *
 * A lighthouse is identified at sea by its *character* — the exact pattern of
 * light and dark it repeats. "Fl(2) W 20s" means two white flashes, then
 * darkness, the whole cycle taking twenty seconds. That string is the only
 * thing a navigator needs to tell one light from another.
 */

export type LightColour = "W" | "R" | "G";

export type Kind = "Fl" | "Oc" | "Iso" | "VQ";

export type Characteristic = {
  raw: string;
  /** Fl flashing · Oc occulting · Iso isophase · VQ very quick */
  kind: Kind;
  /** Composite groups, e.g. Oc(2+1) -> [2, 1]. Empty means a single element. */
  groups: number[];
  colours: LightColour[];
  /** Full cycle, in seconds. */
  period: number;
};

export type Segment = { on: boolean; dur: number };

/* -------------------------------------------------------------------------
 * Notation
 * ---------------------------------------------------------------------- */

const NOTATION = /^(Fl|Oc|Iso|VQ)(?:\(([\d+]+)\))?\s+([WRG]+)\s+([\d.]+)s$/;

export function parseCharacteristic(raw: string): Characteristic {
  const m = NOTATION.exec(raw.trim());
  if (!m) throw new Error(`Unreadable light characteristic: ${raw}`);
  return {
    raw,
    kind: m[1] as Kind,
    groups: m[2] ? m[2].split("+").map(Number) : [],
    colours: m[3].split("") as LightColour[],
    period: Number(m[4]),
  };
}

/* Durations, in seconds, roughly as the lights actually run. */
const FLASH_ON = 0.4;
/*
 * Flash to flash within a group, as a share of the period. The DGLL ledgers
 * give the timing for several stations: Kanyakumari 4.04 s in 20, Dwarka 5 s
 * in 20, Chennai 2.5 s in 10. A fifth sits at the low end of those. The code
 * itself does not carry the spacing, so one figure has to serve them all.
 */
const FLASH_STEP = 0.2;
/** Never let a long group fill more of the period than this. */
const GROUP_SPAN = 0.7;
const VQ_ON = 0.15;
const VQ_GAP = 0.15;
const ECLIPSE = 0.8;
const ECLIPSE_GAP = 1.6;
const ECLIPSE_GROUP_GAP = 3.4;

/** Turn a characteristic into the on/off segments of one full cycle. */
export function buildSegments(c: Characteristic): Segment[] {
  const groups = c.groups.length ? c.groups : [1];
  const segs: Segment[] = [];

  if (c.kind === "Iso") {
    // Isophase: equal light and dark.
    return [
      { on: true, dur: c.period / 2 },
      { on: false, dur: c.period / 2 },
    ];
  }

  if (c.kind === "Fl" || c.kind === "VQ") {
    // Flashing: dark is longer than light.
    const on = c.kind === "VQ" ? VQ_ON : FLASH_ON;
    const slots = groups.reduce((t, n) => t + n, 0) + groups.length - 1;
    const step = c.period * Math.min(FLASH_STEP, GROUP_SPAN / slots);
    const gap = c.kind === "VQ" ? VQ_GAP : Math.max(step - on, 0.2);
    groups.forEach((count, gi) => {
      for (let i = 0; i < count; i++) {
        segs.push({ on: true, dur: on });
        if (i < count - 1) segs.push({ on: false, dur: gap });
      }
      if (gi < groups.length - 1) segs.push({ on: false, dur: gap * 2 + on });
    });
    segs.push({ on: false, dur: remainder(segs, c.period, 0.3) });
    return segs;
  }

  // Occulting: light is longer than dark — a steady lamp, briefly interrupted.
  groups.forEach((count, gi) => {
    for (let i = 0; i < count; i++) {
      segs.push({ on: false, dur: ECLIPSE });
      if (i < count - 1) segs.push({ on: true, dur: ECLIPSE_GAP });
    }
    if (gi < groups.length - 1) segs.push({ on: true, dur: ECLIPSE_GROUP_GAP });
  });
  segs.push({ on: true, dur: remainder(segs, c.period, 0.5) });
  return segs;
}

function remainder(segs: Segment[], period: number, min: number) {
  const used = segs.reduce((t, s) => t + s.dur, 0);
  return Math.max(period - used, min);
}

/* The lamp does not snap on and off — it rises fast and falls slowly. */
const RISE = 0.07;
const FALL = 0.28;

/** Brightness 0–1 at time t (seconds) within the cycle. */
export function intensityAt(segs: Segment[], period: number, t: number): number {
  let x = t % period;
  if (x < 0) x += period;
  let acc = 0;
  for (const s of segs) {
    if (x < acc + s.dur) {
      const local = x - acc;
      return s.on
        ? Math.min(1, local / RISE)
        : Math.max(0, 1 - local / FALL);
    }
    acc += s.dur;
  }
  return 0;
}

/** One period laid out as percentage offsets, for drawing the rhythm to scale. */
export function segmentBlocks(segs: Segment[], period: number) {
  const blocks: Array<{ on: boolean; left: number; width: number }> = [];
  let acc = 0;
  for (const s of segs) {
    blocks.push({
      on: s.on,
      left: (acc / period) * 100,
      width: (s.dur / period) * 100,
    });
    acc += s.dur;
  }
  return blocks;
}

/**
 * Where each lens panel sits on the turntable, in degrees, for an optic that
 * turns once a period.
 *
 * Turning forwards by a flash's share of the period has to bring that flash's
 * panel to the front, so each panel sits that far *behind* the front. Spacing
 * them evenly instead would draw a lens that flashes at equal intervals, which
 * is a different light.
 */
export function panelAngles(c: Characteristic): number[] {
  if (c.kind === "Iso" || c.kind === "Oc") return [0];
  return segmentBlocks(buildSegments(c), c.period)
    .filter((b) => b.on)
    .map((b) => (360 - b.left * 3.6) % 360)
    .sort((a, b) => a - b);
}

/** A CSS @keyframes body tracing the same curve, so the DOM can animate itself. */
export function keyframeBody(segs: Segment[], period: number): string {
  const pts: Array<[number, number]> = [];
  let t = 0;
  for (const s of segs) {
    if (s.on) {
      pts.push([t, 0]);
      pts.push([t + Math.min(RISE, s.dur * 0.5), 1]);
      pts.push([t + s.dur, 1]);
    } else {
      pts.push([t, 1]);
      pts.push([t + Math.min(FALL, s.dur * 0.9), 0]);
      pts.push([t + s.dur, 0]);
    }
    t += s.dur;
  }
  const seen = new Set<string>();
  return pts
    .map(([time, v]) => {
      const pct = Math.max(0, Math.min(100, (time / period) * 100));
      return [`${pct.toFixed(3)}%`, v] as const;
    })
    .filter(([pct, v]) => {
      const key = `${pct}:${v}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map(([pct, v]) => `${pct}{opacity:${v}}`)
    .join("");
}

/** The inverse of parseCharacteristic: build the admiralty string. */
export function notationOf(c: {
  kind: Kind;
  groups: number[];
  colours: LightColour[];
  period: number;
}): string {
  const g = c.groups.length ? `(${c.groups.join("+")})` : "";
  const p = Number.isInteger(c.period) ? c.period : c.period.toFixed(1);
  return `${c.kind}${g} ${c.colours.join("")} ${p}s`;
}

export function animationName(raw: string): string {
  return "lh-" + raw.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/** A start offset per station, so lights sharing a characteristic do not blink together. */
export function phaseOf(index: number, period: number): number {
  return Number((((index + 1) * 2.37) % period).toFixed(2));
}

export const COLOURS: Record<LightColour, string> = {
  W: "#FFE7B0",
  R: "#FF6A55",
  G: "#5BE8A8",
};

/* -------------------------------------------------------------------------
 * The four kinds, for the notation section.
 * ---------------------------------------------------------------------- */

export const SPECIMENS: Array<{
  notation: string;
  name: string;
  /** The station on this coast that keeps it, or null if none does. */
  station: string | null;
  gloss: string;
}> = [
  {
    notation: "Fl(2) W 20s",
    name: "Group flashing",
    station: "Kanyakumari",
    gloss:
      "Dark for far longer than it is lit. Two flashes, then a long stretch of nothing at all. Every station here is some form of flashing light.",
  },
  {
    notation: "Oc(2) W 12s",
    name: "Occulting",
    station: null,
    gloss:
      "The inverse, and rarer: a lamp that burns steadily and is briefly eclipsed. You count the darkness. No station here keeps it.",
  },
  {
    notation: "Iso W 6s",
    name: "Isophase",
    station: null,
    gloss:
      "Light and dark of exactly equal length. No station here keeps it.",
  },
  {
    notation: "VQ(9) W 10s",
    name: "Very quick",
    station: null,
    gloss:
      "At least eighty flashes a minute. Nine in a group is a west cardinal mark. No station on this coast keeps it.",
  },
];

/** The four fields of a characteristic, in the order they are written. */
export const GLOSSARY: Array<{ term: string; meaning: string }> = [
  { term: "Fl", meaning: "Flashing — the period of light is shorter than the period of darkness." },
  { term: "Oc", meaning: "Occulting — the light is on for longer than it is off." },
  { term: "Iso", meaning: "Isophase — equal duration of light and darkness." },
  { term: "VQ", meaning: "Very quick flashing: 80 to 159 flashes per minute." },
  { term: "(3)", meaning: "A group of three flashes, repeated each period." },
  { term: "(2+1)", meaning: "A composite group: two elements, a pause, then one." },
  { term: "W", meaning: "White light." },
  { term: "R", meaning: "Red light — usually marking a foul sector." },
  { term: "G", meaning: "Green light." },
  { term: "20s", meaning: "The full cycle takes twenty seconds, then repeats exactly." },
];

/**
 * A characteristic split into the pieces a reader has to parse separately:
 * kind, group, colour, period. Used to annotate one string in full.
 */
export function anatomy(raw: string): Array<{ part: string; label: string }> {
  const m = NOTATION.exec(raw.trim());
  if (!m) throw new Error(`Unreadable light characteristic: ${raw}`);
  const parts: Array<{ part: string; label: string }> = [
    { part: m[1], label: "kind" },
  ];
  if (m[2]) parts.push({ part: `(${m[2]})`, label: "group" });
  parts.push({ part: m[3], label: "colour" });
  parts.push({ part: `${m[4]}s`, label: "period" });
  return parts;
}
