import type { Metadata } from "next";
import { LightKeyframes } from "@/components/light-keyframes";
import { OpticView } from "@/components/optic/optic-view";

export const metadata: Metadata = {
  title: "Tune the Optic — Where the Lighthouses Are",
  robots: { index: false, follow: false },
};

/**
 * The same page with the knobs attached, for dialling in the details.
 * Everything a visitor sees is identical — this only adds the panel.
 */
export default function Page() {
  return (
    <>
      <LightKeyframes />
      <OpticView tune />
    </>
  );
}
