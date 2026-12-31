import { parseCharacteristic, type Kind, type LightColour } from "@/lib/lights";
import { LIGHTHOUSES } from "@/lib/lighthouses";

/** Everything the knobs can change. The published page just never shows them. */
export type OpticState = {
  kind: Kind;
  g1: number;
  comp: boolean;
  g2: number;
  period: number;
  /** One entry, or two for a light that changes colour with direction. */
  colours: LightColour[];
  tint: string;
  spread: number;
  /** Fresnel rings drawn around the lamp. */
  rings: number;
  /** Radius of the lamp itself, in viewBox units. */
  lampSize: number;
  /** Bloom around the lamp, in px. */
  glow: number;
  /** Widest the lens is allowed to draw, in px. */
  opticSize: number;
  /** Beam opacity, 0–100. */
  beamStrength: number;
  /** Optics turn either way in the real world. */
  reverse: boolean;
  showBeams: boolean;
  showTicks: boolean;
  showRange: boolean;
  showNames: boolean;
  /** Station id, or "custom" once a knob has been turned. */
  preset: string;
};

export const HEX: Record<LightColour, string> = {
  W: "#ffd68a",
  R: "#ff6a55",
  G: "#5be8a8",
};

/** The state a station implies, so the map and the panel stay one thing. */
export function stateFromStation(id: string): OpticState {
  const l = LIGHTHOUSES.find((x) => x.id === id) ?? LIGHTHOUSES[0];
  const c = parseCharacteristic(l.characteristic);
  return {
    kind: c.kind,
    g1: c.groups[0] ?? 1,
    comp: c.groups.length > 1,
    g2: c.groups[1] ?? 1,
    period: c.period,
    colours: c.colours,
    tint: HEX[c.colours[0]],
    spread: 20,
    rings: 5,
    lampSize: 6,
    glow: 10,
    opticSize: 500,
    beamStrength: 100,
    reverse: false,
    showBeams: true,
    showTicks: true,
    showRange: false,
    showNames: true,
    preset: l.id,
  };
}

export const DEFAULT_STATION = "kanyakumari";
export const DEFAULTS = stateFromStation(DEFAULT_STATION);

/** The knobs, read back as a characteristic the engine understands. */
export function charOf(s: OpticState) {
  return {
    raw: "",
    kind: s.kind,
    // One flash a period is written without a group: "Fl W 5s", not "Fl(1)".
    groups:
      s.kind === "Iso" ? [] : s.comp ? [s.g1, s.g2] : s.g1 > 1 ? [s.g1] : [],
    colours: s.colours,
    period: s.period,
  };
}
