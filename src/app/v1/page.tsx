import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { LightKeyframes } from "@/components/light-keyframes";
import { LightPip } from "@/components/light-pip";
import { SeaCanvas } from "@/components/sea-canvas";
import { TimingStrip } from "@/components/timing-strip";
import { UtcClock } from "@/components/utc-clock";
import { VariantNav } from "@/components/variant-nav";
import { LIGHTS, parseCharacteristic, phaseOf } from "@/lib/lights";

export const metadata: Metadata = {
  title: "The Log — Where the Lighthouses Are",
};

/**
 * Version 1 — The Log.
 * A reference document: short masthead, then a sticky index against a long
 * scrolling record. Structure is two-column and typographic, not cinematic.
 */
export default function V1() {
  return (
    <>
      <LightKeyframes />
      <VariantNav current={1} />

      <main className="flex-1">
        <header className="relative h-[62svh] min-h-[440px] w-full overflow-hidden">
          <SeaCanvas className="absolute inset-0" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/70 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-background via-background/50 to-transparent" />

          <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 py-6 md:px-10">
            <span className="font-mono text-[10px] tracking-[0.24em] text-muted-foreground uppercase">
              Iroise Sea · Finistère
            </span>
            <UtcClock className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground" />
          </div>

          <div className="relative z-10 flex h-full flex-col justify-end px-5 pb-12 md:px-10 md:pb-16">
            <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
              <h1 className="max-w-[11ch] text-[clamp(2.3rem,6vw,4.6rem)] leading-[1.02] font-extralight tracking-[-0.03em]">
                Where the{" "}
                <em className="beacon-glow font-serif text-[1.1em] italic">
                  lighthouses
                </em>{" "}
                are
              </h1>
              <p className="max-w-[40ch] text-[14px] leading-relaxed text-muted-foreground md:pb-3">
                A record of twelve lights, each entered with the character that
                identifies it at sea. Every rhythm on this page is running at
                true speed.
              </p>
            </div>
          </div>
        </header>

        <div className="mx-auto grid max-w-7xl gap-x-16 gap-y-10 px-5 py-16 md:px-10 md:py-24 lg:grid-cols-[200px_minmax(0,1fr)]">
          <aside className="h-max lg:sticky lg:top-12">
            <span className="eyebrow">The list · W → E</span>
            <ol className="mt-5 flex flex-col">
              {LIGHTS.map((l, i) => {
                const c = parseCharacteristic(l.characteristic);
                return (
                  <li key={l.id}>
                    <a
                      href={`#${l.id}`}
                      className="flex items-center gap-2.5 border-b border-white/[0.05] py-2.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
                    >
                      <span className="w-4 shrink-0 font-mono text-[9px] tabular-nums">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <LightPip
                        notation={l.characteristic}
                        phase={phaseOf(i, c.period)}
                        size={7}
                      />
                      <span className="truncate">{l.name}</span>
                    </a>
                  </li>
                );
              })}
            </ol>
          </aside>

          <div>
            {LIGHTS.map((l, i) => {
              const c = parseCharacteristic(l.characteristic);
              const phase = phaseOf(i, c.period);
              return (
                <article
                  key={l.id}
                  id={l.id}
                  className="scroll-mt-8 border-t border-white/[0.08] pt-9 pb-14 first:border-t-0 first:pt-0"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-4">
                    <div className="flex items-baseline gap-4">
                      <span className="font-mono text-[11px] tracking-[0.2em] text-muted-foreground tabular-nums">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <h2 className="text-[clamp(1.5rem,3.2vw,2.2rem)] leading-tight font-extralight tracking-[-0.02em]">
                          {l.name}
                        </h2>
                        <p className="mt-1.5 font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
                          {l.place}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className="border-white/12 bg-white/[0.02] px-2.5 font-mono text-[11px] font-normal"
                    >
                      {l.characteristic}
                    </Badge>
                  </div>

                  <TimingStrip
                    notation={l.characteristic}
                    phase={phase}
                    className="mt-7 h-14"
                  />

                  <div className="mt-8 grid gap-8 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-14">
                    <p className="max-w-[58ch] text-[14px] leading-relaxed text-muted-foreground">
                      {l.note}
                    </p>
                    <dl className="flex gap-10 sm:gap-8">
                      {[
                        ["Focal", `${l.focalHeight} m`],
                        ["Range", `${l.range} nm`],
                        ["Lit", `${l.firstLit}`],
                      ].map(([k, v]) => (
                        <div key={k}>
                          <dt className="eyebrow">{k}</dt>
                          <dd className="mt-1.5 font-mono text-[15px] font-light tabular-nums">
                            {v}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </article>
              );
            })}

            <Separator className="bg-white/[0.07]" />
            <p className="mt-8 max-w-[58ch] text-[13px] leading-relaxed text-muted-foreground/70">
              Characteristics, focal heights and ranges follow published lists of
              lights. Flash and eclipse durations are conventional values, since a
              list gives the period but not the shape inside it. Not for
              navigation.
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
