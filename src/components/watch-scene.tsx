"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { SeaCanvas } from "@/components/sea-canvas";
import { TimingStrip } from "@/components/timing-strip";
import { UtcClock } from "@/components/utc-clock";
import {
  COLOURS,
  LIGHTS,
  animationName,
  parseCharacteristic,
  phaseOf,
  scenePosition,
} from "@/lib/lights";

/**
 * The coast itself is the interface — the lights are placed where they stand,
 * and reading one means reaching into the picture.
 */
export function WatchScene() {
  const [id, setId] = useState<string | null>(null);
  const light = LIGHTS.find((l) => l.id === id) ?? null;
  const index = light ? LIGHTS.findIndex((l) => l.id === light.id) : -1;
  const c = light ? parseCharacteristic(light.characteristic) : null;
  const phase = c ? phaseOf(index, c.period) : 0;

  return (
    <section className="relative h-svh min-h-[680px] w-full overflow-hidden">
      <SeaCanvas className="absolute inset-0" lamps={false} />

      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/70 to-transparent" />

      {/* The read-out sits above the coast, so selecting never hides the scene. */}
      <div className="relative z-30 flex min-h-[19rem] items-start justify-center px-5 pt-20 md:px-10 md:pt-24">
        {light && c ? (
          <div className="w-full max-w-2xl rounded-2xl border border-white/10 bg-black/70 p-6 backdrop-blur-xl md:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-[22px] font-normal tracking-tight">
                  {light.name}
                </h2>
                <p className="mt-1 font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
                  {light.place} · first lit {light.firstLit}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Badge
                  variant="outline"
                  className="border-white/12 bg-white/[0.02] px-2.5 font-mono text-[11px] font-normal"
                >
                  {light.characteristic}
                </Badge>
                <button
                  onClick={() => setId(null)}
                  className="rounded-full px-2 font-mono text-[11px] text-muted-foreground transition-colors hover:text-foreground"
                  aria-label="Close"
                >
                  ✕
                </button>
              </div>
            </div>

            <TimingStrip
              notation={light.characteristic}
              phase={phase}
              className="mt-5 h-11"
            />

            <div className="mt-5 flex flex-wrap items-baseline gap-x-10 gap-y-3">
              <span className="font-mono text-[13px] text-muted-foreground">
                Focal{" "}
                <span className="text-[15px] text-foreground tabular-nums">
                  {light.focalHeight} m
                </span>
              </span>
              <span className="font-mono text-[13px] text-muted-foreground">
                Range{" "}
                <span className="text-[15px] text-foreground tabular-nums">
                  {light.range} nm
                </span>
              </span>
            </div>

            <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground">
              {light.note}
            </p>
          </div>
        ) : (
          <div className="text-center">
            <p className="font-mono text-[10px] tracking-[0.3em] text-muted-foreground uppercase">
              Iroise Sea · touch a light
            </p>
            <h1 className="mx-auto mt-6 max-w-[15ch] text-[clamp(2.2rem,6vw,4.4rem)] leading-[1.03] font-extralight tracking-[-0.03em]">
              The whole coast,{" "}
              <em className="beacon-glow font-serif text-[1.1em] italic">
                at once
              </em>
            </h1>
          </div>
        )}
      </div>

      {/* The lights, standing where they stand */}
      <div className="absolute inset-0 z-20 max-md:[&>*:nth-child(even)]:hidden">
        {LIGHTS.map((l, i) => {
          const lc = parseCharacteristic(l.characteristic);
          const hex = COLOURS[lc.colours[0]];
          const { left, top } = scenePosition(l);
          const active = l.id === id;
          return (
            <button
              key={l.id}
              onClick={() => setId(active ? null : l.id)}
              aria-label={`${l.name}, ${l.characteristic}`}
              className="group/light absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full p-6 outline-none"
              style={{ left: `${left}%`, top: `${top}%` }}
            >
              {/* The tower stands there whether or not the lamp is showing. */}
              <span
                className={`col-start-1 row-start-1 size-2.5 rounded-full bg-white/[0.07] ring-1 transition-all duration-300 group-hover/light:scale-150 ${
                  active ? "ring-white/60" : "ring-white/25"
                }`}
              />
              <span
                data-light-anim=""
                className="col-start-1 row-start-1 size-2.5 rounded-full transition-transform duration-300 group-hover/light:scale-150"
                style={{
                  background: hex,
                  boxShadow: `0 0 14px ${hex}, 0 0 46px ${hex}88, 0 0 110px ${hex}44`,
                  animation: `${animationName(l.characteristic)} ${lc.period}s linear infinite`,
                  animationDelay: `-${phaseOf(i, lc.period)}s`,
                }}
              />
              <span
                className={`absolute top-full left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] tracking-[0.16em] uppercase transition-opacity duration-300 group-hover/light:opacity-100 group-focus-visible/light:opacity-100 ${
                  active ? "text-foreground opacity-100" : "text-white/70 opacity-0"
                }`}
              >
                {l.name}
              </span>
            </button>
          );
        })}
      </div>

      <div className="absolute inset-x-0 bottom-0 z-30 flex items-center justify-between px-5 pb-6 font-mono text-[9px] tracking-[0.2em] text-muted-foreground/70 uppercase md:px-10">
        <span>48°27′N · 5°05′W</span>
        <span className="hidden sm:block">
          {light ? light.characteristic : "Select a light to read it"}
        </span>
        <UtcClock />
      </div>
    </section>
  );
}
