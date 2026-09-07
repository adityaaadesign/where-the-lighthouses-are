import type { Metadata } from "next";
import { Separator } from "@/components/ui/separator";
import { Arrival } from "@/components/home/arrival";
import { LightKeyframes } from "@/components/light-keyframes";
import { UtcClock } from "@/components/utc-clock";
import { Voyage } from "@/components/versions/voyage";
import { LIGHTHOUSES } from "@/lib/lighthouses";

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

        {/* Notation */}
        <section
          id="notation"
          className="scroll-mt-8 border-t border-border px-5 py-24 md:px-10 md:py-32"
        >
          <div className="mx-auto max-w-6xl">
            <span className="eyebrow">The characteristic</span>
            <h2 className="mt-5 max-w-[18ch] text-[length:var(--text-display)] leading-[1.05] font-extralight tracking-[-0.03em] text-balance">
              A rhythm, written down.
            </h2>
            <div className="mt-8 grid gap-8 text-[length:var(--text-body)] leading-relaxed text-muted-foreground md:max-w-[70ch] md:grid-cols-2 md:gap-12">
              <p>
                At night a coast is only a set of points in the dark, and every
                point looks the same. What separates them is timing. Chennai
                gives two white flashes every fifteen seconds. Kanyakumari gives
                three, then stays dark. Read it wrong and you are somewhere other
                than where you believe you are.
              </p>
              <p>
                The pattern is recorded as a single line of notation in a list of
                lights, in shorthand that has barely changed in a century. Every
                light on this site — on the map, in the margins, in the timing
                strips — is animated from that line rather than from a hand-drawn
                loop.
              </p>
            </div>
          </div>
        </section>

        {/* Colophon */}
        <footer
          id="colophon"
          className="scroll-mt-8 border-t border-border px-5 py-16 md:px-10 md:py-24"
        >
          <div className="mx-auto max-w-6xl">
            <span className="eyebrow">Colophon</span>
            <div className="mt-6 grid gap-8 md:grid-cols-2 md:gap-16">
              <p className="max-w-[58ch] text-[length:var(--text-fine)] leading-relaxed text-muted-foreground">
                The ribbon of light in the opening is not decoration — it is the
                track through all fifteen stations, drawn from the same
                coordinates the map uses. Scrolling turns it upright and fades
                the coast in beneath it, so what you arrived on turns out to have
                been the coastline the whole time.
              </p>
              <div className="flex flex-col gap-4">
                <p className="max-w-[58ch] text-[length:var(--text-fine)] leading-relaxed text-muted-foreground/70">
                  Names, states, coordinates and histories are held to a high
                  bar. The engineering figures — characteristic, focal plane,
                  tower height and nominal range — are best-effort and should be
                  checked against the current Directorate General of Lighthouses
                  and Lightships List of Lights. Not for navigation.
                </p>
                <p className="max-w-[58ch] text-[length:var(--text-fine)] leading-relaxed text-muted-foreground/70">
                  Boundary follows the official Indian depiction: Jammu &amp;
                  Kashmir in full, Ladakh included, northern extent 37.08°N.
                </p>
              </div>
            </div>

            <Separator className="mt-12" />

            <div className="mt-6 flex flex-col gap-3 font-mono text-[length:var(--text-meta)] tracking-[0.2em] text-muted-foreground/70 uppercase sm:flex-row sm:items-center sm:justify-between">
              <span>Where the lighthouses are</span>
              <span>Indian coast · {LIGHTHOUSES.length} stations</span>
              <UtcClock />
            </div>
          </div>
        </footer>
      </main>
    </>
  );
}
