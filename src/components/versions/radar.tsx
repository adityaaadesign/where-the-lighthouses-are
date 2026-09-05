"use client";

import { useEffect, useRef, useState } from "react";
import { SoundToggle, useSound } from "@/components/sound-provider";
import { UtcClock } from "@/components/utc-clock";
import {
  INDIA_LANDMASS,
  MAP_HEIGHT,
  MAP_POINTS,
  MAP_WIDTH,
} from "@/lib/india-map.generated";
import { LIGHTHOUSES, describeCharacteristic } from "@/lib/lighthouses";

const CX = MAP_WIDTH / 2;
const CY = MAP_HEIGHT / 2;
const PERIOD = 9000; // one revolution, ms

type Contact = { id: string; name: string; state: string; bearing: number; at: number };

/** Bearing of each station from the sweep origin, clockwise from north. */
const BEARINGS = LIGHTHOUSES.map((l) => {
  const p = MAP_POINTS[l.id];
  const deg = (Math.atan2(p.x - CX, CY - p.y) * 180) / Math.PI;
  return { id: l.id, deg: (deg + 360) % 360, dist: Math.hypot(p.x - CX, p.y - CY) };
});

/**
 * Version 3 — The Radar.
 * The coast is not browsed, it is found. A sweep turns at a fixed rate and each
 * station reports as the beam crosses its bearing — the page fills itself in,
 * in bearing order, whether or not you touch anything.
 */
export function Radar() {
  const [frame, setFrame] = useState({ angle: 0, now: 0 });
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [lit, setLit] = useState<Record<string, number>>({});
  const lastAngle = useRef(0);
  const { cue } = useSound();
  const cueRef = useRef(cue);
  useEffect(() => {
    cueRef.current = cue;
  });

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const a = (((now - start) % PERIOD) / PERIOD) * 360;
      const prev = lastAngle.current;
      const wrapped = a < prev;

      for (const b of BEARINGS) {
        const crossed = wrapped
          ? b.deg > prev || b.deg <= a
          : b.deg > prev && b.deg <= a;
        if (!crossed) continue;
        const l = LIGHTHOUSES.find((x) => x.id === b.id)!;
        // Nearer contacts ring higher, so the sweep has a shape you can hear.
        cueRef.current("sweep", 0.6 + (1 - b.dist / 420) * 0.9);
        setLit((m) => ({ ...m, [b.id]: now }));
        setContacts((c) =>
          [
            { id: b.id, name: l.name, state: l.state, bearing: b.deg, at: now },
            ...c.filter((x) => x.id !== b.id),
          ].slice(0, 9)
        );
      }

      lastAngle.current = a;
      setFrame({ angle: a, now });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const { angle, now } = frame;
  const newest = contacts[0]
    ? LIGHTHOUSES.find((l) => l.id === contacts[0].id)!
    : null;

  return (
    <div className="relative h-svh min-h-[680px] overflow-hidden bg-[#03070B]">
      <div className="grid h-full lg:grid-cols-[minmax(0,1fr)_22rem]">
        {/* The scope */}
        <div className="relative flex min-h-0 items-center justify-center p-6">
          <svg
            viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
            className="h-full max-h-[80vh] w-auto"
            aria-label="Radar sweep of the Indian coast"
          >
            <defs>
              <radialGradient id="rd-sweep">
                <stop offset="0" stopColor="#7FE4C8" stopOpacity="0.45" />
                <stop offset="1" stopColor="#7FE4C8" stopOpacity="0" />
              </radialGradient>
              <filter id="rd-edge" x="-12%" y="-12%" width="124%" height="124%">
                <feMorphology in="SourceAlpha" operator="dilate" radius="0.7" result="f" />
                <feComposite in="f" in2="SourceAlpha" operator="out" result="r" />
                <feFlood floodColor="#4FBF9F" floodOpacity="0.8" result="t" />
                <feComposite in="t" in2="r" operator="in" />
              </filter>
            </defs>

            {[110, 200, 290, 380].map((r) => (
              <circle
                key={r}
                cx={CX}
                cy={CY}
                r={r}
                fill="none"
                stroke="rgba(79,191,159,0.13)"
                strokeWidth="0.8"
              />
            ))}
            {[0, 45, 90, 135].map((d) => (
              <line
                key={d}
                x1={CX - 380 * Math.cos((d * Math.PI) / 180)}
                y1={CY - 380 * Math.sin((d * Math.PI) / 180)}
                x2={CX + 380 * Math.cos((d * Math.PI) / 180)}
                y2={CY + 380 * Math.sin((d * Math.PI) / 180)}
                stroke="rgba(79,191,159,0.1)"
                strokeWidth="0.7"
              />
            ))}

            <path d={INDIA_LANDMASS} fillRule="nonzero" fill="#0A1A16" />
            <path
              d={INDIA_LANDMASS}
              fillRule="nonzero"
              fill="#0A1A16"
              filter="url(#rd-edge)"
            />

            {/* The beam */}
            <g style={{ transform: `rotate(${angle}deg)`, transformOrigin: `${CX}px ${CY}px` }}>
              <path
                d={`M ${CX} ${CY} L ${CX} ${CY - 400} A 400 400 0 0 1 ${CX + 400 * Math.sin(0.5)} ${CY - 400 * Math.cos(0.5)} Z`}
                fill="url(#rd-sweep)"
              />
              <line
                x1={CX}
                y1={CY}
                x2={CX}
                y2={CY - 400}
                stroke="#8FF0D2"
                strokeWidth="1.2"
                opacity="0.85"
              />
            </g>

            {LIGHTHOUSES.map((l) => {
              const p = MAP_POINTS[l.id];
              const age = lit[l.id] ? (now - lit[l.id]) / 2600 : 1;
              const glow = Math.max(0, 1 - age);
              return (
                <g key={l.id}>
                  {glow > 0.02 && (
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={5 + glow * 26}
                      fill="none"
                      stroke="rgba(143,240,210,0.5)"
                      strokeWidth={0.8}
                      opacity={glow}
                    />
                  )}
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={3.2}
                    fill="#8FF0D2"
                    opacity={0.25 + glow * 0.75}
                  />
                  {glow > 0.35 && (
                    <text
                      x={p.x + 8}
                      y={p.y + 3}
                      fontSize="9"
                      fill="rgba(200,255,240,0.9)"
                      className="font-mono"
                      opacity={glow}
                    >
                      {l.name}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          <div className="pointer-events-none absolute top-0 left-0 p-5 md:p-8">
            <h1 className="text-[clamp(1.4rem,3vw,2.1rem)] leading-[0.95] font-extralight tracking-[-0.04em]">
              SWEEP
            </h1>
            <p className="mt-3 font-mono text-[10px] leading-relaxed tracking-[0.14em] text-muted-foreground">
              {"// Bearing "}
              {angle.toFixed(0).padStart(3, "0")}°
              <br />
              One revolution · {PERIOD / 1000}s
            </p>
          </div>
        </div>

        {/* The log */}
        <aside className="flex min-h-0 flex-col border-t border-white/[0.07] lg:border-t-0 lg:border-l">
          <div className="flex items-center justify-between px-5 py-4">
            <span className="eyebrow">Contacts</span>
            <UtcClock className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground" />
          </div>

          {newest && (
            <div className="border-y border-white/[0.07] bg-white/[0.02] px-5 py-4">
              <p className="font-mono text-[10px] tracking-[0.2em] text-[#8FF0D2] uppercase">
                Latest
              </p>
              <h2 className="mt-2 text-[20px] font-normal tracking-tight">
                {newest.name}
              </h2>
              <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                {describeCharacteristic(newest.characteristic)}
              </p>
            </div>
          )}

          <div className="min-h-0 flex-1 overflow-y-auto">
            {contacts.map((c) => (
              <div
                key={c.id}
                className="flex items-baseline gap-3 border-b border-white/[0.05] px-5 py-2.5 font-mono text-[11px]"
              >
                <span className="w-10 shrink-0 text-[#8FF0D2] tabular-nums">
                  {c.bearing.toFixed(0).padStart(3, "0")}°
                </span>
                <span className="flex-1 truncate text-foreground/85">{c.name}</span>
                <span className="shrink-0 text-[9px] tracking-[0.14em] text-muted-foreground uppercase">
                  {c.state}
                </span>
              </div>
            ))}
            {contacts.length === 0 && (
              <p className="px-5 py-6 font-mono text-[11px] text-muted-foreground">
                Waiting for the first crossing…
              </p>
            )}
          </div>

          <div className="border-t border-white/[0.07] px-5 py-3">
            <SoundToggle />
          </div>
        </aside>
      </div>
    </div>
  );
}
