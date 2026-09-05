import type { Metadata } from "next";
import { Separator } from "@/components/ui/separator";
import { LightKeyframes } from "@/components/light-keyframes";
import { LightPip } from "@/components/light-pip";
import { VariantNav } from "@/components/variant-nav";
import { WatchScene } from "@/components/watch-scene";
import { LIGHTS, parseCharacteristic, phaseOf } from "@/lib/lights";

export const metadata: Metadata = {
  title: "The Night Watch — Where the Lighthouses Are",
};

/**
 * Version 4 — The Night Watch.
 * The picture is the interface. Lights stand at their real positions and
 * heights, and reading one means reaching into the scene rather than scrolling
 * past it. Only a thin index follows.
 */
export default function V4() {
  return (
    <>
      <LightKeyframes />
      <VariantNav current={4} />

      <main className="flex-1">
        <WatchScene />

        <section className="border-t border-white/5 px-5 py-20 md:px-10 md:py-28">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <span className="eyebrow">The index · west to east</span>
              <span className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground">
                12 lights
              </span>
            </div>

            <Separator className="mt-5 bg-white/[0.07]" />

            <div className="grid sm:grid-cols-2 lg:grid-cols-3">
              {LIGHTS.map((l, i) => {
                const c = parseCharacteristic(l.characteristic);
                return (
                  <div
                    key={l.id}
                    className="flex items-center gap-3 border-b border-white/[0.05] py-4"
                  >
                    <span className="w-5 shrink-0 font-mono text-[10px] text-muted-foreground tabular-nums">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <LightPip
                      notation={l.characteristic}
                      phase={phaseOf(i, c.period)}
                      size={8}
                    />
                    <span className="min-w-0 flex-1 truncate text-[14px]">
                      {l.name}
                    </span>
                    <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                      {l.characteristic}
                    </span>
                  </div>
                );
              })}
            </div>

            <p className="mt-10 max-w-[58ch] text-[13px] leading-relaxed text-muted-foreground/70">
              Lights are placed by their position along the coast and their focal
              height above high water. Flash and eclipse durations are
              conventional values. Not for navigation.
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
