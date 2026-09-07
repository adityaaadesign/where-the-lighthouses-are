import type { Metadata } from "next";
import { LightKeyframes } from "@/components/light-keyframes";
import { OpticView } from "@/components/optic/optic-view";

export const metadata: Metadata = {
  title: "Landfall — Fifteen Lights of the Indian Coast",
  description:
    "The moment a light resolves out of the dark and you know where you are. Fifteen lights of the Indian coast, and the rhythm each one keeps.",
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
