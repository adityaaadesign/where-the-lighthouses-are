import type { Metadata } from "next";
import { Separator } from "@/components/ui/separator";
import { LightKeyframes } from "@/components/light-keyframes";
import { LightPip } from "@/components/light-pip";
import { TimingStrip } from "@/components/timing-strip";
import { UtcClock } from "@/components/utc-clock";
import { VariantNav } from "@/components/variant-nav";
import { LIGHTS, parseCharacteristic, phaseOf } from "@/lib/lights";

export const metadata: Metadata = {
  title: "The Ledger — Where the Lighthouses Are",
};

/**
 * Version 5 — The Ledger.
 * No seascape, no cards, no imagery of any kind. Type on black and one very
 * wide table, where the rhythm strip is the widest column on the page.
 */
export default function V5() {
  return (
    <>
      <LightKeyframes />
      <VariantNav current={5} />

      <main className="flex-1">
        <header className="flex min-h-[78svh] flex-col justify-between px-5 py-6 md:px-10">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] tracking-[0.24em] text-muted-foreground uppercase">
              Iroise Sea
            </span>
            <UtcClock className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground" />
          </div>

          <div className="py-16">
            <h1 className="text-[clamp(2.6rem,10vw,8rem)] leading-[0.94] font-extralight tracking-[-0.045em]">
              Twelve rhythms,
              <br />
              <em className="beacon-glow font-serif text-[1.06em] italic">
                one coast
              </em>
            </h1>
            <p className="mt-10 max-w-[54ch] text-[15px] leading-relaxed text-muted-foreground">
              Every light on this coast repeats a fixed pattern of light and
              dark, and that pattern is the only thing telling one from another
              at night. Below is the whole set, drawn to scale, running now.
            </p>
          </div>

          <div className="flex items-center justify-between font-mono text-[9px] tracking-[0.2em] text-muted-foreground/70 uppercase">
            <span>48°27′N · 5°05′W</span>
            <span className="hidden sm:block">True periods · no simulation</span>
            <span>List of lights · France</span>
          </div>
        </header>

        <section className="px-5 pb-24 md:px-10">
          <div className="hidden grid-cols-[2.4rem_minmax(0,13rem)_minmax(0,9.5rem)_minmax(0,1fr)_minmax(0,13rem)] items-end gap-8 border-b border-white/[0.14] pb-3 md:grid">
            <span className="eyebrow">№</span>
            <span className="eyebrow">Light</span>
            <span className="eyebrow">Character</span>
            <span className="eyebrow">One period, to scale</span>
            <span className="eyebrow text-right">Focal · Range · Lit</span>
          </div>

          {LIGHTS.map((l, i) => {
            const c = parseCharacteristic(l.characteristic);
            const phase = phaseOf(i, c.period);
            return (
              <article
                key={l.id}
                className="group border-b border-white/[0.07] transition-colors hover:bg-white/[0.02]"
              >
                <div className="grid grid-cols-[2.4rem_minmax(0,1fr)] items-center gap-x-8 gap-y-4 py-6 md:grid-cols-[2.4rem_minmax(0,13rem)_minmax(0,9.5rem)_minmax(0,1fr)_minmax(0,13rem)]">
                  <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>

                  <div className="flex items-center gap-3">
                    <LightPip
                      notation={l.characteristic}
                      phase={phase}
                      size={9}
                      className="md:hidden"
                    />
                    <div className="min-w-0">
                      <h2 className="truncate text-[17px] font-light tracking-tight">
                        {l.name}
                      </h2>
                      <p className="truncate font-mono text-[9px] tracking-[0.18em] text-muted-foreground uppercase">
                        {l.place}
                      </p>
                    </div>
                  </div>

                  <span className="col-start-2 font-mono text-[12px] text-foreground/85 md:col-start-auto">
                    {l.characteristic}
                  </span>

                  <TimingStrip
                    notation={l.characteristic}
                    phase={phase}
                    className="col-span-2 h-10 md:col-span-1"
                  />

                  <div className="col-span-2 flex gap-8 font-mono text-[13px] tabular-nums md:col-span-1 md:justify-end">
                    <span>
                      {l.focalHeight}
                      <span className="ml-1 text-[10px] text-muted-foreground">
                        m
                      </span>
                    </span>
                    <span>
                      {l.range}
                      <span className="ml-1 text-[10px] text-muted-foreground">
                        nm
                      </span>
                    </span>
                    <span className="text-muted-foreground">{l.firstLit}</span>
                  </div>
                </div>

                <div className="grid grid-rows-[1fr] transition-[grid-template-rows] duration-500 ease-out md:grid-rows-[0fr] md:group-hover:grid-rows-[1fr] md:group-focus-within:grid-rows-[1fr]">
                  <div className="min-h-0 overflow-hidden">
                    <p className="max-w-[70ch] pb-6 text-[13px] leading-relaxed text-muted-foreground md:pl-[3.2rem]">
                      {l.note}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}

          <Separator className="mt-14 bg-white/[0.07]" />
          <p className="mt-7 max-w-[58ch] text-[13px] leading-relaxed text-muted-foreground/70">
            Characteristics, focal heights and ranges follow published lists of
            lights. Flash and eclipse durations are conventional values, since a
            list gives the period but not the shape inside it. Not for
            navigation.
          </p>
        </section>
      </main>
    </>
  );
}
