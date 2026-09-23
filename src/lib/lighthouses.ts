/**
 * Fifteen notable lighthouses of the Indian coast, ordered as a coasting vessel
 * meets them — Gujarat round to Bengal.
 *
 * Confidence note: names, states, coordinates, structural descriptions and the
 * historical details are held to a high bar. The engineering figures — light
 * characteristic, focal plane, tower height and nominal range — are best-effort
 * and should be checked against the current Directorate General of Lighthouses
 * and Lightships (DGLL) List of Lights before this is published as reference.
 */

import { parseCharacteristic } from "@/lib/lights";
import { MAP_POINTS } from "@/lib/india-points.generated";

export type TowerShape =
  | "conical"
  | "cylindrical"
  | "tapered"
  | "triangular"
  | "masonry";

export type BandStyle = "plain" | "horizontal" | "spiral";

export type Lighthouse = {
  id: keyof typeof MAP_POINTS | string;
  name: string;
  place: string;
  state: string;
  coast: "West" | "East" | "Islands";
  /** Year first exhibited a light. */
  established: number;
  /** Metres, base to lantern. */
  towerHeight: number;
  /** Metres above mean sea level — what actually sets how far it reaches. */
  focalHeight: number;
  /** Nautical miles. */
  range: number;
  characteristic: string;
  /** How the tower is built and painted. */
  structure: string;
  /** Plain-language answer to "why is it here". */
  marks: string;
  /** The detail worth knowing. */
  note: string;
  shape: TowerShape;
  band: BandStyle;
  bandColour: string;
};

const RED = "#C8443A";
const STONE = "#8A8478";
const SLATE = "#3E4A56";

export const LIGHTHOUSES: Lighthouse[] = [
  {
    id: "dwarka",
    name: "Dwarka",
    place: "Rupen Bunder",
    state: "Gujarat",
    coast: "West",
    established: 1866,
    towerHeight: 43,
    focalHeight: 47,
    range: 18,
    characteristic: "Fl(2) W 10s",
    structure: "White circular masonry tower with a gallery and black lantern.",
    marks: "The approach to the Gomti creek and the temple town of Dwarka.",
    note: "One of the tallest masonry towers on the Saurashtra coast, standing where pilgrims and cargo have made the same landfall for centuries.",
    shape: "cylindrical",
    band: "plain",
    bandColour: SLATE,
  },
  {
    id: "diu-head",
    name: "Diu Head",
    place: "Diu Fort",
    state: "Diu",
    coast: "West",
    established: 1885,
    towerHeight: 28,
    focalHeight: 39,
    range: 16,
    characteristic: "Fl W 5s",
    structure: "White conical tower rising from the Portuguese sea fort.",
    marks: "The headland at the western entrance to the Gulf of Khambhat.",
    note: "The light sits inside a fort begun in 1535, so the tower is younger than the walls holding it up by more than three centuries.",
    shape: "conical",
    band: "plain",
    bandColour: SLATE,
  },
  {
    id: "prongs-reef",
    name: "Prongs Reef",
    place: "Colaba Point, Mumbai",
    state: "Maharashtra",
    coast: "West",
    established: 1875,
    towerHeight: 44,
    focalHeight: 46,
    range: 21,
    characteristic: "Fl(3) W 15s",
    structure: "Granite tower banded in red, standing offshore on the reef itself.",
    marks: "The Prongs Reef at the southern approach to Mumbai harbour.",
    note: "Built on a reef that covers at high water, replacing the old Colaba light because ships kept finding the rocks before they found the harbour.",
    shape: "tapered",
    band: "horizontal",
    bandColour: RED,
  },
  {
    id: "kanhoji-angre",
    name: "Kanhoji Angre",
    place: "Khanderi Island",
    state: "Maharashtra",
    coast: "West",
    established: 1867,
    towerHeight: 20,
    focalHeight: 42,
    range: 15,
    characteristic: "Iso W 6s",
    structure: "Squat white tower on an island fort, equal light and dark.",
    marks: "Khanderi Island, off the approach to Mumbai from the south.",
    note: "Named for the Maratha admiral whose fleet used this island against the East India Company. The fort came first; the light was added two centuries later.",
    shape: "cylindrical",
    band: "plain",
    bandColour: SLATE,
  },
  {
    id: "aguada",
    name: "Fort Aguada",
    place: "Sinquerim, Bardez",
    state: "Goa",
    coast: "West",
    established: 1864,
    towerHeight: 21,
    focalHeight: 82,
    range: 20,
    characteristic: "Fl(2) W 20s",
    structure: "Squat masonry tower on a fort bluff, unpainted laterite and lime.",
    marks: "The bluff at the mouth of the Mandovi, guarding the entrance to Goa.",
    note: "Among the oldest lighthouses of its kind in Asia, and once lit by a single oil lamp. A taller tower took over the duty in 1976; the original still stands.",
    shape: "masonry",
    band: "plain",
    bandColour: STONE,
  },
  {
    id: "kaup",
    name: "Kaup",
    place: "Kapu, Udupi",
    state: "Karnataka",
    coast: "West",
    established: 1901,
    towerHeight: 27,
    focalHeight: 34,
    range: 17,
    characteristic: "Fl(2) W 10s",
    structure: "White conical tower on a black rock headland.",
    marks: "The rocky point between Mangaluru and Malpe.",
    note: "Built on bare laterite rock that the Arabian Sea hits directly, and one of the few Indian lights whose gallery is open to visitors most evenings.",
    shape: "conical",
    band: "plain",
    bandColour: SLATE,
  },
  {
    id: "minicoy",
    name: "Minicoy",
    place: "Maliku Atoll",
    state: "Lakshadweep",
    coast: "Islands",
    established: 1885,
    towerHeight: 46,
    focalHeight: 51,
    range: 21,
    characteristic: "Fl W 15s",
    structure: "Tall tapered tower in red and white spiral bands.",
    marks: "The Nine Degree Channel, one of the busiest shipping lanes in the region.",
    note: "Raised by the British to mark a channel that carried the whole India–Suez trade. It remains the tallest structure on the atoll, visible long before the island itself.",
    shape: "tapered",
    band: "spiral",
    bandColour: RED,
  },
  {
    id: "alleppey",
    name: "Alleppey",
    place: "Alappuzha",
    state: "Kerala",
    coast: "West",
    established: 1862,
    towerHeight: 34,
    focalHeight: 37,
    range: 18,
    characteristic: "Fl(3) W 20s",
    structure: "Circular tower in broad red and white horizontal bands.",
    marks: "The old pier and roadstead off Alappuzha.",
    note: "The first lighthouse on the Kerala coast, lit with coconut oil for its first decades because that was what the district had most of.",
    shape: "cylindrical",
    band: "horizontal",
    bandColour: RED,
  },
  {
    id: "vizhinjam",
    name: "Vizhinjam",
    place: "Kovalam",
    state: "Kerala",
    coast: "West",
    established: 1972,
    towerHeight: 36,
    focalHeight: 61,
    range: 18,
    characteristic: "Fl(2) W 10s",
    structure: "Circular tower in red and white spiral bands on Kurumkal hill.",
    marks: "Vizhinjam bay and the headland at the south end of Kovalam.",
    note: "The spiral banding makes it unmistakable by day, which is the whole point — a daymark has to work when the lamp is off.",
    shape: "cylindrical",
    band: "spiral",
    bandColour: RED,
  },
  {
    id: "kanyakumari",
    name: "Kanyakumari",
    place: "Cape Comorin",
    state: "Tamil Nadu",
    coast: "East",
    established: 1892,
    towerHeight: 34,
    focalHeight: 53,
    range: 20,
    characteristic: "Fl(3) W 20s",
    structure: "Circular tower in red and white bands at the subcontinent's tip.",
    marks: "The cape where the Arabian Sea, Bay of Bengal and Indian Ocean meet.",
    note: "The only Indian light that marks a corner rather than a coast — vessels rounding it change ocean, chart and, often, weather.",
    shape: "conical",
    band: "horizontal",
    bandColour: RED,
  },
  {
    id: "mahabalipuram",
    name: "Mahabalipuram",
    place: "Mamallapuram",
    state: "Tamil Nadu",
    coast: "East",
    established: 1904,
    towerHeight: 26,
    focalHeight: 42,
    range: 17,
    characteristic: "Fl W 10s",
    structure: "Round tower of dressed granite blocks, left unpainted.",
    marks: "The rocky shore off the Pallava shore temples.",
    note: "It stands beside the 7th-century Olakkanatha temple, which held an open fire on its roof as a light for sailors — the same job, done from the same rock, twelve hundred years earlier.",
    shape: "masonry",
    band: "plain",
    bandColour: STONE,
  },
  {
    id: "chennai",
    name: "Chennai",
    place: "Marina Beach",
    state: "Tamil Nadu",
    coast: "East",
    established: 1977,
    towerHeight: 46,
    focalHeight: 57,
    range: 24,
    characteristic: "Fl(2) W 15s",
    structure: "Triangular concrete tower with a gallery, unlike any other in India.",
    marks: "The port of Chennai and the roadstead off the Marina.",
    note: "The only lighthouse in the country with a passenger lift, and the fourth to hold the duty here — the earlier ones stood on the beach, on the High Court dome, and on a pillar beside it.",
    shape: "triangular",
    band: "plain",
    bandColour: SLATE,
  },
  {
    id: "dolphins-nose",
    name: "Dolphin's Nose",
    place: "Visakhapatnam",
    state: "Andhra Pradesh",
    coast: "East",
    established: 1900,
    towerHeight: 22,
    focalHeight: 174,
    range: 25,
    characteristic: "Fl(3) W 30s",
    structure: "Short white tower placed on a headland that does the work for it.",
    marks: "The entrance to Visakhapatnam harbour.",
    note: "Its tower is one of the shortest here and its light one of the farthest-reaching, because it sits on a 174-metre cliff. Height above the sea beats height of the building, every time.",
    shape: "cylindrical",
    band: "plain",
    bandColour: SLATE,
  },
  {
    id: "false-point",
    name: "False Point",
    place: "Batighar, Kendrapara",
    state: "Odisha",
    coast: "East",
    established: 1837,
    towerHeight: 32,
    focalHeight: 36,
    range: 18,
    characteristic: "Fl(2) W 20s",
    structure: "Conical tower on a low, shifting delta shore.",
    marks: "The false headland north of the Mahanadi delta.",
    note: "Named for the point that repeatedly fooled masters into thinking they had reached the Hooghly. Among the oldest lights on the east coast, and still marking the same mistake.",
    shape: "conical",
    band: "plain",
    bandColour: SLATE,
  },
  {
    id: "sagar-island",
    name: "Sagar Island",
    place: "Sagardwip",
    state: "West Bengal",
    coast: "East",
    established: 1811,
    towerHeight: 29,
    focalHeight: 33,
    range: 16,
    characteristic: "Oc(2) W 12s",
    structure: "Banded tower on the flat silt island at the river mouth.",
    marks: "The western approach to the Hooghly and the run up to Kolkata.",
    note: "The Hooghly is one of the hardest rivers in the world to enter, with sandbars that move between surveys. This light is where that pilotage begins.",
    shape: "tapered",
    band: "horizontal",
    bandColour: RED,
  },
];

/* ------------------------------------------------------------------------- */

const NUMBER_WORDS = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
];

const COLOUR_WORDS: Record<string, string> = {
  W: "white",
  R: "red",
  G: "green",
};

/**
 * The notation, said out loud. This is the whole simple/advanced split: a
 * visitor reads the sentence, an engineer reads "Fl(2) W 10s".
 */
export function describeCharacteristic(raw: string): string {
  const c = parseCharacteristic(raw);
  const colour = COLOUR_WORDS[c.colours[0]] ?? "white";
  const n = c.groups.length ? c.groups[0] : 1;
  const word = (NUMBER_WORDS[n] ?? String(n)).toLowerCase();
  const every = `every ${c.period} seconds`;
  const more =
    c.groups.length > 1
      ? ` Then, after a pause, ${(NUMBER_WORDS[c.groups[1]] ?? c.groups[1]).toString().toLowerCase()} more.`
      : "";

  switch (c.kind) {
    case "Iso":
      return `Equal time lit and dark — ${c.period / 2} seconds of ${colour} light, then ${c.period / 2} seconds of nothing, over and over.`;
    case "Oc":
      return `A steady ${colour} light that blinks off ${word === "one" ? "once" : `${word} times`} ${every}. Mostly on, briefly interrupted.${more}`;
    case "VQ":
      return `A rapid stutter — ${word} quick ${colour} flashes ${every}.${more}`;
    default:
      return n === 1
        ? `A single ${colour} flash ${every}, and darkness in between.`
        : `${NUMBER_WORDS[n] ?? n} ${colour} flashes close together, then darkness — the whole pattern repeating ${every}.${more}`;
  }
}

/**
 * The same notation, read as a machine rather than as a signal.
 *
 * `describeCharacteristic` says what you would see from a boat. This says what
 * is happening inside the lantern to produce it — which is a different fact,
 * and the reason the optic section exists at all. Derived from the same parse,
 * so the two sentences can never drift apart or repeat each other.
 */
export function describeMechanism(raw: string): string {
  const c = parseCharacteristic(raw);
  const turn = `one turn every ${c.period} seconds`;

  if (c.kind === "Iso") {
    return `A steady lamp behind a shade that opens and closes in equal time — ${c.period / 2} seconds of each, for as long as the light is lit.`;
  }
  if (c.kind === "Oc") {
    const n = c.groups[0] ?? 1;
    return `The lamp never stops burning. A shade crosses it ${n === 1 ? "once" : `${(NUMBER_WORDS[n] ?? n).toString().toLowerCase()} times`} a period, and those brief interruptions are the signal.`;
  }

  const panels = c.groups[0] ?? 1;
  const word = (NUMBER_WORDS[panels] ?? panels).toString().toLowerCase();
  return panels === 1
    ? `A single panel on a turntable, ${turn}. The flash is that panel coming round to face you.`
    : `${word.charAt(0).toUpperCase() + word.slice(1)} panels ride one turntable, ${turn}. Each throws its own flash as it passes, which is why they arrive in a burst and not spread out.`;
}

/** Nautical miles to kilometres, for readers who have never used a chart. */
export function nmToKm(nm: number): number {
  return Math.round(nm * 1.852);
}

/** How the tower reads at a glance, in plain words. */
export function heightSentence(l: Lighthouse): string {
  return `${l.towerHeight} m tall, with the lamp ${l.focalHeight} m above the sea.`;
}

export const COASTS = ["West", "East", "Islands"] as const;
