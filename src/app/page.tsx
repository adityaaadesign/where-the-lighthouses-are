import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CoastExplorer } from "@/components/coast-explorer";
import { HeroAnnotations } from "@/components/hero-annotations";
import { LightKeyframes } from "@/components/light-keyframes";
import { LighthouseIllustration } from "@/components/lighthouse-illustration";
import { SeaCanvas } from "@/components/sea-canvas";
import { SoundToggle } from "@/components/sound-provider";
import { UtcClock } from "@/components/utc-clock";
import { LIGHTHOUSES } from "@/lib/lighthouses";

export const metadata: Metadata = {
  title: "Where the Lighthouses Are",
  description:
    "Fifteen working lighthouses of the Indian coast — where they stand, what they mark, and the rhythm each one keeps.",
};

const HERO = LIGHTHOUSES.find((l) => l.id === "minicoy") ?? LIGHTHOUSES[0];

export default function Home() {
  return (
    <>
      <LightKeyframes />

      <main className="flex-1">
        {/* ---------------------------------------------------------------- */}
        {/* Hero                                                             */}
        {/* ---------------------------------------------------------------- */}
        <section className="relative h-svh min-h-[680px] w-full overflow-hidden">
          <SeaCanvas className="absolute inset-0" lamps={false} />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-52 bg-gradient-to-b from-black/80 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background via-background/50 to-transparent" />

          {/* The subject */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div
              className="lh-in relative h-[64vh] max-h-[600px] min-h-[380px] w-[min(52vw,380px)]"
              style={{ animationDelay: "250ms", animationDuration: "1.5s" }}
            >
              <LighthouseIllustration lighthouse={HERO} />
              <HeroAnnotations
                lighthouse={HERO}
                className="absolute inset-0"
              />
            </div>
          </div>

          {/* Wordmark */}
          <div
            className="lh-in absolute top-0 left-0 z-20 p-5 md:p-8"
            style={{ animationDelay: "80ms" }}
          >
            <h1 className="text-[clamp(1.6rem,3.4vw,2.6rem)] leading-[0.94] font-extralight tracking-[-0.04em]">
              LIGHT
              <br />
              HOUSES
            </h1>
            <p className="mt-3 font-mono text-[10px] leading-relaxed tracking-[0.14em] text-muted-foreground">
              {"// Fifteen stations"}
              <br />
              Indian coast, west to east
              <br />
              Gujarat · Lakshadweep · Bengal
            </p>
          </div>

          {/* Manifesto */}
          <div
            className="lh-in absolute top-0 right-0 z-20 max-w-[22ch] p-5 text-right md:max-w-[26ch] md:p-8"
            style={{ animationDelay: "160ms" }}
          >
            <p className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
              {"////// Manifesto"}
            </p>
            <p className="mt-3 font-mono text-[10px] leading-relaxed tracking-[0.06em] text-foreground/85">
              A lighthouse is told apart from every other lighthouse by the
              rhythm of its flashes. That rhythm exists as one line of notation
              and is almost never seen. Here it is, at true speed.
            </p>
          </div>

          {/* Sound */}
          <div
            className="lh-in absolute bottom-0 left-0 z-20 p-5 md:p-8"
            style={{ animationDelay: "1500ms" }}
          >
            <SoundToggle />
          </div>

          {/* Scroll cue */}
          <div
            className="lh-in absolute right-0 bottom-0 z-20 p-5 text-right md:p-8"
            style={{ animationDelay: "1500ms" }}
          >
            <UtcClock className="block font-mono text-[10px] tracking-[0.18em] text-muted-foreground" />
            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={<a href="#coast" />}
              className="mt-2 h-7 rounded-full px-3 font-mono text-[10px] tracking-[0.18em] text-foreground/70 uppercase hover:bg-white/[0.06] hover:text-foreground"
            >
              Open the map ↓
            </Button>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* The coast                                                        */}
        {/* ---------------------------------------------------------------- */}
        <section
          id="coast"
          className="scroll-mt-8 border-t border-white/5 px-5 py-20 md:px-10 md:py-28"
        >
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <span className="eyebrow">01 — The coast</span>
                <h2 className="mt-4 max-w-[18ch] text-[clamp(1.9rem,4.4vw,3rem)] leading-[1.06] font-extralight tracking-[-0.03em] text-balance">
                  Seven thousand kilometres, fifteen lights.
                </h2>
              </div>
              <p className="max-w-[42ch] text-[14px] leading-relaxed text-muted-foreground">
                India&apos;s coast runs from the Rann of Kutch to the Sundarbans,
                with island stations far out in the Arabian Sea. Click a light to
                close in on it.
              </p>
            </div>

            <div className="mt-14">
              <CoastExplorer />
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* Colophon                                                         */}
        {/* ---------------------------------------------------------------- */}
        <footer className="border-t border-white/5 px-5 py-16 md:px-10 md:py-24">
          <div className="mx-auto max-w-7xl">
            <span className="eyebrow">Colophon</span>
            <div className="mt-6 grid gap-8 md:grid-cols-2 md:gap-16">
              <p className="max-w-[58ch] text-[14px] leading-relaxed text-muted-foreground">
                Every light on this page is animated from its own notation rather
                than a hand-drawn loop. The string{" "}
                <span className="font-mono text-[13px] text-foreground/85">
                  Fl(2) W 10s
                </span>{" "}
                is parsed into segments of light and dark, and those segments
                become the animation, the timing strip and the plain-English
                sentence alike. Each tower is drawn from its own structural
                record — the silhouette, banding and proportions come from the
                data, not from a picture.
              </p>
              <div className="flex flex-col gap-4">
                <p className="max-w-[58ch] text-[13px] leading-relaxed text-muted-foreground/70">
                  Names, states, coordinates and histories are held to a high
                  bar. The engineering figures — characteristic, focal plane,
                  tower height and nominal range — are best-effort and should be
                  checked against the current Directorate General of Lighthouses
                  and Lightships List of Lights. Not for navigation.
                </p>
                <p className="max-w-[58ch] text-[13px] leading-relaxed text-muted-foreground/70">
                  Coastline geometry from Natural Earth, which is public domain.
                  Its rendering of disputed boundaries is not the official Survey
                  of India depiction.
                </p>
              </div>
            </div>

            <Separator className="mt-12 bg-white/[0.07]" />

            <div className="mt-6 flex flex-col gap-3 font-mono text-[9px] tracking-[0.2em] text-muted-foreground/70 uppercase sm:flex-row sm:items-center sm:justify-between">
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
