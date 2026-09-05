/**
 * Light characteristics, and the machinery for turning admiralty notation
 * into an actual rhythm.
 *
 * A lighthouse is identified at sea by its *character* — the exact pattern of
 * light and dark it repeats. "Fl(3) W 20s" means three white flashes, then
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

export type Light = {
  id: string;
  name: string;
  place: string;
  characteristic: string;
  /** Height of the lamp above high water, in metres. */
  focalHeight: number;
  /** Nominal range, in nautical miles. */
  range: number;
  firstLit: number;
  /** Position west-to-east along the horizon, 0–1. */
  pos: number;
  note: string;
};

/* -------------------------------------------------------------------------
 * The coast — twelve lights of the Iroise Sea, listed west to east as they
 * would be in a pilot book.
 * ---------------------------------------------------------------------- */

export const LIGHTS: Light[] = [
  {
    id: "ar-men",
    name: "Ar-Men",
    place: "Chaussée de Sein",
    characteristic: "Fl(3) W 20s",
    focalHeight: 29,
    range: 23,
    firstLit: 1881,
    pos: 0.05,
    note: "Fourteen years to build on a rock that dries for barely an hour a day. Keepers called it the Hell of Hells; relief came by winch, weather permitting.",
  },
  {
    id: "nividic",
    name: "Nividic",
    place: "Ouessant",
    characteristic: "VQ(9) W 10s",
    focalHeight: 28,
    range: 9,
    firstLit: 1936,
    pos: 0.13,
    note: "Nine very quick flashes — the signature of a west cardinal mark. It tells you to pass to the west of it, and nothing else.",
  },
  {
    id: "la-jument",
    name: "La Jument",
    place: "Ouessant",
    characteristic: "Fl(3) R 15s",
    focalHeight: 41,
    range: 22,
    firstLit: 1911,
    pos: 0.2,
    note: "Built from a legacy left by a shipwreck survivor. The tower flexed so badly in heavy weather that the keepers bolted the furniture down.",
  },
  {
    id: "creach",
    name: "Créac'h",
    place: "Ouessant",
    characteristic: "Fl(2) W 10s",
    focalHeight: 70,
    range: 32,
    firstLit: 1863,
    pos: 0.28,
    note: "Among the most powerful lights in Europe, and the western marker of the English Channel. Its black and white bands are painted for daylight recognition.",
  },
  {
    id: "le-stiff",
    name: "Le Stiff",
    place: "Ouessant",
    characteristic: "Fl(2) R 20s",
    focalHeight: 85,
    range: 22,
    firstLit: 1700,
    pos: 0.35,
    note: "Two joined towers raised under Vauban, and the oldest working light on this coast. It has been lit, on and off, for over three centuries.",
  },
  {
    id: "kereon",
    name: "Kéréon",
    place: "Passage du Fromveur",
    characteristic: "Oc(2+1) WR 24s",
    focalHeight: 38,
    range: 17,
    firstLit: 1916,
    pos: 0.43,
    note: "The last of the great sea towers, and the most lavish — oak parquet inside, in a building the Atlantic hits from every side.",
  },
  {
    id: "tevennec",
    name: "Tévennec",
    place: "Raz de Sein",
    characteristic: "Oc(3+1) WR 12s",
    focalHeight: 28,
    range: 9,
    firstLit: 1875,
    pos: 0.5,
    note: "Keepers left in poor health, one after another, until the service gave up and automated it in 1910. The reputation stuck.",
  },
  {
    id: "la-vieille",
    name: "La Vieille",
    place: "Raz de Sein",
    characteristic: "Oc(2+1) WRG 12s",
    focalHeight: 33,
    range: 18,
    firstLit: 1887,
    pos: 0.57,
    note: "A three-sector light: white, red and green, each colour marking a different safe or foul bearing through one of the worst tidal races in France.",
  },
  {
    id: "le-four",
    name: "Le Four",
    place: "Chenal du Four",
    characteristic: "Fl(5) W 15s",
    focalHeight: 28,
    range: 18,
    firstLit: 1874,
    pos: 0.66,
    note: "Five flashes in fifteen seconds. Granite cut on the mainland, numbered, shipped out and reassembled on the rock like a kit.",
  },
  {
    id: "ile-vierge",
    name: "Île Vierge",
    place: "Plouguerneau",
    characteristic: "Fl W 5s",
    focalHeight: 77,
    range: 27,
    firstLit: 1902,
    pos: 0.75,
    note: "The tallest stone lighthouse in the world. Three hundred and sixty-five steps, and an interior lined throughout in opaline glass.",
  },
  {
    id: "saint-mathieu",
    name: "Pointe Saint-Mathieu",
    place: "Plougonvelin",
    characteristic: "Fl W 15s",
    focalHeight: 56,
    range: 29,
    firstLit: 1835,
    pos: 0.85,
    note: "Raised inside the ruins of a Benedictine abbey, so the tower rises straight out of a roofless medieval nave.",
  },
  {
    id: "petit-minou",
    name: "Petit Minou",
    place: "Goulet de Brest",
    characteristic: "Fl(2) WR 6s",
    focalHeight: 32,
    range: 19,
    firstLit: 1848,
    pos: 0.93,
    note: "Paired with Portzic to form a leading line: hold the two lights in transit and you are in the safe channel into Brest.",
  },
];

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
const FLASH_GAP = 0.6;
const FLASH_GROUP_GAP = 1.4;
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
    const gap = c.kind === "VQ" ? VQ_GAP : FLASH_GAP;
    groups.forEach((count, gi) => {
      for (let i = 0; i < count; i++) {
        segs.push({ on: true, dur: on });
        if (i < count - 1) segs.push({ on: false, dur: gap });
      }
      if (gi < groups.length - 1) segs.push({ on: false, dur: FLASH_GROUP_GAP });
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

export function animationName(raw: string): string {
  return "lh-" + raw.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/** Lights on a coast are never in step with one another. */
export function phaseOf(index: number, period: number): number {
  return Number((((index + 1) * 2.37) % period).toFixed(2));
}

/** Where a light sits in the seascape, as percentages, matching the canvas. */
export function scenePosition(l: Light) {
  return {
    left: 5.5 + l.pos * 89,
    top: 78 - Math.max(((l.focalHeight - 24) / 62) * 10, 0.6),
  };
}

export const COLOURS: Record<LightColour, string> = {
  W: "#FFE7B0",
  R: "#FF6A55",
  G: "#5BE8A8",
};

export function primaryColour(raw: string): string {
  return COLOURS[parseCharacteristic(raw).colours[0]];
}

/* -------------------------------------------------------------------------
 * The four kinds, for the notation section.
 * ---------------------------------------------------------------------- */

export const SPECIMENS: Array<{
  notation: string;
  name: string;
  gloss: string;
}> = [
  {
    notation: "Fl(3) W 20s",
    name: "Group flashing",
    gloss: "Dark for longer than it is lit. Three flashes together, then seventeen seconds of nothing at all.",
  },
  {
    notation: "Oc(2+1) WR 24s",
    name: "Composite occulting",
    gloss: "The inverse: a lamp that burns steadily and is briefly eclipsed. Two interruptions, a pause, then one more.",
  },
  {
    notation: "Iso W 4s",
    name: "Isophase",
    gloss: "Light and dark of exactly equal length. Unmistakable, and unused anywhere on this stretch of coast.",
  },
  {
    notation: "VQ(9) W 10s",
    name: "Very quick",
    gloss: "Between fifty and eighty flashes a minute. Nine of them in a group always means the same thing: a west cardinal.",
  },
];

export const GLOSSARY: Array<{ term: string; meaning: string }> = [
  { term: "Fl", meaning: "Flashing — the period of light is shorter than the period of darkness." },
  { term: "Oc", meaning: "Occulting — the light is on for longer than it is off." },
  { term: "Iso", meaning: "Isophase — equal duration of light and darkness." },
  { term: "VQ", meaning: "Very quick flashing — 50 to 80 flashes per minute." },
  { term: "(3)", meaning: "A group of three flashes, repeated each period." },
  { term: "(2+1)", meaning: "A composite group: two elements, a pause, then one." },
  { term: "W", meaning: "White light." },
  { term: "R", meaning: "Red light — usually marking a foul sector." },
  { term: "G", meaning: "Green light." },
  { term: "20s", meaning: "The full cycle takes twenty seconds, then repeats exactly." },
];
