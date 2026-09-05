"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { LightPip } from "@/components/light-pip";
import { TimingStrip } from "@/components/timing-strip";
import {
  COLOURS,
  LIGHTS,
  animationName,
  parseCharacteristic,
  phaseOf,
} from "@/lib/lights";

/** A watch-keeper's panel: pick a light on the right, read it on the left. */
export function Instrument() {
  const [id, setId] = useState(LIGHTS[0].id);
  const light = LIGHTS.find((l) => l.id === id) ?? LIGHTS[0];
  const index = LIGHTS.findIndex((l) => l.id === light.id);
  const c = parseCharacteristic(light.characteristic);
  const phase = phaseOf(index, c.period);
  const hex = COLOURS[c.colours[0]];

  return (
    <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_390px]">
      {/* Read-out */}
      <section className="relative flex min-h-0 flex-col justify-center overflow-hidden px-6 py-14 md:px-14">
        <div
          className="pointer-events-none absolute -top-32 -right-24 size-[38rem] rounded-full transition-colors duration-700"
          style={{
            background: `radial-gradient(circle, ${hex}1f 0%, ${hex}08 38%, transparent 70%)`,
          }}
        />

        <div className="relative">
          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] tracking-[0.22em] text-muted-foreground tabular-nums">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="h-px w-10 bg-white/15" />
            <span className="font-mono text-[10px] tracking-[0.22em] text-muted-foreground uppercase">
              {light.place}
            </span>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-6">
            <span
              data-light-anim=""
              className="size-6 shrink-0 rounded-full"
              style={{
                background: hex,
                boxShadow: `0 0 26px ${hex}, 0 0 70px ${hex}77`,
                animation: `${animationName(light.characteristic)} ${c.period}s linear infinite`,
                animationDelay: `-${phase}s`,
              }}
            />
            <h1 className="text-[clamp(2.1rem,5.4vw,4rem)] leading-[1.02] font-extralight tracking-[-0.03em]">
              {light.name}
            </h1>
          </div>

          <div className="mt-8 flex items-center gap-4">
            <Badge
              variant="outline"
              className="border-white/12 bg-white/[0.02] px-3 font-mono text-[12px] font-normal"
            >
              {light.characteristic}
            </Badge>
            <span className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
              repeats every {c.period}s
            </span>
          </div>

          <TimingStrip
            notation={light.characteristic}
            phase={phase}
            className="mt-6 h-16 max-w-3xl"
          />

          <div className="mt-10 flex flex-wrap gap-x-14 gap-y-6">
            {[
              ["Focal height", `${light.focalHeight} m`],
              ["Nominal range", `${light.range} nm`],
              ["First lit", `${light.firstLit}`],
            ].map(([k, v]) => (
              <div key={k}>
                <div className="eyebrow">{k}</div>
                <div className="mt-2 font-mono text-[24px] font-light tabular-nums">
                  {v}
                </div>
              </div>
            ))}
          </div>

          <Separator className="mt-10 max-w-3xl bg-white/[0.07]" />
          <p className="mt-6 max-w-[58ch] text-[14px] leading-relaxed text-muted-foreground">
            {light.note}
          </p>
        </div>
      </section>

      {/* The list */}
      <aside className="flex min-h-0 flex-col border-t border-white/[0.07] lg:border-t-0 lg:border-l">
        <div className="flex items-center justify-between px-5 py-4">
          <span className="eyebrow">All lights</span>
          <span className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground">
            W → E
          </span>
        </div>
        <Separator className="bg-white/[0.07]" />
        <div className="min-h-0 flex-1 overflow-y-auto">
          {LIGHTS.map((l, i) => {
            const lc = parseCharacteristic(l.characteristic);
            const active = l.id === light.id;
            return (
              <button
                key={l.id}
                onClick={() => setId(l.id)}
                aria-current={active}
                className={`flex w-full items-center gap-3.5 border-b border-white/[0.05] px-5 py-3.5 text-left transition-colors ${
                  active ? "bg-white/[0.06]" : "hover:bg-white/[0.03]"
                }`}
              >
                <span className="w-5 shrink-0 font-mono text-[10px] text-muted-foreground tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <LightPip
                  notation={l.characteristic}
                  phase={phaseOf(i, lc.period)}
                  size={9}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px]">{l.name}</span>
                  <span className="block truncate font-mono text-[10px] text-muted-foreground">
                    {l.characteristic}
                  </span>
                </span>
                {active && (
                  <span className="size-1.5 shrink-0 rounded-full bg-primary" />
                )}
              </button>
            );
          })}
        </div>
      </aside>
    </div>
  );
}
