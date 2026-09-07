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
import {
  TRACK_CENTRE,
  TRACK_LENGTH,
  TRACK_PATH,
  ease,
  lerp,
  stage,
} from "@/lib/coast-path";
import { animationName, parseCharacteristic, phaseOf } from "@/lib/lights";
import { LIGHTHOUSES } from "@/lib/lighthouses";

/** How much scroll the whole arrival occupies, in viewport heights. */
const RUNWAY = 3.2;

type ArrivalProps = {
  /** An optional living background, drawn behind the ribbon and the coast. */
  field?: React.ReactNode;
};

/**
 * The homepage, and the move into the map.
 *
 * One idea carries the whole sequence: the ribbon of light in the hero is not
 * decoration, it is the actual track through all fifteen stations, drawn from
 * the same coordinates the map uses. Scrolling turns it upright, pulls the
 * camera back and fades the coast in beneath it, so the abstract thing you
 * arrived on is revealed to have been the coastline the entire time. Nothing
 * crossfades; it is one object, moved.
 */
export function Arrival({ field }: ArrivalProps = {}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(0);
  const announced = useRef(false);
  const { cue } = useSound();
  const cueRef = useRef(cue);
  useEffect(() => {
    cueRef.current = cue;
  });

  useEffect(() => {
    const onScroll = () => {
      const el = wrap.current;
      if (!el) return;
      const runway = el.offsetHeight - window.innerHeight;
      const p = Math.min(Math.max((window.scrollY - el.offsetTop) / runway, 0), 1);
      setT(p);
      if (p > 0.72 && !announced.current) {
        announced.current = true;
        cueRef.current("select", 0.7);
      }
      if (p < 0.6) announced.current = false;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* ---- Stages ----------------------------------------------------------- */
  const intro = ease(stage(t, 0, 0.28)); // type leaves
  const turn = ease(stage(t, 0.12, 0.72)); // ribbon rights itself
  const land = ease(stage(t, 0.52, 0.9)); // coast appears
  const settle = ease(stage(t, 0.74, 1)); // stations label up

  // The ribbon starts large, turned and off-centre; it ends as the map track.
  const rot = lerp(-8, 0, turn);
  const scale = lerp(1.7, 1, turn);
  const cx = lerp(TRACK_CENTRE.x, MAP_WIDTH / 2, turn);
  const cy = lerp(TRACK_CENTRE.y + 40, MAP_HEIGHT / 2, turn);

  const transform = [
    `translate(${MAP_WIDTH / 2 - cx * scale}px, ${MAP_HEIGHT / 2 - cy * scale}px)`,
    `scale(${scale})`,
    `rotate(${rot}deg)`,
  ].join(" ");

  return (
    <div ref={wrap} style={{ height: `${RUNWAY * 100}vh` }}>
      <section className="sticky top-0 h-svh min-h-[640px] overflow-hidden">
        {/* --- Atmosphere ------------------------------------------------- */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 90% at 50% 118%, #0f3446 0%, #0a1a28 34%, var(--ink-900) 68%, var(--ink-950) 100%)",
          }}
        />
        <div
          className="lh-drift absolute inset-0 opacity-70"
          style={{
            background:
              "radial-gradient(50% 30% at 22% 72%, rgba(111,211,232,0.14), transparent 70%), radial-gradient(45% 26% at 76% 64%, rgba(255,214,138,0.11), transparent 70%)",
          }}
        />

        {field ? (
          <div className="pointer-events-none absolute inset-0">{field}</div>
        ) : null}

        {/* --- The ribbon, then the map ----------------------------------- */}
        <svg
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          className="absolute inset-0 h-full w-full"
          preserveAspectRatio="xMidYMid meet"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="ar-track" x1="0" y1="0" x2="0.4" y2="1">
              <stop offset="0" stopColor="#FFE9BD" />
              <stop offset="0.5" stopColor="#6FD3E8" />
              <stop offset="1" stopColor="#FFD68A" />
            </linearGradient>
            <filter id="ar-bloom" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="7" result="b1" />
              <feGaussianBlur in="SourceGraphic" stdDeviation="18" result="b2" />
              <feMerge>
                <feMergeNode in="b2" />
                <feMergeNode in="b1" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="ar-edge" x="-12%" y="-12%" width="124%" height="124%">
              <feMorphology in="SourceAlpha" operator="dilate" radius="0.8" result="f" />
              <feComposite in="f" in2="SourceAlpha" operator="out" result="r" />
              <feFlood floodColor="#6FD3E8" floodOpacity="0.85" result="c" />
              <feComposite in="c" in2="r" operator="in" result="e" />
              <feGaussianBlur in="e" stdDeviation="2" result="h" />
              <feMerge>
                <feMergeNode in="h" />
                <feMergeNode in="e" />
              </feMerge>
            </filter>
          </defs>

          <g style={{ transform, transformOrigin: "0 0" }}>
            {/* The coast, arriving late and quietly */}
            <g style={{ opacity: land }}>
              <path d={INDIA_LANDMASS} fillRule="nonzero" fill="#0A1523" />
              <path
                d={INDIA_LANDMASS}
                fillRule="nonzero"
                fill="#0A1523"
                filter="url(#ar-edge)"
                opacity={0.9}
              />
            </g>

            {/* The track. Fully drawn from the first frame — it is the subject
                of the hero, not a reveal. A slow dash flow reads as light
                running along it. */}
            <path
              d={TRACK_PATH}
              fill="none"
              stroke="url(#ar-track)"
              strokeWidth={lerp(2.6, 1.1, turn)}
              strokeLinecap="round"
              filter="url(#ar-bloom)"
              opacity={lerp(1, 0.8, land)}
            />
            <path
              d={TRACK_PATH}
              fill="none"
              stroke="#FFF6E4"
              strokeWidth={lerp(1.1, 0.5, turn)}
              strokeLinecap="round"
              opacity={lerp(0.9, 0.5, land)}
              style={{
                strokeDasharray: `${TRACK_LENGTH * 0.12} ${TRACK_LENGTH * 0.5}`,
                strokeDashoffset: -TRACK_LENGTH * t * 1.5,
              }}
            />

            {/* Stations */}
            {LIGHTHOUSES.map((l, i) => {
              const p = MAP_POINTS[l.id];
              const c = parseCharacteristic(l.characteristic);
              return (
                <g key={l.id}>
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={lerp(3.4, 2.4, turn)}
                    fill="none"
                    stroke="rgba(255,255,255,0.35)"
                    strokeWidth={0.7}
                    opacity={settle}
                  />
                  <circle
                    data-light-anim=""
                    cx={p.x}
                    cy={p.y}
                    r={lerp(2.6, 1.7, turn)}
                    fill="var(--lamp)"
                    style={{
                      animation: `${animationName(l.characteristic)} ${c.period}s linear infinite`,
                      animationDelay: `-${phaseOf(i, c.period)}s`,
                      filter: "drop-shadow(0 0 6px var(--lamp))",
                    }}
                  />
                  {settle > 0.4 && (
                    <text
                      x={p.x + 7}
                      y={p.y + 2.8}
                      fontSize={6.5}
                      fill="rgba(230,238,245,0.75)"
                      className="font-mono"
                      opacity={(settle - 0.4) / 0.6}
                      style={{ letterSpacing: "0.08em" }}
                    >
                      {l.name}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>

        {/* --- Fog over the lot, thinning as you arrive -------------------- */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(78% 62% at 50% 58%, transparent 42%, rgba(3,6,11,0.66) 100%)",
            opacity: lerp(0.85, 0.5, land),
          }}
        />

        {/* --- Hero furniture --------------------------------------------- */}
        {/* A soft well behind the type, so the ribbon can pass near it */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(52% 26% at 50% 33%, rgba(3,7,13,0.78) 0%, rgba(3,7,13,0.34) 60%, transparent 100%)",
            opacity: 1 - intro,
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-start px-6 pt-[16vh] text-center"
          style={{ opacity: 1 - intro, transform: `translateY(${intro * -40}px)` }}
        >
          <p className="eyebrow">Fifteen lights · one coast · true speed</p>
          <h1 className="mt-7 text-[length:var(--text-hero)] leading-[0.98] font-extralight tracking-[-0.04em]">
            <span className="block">Where the</span>
            <span className="block">
              <em className="beacon-glow font-serif text-[1.1em] italic">
                lighthouses
              </em>{" "}
              are
            </span>
          </h1>
          <p className="mt-8 max-w-[48ch] text-[length:var(--text-body)] leading-relaxed text-muted-foreground">
            A lighthouse is told apart from every other lighthouse by the exact
            rhythm of its flashes. That rhythm is written down as one line of
            notation and almost never seen.
          </p>
          <p className="mt-10 eyebrow animate-pulse">Scroll to make landfall ↓</p>
        </div>

        {/* Nav */}
        <nav
          className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 py-6 md:px-10"
          style={{ opacity: 1 - intro * 0.5 }}
        >
          <span className="eyebrow">Where the lighthouses are</span>
          <div className="glass pill hidden items-center gap-1 p-1.5 md:flex">
            {[
              ["The coast", "#coast"],
              ["Notation", "#notation"],
              ["Colophon", "#colophon"],
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                onMouseEnter={() => cue("tick")}
                onClick={() => cue("click")}
                className="pill px-3.5 py-1.5 text-[12px] text-foreground/70 transition-colors hover:bg-white/[0.07] hover:text-foreground"
              >
                {label}
              </a>
            ))}
          </div>
          <UtcClock className="eyebrow tracking-[0.18em]" />
        </nav>

        {/* Arrival caption, once the coast is legible */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 px-5 pb-20 md:px-10"
          style={{ opacity: settle }}
        >
          <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">Landfall</p>
              <h2 className="mt-3 text-[length:var(--text-display)] leading-[1.02] font-extralight tracking-[-0.03em]">
                The Indian coast
              </h2>
            </div>
            <p className="max-w-[42ch] text-[length:var(--text-fine)] leading-relaxed text-muted-foreground">
              Seven thousand kilometres, from the Rann of Kutch to the
              Sundarbans, with island stations far out in the Arabian Sea. Keep
              scrolling to sail it.
            </p>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 z-20 p-5 md:p-8">
          <SoundToggle />
        </div>
        <div className="absolute right-0 bottom-0 z-20 p-5 text-right md:p-8">
          <p className="eyebrow">
            {Math.round(t * 100)}% · {LIGHTHOUSES.length} stations
          </p>
        </div>
      </section>
    </div>
  );
}
