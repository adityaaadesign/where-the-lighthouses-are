"use client";

import { useState } from "react";
import ShinyText from "@/components/reactbits/ShinyText";
import { SegmentedControl } from "@/components/interior/segmented-control";
import { TimingStrip } from "@/components/timing-strip";
import { HERO_EYEBROW, HeroFooter, HeroNav } from "@/components/heroes/chrome";
import { useSound } from "@/components/sound-provider";
import { LIGHTHOUSES, describeCharacteristic } from "@/lib/lighthouses";
import { parseCharacteristic } from "@/lib/lights";

/** Four stations chosen because no two of them are the same kind. */
const PICKS = ["diu-head", "kanhoji-angre", "sagar-island", "dolphins-nose"];

const CHOICES = PICKS.map((id) => {
  const l = LIGHTHOUSES.find((x) => x.id === id);
  if (!l) throw new Error(`Unknown station: ${id}`);
  return l;
});

/**
 * 4 · The Signal — the hero is the measurement.
 *
 * No landscape, no tower. One station's full period drawn across the whole
 * screen, with the playhead taking exactly as long to cross as the real light
 * takes to repeat. You are looking at the thing the site is about.
 */
export function HeroSignal() {
  const [id, setId] = useState(CHOICES[0].id);
  const { cue } = useSound();
  const l = CHOICES.find((x) => x.id === id) ?? CHOICES[0];
  const c = parseCharacteristic(l.characteristic);

  return (
    <section className="relative flex h-svh min-h-[640px] flex-col overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, var(--ink-900), var(--ink-950) 70%)",
        }}
      />

      <HeroNav />

      <div className="relative z-20 flex flex-1 flex-col justify-center px-5 md:px-10">
        <div className="mx-auto w-full max-w-[100rem]">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">{HERO_EYEBROW}</p>
              <h1 className="mt-6 text-[length:var(--text-display)] leading-[0.98] font-extralight tracking-[-0.04em]">
                Where the{" "}
                <em className="beacon-glow font-serif text-[1.08em] italic">
                  lighthouses
                </em>{" "}
                are
              </h1>
            </div>

            <SegmentedControl
              label="Station"
              options={CHOICES.map((s) => ({ value: s.id, label: s.name }))}
              value={id}
              onValueChange={(v) => {
                setId(v);
                cue("select");
              }}
            />
          </div>

          {/* ---- One period, the width of the screen -------------------- */}
          <div className="mt-12">
            <div className="flex items-baseline justify-between gap-6">
              <span className="font-mono text-[length:var(--text-lead)] tracking-tight text-foreground">
                {l.characteristic}
              </span>
              <ShinyText
                text={`one cycle · ${c.period} seconds · to scale`}
                speed={5}
                className="font-mono text-[length:var(--text-meta)] tracking-[0.2em] uppercase"
              />
            </div>

            <TimingStrip
              key={l.id}
              notation={l.characteristic}
              className="mt-4 h-[26svh] min-h-[150px] rounded-xl"
            />

            <p className="mt-6 max-w-[62ch] text-[length:var(--text-lead)] leading-relaxed text-muted-foreground">
              {describeCharacteristic(l.characteristic)}
            </p>
          </div>

          <div className="mt-12 flex flex-wrap items-end justify-between gap-6">
            <p className="max-w-[46ch] text-[length:var(--text-fine)] leading-relaxed text-muted-foreground/70">
              {l.name} · {l.place}, {l.state}. Every light on this site is
              animated from a line of notation like the one above, not from a
              hand-drawn loop.
            </p>
            <a
              href="#coast"
              onMouseEnter={() => cue("tick")}
              onClick={() => cue("click")}
              className="eyebrow shrink-0 transition-colors hover:text-foreground"
            >
              All fifteen ↓
            </a>
          </div>
        </div>
      </div>

      <HeroFooter caption={`${LIGHTHOUSES.length} stations · 4 kinds`} />
    </section>
  );
}
