"use client";

import { Term } from "@/components/optic/term";
import {
  INDIA_LANDMASS,
  MAP_HEIGHT,
  MAP_POINTS,
  MAP_WIDTH,
} from "@/lib/india-map.generated";
import { LIGHTHOUSES, nmToKm, type Lighthouse } from "@/lib/lighthouses";
import { animationName, parseCharacteristic, phaseOf } from "@/lib/lights";
import { cn } from "@/lib/utils";

/**
 * Degrees of longitude per pixel, inverted — so a nominal range in nautical
 * miles can be drawn as an actual circle. One nautical mile is one minute of
 * latitude, which is why these circles come out so small: the reach of a light
 * is tiny against the length of a coast, and that is the honest picture.
 */
const PX_PER_NM = MAP_WIDTH / (97.39 - 68.1) / 60;

/**
 * Six stations sit close enough that their labels would collide at a readable
 * size, so those are nudged by hand. Presentation only — the dots themselves
 * stay on the projected coordinates.
 */
const LABEL: Record<string, { dx: number; dy: number; anchor: "start" | "end" }> = {
  "prongs-reef": { dx: 9, dy: -5, anchor: "start" },
  "kanhoji-angre": { dx: 9, dy: 12, anchor: "start" },
  chennai: { dx: 9, dy: -3, anchor: "start" },
  mahabalipuram: { dx: 9, dy: 13, anchor: "start" },
  vizhinjam: { dx: -9, dy: 1, anchor: "end" },
  minicoy: { dx: -9, dy: 4, anchor: "end" },
  kanyakumari: { dx: 9, dy: 13, anchor: "start" },
};
const DEFAULT_LABEL = { dx: 9, dy: 4, anchor: "start" as const };

export function CoastMap({
  selected,
  onSelect,
  showRange,
  showNames,
}: {
  selected: string;
  onSelect: (id: string) => void;
  showRange: boolean;
  showNames: boolean;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-b from-ink-900 to-ink-950 p-2.5">
      <svg
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        className="block h-auto max-h-[74svh] w-full"
        aria-label="The Indian coast, with fifteen lighthouse stations"
      >
        <defs>
          <filter id="coast-edge" x="-12%" y="-12%" width="124%" height="124%">
            <feMorphology in="SourceAlpha" operator="dilate" radius="0.9" result="fat" />
            <feComposite in="fat" in2="SourceAlpha" operator="out" result="ring" />
            <feFlood floodColor="#6fd3e8" floodOpacity="0.7" result="ink" />
            <feComposite in="ink" in2="ring" operator="in" result="edge" />
            <feGaussianBlur in="edge" stdDeviation="0.9" result="soft" />
            <feMerge>
              <feMergeNode in="soft" />
              <feMergeNode in="edge" />
            </feMerge>
          </filter>
        </defs>

        <path d={INDIA_LANDMASS} fillRule="nonzero" fill="#0a1420" />
        <path
          d={INDIA_LANDMASS}
          fillRule="nonzero"
          fill="#0a1420"
          filter="url(#coast-edge)"
        />

        {LIGHTHOUSES.map((l, i) => {
          const p = MAP_POINTS[l.id as keyof typeof MAP_POINTS];
          if (!p) return null;
          const c = parseCharacteristic(l.characteristic);
          const on = l.id === selected;

          return (
            <g
              key={l.id}
              role="button"
              tabIndex={0}
              aria-label={`${l.name} — ${l.characteristic}`}
              className="cursor-pointer"
              onClick={() => onSelect(l.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(l.id);
                }
              }}
            >
              {showRange && (
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={l.range * PX_PER_NM}
                  fill="none"
                  stroke="rgba(255,214,138,.4)"
                  strokeDasharray="3 4"
                />
              )}
              <circle
                cx={p.x}
                cy={p.y}
                r={4}
                fill="none"
                stroke={on ? "var(--lamp)" : "rgba(255,255,255,.3)"}
                strokeWidth={on ? 1.6 : 0.8}
              />
              <circle
                data-light-anim=""
                cx={p.x}
                cy={p.y}
                r={2.3}
                fill="var(--lamp)"
                style={{
                  animation: `${animationName(l.characteristic)} ${c.period}s linear infinite`,
                  animationDelay: `-${phaseOf(i, c.period)}s`,
                  filter: "drop-shadow(0 0 5px var(--lamp))",
                }}
              />
              {showNames &&
                (() => {
                  const o = LABEL[l.id] ?? DEFAULT_LABEL;
                  return (
                    <text
                      x={p.x + o.dx}
                      y={p.y + o.dy}
                      textAnchor={o.anchor}
                      className="font-mono"
                      fontSize={12}
                      fill={on ? "#fff" : "rgba(230,238,245,.92)"}
                      /* Painted stroke-behind-fill so a name stays readable
                         wherever it crosses the coastline. */
                      stroke="var(--ink-950)"
                      strokeWidth={3}
                      paintOrder="stroke"
                      strokeLinejoin="round"
                      style={{ letterSpacing: "0.02em" }}
                    >
                      {l.name}
                    </text>
                  );
                })()}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* -------------------------------------------------------------------------
 * The card, with an elevation drawing — because "focal plane" is the number
 * everyone reads as "how tall is the lighthouse", and it isn't.
 * ---------------------------------------------------------------------- */

export function StationCard({ l, tint }: { l: Lighthouse; tint: string }) {
  const maxH = Math.max(l.focalHeight, l.towerHeight, 60);
  const sc = 95 / maxH;
  const sea = 120;
  const tw = l.towerHeight * sc;
  const fh = l.focalHeight * sc;
  const x = 118;

  return (
    <div className="rounded-2xl border border-border bg-ink-850/60 p-5">
      <h3 className="text-[26px] leading-none font-extralight tracking-[-0.03em]">
        {l.name}
      </h3>
      <p className="mt-1.5 text-[length:var(--text-fine)] text-muted-foreground">
        {l.place} · {l.state} · <Term k="established">est.</Term> {l.established}
      </p>

      <div className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.06]">
        {[
          [l.characteristic, <Term key="c" k="characteristic">Characteristic</Term>],
          [
            `${l.range} nm`,
            <span key="r">
              <Term k="range">Nominal range</Term> · {nmToKm(l.range)} km
            </span>,
          ],
          [`${l.focalHeight} m`, <Term key="f" k="focal">Focal plane</Term>],
          [`${l.towerHeight} m`, <Term key="t" k="tower">Tower height</Term>],
        ].map(([value, label], i) => (
          <div key={i} className="bg-ink-850 px-3 py-2.5">
            <b className="block font-mono text-[18px] leading-tight font-normal tracking-[-0.02em] tabular-nums">
              {value}
            </b>
            <span className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground/70 uppercase">
              {label}
            </span>
          </div>
        ))}
      </div>

      <div className="my-4 overflow-hidden rounded-xl border border-white/[0.06] bg-gradient-to-b from-[#08121d] to-[#050b12]">
        <svg
          viewBox="0 0 400 150"
          className="block h-auto w-full"
          aria-label={`${l.name}: a ${l.towerHeight} metre tower with its lamp ${l.focalHeight} metres above high water`}
        >
          <line x1="0" y1={sea} x2="400" y2={sea} stroke="rgba(111,211,232,.5)" strokeWidth="1" />
          <text x="8" y={sea + 16} className="font-mono" fontSize="9" fill="#5d7387" style={{ letterSpacing: "1px" }}>
            HIGH WATER
          </text>
          <path
            d={`M${x - 13},${sea} L${x - 7},${sea - tw} L${x + 7},${sea - tw} L${x + 13},${sea} Z`}
            fill="#16293c"
            stroke="rgba(143,179,204,.45)"
            strokeWidth="1"
          />
          <rect x={x - 9} y={sea - tw - 9} width="18" height="9" fill="#1e3349" stroke={`${tint}80`} strokeWidth="1" />
          <circle cx={x} cy={sea - fh} r="3.6" fill={tint} />
          <line x1={x + 16} y1={sea - fh} x2="330" y2={sea - fh} stroke={tint} strokeWidth="1" strokeDasharray="3 3" opacity="0.75" />
          <line x1="330" y1={sea - fh} x2="330" y2={sea} stroke="rgba(143,179,204,.4)" strokeWidth="1" strokeDasharray="2 3" />
          <text x="336" y={sea - fh + 4} className="font-mono" fontSize="11" fill={tint}>
            {l.focalHeight} m
          </text>
          <text x="336" y={sea - fh + 17} className="font-mono" fontSize="8" fill="#5d7387" style={{ letterSpacing: "1px" }}>
            FOCAL PLANE
          </text>
          <text x={x - 13} y={sea - tw - 16} className="font-mono" fontSize="9" fill="#8fa8bd">
            {l.towerHeight} m tower
          </text>
        </svg>
      </div>

      <blockquote className={cn("border-l-2 border-lamp/45 pl-4")}>
        <p className="font-serif text-[clamp(17px,1.5vw,21px)] leading-[1.45] text-foreground/90 italic">
          {l.note}
        </p>
      </blockquote>
    </div>
  );
}
