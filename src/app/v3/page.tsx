import type { Metadata } from "next";
import { Separator } from "@/components/ui/separator";
import { Instrument } from "@/components/instrument";
import { LightKeyframes } from "@/components/light-keyframes";
import { LitCount } from "@/components/lit-count";
import { UtcClock } from "@/components/utc-clock";
import { VariantNav } from "@/components/variant-nav";

export const metadata: Metadata = {
  title: "The Watch Panel — Where the Lighthouses Are",
};

/**
 * Version 3 — The Watch Panel.
 * A fixed application shell rather than a page: nothing scrolls except the
 * list, and the coast is read one light at a time from a standing read-out.
 */
export default function V3() {
  return (
    <>
      <LightKeyframes />
      <VariantNav current={3} />

      <div className="flex h-svh min-h-[620px] flex-col overflow-hidden">
        <header className="flex shrink-0 items-center justify-between px-5 py-4 md:px-8">
          <span className="font-mono text-[10px] tracking-[0.24em] text-muted-foreground uppercase">
            Iroise Sea · watch panel
          </span>
          <LitCount className="hidden font-mono text-[10px] tracking-[0.18em] text-foreground/80 uppercase sm:block" />
          <UtcClock className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground" />
        </header>
        <Separator className="bg-white/[0.07]" />

        <Instrument />

        <Separator className="bg-white/[0.07]" />
        <footer className="flex shrink-0 items-center justify-between px-5 py-3.5 font-mono text-[9px] tracking-[0.2em] text-muted-foreground/70 uppercase md:px-8">
          <span>48°27′N · 5°05′W</span>
          <span className="hidden md:block">
            Durations conventional · not for navigation
          </span>
          <span>List of lights · France</span>
        </footer>
      </div>
    </>
  );
}
