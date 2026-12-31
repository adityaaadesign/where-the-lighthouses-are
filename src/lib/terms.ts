/**
 * Every term this site uses, defined once, in plain words.
 *
 * The rule for writing these: one sentence, no jargon inside the definition,
 * and say the thing a visitor actually gets wrong. "Focal plane" is not
 * "height of the light" — it is the number that beats tower height, and that
 * is what the definition has to carry.
 */

export type Term = { title: string; body: string };

export const TERMS = {
  characteristic: {
    title: "Characteristic",
    body: "The exact pattern of light and dark a station repeats. Its name at sea.",
  },
  flashing: {
    title: "Fl · Flashing",
    body: "Lit for less time than it is dark. The commonest kind by far.",
  },
  occulting: {
    title: "Oc · Occulting",
    body: "The opposite of flashing: a steady lamp, briefly blacked out. You count the dark gaps.",
  },
  isophase: {
    title: "Iso · Isophase",
    body: "Equal light and dark. Unmistakable once you have seen it.",
  },
  vq: {
    title: "VQ · Very quick",
    body: "At least 80 flashes a minute, and fewer than 160.",
  },
  group: {
    title: "Group",
    body: "How many flashes come before the long pause.",
  },
  composite: {
    title: "Composite group",
    body: "Two groups split by a pause. Oc(2+1) is two, a gap, then one.",
  },
  period: {
    title: "Period",
    body: "How many seconds the whole pattern takes before it repeats.",
  },
  colour: {
    title: "Colour",
    body: "W is white, R is red and G is green. WR shows white from some directions and red from others.",
  },
  panel: {
    title: "Panel",
    body: "One lens segment. A turning optic flashes once per panel per revolution.",
  },
  fresnel: {
    title: "Fresnel lens",
    body: "Stepped rings of glass that fold a small lamp into one flat, far-reaching beam.",
  },
  eclipser: {
    title: "Eclipser",
    body: "The shade that blacks out a steady lamp to make an occulting light.",
  },
  lit: {
    title: "Lit",
    body: "Share of the period the lamp is actually burning. Flashing lights are mostly dark.",
  },
  phase: {
    title: "Phase",
    body: "Where a light is in its cycle right now.",
  },
  focal: {
    title: "Focal plane",
    body: "Height of the lamp above high water. This, not the tower, sets how far it reaches.",
  },
  tower: {
    title: "Tower height",
    body: "Base to lantern. A short tower on a cliff outreaches a tall one on sand.",
  },
  range: {
    title: "Nominal range",
    body: "How far the light carries in clear weather, in nautical miles.",
  },
  nm: {
    title: "Nautical mile",
    body: "1.852 km, or one minute of latitude. The unit charts are drawn in.",
  },
  landfall: {
    title: "Landfall light",
    body: "A powerful light you steer for from open sea to find the coast.",
  },
  sector: {
    title: "Sector",
    body: "A slice of light limited by bearing. Its colour says which side of danger you are on.",
  },
  station: {
    title: "Station",
    body: "One lighthouse, as listed by the Directorate General of Lighthouses and Lightships.",
  },
  boundary: {
    title: "The boundary",
    body: "Official Indian depiction: J&K in full, Ladakh included, north to 37.08°N.",
  },
  established: {
    title: "Established",
    body: "The year the station first showed a light. The tower standing now may be newer.",
  },
} as const satisfies Record<string, Term>;

export type TermKey = keyof typeof TERMS;

export const TERM_KEYS = Object.keys(TERMS) as TermKey[];

/**
 * The six you cannot read a light without. Everything else is defined where it
 * is used — inline, on the word itself — rather than in a list nobody reads.
 */
export const CORE_TERMS: TermKey[] = [
  "characteristic",
  "group",
  "period",
  "focal",
  "range",
  "sector",
];
