"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { guardReveal } from "@/components/motion/rescue";

import {
  LighthouseIllustration,
  lampAnchor,
} from "@/components/lighthouse-illustration";
import { buildSegments, keyframeBody } from "@/lib/lights";
import {
  INDIA_LANDMASS,
  MAP_HEIGHT,
  MAP_POINTS,
  MAP_WIDTH,
} from "@/lib/india-map.generated";
import { emit } from "@/lib/audio/engine";
import { LIGHTHOUSES, nmToKm, type Lighthouse } from "@/lib/lighthouses";
import { animationName, parseCharacteristic, phaseOf } from "@/lib/lights";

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

/**
 * Where a station sits in the stereo field.
 *
 * Normalised across the stations themselves rather than across the map, so the
 * coast uses the whole width of your head: Dwarka is hard left and Sagar Island
 * hard right, instead of both sitting in the left third because that is where
 * India happens to fall inside the frame. Stops short of the edges, because a
 * cue panned all the way over is uncomfortable on headphones.
 */
const XS = Object.values(MAP_POINTS).map((p) => p.x);
const X0 = Math.min(...XS);
const X1 = Math.max(...XS);
const panOf = (x: number) => ((x - X0) / (X1 - X0)) * 1.7 - 0.85;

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
  const svg = useRef<SVGSVGElement>(null);

  /**
   * The coast lights up the way you would sail it: Dwarka first, Sagar Island
   * last, about a second of travel between the two ends of the country. It is
   * the one entrance on this page that carries information — the order *is*
   * the geography — which is why it earns being something other than a fade.
   *
   * Built as a `from` tween off the resting state, plus the rescue this
   * project learned to fit the hard way: if the trigger never fires, every
   * property is cleared and fifteen stations are simply there.
   */
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const stations = () =>
      Array.from(el.querySelectorAll<SVGGElement>("g[data-station]"));

    const ctx = gsap.context(() => {
      const west = stations().sort(
        (a, b) => Number(a.dataset.x) - Number(b.dataset.x)
      );
      if (!west.length) return;

      gsap.from(west, {
        opacity: 0,
        scale: 0.35,
        transformOrigin: "50% 50%",
        duration: 0.55,
        ease: "power2.out",
        stagger: 0.062,
        scrollTrigger: { trigger: el, start: "top 78%", once: true },
      });
    }, el);

    const release = guardReveal(el, stations);

    return () => {
      release();
      ctx.revert();
    };
  }, []);

  return (
    /* The map hangs in the night rather than sitting in a panel: a chart is a
       picture, and a picture with a 1px border round it is a widget. */
    <div className="relative">
      <svg
        ref={svg}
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
              data-station=""
              data-x={p.x}
              role="button"
              tabIndex={0}
              aria-label={`${l.name} — ${l.characteristic}`}
              data-cursor={`Show ${l.name}`}
              /* Sounded here rather than by the delegated listener, because
                 this is the one cue on the site that knows where it is: a
                 station is panned to where it stands on the coast, so pressing
                 down the west side and up the east is audibly a journey. */
              data-sfx-press="off"
              className="cursor-pointer"
              onClick={() => {
                emit("select", { pan: panOf(p.x) });
                onSelect(l.id);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  emit("select", { pan: panOf(p.x) });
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
                  const w = l.name.length * 8.1 + 20;
                  const x = o.anchor === "end" ? p.x + o.dx - w : p.x + o.dx;
                  const y = p.y + o.dy - 11;
                  return (
                    <g className="stn-tag">
                      {/* A name you can press should look like one: a tag with
                          an edge, a ground of its own, and a lit state. */}
                      <rect
                        x={x}
                        y={y}
                        width={w}
                        height={16}
                        rx={8}
                        fill={on ? "rgba(255,214,138,.16)" : "rgba(3,6,11,.72)"}
                        stroke={on ? "var(--lamp)" : "rgba(143,179,204,.32)"}
                        strokeWidth={on ? 1.1 : 0.7}
                      />
                      <text
                        x={x + w / 2}
                        y={y + 11.5}
                        textAnchor="middle"
                        className="font-mono"
                        fontSize={10.5}
                        fill={on ? "var(--lamp)" : "rgba(230,238,245,.95)"}
                        style={{ letterSpacing: "0.04em" }}
                      >
                        {l.name}
                      </text>
                    </g>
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


/**
 * The tower flat, the light in the round.
 *
 * A lighthouse read from the shore is a silhouette — it does not tumble about.
 * What moves is the beam, and it moves in three dimensions: these wedges turn
 * on the Y axis inside a perspective, so each one foreshortens as it swings
 * away and widens as it comes back at you. The blink is the station's real
 * characteristic, off the same keyframes as everything else.
 */
function TowerWithBeams({ l, tint }: { l: Lighthouse; tint: string }) {
  const c = parseCharacteristic(l.characteristic);
  const anchor = lampAnchor(l);
  const panels = c.kind === "Iso" ? 1 : (c.groups[0] ?? 1);
  const anim = animationName(l.characteristic);

  return (
    <div
      className="relative my-2 flex justify-center"
      style={{ perspective: "760px" }}
    >
      <div className="relative" style={{ height: "min(40svh, 330px)" }}>
        <LighthouseIllustration
          lighthouse={l}
          beam={false}
          className="h-full w-auto"
        />

        <div
          aria-hidden
          className="pointer-events-none absolute"
          style={{
            left: `${anchor.x}%`,
            top: `${anchor.y}%`,
            transformStyle: "preserve-3d",
            animation: `lh-beam-3d ${c.period}s linear infinite`,
          }}
        >
          {Array.from({ length: panels }).map((_, i) => (
            <span
              key={i}
              data-light-anim=""
              className="absolute block"
              style={{
                animation: `${anim} ${c.period}s linear infinite`,
                width: 300,
                height: 150,
                left: 0,
                top: -75,
                transformOrigin: "0 50%",
                transform: `rotateY(${(360 / panels) * i}deg)`,
                clipPath: "polygon(0 48%, 100% 0, 100% 100%, 0 52%)",
                background: `linear-gradient(to right, ${tint}66, ${tint}18 34%, transparent 78%)`,
                filter: "blur(1.5px)",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function StationCard({ l, tint }: { l: Lighthouse; tint: string }) {
  return (
    <div
      className="relative overflow-hidden px-1 py-2"
      style={{
        // Just enough light behind the tower to separate it from the ground,
        // with no edge anywhere. Elevation is declared once, by the glow.
        background:
          "radial-gradient(80% 55% at 50% 26%, rgba(26,68,96,0.38) 0%, rgba(10,28,44,0.12) 46%, transparent 74%)",
      }}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3
            className="font-extralight"
            style={{ fontSize: "clamp(28px,3vw,40px)", lineHeight: 1, letterSpacing: "-0.03em" }}
          >
            {l.name}
          </h3>
          <p className="mt-2 text-[length:var(--text-fine)] text-muted-foreground">
            {l.place} · {l.state} · lit since {l.established}
          </p>
        </div>
        <span
          className="pill border px-3 py-1.5 font-mono text-[length:var(--text-fine)]"
          style={{ borderColor: `${tint}55`, color: tint }}
        >
          {l.characteristic}
        </span>
      </div>

      {/* The tower, built from its own record — profile from its shape, daymark
          from its banding, height from the real metres — and turning, because a
          lighthouse is a solid thing and a flat drawing kept saying otherwise. */}
      <style>{`@keyframes ${animationName(l.characteristic)}{${keyframeBody(
        buildSegments(parseCharacteristic(l.characteristic)),
        parseCharacteristic(l.characteristic).period
      )}}`}</style>
      <TowerWithBeams l={l} tint={tint} />

      {/* The figures, said out loud instead of tabulated. */}
      <p className="text-center text-[length:var(--text-body)] leading-relaxed text-foreground/85">
        Its lamp stands{" "}
        <span className="font-mono" style={{ color: tint }}>
          {l.focalHeight} m
        </span>{" "}
        above the water and can be seen{" "}
        <span className="font-mono" style={{ color: tint }}>
          {nmToKm(l.range)} km
        </span>{" "}
        out to sea.
      </p>

      <blockquote className="mt-5 border-l-2 border-lamp/45 pl-4">
        <p className="font-serif text-foreground/90 italic" style={{ fontSize: "clamp(16px,1.4vw,19px)", lineHeight: 1.45 }}>
          {l.note}
        </p>
      </blockquote>
    </div>
  );
}
