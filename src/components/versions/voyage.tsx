"use client";

import { useEffect, useRef, useState } from "react";
import { SoundControl } from "@/components/audio/sound-control";
import { emit } from "@/lib/audio/engine";
import { LighthouseIllustration } from "@/components/lighthouse-illustration";
import { TimingStrip } from "@/components/timing-strip";
import {
  INDIA_LANDMASS,
  MAP_HEIGHT,
  MAP_POINTS,
  MAP_WIDTH,
} from "@/lib/india-map.generated";
import { animationName, parseCharacteristic, phaseOf } from "@/lib/lights";
import { LIGHTHOUSES, describeCharacteristic, nmToKm } from "@/lib/lighthouses";

const LEG = 620; // scroll distance per station, px

/**
 * Version 5 — The Voyage.
 * Scrolling does not move a page, it moves a vessel. The chart pans so the next
 * station drifts into a fixed reticle, and the record for that station is
 * whatever is currently under the crosshair. You arrive at each light in turn.
 */
export function Voyage({ chrome = true }: { chrome?: boolean }) {
  const [progress, setProgress] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  const spoken = useRef(-1);

  const total = (LIGHTHOUSES.length - 1) * LEG;

  useEffect(() => {
    const onScroll = () => {
      const el = wrap.current;
      if (!el) return;
      const top = el.offsetTop;
      const p = Math.min(Math.max((window.scrollY - top) / total, 0), 1);
      setProgress(p);

      const idx = Math.round(p * (LIGHTHOUSES.length - 1));
      if (idx !== spoken.current) {
        spoken.current = idx;
        // Each station reached rings a little higher than the last few.
        emit("select", { rate: 0.88 + (idx % 9) / 18, gain: 0.8 });
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [total]);

  const exact = progress * (LIGHTHOUSES.length - 1);
  const index = Math.round(exact);
  const current = LIGHTHOUSES[index];
  const c = parseCharacteristic(current.characteristic);

  // Interpolate the pan between the two stations either side of the reticle.
  const lo = Math.floor(exact);
  const hi = Math.min(lo + 1, LIGHTHOUSES.length - 1);
  const t = exact - lo;
  const a = MAP_POINTS[LIGHTHOUSES[lo].id];
  const b = MAP_POINTS[LIGHTHOUSES[hi].id];
  const camX = a.x + (b.x - a.x) * t;
  const camY = a.y + (b.y - a.y) * t;
  const K = 3.4;

  return (
    <div ref={wrap} style={{ height: `calc(${total}px + 100vh)` }}>
      <div className="sticky top-0 h-svh min-h-[640px] overflow-hidden">
        {/* Chart, panning under a fixed crosshair */}
        <svg
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          className="absolute inset-0 h-full w-full"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <filter id="vy-edge" x="-12%" y="-12%" width="124%" height="124%">
              <feMorphology in="SourceAlpha" operator="dilate" radius="0.7" result="f" />
              <feComposite in="f" in2="SourceAlpha" operator="out" result="r" />
              <feFlood floodColor="#78C4D2" floodOpacity="0.9" result="t" />
              <feComposite in="t" in2="r" operator="in" result="e" />
              <feGaussianBlur in="e" stdDeviation="1.8" result="h" />
              <feMerge>
                <feMergeNode in="h" />
                <feMergeNode in="e" />
              </feMerge>
            </filter>
          </defs>
          <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="#04080D" />
          <g
            style={{
              transform: `translate(${MAP_WIDTH / 2 - camX * K}px, ${MAP_HEIGHT / 2 - camY * K}px) scale(${K})`,
              transformOrigin: "0 0",
            }}
          >
            <path d={INDIA_LANDMASS} fillRule="nonzero" fill="#0B141C" />
            <path
              d={INDIA_LANDMASS}
              fillRule="nonzero"
              fill="#0B141C"
              filter="url(#vy-edge)"
            />
            {/* The track already sailed */}
            <path
              d={LIGHTHOUSES.slice(0, hi + 1)
                .map(
                  (l, i) =>
                    `${i === 0 ? "M" : "L"}${MAP_POINTS[l.id].x},${MAP_POINTS[l.id].y}`
                )
                .join("")}
              fill="none"
              stroke="rgba(255,231,176,0.35)"
              strokeWidth={0.7}
              strokeDasharray="3 3"
            />
            {LIGHTHOUSES.map((l, i) => {
              const p = MAP_POINTS[l.id];
              const lc = parseCharacteristic(l.characteristic);
              return (
                <g key={l.id}>
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={2.6}
                    fill="none"
                    stroke="rgba(255,255,255,0.3)"
                    strokeWidth={0.6}
                  />
                  <circle
                    data-light-anim=""
                    cx={p.x}
                    cy={p.y}
                    r={1.6}
                    fill="#FFE7B0"
                    style={{
                      animation: `${animationName(l.characteristic)} ${lc.period}s linear infinite`,
                      animationDelay: `-${phaseOf(i, lc.period)}s`,
                    }}
                  />
                </g>
              );
            })}
          </g>
        </svg>

        {/* Reticle */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="relative size-28">
            <div className="absolute inset-0 rounded-full border border-white/25" />
            <div className="absolute inset-x-0 top-1/2 h-px bg-white/25" />
            <div className="absolute inset-y-0 left-1/2 w-px bg-white/25" />
          </div>
        </div>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background via-background/20 to-background/70" />

        {/* Log */}
        <div className="absolute inset-x-0 bottom-0 z-10 p-5 md:p-10">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-mono text-[10px] tracking-[0.24em] text-muted-foreground uppercase">
                {String(index + 1).padStart(2, "0")} / {LIGHTHOUSES.length} ·{" "}
                {current.state}
              </p>
              <h2 className="mt-3 text-[clamp(1.9rem,5vw,3.2rem)] leading-none font-extralight tracking-[-0.03em]">
                {current.name}
              </h2>
              <p className="mt-4 max-w-[46ch] text-[13px] leading-relaxed text-muted-foreground">
                {describeCharacteristic(current.characteristic)}
              </p>
              <TimingStrip
                notation={current.characteristic}
                phase={phaseOf(index, c.period)}
                className="mt-4 h-9 max-w-md"
              />
            </div>

            <div className="flex items-end gap-6">
              <div className="hidden h-40 w-24 md:block">
                <LighthouseIllustration
                  lighthouse={current}
                  phase={phaseOf(index, c.period)}
                  beam={false}
                />
              </div>
              <dl className="flex gap-6 font-mono text-[13px] tabular-nums">
                <div>
                  <dt className="eyebrow">Built</dt>
                  <dd className="mt-1.5">{current.established}</dd>
                </div>
                <div>
                  <dt className="eyebrow">Height</dt>
                  <dd className="mt-1.5">{current.towerHeight} m</dd>
                </div>
                <div>
                  <dt className="eyebrow">Seen</dt>
                  <dd className="mt-1.5">{nmToKm(current.range)} km</dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Passage bar */}
          <div className="mx-auto mt-8 flex max-w-6xl items-center gap-4">
            <span className="font-mono text-[9px] tracking-[0.2em] text-muted-foreground uppercase">
              Dwarka
            </span>
            <div className="relative h-px flex-1 bg-white/12">
              <div
                className="absolute inset-y-0 left-0 bg-primary/70"
                style={{ width: `${progress * 100}%` }}
              />
              <div
                className="absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary"
                style={{ left: `${progress * 100}%` }}
              />
            </div>
            <span className="font-mono text-[9px] tracking-[0.2em] text-muted-foreground uppercase">
              Sagar
            </span>
          </div>
        </div>

        {chrome && (
          <>
            <div className="absolute top-0 left-0 z-10 p-5 md:p-8">
              <h1 className="text-[clamp(1.4rem,3vw,2.1rem)] leading-[0.95] font-extralight tracking-[-0.04em]">
                VOYAGE
              </h1>
              <p className="mt-3 font-mono text-[10px] leading-relaxed tracking-[0.14em] text-muted-foreground">
                {"// Scroll to sail"}
                <br />
                Gujarat to Bengal
              </p>
            </div>
            <div className="absolute top-0 right-0 z-10 p-5 md:p-8">
              <SoundControl />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
