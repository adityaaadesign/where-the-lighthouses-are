import type { Metadata } from "next";
import { LightKeyframes } from "@/components/light-keyframes";
import { OpticView } from "@/components/optic/optic-view";

export const metadata: Metadata = {
  title: "Coastlight — Where India’s Lighthouses Are",
  description:
    "Ever wondered where India’s lighthouses are? Fifteen working lights from Gujarat to Bengal, each blinking a rhythm that is its name at sea.",
};

/** What a visitor sees. No knobs. */
export default function Page() {
  return (
    <>
      <LightKeyframes />
      <OpticView />
    </>
  );
}
