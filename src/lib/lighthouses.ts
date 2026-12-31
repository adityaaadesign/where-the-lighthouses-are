/**
 * Fifteen notable lighthouses of the Indian coast, ordered as a coasting vessel
 * meets them — Gujarat round to Bengal.
 *
 * Every record was checked on 2026-12-31. Where each figure comes from:
 *
 * - Codes, lamp heights and ranges: the US NGA List of Lights, Pub. 112, as
 *   copied by mapped.earth. It lists no usable entry for two stations.
 *   Kanyakumari's code and range and Minicoy's come from their DGLL master
 *   ledgers. Ledgers were found for most of the others and agree on the code.
 * - Tower heights: DGLL ledgers where one was readable, otherwise Russ
 *   Rowlett's Lighthouse Directory. Kaup's ledger says 34 m, but its own five
 *   bands of 5.44 m add up to 27, which is the directory's figure.
 * - Kanyakumari's lamp: 63 m is the directory's figure. Its ledger says 34 m,
 *   which does not fit the 21 mile geographic range on the same page.
 * - Minicoy's paint: its ledger says red and white bands, the directory (with
 *   photographs to 2020) says white. Drawn white.
 * - Years, paint and history: DGLL station pages, then the directory.
 *
 * These lists disagree by a metre or two and lights are re-equipped, so none
 * of this is for navigation.
 */

import { parseCharacteristic } from "@/lib/lights";
import { MAP_POINTS } from "@/lib/india-points.generated";

export type TowerShape =
  | "conical"
  | "cylindrical"
  | "tapered"
  | "triangular"
  | "masonry";

export type BandStyle = "plain" | "unpainted" | "single" | "horizontal" | "spiral";

export type Lighthouse = {
  id: keyof typeof MAP_POINTS | string;
  name: string;
  place: string;
  state: string;
  coast: "West" | "East" | "Islands";
  /** Year a light was first shown on this site. The tower may be newer. */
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
    focalHeight: 48,
    range: 30,
    characteristic: "Fl(2) W 20s",
    structure: "Square masonry tower in black and white bands.",
    marks: "The approach to the Gomti creek and the temple town of Dwarka.",
    note: "The first lighthouse here was 18 metres tall and built by the state of Baroda. The square tower that replaced it is 43 metres.",
    shape: "cylindrical",
    band: "horizontal",
    bandColour: SLATE,
  },
  {
    id: "diu-head",
    name: "Diu Head",
    place: "Madhwad",
    state: "Gujarat",
    coast: "West",
    established: 1882,
    towerHeight: 37,
    focalHeight: 59,
    range: 32,
    characteristic: "Fl W 10s",
    structure: "Hexagonal masonry tower in red and white bands.",
    marks: "The southern tip of Saurashtra, west of Diu Island.",
    note: "Despite the name, it is not in Diu. It stands on a rocky headland a few kilometres west of the island, in Gujarat. The present tower was first lit in 1969.",
    shape: "cylindrical",
    band: "horizontal",
    bandColour: RED,
  },
  {
    id: "prongs-reef",
    name: "Prongs Reef",
    place: "Colaba Point, Mumbai",
    state: "Maharashtra",
    coast: "West",
    established: 1875,
    towerHeight: 44,
    focalHeight: 41,
    range: 23,
    characteristic: "Fl W 10s",
    structure: "Tapered stone tower offshore on the reef, white with one red band and a black base.",
    marks: "The Prongs Reef at the southern approach to Mumbai harbour.",
    note: "It stands on a reef you can walk to only at low tide. When it was first lit in 1875, the older Colaba lighthouse was switched off.",
    shape: "tapered",
    band: "single",
    bandColour: RED,
  },
  {
    id: "kanhoji-angre",
    name: "Kanhoji Angre",
    place: "Khanderi Island",
    state: "Maharashtra",
    coast: "West",
    established: 1867,
    towerHeight: 23,
    focalHeight: 47,
    range: 25,
    characteristic: "Fl(2) WR 10s",
    structure: "Octagonal tower of unpainted cut stone on an island fort.",
    marks: "Khanderi Island, off the approach to Mumbai from the south.",
    note: "Named for the Maratha admiral who used this island as a base against British and Portuguese ships. Its light shows white from some directions and red from others.",
    shape: "cylindrical",
    band: "unpainted",
    bandColour: STONE,
  },
  {
    id: "aguada",
    name: "Fort Aguada",
    place: "Sinquerim, Bardez",
    state: "Goa",
    coast: "West",
    established: 1841,
    towerHeight: 18,
    focalHeight: 85,
    range: 27,
    characteristic: "Fl(3) W 20s",
    structure: "Square concrete tower, painted white, with a red lantern roof.",
    marks: "The bluff at the mouth of the Mandovi, at the entrance to Goa.",
    note: "The first light here was an oil lamp on a mast inside the fort, in 1841. A round stone tower followed in 1864 and still stands. The square white tower took over in 1976.",
    shape: "cylindrical",
    band: "plain",
    bandColour: SLATE,
  },
  {
    id: "kaup",
    name: "Kaup",
    place: "Kapu, Udupi",
    state: "Karnataka",
    coast: "West",
    established: 1901,
    towerHeight: 27,
    focalHeight: 43,
    range: 24,
    characteristic: "Fl(3) W 20s",
    structure: "Round stone tower in black and white bands on a rocky headland.",
    marks: "The rocky point between Mangaluru and Malpe.",
    note: "Built in 1901 on black rock in the middle of a long beach. Visitors can usually climb the tower in the late afternoon.",
    shape: "conical",
    band: "horizontal",
    bandColour: SLATE,
  },
  {
    id: "minicoy",
    name: "Minicoy",
    place: "Maliku Atoll",
    state: "Lakshadweep",
    coast: "Islands",
    established: 1885,
    towerHeight: 48,
    focalHeight: 47,
    range: 27,
    characteristic: "Fl W 15s",
    structure: "Tall tapered brick tower, painted white, with a red lantern roof.",
    marks: "The Eight Degree Channel, on the route from Suez to Singapore.",
    note: "The British shipped bricks from England to build it, for ships passing between Suez and Singapore. India took over the light in 1956, nine years after independence.",
    shape: "tapered",
    band: "plain",
    bandColour: SLATE,
  },
  {
    id: "alleppey",
    name: "Alleppey",
    place: "Alappuzha",
    state: "Kerala",
    coast: "West",
    established: 1862,
    towerHeight: 28,
    focalHeight: 33,
    range: 25,
    characteristic: "Fl W 15s",
    structure: "Round masonry tower in red and white bands.",
    marks: "The old pier and roadstead off Alappuzha.",
    note: "It has a spiral staircase made of teak. The tower was plain white for many years, and the red bands were added in 2000.",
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
    focalHeight: 57,
    range: 31,
    characteristic: "Fl W 15s",
    structure: "Round tower in red and white bands on Kurumkal hill.",
    marks: "Vizhinjam bay and the headland at the south end of Kovalam.",
    note: "Its red and white bands are its daymark, the pattern sailors look for in daylight. An unlit beacon did that job here from 1960, before the lighthouse was built.",
    shape: "cylindrical",
    band: "horizontal",
    bandColour: RED,
  },
  {
    id: "kanyakumari",
    name: "Kanyakumari",
    place: "Cape Comorin",
    state: "Tamil Nadu",
    coast: "East",
    established: 1971,
    towerHeight: 30.5,
    focalHeight: 63,
    range: 18,
    characteristic: "Fl(2) W 20s",
    structure: "Square stone tower in red and white bands at the southern tip of the mainland.",
    marks: "The cape where the Arabian Sea, Bay of Bengal and Indian Ocean meet.",
    note: "It stands where the west coast of India turns into the east. Ships rounding the cape pass between the Arabian Sea and the Bay of Bengal.",
    shape: "cylindrical",
    band: "horizontal",
    bandColour: RED,
  },
  {
    id: "mahabalipuram",
    name: "Mahabalipuram",
    place: "Mamallapuram",
    state: "Tamil Nadu",
    coast: "East",
    established: 1887,
    towerHeight: 26,
    focalHeight: 42,
    range: 30,
    characteristic: "Fl W 10s",
    structure: "Round tower of dressed stone, left unpainted.",
    marks: "The rocky shore off the Pallava shore temples.",
    note: "In 1887 the first lamp here was placed on the roof of the Olakkannesvara temple, next to where the tower stands now. The tower took over in 1901, and its stone was left unpainted.",
    shape: "cylindrical",
    band: "unpainted",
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
    range: 28,
    characteristic: "Fl(2) W 10s",
    structure: "Triangular concrete tower in red and white bands.",
    marks: "The port of Chennai and the roadstead off the Marina.",
    note: "It has a lift, and is the fourth lighthouse to hold the duty here. The first, in 1796, was a lantern on a roof inside Fort St. George. The next two were a stone column beside the High Court and the court's own dome.",
    shape: "triangular",
    band: "horizontal",
    bandColour: RED,
  },
  {
    id: "dolphins-nose",
    name: "Dolphin's Nose",
    place: "Visakhapatnam",
    state: "Andhra Pradesh",
    coast: "East",
    established: 1940,
    towerHeight: 19,
    focalHeight: 173,
    range: 32,
    characteristic: "Fl W 10s",
    structure: "Short square tower in black and white bands on a high headland.",
    marks: "The entrance to Visakhapatnam harbour.",
    note: "The tower is only 19 metres tall, but its lamp is the highest of the fifteen because it stands on a tall headland. The present tower dates from 1957.",
    shape: "cylindrical",
    band: "horizontal",
    bandColour: SLATE,
  },
  {
    id: "false-point",
    name: "False Point",
    place: "Batighar, Kendrapara",
    state: "Odisha",
    coast: "East",
    established: 1838,
    towerHeight: 32,
    focalHeight: 38,
    range: 27,
    characteristic: "Fl(2) W 20s",
    structure: "Round stone tower in red and white bands on a low delta shore.",
    marks: "The cape by the mouth of the Mahanadi.",
    note: "Ships bound for Calcutta sometimes mistook this cape for Palmyras Point, farther north. That is how it got its name. The lighthouse was first lit on 1 March 1838.",
    shape: "conical",
    band: "horizontal",
    bandColour: RED,
  },
  {
    id: "sagar-island",
    name: "Sagar Island",
    place: "Middleton Point",
    state: "West Bengal",
    coast: "East",
    established: 1821,
    towerHeight: 24,
    focalHeight: 26,
    range: 17,
    characteristic: "Fl W 3s",
    structure: "Round cast iron tower in red and white bands.",
    marks: "The mouth of the Hooghly and the run up to Kolkata.",
    note: "Ships bound for Kolkata turn into the Hooghly here. The first light, in 1821, stood on a wooden tripod. The iron tower standing now was built in 1909.",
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

const times = (n: number) =>
  n === 1 ? "once" : n === 2 ? "twice" : `${(NUMBER_WORDS[n] ?? String(n)).toLowerCase()} times`;

/**
 * The notation, said out loud. This is the whole simple/advanced split: a
 * visitor reads the sentence, an engineer reads "Fl(2) W 10s".
 */
export function describeCharacteristic(raw: string): string {
  const c = parseCharacteristic(raw);
  const colour = COLOUR_WORDS[c.colours[0]] ?? "white";
  // A sector light: the colour depends on which side of it you are on.
  const sector =
    c.colours.length > 1
      ? `, ${c.colours.map((k) => COLOUR_WORDS[k]).join(" or ")} depending on where you are`
      : "";
  const n = c.groups.length ? c.groups[0] : 1;
  const every = `every ${c.period} seconds`;
  const more =
    c.groups.length > 1
      ? `, then ${(NUMBER_WORDS[c.groups[1]] ?? c.groups[1]).toString().toLowerCase()} more after a pause`
      : "";

  switch (c.kind) {
    case "Iso":
      return `${NUMBER_WORDS[c.period / 2] ?? c.period / 2} seconds of ${colour} light, then ${(NUMBER_WORDS[c.period / 2] ?? String(c.period / 2)).toLowerCase()} seconds of dark, over and over.`;
    case "Oc":
      return `A steady ${colour} light that goes dark ${times(n)}${more}. The pattern repeats ${every}.`;
    case "VQ":
      return `${NUMBER_WORDS[n] ?? n} very quick ${colour} flashes${more}, repeating ${every}.`;
    default:
      return n === 1
        ? sector
          ? `A single flash ${every}${sector}, and darkness in between.`
          : `A single ${colour} flash ${every}, and darkness in between.`
        : `${NUMBER_WORDS[n] ?? n} ${sector ? "" : `${colour} `}flashes${sector}${more}, then a longer stretch of darkness. The pattern repeats ${every}.`;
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
    return `A steady lamp behind a shade that stays open for ${c.period / 2} seconds, then shut for ${c.period / 2}.`;
  }
  if (c.kind === "Oc") {
    const n = c.groups[0] ?? 1;
    return `The lamp never stops burning. A shade crosses it ${times(n)} every ${c.period} seconds, and those short gaps are the signal.`;
  }

  const panels = c.groups[0] ?? 1;
  const word = (NUMBER_WORDS[panels] ?? panels).toString().toLowerCase();
  return panels === 1
    ? `A single panel on a turntable, ${turn}. The flash is that panel coming round to face you.`
    : `${word.charAt(0).toUpperCase() + word.slice(1)} panels share one side of a turntable, ${turn}. Each throws a flash as it passes you, then the dark side comes round.`;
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
