"use client";

import { useState } from "react";
import BlurText from "@/components/reactbits/BlurText";
import { LightPip } from "@/components/light-pip";
import { SoundToggle, useSound } from "@/components/sound-provider";
import { TimingStrip } from "@/components/timing-strip";
import { UtcClock } from "@/components/utc-clock";
import { parseCharacteristic, phaseOf } from "@/lib/lights";
import { LIGHTHOUSES, describeCharacteristic, nmToKm } from "@/lib/lighthouses";

type Key = "order" | "name" | "established" | "towerHeight" | "range" | "period";

const COLUMNS: Array<{ key: Key; label: string; align?: "right" }> = [
  { key: "order", label: "№" },
  { key: "name", label: "Light" },
  { key: "established", label: "Built", align: "right" },
  { key: "towerHeight", label: "Tower", align: "right" },
  { key: "range", label: "Range", align: "right" },
  { key: "period", label: "Period", align: "right" },
];

/**
 * Version 6 — The Ledger.
 * No map, no seascape, no illustration. Fifteen rhythms drawn to one scale so
 * they can be compared in a single eye movement, and a table you can re-order
 * to ask questions of — which is oldest, which reaches furthest, which is slowest.
 */
export function Ledger() {
  const [sort, setSort] = useState<{ key: Key; dir: 1 | -1 }>({
    key: "order",
    dir: 1,
  });
  const [open, setOpen] = useState<string | null>(null);
  const { cue } = useSound();

  const rows = LIGHTHOUSES.map((l, i) => ({
    l,
    i,
    period: parseCharacteristic(l.characteristic).period,
  }));

  rows.sort((a, b) => {
    const { key, dir } = sort;
    if (key === "order") return (a.i - b.i) * dir;
    if (key === "name") return a.l.name.localeCompare(b.l.name) * dir;
    if (key === "period") return (a.period - b.period) * dir;
    return ((a.l[key] as number) - (b.l[key] as number)) * dir;
  });

  function reorder(key: Key) {
    setSort((s) => ({ key, dir: s.key === key && s.dir === 1 ? -1 : 1 }));
    cue("click");
  }

  return (
    <main className="min-h-svh">
      <header className="flex min-h-[64svh] flex-col justify-between px-5 py-6 md:px-10">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] tracking-[0.24em] text-muted-foreground uppercase">
            Indian coast
          </span>
          <UtcClock className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground" />
        </div>

        <div className="py-14">
          <BlurText
            text="Fifteen rhythms,"
            delay={90}
            animateBy="words"
            direction="top"
            className="text-[clamp(2.4rem,9vw,7rem)] leading-[0.94] font-extralight tracking-[-0.045em]"
          />
          <h1 className="beacon-glow font-serif text-[clamp(2.5rem,9.5vw,7.4rem)] leading-[0.94] italic">
            one coast
          </h1>
          <p className="mt-9 max-w-[54ch] text-[15px] leading-relaxed text-muted-foreground">
            Every light repeats a fixed pattern of light and dark, and that
            pattern is the only thing telling one from another at night. Below is
            the whole set, drawn to one scale. Sort it to ask a question.
          </p>
        </div>

        <div className="flex items-center justify-between">
          <SoundToggle />
          <span className="font-mono text-[9px] tracking-[0.2em] text-muted-foreground/70 uppercase">
            True periods · no simulation
          </span>
        </div>
      </header>

      <section className="px-5 pb-28 md:px-10">
        {/* Header row */}
        <div className="hidden grid-cols-[2.4rem_minmax(0,12rem)_minmax(0,1fr)_5rem_5rem_5rem_5rem] items-end gap-6 border-b border-white/[0.16] pb-3 md:grid">
          <button
            onClick={() => reorder("order")}
            className="eyebrow text-left transition-colors hover:text-foreground"
          >
            №
          </button>
          <button
            onClick={() => reorder("name")}
            className="eyebrow text-left transition-colors hover:text-foreground"
          >
            Light {sort.key === "name" && (sort.dir === 1 ? "↑" : "↓")}
          </button>
          <span className="eyebrow">One period, to scale</span>
          {(["established", "towerHeight", "range", "period"] as Key[]).map((k) => (
            <button
              key={k}
              onClick={() => reorder(k)}
              onMouseEnter={() => cue("tick")}
              className="eyebrow text-right transition-colors hover:text-foreground"
            >
              {COLUMNS.find((c) => c.key === k)!.label}{" "}
              {sort.key === k && (sort.dir === 1 ? "↑" : "↓")}
            </button>
          ))}
        </div>

        {rows.map(({ l, i, period }) => {
          const expanded = open === l.id;
          return (
            <article
              key={l.id}
              className="group border-b border-white/[0.07] transition-colors hover:bg-white/[0.02]"
            >
              <button
                onClick={() => {
                  setOpen(expanded ? null : l.id);
                  cue(expanded ? "close" : "select", 0.75 + (i % 8) / 10);
                }}
                className="grid w-full grid-cols-[2.4rem_minmax(0,1fr)] items-center gap-x-6 gap-y-4 py-6 text-left md:grid-cols-[2.4rem_minmax(0,12rem)_minmax(0,1fr)_5rem_5rem_5rem_5rem]"
              >
                <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>

                <span className="flex min-w-0 items-center gap-3">
                  <LightPip
                    notation={l.characteristic}
                    phase={phaseOf(i, period)}
                    size={8}
                  />
                  <span className="min-w-0">
                    <span className="block truncate text-[16px] font-light">
                      {l.name}
                    </span>
                    <span className="block truncate font-mono text-[9px] tracking-[0.16em] text-muted-foreground uppercase">
                      {l.state}
                    </span>
                  </span>
                </span>

                <TimingStrip
                  notation={l.characteristic}
                  phase={phaseOf(i, period)}
                  className="col-span-2 h-9 md:col-span-1"
                />

                {[
                  l.established,
                  `${l.towerHeight} m`,
                  `${nmToKm(l.range)} km`,
                  `${period} s`,
                ].map((v, n) => (
                  <span
                    key={n}
                    className="hidden text-right font-mono text-[13px] tabular-nums md:block"
                  >
                    {v}
                  </span>
                ))}
              </button>

              {expanded && (
                <div className="grid gap-6 pb-7 md:grid-cols-2 md:pl-[3.4rem]">
                  <div>
                    <span className="eyebrow">In plain words</span>
                    <p className="mt-2 max-w-[52ch] text-[14px] leading-relaxed text-foreground/90">
                      {describeCharacteristic(l.characteristic)}
                    </p>
                    <span className="eyebrow mt-5 block">Notation</span>
                    <p className="mt-2 font-mono text-[13px] text-foreground/85">
                      {l.characteristic}
                    </p>
                  </div>
                  <div>
                    <span className="eyebrow">Why it stands there</span>
                    <p className="mt-2 max-w-[52ch] text-[14px] leading-relaxed text-muted-foreground">
                      {l.marks}
                    </p>
                    <p className="mt-4 max-w-[52ch] text-[13px] leading-relaxed text-muted-foreground/80">
                      {l.note}
                    </p>
                  </div>
                </div>
              )}
            </article>
          );
        })}

        <p className="mt-12 max-w-[58ch] text-[13px] leading-relaxed text-muted-foreground/70">
          Characteristics, focal heights and ranges follow published lists of
          lights and are best-effort; check the current DGLL List of Lights
          before relying on any figure. Not for navigation.
        </p>
      </section>
    </main>
  );
}
