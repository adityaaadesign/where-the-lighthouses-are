"use client";

import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { LightPip } from "@/components/light-pip";
import { TimingStrip } from "@/components/timing-strip";
import {
  COLOURS,
  LIGHTS,
  parseCharacteristic,
  phaseOf,
} from "@/lib/lights";

/**
 * The coast read the way you would sail it: one light at a time, west to east,
 * moving sideways instead of down.
 */
export function Sweep() {
  const scroller = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;

    // A vertical wheel should still move you along the coast.
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    };
    const onScroll = () =>
      setIndex(Math.round(el.scrollLeft / el.clientWidth));

    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("scroll", onScroll);
    };
  }, []);

  function goTo(i: number) {
    const el = scroller.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  }

  return (
    <>
      <div
        ref={scroller}
        className="flex h-svh snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {/* Opening panel */}
        <section className="relative flex min-w-full snap-center flex-col justify-center px-6 md:px-20">
          <p className="font-mono text-[10px] tracking-[0.3em] text-muted-foreground uppercase">
            Iroise Sea · west to east
          </p>
          <h1 className="mt-7 max-w-[13ch] text-[clamp(2.6rem,7vw,5.2rem)] leading-[1.02] font-extralight tracking-[-0.03em]">
            Sail the{" "}
            <em className="beacon-glow font-serif text-[1.1em] italic">coast</em>{" "}
            sideways.
          </h1>
          <p className="mt-8 max-w-[46ch] text-[15px] leading-relaxed text-muted-foreground">
            Twelve lights in the order a vessel meets them, from Ar-Men on the
            Chaussée de Sein to Petit Minou at the mouth of Brest. Scroll, or use
            the arrow keys.
          </p>
          <button
            onClick={() => goTo(1)}
            className="mt-10 w-fit rounded-full bg-primary px-7 py-3 text-[13px] text-primary-foreground shadow-[0_0_45px_rgba(255,231,176,0.22)] transition-colors hover:bg-primary/90"
          >
            Begin at Ar-Men →
          </button>
        </section>

        {LIGHTS.map((l, i) => {
          const c = parseCharacteristic(l.characteristic);
          const phase = phaseOf(i, c.period);
          const hex = COLOURS[c.colours[0]];
          return (
            <section
              key={l.id}
              className="relative flex min-w-full snap-center items-center px-6 md:px-20"
            >
              <div
                className="pointer-events-none absolute top-1/2 right-[8%] hidden size-[34rem] -translate-y-1/2 rounded-full lg:block"
                style={{
                  background: `radial-gradient(circle, ${hex}26 0%, ${hex}0a 35%, transparent 68%)`,
                }}
              />
              <div className="relative w-full max-w-2xl">
                <div className="flex items-center gap-4">
                  <span className="font-mono text-[11px] tracking-[0.2em] text-muted-foreground tabular-nums">
                    {String(i + 1).padStart(2, "0")} / 12
                  </span>
                  <span className="h-px flex-1 bg-white/10" />
                  <LightPip notation={l.characteristic} phase={phase} size={12} />
                </div>

                <h2 className="mt-8 text-[clamp(2.2rem,6vw,4.4rem)] leading-[1.03] font-extralight tracking-[-0.03em]">
                  {l.name}
                </h2>
                <p className="mt-3 font-mono text-[11px] tracking-[0.22em] text-muted-foreground uppercase">
                  {l.place}
                </p>

                <div className="mt-9 flex items-center gap-4">
                  <Badge
                    variant="outline"
                    className="border-white/12 bg-white/[0.02] px-3 font-mono text-[12px] font-normal"
                  >
                    {l.characteristic}
                  </Badge>
                </div>

                <TimingStrip
                  notation={l.characteristic}
                  phase={phase}
                  className="mt-5 h-12"
                />

                <div className="mt-9 flex flex-wrap gap-x-12 gap-y-5">
                  {[
                    ["Focal", `${l.focalHeight} m`],
                    ["Range", `${l.range} nm`],
                    ["First lit", `${l.firstLit}`],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <div className="eyebrow">{k}</div>
                      <div className="mt-1.5 font-mono text-[17px] font-light tabular-nums">
                        {v}
                      </div>
                    </div>
                  ))}
                </div>

                <p className="mt-9 max-w-[52ch] text-[14px] leading-relaxed text-muted-foreground">
                  {l.note}
                </p>
              </div>
            </section>
          );
        })}
      </div>

      {/* Position along the coast */}
      <div className="pointer-events-none fixed inset-x-0 bottom-20 z-30 flex justify-center px-6">
        <div className="pointer-events-auto flex items-center gap-3">
          <span className="font-mono text-[9px] tracking-[0.2em] text-muted-foreground uppercase">
            West
          </span>
          <div className="flex items-end gap-1.5">
            {LIGHTS.map((l, i) => (
              <button
                key={l.id}
                onClick={() => goTo(i + 1)}
                aria-label={l.name}
                className="group/tick w-3 py-2"
              >
                <span
                  className="block w-full rounded-full transition-all duration-300 group-hover/tick:bg-primary"
                  style={{
                    height: index === i + 1 ? 14 : 5,
                    background:
                      index === i + 1
                        ? "var(--beacon-white)"
                        : "rgba(255,255,255,0.22)",
                  }}
                />
              </button>
            ))}
          </div>
          <span className="font-mono text-[9px] tracking-[0.2em] text-muted-foreground uppercase">
            East
          </span>
        </div>
      </div>
    </>
  );
}
