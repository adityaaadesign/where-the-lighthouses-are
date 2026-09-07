"use client";

import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { ValueFlash } from "@/components/interior/value-flash";
import { HERO_EYEBROW, HeroFooter, HeroNav } from "@/components/heroes/chrome";
import { useSound } from "@/components/sound-provider";
import { LIGHTHOUSES, nmToKm } from "@/lib/lighthouses";
import { parseCharacteristic } from "@/lib/lights";

/** The optic turns at one station's real period, with one panel per flash. */
const DRIVER = "Fl(3) W 20s";

export function HeroOptic() {
  const c = parseCharacteristic(DRIVER);
  const panels = c.groups.length ? c.groups[0] : 1;
  const period = c.period;

  /* One bright sector per flash in the group, as a single conic gradient so
     every beam radiates from the true centre of the optic. */
  const beamStops = Array.from({ length: panels }, (_, i) => {
    const a = (360 / panels) * i;
    return [
      `rgba(255,214,138,0.5) ${a}deg`,
      `rgba(255,214,138,0.08) ${a + 9}deg`,
      `transparent ${a + 20}deg`,
      `transparent ${a + 360 / panels}deg`,
    ].join(", ");
  }).join(", ");

  const [active, setActive] = useState(0);
  const lastRef = useRef(-1);
  const { cue } = useSound();
  const cueRef = useRef(cue);
  useEffect(() => {
    cueRef.current = cue;
  });

  /* The beam turns in CSS; this only reports which station it is passing.
     State is set on the step, not every frame. */
  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const turns = ((now - start) / 1000 / period) % 1;
      const i = Math.floor(turns * LIGHTHOUSES.length) % LIGHTHOUSES.length;
      if (i !== lastRef.current) {
        lastRef.current = i;
        setActive(i);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [period]);

  const l = LIGHTHOUSES[active];

  return (
    <section className="relative h-svh min-h-[640px] overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(90% 70% at 50% 50%, #0d2233 0%, var(--ink-900) 55%, var(--ink-950) 100%)",
        }}
      />

      <HeroNav />

      {/* ---- The optic, seen head-on -------------------------------------- */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative aspect-square w-[min(88vw,88svh)]">
          {/* Rotating beam group. One wedge per flash in the group. */}
          <div
            data-light-anim=""
            className="absolute inset-0 rounded-full"
            style={{
              animation: `lh-beam-rotate ${period}s linear infinite`,
              background: `conic-gradient(from 0deg, ${beamStops})`,
              maskImage:
                "radial-gradient(closest-side, rgba(0,0,0,0.25) 8%, #000 26%, rgba(0,0,0,0.35) 78%, transparent 100%)",
              WebkitMaskImage:
                "radial-gradient(closest-side, rgba(0,0,0,0.25) 8%, #000 26%, rgba(0,0,0,0.35) 78%, transparent 100%)",
              filter: "blur(3px)",
            }}
          />

          <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full">
            {/* Fresnel rings */}
            {[86, 74, 62, 50, 38].map((r, i) => (
              <circle
                key={r}
                cx="100"
                cy="100"
                r={r}
                fill="none"
                stroke="rgba(143,179,204,0.16)"
                strokeWidth={i % 2 ? 0.5 : 0.9}
              />
            ))}

            {/* One rim tick per station; the lit one is where the beam is */}
            {LIGHTHOUSES.map((s, i) => {
              const a = (i / LIGHTHOUSES.length) * 2 * Math.PI - Math.PI / 2;
              const on = i === active;
              const r1 = on ? 88 : 91;
              const r2 = on ? 78 : 85;
              return (
                <line
                  key={s.id}
                  x1={100 + Math.cos(a) * r1}
                  y1={100 + Math.sin(a) * r1}
                  x2={100 + Math.cos(a) * r2}
                  y2={100 + Math.sin(a) * r2}
                  stroke={on ? "var(--lamp)" : "rgba(143,179,204,0.3)"}
                  strokeWidth={on ? 2 : 0.8}
                  strokeLinecap="round"
                  style={{
                    filter: on ? "drop-shadow(0 0 5px var(--lamp))" : undefined,
                    transition: "stroke 220ms var(--ease)",
                  }}
                />
              );
            })}

            {/* The lamp */}
            <circle cx="100" cy="100" r="15" fill="var(--lamp)" opacity="0.14" />
            <circle
              cx="100"
              cy="100"
              r="5.5"
              fill="var(--lamp)"
              style={{ filter: "drop-shadow(0 0 14px var(--lamp))" }}
            />
          </svg>
        </div>
      </div>

      {/* ---- Type, kept off the optic ------------------------------------- */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(38% 22% at 50% 50%, rgba(3,7,13,0.86) 0%, rgba(3,7,13,0.4) 60%, transparent 100%)",
          }}
        />
        <p className="eyebrow relative">{HERO_EYEBROW}</p>
        <h1 className="relative mt-6 text-[length:var(--text-hero)] leading-[0.98] font-extralight tracking-[-0.04em]">
          <span className="block">Where the</span>
          <span className="block">
            <em className="beacon-glow font-serif text-[1.1em] italic">
              lighthouses
            </em>{" "}
            are
          </span>
        </h1>
        <p className="relative mt-6 font-mono text-[length:var(--text-fine)] tracking-[0.14em] text-muted-foreground uppercase">
          The optic turns once every {period} seconds · {panels} panels ·{" "}
          {DRIVER}
        </p>
      </div>

      {/* ---- What the beam is on right now -------------------------------- */}
      <div className="absolute inset-x-0 bottom-0 z-20 px-5 pb-20 md:px-10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Bearing</p>
            <h2 className="mt-2 text-[length:var(--text-title)] leading-none font-extralight tracking-[-0.03em]">
              {l.name}
            </h2>
            <p className="mt-2 text-[length:var(--text-fine)] text-muted-foreground">
              {l.place} · {l.state}
            </p>
          </div>
          <div className="flex items-end gap-8">
            <Badge variant="outline" className="font-mono tracking-tight">
              {l.characteristic}
            </Badge>
            <ValueFlash
              value={nmToKm(l.range)}
              label="Seen from"
              format={(v) => `${v} km`}
            />
          </div>
        </div>
      </div>

      <HeroFooter caption={`${active + 1} / ${LIGHTHOUSES.length}`} />
    </section>
  );
}
