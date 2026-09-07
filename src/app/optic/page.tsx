import type { Metadata } from "next";
import { LightKeyframes } from "@/components/light-keyframes";
import { OpticView } from "@/components/optic/optic-view";

export const metadata: Metadata = {
  title: "The Optic — Where the Lighthouses Are",
  description:
    "How fifteen Indian lighthouses are told apart at night: the rhythm each one keeps, and every term that describes it.",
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
