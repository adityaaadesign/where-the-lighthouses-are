"use client";

import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { LighthouseIllustration } from "@/components/lighthouse-illustration";
import { SoundToggle, useSound } from "@/components/sound-provider";
import { TimingStrip } from "@/components/timing-strip";
import {
  INDIA_LANDMASS,
  MAP_HEIGHT,
  MAP_POINTS,
  MAP_WIDTH,
  STATE_PATHS,
} from "@/lib/india-map.generated";
import { animationName, parseCharacteristic, phaseOf } from "@/lib/lights";
import { LIGHTHOUSES, describeCharacteristic, nmToKm } from "@/lib/lighthouses";

type View = { x: number; y: number; k: number };

const MIN_K = 0.85;
const MAX_K = 6;

/**
 * Version 2 — The Chart Table.
 * The map is a thing on a table rather than a picture on a page: drag it,
 * wheel to zoom about the cursor, pick a station off it. Nothing scrolls.
 */
export function ChartTable() {
  const [view, setView] = useState<View>({ x: 0, y: 0, k: 1 });
  const [id, setId] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<{ px: number; py: number; ox: number; oy: number } | null>(
    null
  );
  const { cue } = useSound();

  const selected = LIGHTHOUSES.find((l) => l.id === id) ?? null;
  const index = selected ? LIGHTHOUSES.findIndex((l) => l.id === id) : -1;

  // Wheel zoom, anchored on the pointer so the chart moves under your finger.
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const mx = ((e.clientX - rect.left) / rect.width) * MAP_WIDTH;
      const my = ((e.clientY - rect.top) / rect.height) * MAP_HEIGHT;
      setView((v) => {
        const k = Math.min(MAX_K, Math.max(MIN_K, v.k * (e.deltaY < 0 ? 1.12 : 0.89)));
        const ratio = k / v.k;
        return { k, x: mx - (mx - v.x) * ratio, y: my - (my - v.y) * ratio };
      });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  function onPointerDown(e: React.PointerEvent) {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    drag.current = { px: e.clientX, py: e.clientY, ox: view.x, oy: view.y };
    cue("tick");
  }

  function onPointerMove(e: React.PointerEvent) {
    const d = drag.current;
    if (!d || !frame.current) return;
    const rect = frame.current.getBoundingClientRect();
    const sx = MAP_WIDTH / rect.width;
    const sy = MAP_HEIGHT / rect.height;
    setView((v) => ({
      ...v,
      x: d.ox + (e.clientX - d.px) * sx,
      y: d.oy + (e.clientY - d.py) * sy,
    }));
  }

  function onPointerUp() {
    drag.current = null;
  }

  function pick(stationId: string, i: number) {
    const next = stationId === id ? null : stationId;
    setId(next);
    cue(next ? "select" : "close", 0.75 + (i % 8) / 10);
  }

  return (
    <div className="relative h-svh min-h-[640px] overflow-hidden">
      {/* The chart */}
      <div
        ref={frame}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        className="absolute inset-0 cursor-grab touch-none active:cursor-grabbing"
      >
        <svg
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          className="block h-full w-full"
          preserveAspectRatio="xMidYMid slice"
          aria-label="Chart of the Indian coast"
        >
          <defs>
            <filter id="ct-edge" x="-12%" y="-12%" width="124%" height="124%">
              <feMorphology in="SourceAlpha" operator="dilate" radius="0.8" result="fat" />
              <feComposite in="fat" in2="SourceAlpha" operator="out" result="ring" />
              <feFlood floodColor="#7FD4E4" floodOpacity="0.95" result="tint" />
              <feComposite in="tint" in2="ring" operator="in" result="edge" />
              <feGaussianBlur in="edge" stdDeviation="2" result="halo" />
              <feMerge>
                <feMergeNode in="halo" />
                <feMergeNode in="edge" />
              </feMerge>
            </filter>
            <pattern id="ct-grid" width="26" height="26" patternUnits="userSpaceOnUse">
              <path
                d="M26 0H0V26"
                fill="none"
                stroke="rgba(120,180,200,0.09)"
                strokeWidth="0.5"
              />
            </pattern>
          </defs>

          <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="#04080D" />
          <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#ct-grid)" />

          <g
            style={{
              transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})`,
              transformOrigin: "0 0",
            }}
          >
            <path d={INDIA_LANDMASS} fillRule="nonzero" fill="#0B141C" />
            {selected && STATE_PATHS[selected.state] && (
              <path
                d={STATE_PATHS[selected.state]}
                fillRule="nonzero"
                fill="rgba(255,231,176,0.09)"
              />
            )}
            <path
              d={INDIA_LANDMASS}
              fillRule="nonzero"
              fill="#0B141C"
              filter="url(#ct-edge)"
            />

            {LIGHTHOUSES.map((l, i) => {
              const p = MAP_POINTS[l.id];
              if (!p) return null;
              const c = parseCharacteristic(l.characteristic);
              const active = l.id === id;
              const r = 4 / view.k;
              return (
                <g
                  key={l.id}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => pick(l.id, i)}
                  onMouseEnter={() => {
                    setHover(l.id);
                    cue("tick");
                  }}
                  onMouseLeave={() => setHover(null)}
                  className="cursor-pointer"
                >
                  <circle cx={p.x} cy={p.y} r={15 / view.k} fill="transparent" />
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={r}
                    fill="none"
                    stroke={
                      active
                        ? "rgba(255,231,176,0.95)"
                        : "rgba(255,255,255,0.32)"
                    }
                    vectorEffect="non-scaling-stroke"
                    strokeWidth={active ? 1.6 : 1}
                  />
                  <circle
                    data-light-anim=""
                    cx={p.x}
                    cy={p.y}
                    r={r * 0.55}
                    fill="#FFE7B0"
                    style={{
                      animation: `${animationName(l.characteristic)} ${c.period}s linear infinite`,
                      animationDelay: `-${phaseOf(i, c.period)}s`,
                    }}
                  />
                  {(active || hover === l.id || view.k > 2.2) && (
                    <text
                      x={p.x + 8 / view.k}
                      y={p.y + 3 / view.k}
                      fontSize={9 / view.k}
                      fill="rgba(255,247,230,0.9)"
                      className="pointer-events-none font-mono"
                    >
                      {l.name}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Corner furniture */}
      <div className="pointer-events-none absolute top-0 left-0 z-20 p-5 md:p-8">
        <h1 className="text-[clamp(1.4rem,3vw,2.1rem)] leading-[0.95] font-extralight tracking-[-0.04em]">
          CHART
          <br />
          TABLE
        </h1>
        <p className="mt-3 font-mono text-[10px] leading-relaxed tracking-[0.14em] text-muted-foreground">
          {"// Drag to move the chart"}
          <br />
          Wheel to close in
        </p>
      </div>

      <div className="pointer-events-none absolute top-0 right-0 z-20 p-5 text-right md:p-8">
        <p className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
          {`////// ${(view.k * 100).toFixed(0)}%`}
        </p>
        <button
          onClick={() => {
            setView({ x: 0, y: 0, k: 1 });
            setId(null);
            cue("close");
          }}
          className="pointer-events-auto mt-2 font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase transition-colors hover:text-foreground"
        >
          Reset chart
        </button>
      </div>

      <div className="absolute bottom-0 left-0 z-20 p-5 md:p-8">
        <SoundToggle />
      </div>

      {/* Dossier */}
      {selected && (
        <aside className="absolute top-1/2 right-4 z-30 w-[min(92vw,22rem)] -translate-y-1/2 rounded-2xl border border-white/10 bg-black/80 p-6 backdrop-blur-xl md:right-8">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[22px] font-normal tracking-tight">
                {selected.name}
              </h2>
              <p className="mt-1 font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
                {selected.place} · {selected.state}
              </p>
            </div>
            <Badge
              variant="outline"
              className="shrink-0 border-white/12 bg-white/[0.02] px-2 font-mono text-[10px] font-normal"
            >
              {selected.characteristic}
            </Badge>
          </div>

          <div className="my-4 h-40 rounded-xl bg-gradient-to-b from-[#0B141C] to-[#050A10] p-2">
            <LighthouseIllustration
              lighthouse={selected}
              phase={phaseOf(index, parseCharacteristic(selected.characteristic).period)}
            />
          </div>

          <TimingStrip
            notation={selected.characteristic}
            phase={phaseOf(index, parseCharacteristic(selected.characteristic).period)}
            className="h-9"
          />

          <p className="mt-4 text-[13px] leading-relaxed text-foreground/85">
            {describeCharacteristic(selected.characteristic)}
          </p>
          <div className="mt-4 flex gap-6 font-mono text-[13px] tabular-nums">
            <span>
              {selected.established}
              <span className="ml-1 text-[10px] text-muted-foreground">built</span>
            </span>
            <span>
              {selected.towerHeight}
              <span className="ml-1 text-[10px] text-muted-foreground">m</span>
            </span>
            <span>
              {nmToKm(selected.range)}
              <span className="ml-1 text-[10px] text-muted-foreground">km</span>
            </span>
          </div>
        </aside>
      )}
    </div>
  );
}
