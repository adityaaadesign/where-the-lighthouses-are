import type { ComponentType } from "react";
import { HeroLightfall } from "@/components/heroes/hero-lightfall";
import { HeroOptic } from "@/components/heroes/hero-optic";
import { HeroIndex } from "@/components/heroes/hero-index";
import { HeroSignal } from "@/components/heroes/hero-signal";
import { HeroDeepWater } from "@/components/heroes/hero-deepwater";

export type HeroEntry = {
  n: number;
  name: string;
  /** The one-line argument for this direction. */
  claim: string;
  /** What it is built out of, for the review gallery. */
  uses: string[];
  Component: ComponentType;
};

export const HEROES: HeroEntry[] = [
  {
    n: 1,
    name: "Lightfall",
    claim:
      "Atmosphere first. You are at the foot of the tower and the beam is pouring down over you; the data waits until you scroll.",
    uses: ["React Bits · LightRays", "React Bits · ShinyText", "interior.dev · PressDepth"],
    Component: HeroLightfall,
  },
  {
    n: 2,
    name: "The Optic",
    claim:
      "The lens itself, head-on. It turns once every twenty seconds with three panels, because that is what Fl(3) W 20s means — the notation drives the machine.",
    uses: ["interior.dev · ValueFlash", "shadcn · Badge", "Notation engine"],
    Component: HeroOptic,
  },
  {
    n: 3,
    name: "The Index",
    claim:
      "No picture at all. Fifteen names and fifteen rhythms running past at their real periods; the only motion on the screen is light.",
    uses: ["React Bits · DecryptedText", "interior.dev · LogoMarquee", "shadcn · Separator"],
    Component: HeroIndex,
  },
  {
    n: 4,
    name: "The Signal",
    claim:
      "The hero is the measurement. One period drawn the width of the screen, the playhead crossing it in exactly the time the real light takes to repeat.",
    uses: ["React Bits · ShinyText", "interior.dev · SegmentedControl", "Timing strip"],
    Component: HeroSignal,
  },
  {
    n: 5,
    name: "Deep Water",
    claim:
      "The direction you already have, set in moving water — the same ribbon-into-map landfall, arriving out of a live current instead of a flat gradient.",
    uses: ["React Bits · Threads", "interior.dev · ReadingProgress", "Existing Arrival"],
    Component: HeroDeepWater,
  },
];

export function heroBy(n: number): HeroEntry | undefined {
  return HEROES.find((h) => h.n === n);
}
