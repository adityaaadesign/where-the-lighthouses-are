"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { LighthouseIllustration } from "@/components/lighthouse-illustration";
import { TimingStrip } from "@/components/timing-strip";
import {
  INDIA_LANDMASS,
  MAP_HEIGHT,
  MAP_POINTS,
  MAP_WIDTH,
} from "@/lib/india-map.generated";
import { animationName, parseCharacteristic, phaseOf } from "@/lib/lights";
import {
  LIGHTHOUSES,
  describeCharacteristic,
  heightSentence,
  nmToKm,
  type Lighthouse,
} from "@/lib/lighthouses";

const ZOOM = 3.1;

export function CoastExplorer() {
  const [id, setId] = useState<string | null>(null);
  const selected = LIGHTHOUSES.find((l) => l.id === id) ?? null;
  const index = selected ? LIGHTHOUSES.findIndex((l) => l.id === id) : -1;

  const point = id ? MAP_POINTS[id] : null;
  const k = point ? ZOOM : 1;
  const tx = point ? MAP_WIDTH / 2 - point.x * k : 0;
  const ty = point ? MAP_HEIGHT / 2 - point.y * k : 0;

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-14">
      {/* ---------------------------------------------------------------- */}
      {/* The coast                                                        */}
      {/* ---------------------------------------------------------------- */}
      <div className="relative">
        <div className="mb-5 flex items-center justify-between">
          <span className="eyebrow">
            {selected ? selected.state : "15 stations · Gujarat to Bengal"}
          </span>
          {selected && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setId(null)}
              className="h-7 rounded-full px-3 font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase hover:text-foreground"
            >
              ← Whole coast
            </Button>
          )}
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#050A10]">
          <svg
            viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
            className="block h-[62vh] max-h-[680px] min-h-[420px] w-full"
            role="group"
            aria-label="Lighthouses of the Indian coast"
          >
            <defs>
              <radialGradient id="sea-wash" cx="0.5" cy="0.55" r="0.62">
                <stop offset="0" stopColor="#0E3A44" stopOpacity="0.55" />
                <stop offset="1" stopColor="#040A10" stopOpacity="0" />
              </radialGradient>
              {/* Derives the coastline from the filled silhouette: dilate the
                  shape, subtract the original, and light what is left. */}
              <filter id="coast-edge" x="-12%" y="-12%" width="124%" height="124%">
                <feMorphology
                  in="SourceAlpha"
                  operator="dilate"
                  radius="0.9"
                  result="fat"
                />
                <feComposite
                  in="fat"
                  in2="SourceAlpha"
                  operator="out"
                  result="ring"
                />
                <feFlood floodColor="#78C4D2" floodOpacity="0.9" result="tint" />
                <feComposite in="tint" in2="ring" operator="in" result="edge" />
                <feGaussianBlur in="edge" stdDeviation="2.2" result="halo" />
                <feMerge>
                  <feMergeNode in="halo" />
                  <feMergeNode in="halo" />
                  <feMergeNode in="edge" />
                </feMerge>
              </filter>
            </defs>

            <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#sea-wash)" />

            <g
              style={{
                transform: `translate(${tx}px, ${ty}px) scale(${k})`,
                transformOrigin: "0 0",
                transition:
                  "transform 900ms cubic-bezier(0.16, 1, 0.3, 1)",
              }}
            >
              {/* Land, then the coastline lifted out of its own silhouette */}
              <path d={INDIA_LANDMASS} fillRule="nonzero" fill="#0A1119" />
              <path
                d={INDIA_LANDMASS}
                fillRule="nonzero"
                fill="#0A1119"
                filter="url(#coast-edge)"
              />

              {LIGHTHOUSES.map((l, i) => {
                const p = MAP_POINTS[l.id];
                if (!p) return null;
                const c = parseCharacteristic(l.characteristic);
                const active = l.id === id;
                const r = 4.2 / k;
                return (
                  <g
                    key={l.id}
                    onClick={() => setId(active ? null : l.id)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`${l.name}, ${l.state}`}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setId(active ? null : l.id);
                      }
                    }}
                  >
                    {/* Generous invisible hit area */}
                    <circle cx={p.x} cy={p.y} r={16 / k} fill="transparent" />
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={r}
                      fill="none"
                      stroke={
                        active ? "rgba(255,231,176,0.9)" : "rgba(255,255,255,0.3)"
                      }
                      strokeWidth={1 / k}
                      vectorEffect="non-scaling-stroke"
                    />
                    <circle
                      data-light-anim=""
                      cx={p.x}
                      cy={p.y}
                      r={r * 0.6}
                      fill="#FFE7B0"
                      style={{
                        animation: `${animationName(l.characteristic)} ${c.period}s linear infinite`,
                        animationDelay: `-${phaseOf(i, c.period)}s`,
                        filter: "drop-shadow(0 0 6px #FFE7B0)",
                      }}
                    />
                    {(active || k === 1) && (
                      <text
                        x={p.x + 9 / k}
                        y={p.y + 3.5 / k}
                        fontSize={
                          active ? 9 / k : Math.min(9, 10 / k)
                        }
                        fill={
                          active
                            ? "rgba(255,247,230,0.95)"
                            : "rgba(226,232,240,0.55)"
                        }
                        className="pointer-events-none font-mono"
                        style={{ letterSpacing: "0.06em" }}
                      >
                        {l.name}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          </svg>

          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between px-4 pb-3 font-mono text-[9px] tracking-[0.18em] text-muted-foreground/60 uppercase">
            <span>{selected ? "Selected" : "Select a station"}</span>
            <span>
              {selected
                ? `${point?.lat.toFixed(2)}°N · ${point?.lon.toFixed(2)}°E`
                : "Coastline · Natural Earth"}
            </span>
          </div>
        </div>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* The station                                                      */}
      {/* ---------------------------------------------------------------- */}
      <div className="lg:sticky lg:top-10 lg:h-max">
        {selected ? (
          <StationCard lighthouse={selected} index={index} />
        ) : (
          <EmptyState onPick={setId} />
        )}
      </div>
    </div>
  );
}

function StationCard({
  lighthouse: l,
  index,
}: {
  lighthouse: Lighthouse;
  index: number;
}) {
  const [advanced, setAdvanced] = useState(false);
  const c = parseCharacteristic(l.characteristic);
  const phase = phaseOf(index, c.period);

  return (
    <div className="rounded-2xl border border-white/[0.07] bg-card/40 p-6 md:p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground tabular-nums">
            {String(index + 1).padStart(2, "0")} / {LIGHTHOUSES.length}
          </span>
          <h3 className="mt-2 text-[28px] leading-tight font-extralight tracking-[-0.02em]">
            {l.name}
          </h3>
          <p className="mt-1 font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
            {l.place} · {l.state}
          </p>
        </div>
        <Badge
          variant="outline"
          className="shrink-0 border-white/12 bg-white/[0.02] px-2.5 font-mono text-[10px] font-normal"
        >
          {l.coast} coast
        </Badge>
      </div>

      <div className="my-6 h-56 rounded-xl bg-gradient-to-b from-[#0B141C] to-[#050A10] p-3">
        <LighthouseIllustration lighthouse={l} phase={phase} />
      </div>

      {/* Simple first */}
      <dl className="flex flex-col gap-4">
        <div>
          <dt className="eyebrow">What it does</dt>
          <dd className="mt-1.5 text-[14px] leading-relaxed text-foreground/90">
            {describeCharacteristic(l.characteristic)}
          </dd>
        </div>
        <div>
          <dt className="eyebrow">Why it&apos;s here</dt>
          <dd className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">
            {l.marks}
          </dd>
        </div>
        <div className="flex gap-8">
          <div>
            <dt className="eyebrow">Built</dt>
            <dd className="mt-1.5 font-mono text-[17px] font-light tabular-nums">
              {l.established}
            </dd>
          </div>
          <div>
            <dt className="eyebrow">Height</dt>
            <dd className="mt-1.5 font-mono text-[17px] font-light tabular-nums">
              {l.towerHeight} m
            </dd>
          </div>
          <div>
            <dt className="eyebrow">Seen from</dt>
            <dd className="mt-1.5 font-mono text-[17px] font-light tabular-nums">
              {nmToKm(l.range)} km
            </dd>
          </div>
        </div>
      </dl>

      <p className="mt-6 text-[13px] leading-relaxed text-muted-foreground">
        {l.note}
      </p>

      {/* Advanced on request */}
      <div className="mt-6">
        <button
          onClick={() => setAdvanced((v) => !v)}
          aria-expanded={advanced}
          className="flex w-full items-center justify-between rounded-lg border border-white/[0.09] bg-white/[0.02] px-4 py-3 font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase transition-colors hover:bg-white/[0.05] hover:text-foreground"
        >
          Advanced — as a navigator reads it
          <span
            className={`transition-transform duration-300 ${advanced ? "rotate-45" : ""}`}
          >
            +
          </span>
        </button>
        {advanced && (
          <div>
            <div className="flex flex-col gap-5 pt-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="eyebrow">Characteristic</span>
                <span className="font-mono text-[13px] text-foreground/90">
                  {l.characteristic}
                </span>
              </div>
              <TimingStrip
                notation={l.characteristic}
                phase={phase}
                className="mt-3 h-10"
              />
            </div>

            <Separator className="bg-white/[0.06]" />

            <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
              {[
                ["Focal plane", `${l.focalHeight} m`],
                ["Tower height", `${l.towerHeight} m`],
                ["Nominal range", `${l.range} nm`],
                ["Period", `${c.period} s`],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="eyebrow">{k}</dt>
                  <dd className="mt-1.5 font-mono text-[15px] font-light tabular-nums">
                    {v}
                  </dd>
                </div>
              ))}
            </dl>

            <div>
              <span className="eyebrow">Structure</span>
              <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
                {l.structure}
              </p>
            </div>

              <p className="text-[11px] leading-relaxed text-muted-foreground/60">
                {heightSentence(l)} Figures are best-effort and should be
                checked against the current DGLL List of Lights.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function EmptyState({ onPick }: { onPick: (id: string) => void }) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-card/40 p-6 md:p-7">
      <span className="eyebrow">The index</span>
      <h3 className="mt-3 text-[24px] leading-tight font-extralight tracking-[-0.02em]">
        Pick a light off the coast.
      </h3>
      <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
        Every dot is a working station, blinking its real pattern. Choose one and
        the map closes in on it.
      </p>

      <Separator className="my-5 bg-white/[0.06]" />

      <ul className="flex flex-col">
        {LIGHTHOUSES.map((l, i) => (
          <li key={l.id}>
            <button
              onClick={() => onPick(l.id)}
              className="flex w-full items-center gap-3 border-b border-white/[0.05] py-2.5 text-left transition-colors hover:text-foreground"
            >
              <span className="w-5 shrink-0 font-mono text-[10px] text-muted-foreground tabular-nums">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="flex-1 truncate text-[13px]">{l.name}</span>
              <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                {l.state}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
