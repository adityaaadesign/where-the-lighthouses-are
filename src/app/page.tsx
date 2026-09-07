import type { Metadata } from "next";
import { Arrival } from "@/components/home/arrival";
import { Colophon } from "@/components/home/colophon";
import { Notation } from "@/components/home/notation";
import { LightKeyframes } from "@/components/light-keyframes";
import { Voyage } from "@/components/versions/voyage";

export const metadata: Metadata = {
  title: "Where the Lighthouses Are",
  description:
    "Fifteen working lighthouses of the Indian coast — where they stand, what they mark, and the rhythm each one keeps.",
};

export default function Home() {
  return (
    <>
      <LightKeyframes />

      <main className="flex-1">
        {/* Hero, and the move into the map. */}
        <Arrival />

        {/* Having made landfall, sail it. */}
        <section id="coast">
          <Voyage chrome={false} />
        </section>

        <Notation />

        <Colophon />
      </main>
    </>
  );
}
