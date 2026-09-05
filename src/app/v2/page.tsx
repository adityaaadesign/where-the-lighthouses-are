import type { Metadata } from "next";
import { LightKeyframes } from "@/components/light-keyframes";
import { SeaCanvas } from "@/components/sea-canvas";
import { Sweep } from "@/components/sweep";
import { UtcClock } from "@/components/utc-clock";
import { VariantNav } from "@/components/variant-nav";

export const metadata: Metadata = {
  title: "The Sweep — Where the Lighthouses Are",
};

/**
 * Version 2 — The Sweep.
 * No vertical scroll at all. The page runs sideways, one light per full panel,
 * in the order a vessel meets them.
 */
export default function V2() {
  return (
    <>
      <LightKeyframes />
      <VariantNav current={2} />

      <div className="relative h-svh overflow-hidden">
        <SeaCanvas className="absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-background via-background/75 to-background/40" />

        <div className="absolute inset-x-0 top-0 z-30 flex items-center justify-between px-6 py-6 md:px-20">
          <span className="font-mono text-[10px] tracking-[0.24em] text-muted-foreground uppercase">
            Iroise Sea
          </span>
          <UtcClock className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground" />
        </div>

        <div className="relative z-20">
          <Sweep />
        </div>
      </div>
    </>
  );
}
