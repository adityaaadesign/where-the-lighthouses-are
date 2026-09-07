"use client";

import { LIGHTHOUSES } from "@/lib/lighthouses";
import { animationName, parseCharacteristic, phaseOf } from "@/lib/lights";

/**
 * Landfall — the moment a light resolves out of the dark and you know where
 * you are.
 *
 * The hero is that moment, drawn straight: a horizon at night with all fifteen
 * stations strung along it in coast order, Gujarat on the left, Bengal on the
 * right. Every one is blinking its own real characteristic, offset in phase,
 * because the whole point is that no two of them are ever in step. The lamps
 * ride higher or lower by their real focal plane, so the skyline is the data.
 *
 * No JavaScript drives any of it — the keyframes come from the notation.
 */
export function LandfallHero() {
  const n = LIGHTHOUSES.length;
  const focal = LIGHTHOUSES.map((l) => l.focalHeight);
  const lo = Math.min(...focal);
  const hi = Math.max(...focal);

  return (
    <section className="relative -mx-5 overflow-hidden md:-mx-9">
      <div
        className="relative flex flex-col justify-end px-5 pt-24 pb-0 md:px-9"
        style={{ minHeight: "min(76svh, 720px)" }}
      >
        {/* Sky, then the sea it sits on. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 80% at 50% 96%, #123449 0%, #0a1a28 34%, var(--ink-900) 66%, var(--ink-950) 100%)",
          }}
        />
        <div
          aria-hidden
          className="lh-drift pointer-events-none absolute inset-0 opacity-70"
          style={{
            background:
              "radial-gradient(46% 26% at 22% 78%, rgba(111,211,232,.13), transparent 70%), radial-gradient(42% 24% at 78% 74%, rgba(255,214,138,.11), transparent 70%)",
          }}
        />

        {/* ---- the name ------------------------------------------------- */}
        <div className="relative z-10 mx-auto w-full max-w-[82rem]">
          <p className="eyebrow">Fifteen lights · one coast · true speed</p>

          <h1
            className="mt-4 font-extralight"
            style={{
              fontSize: "clamp(3.4rem, 13vw, 10.5rem)",
              lineHeight: 0.85,
              letterSpacing: "-0.05em",
            }}
          >
            <span className="block">Land</span>
            <span className="beacon-glow block font-serif italic">fall</span>
          </h1>

          <div className="mt-7 flex flex-wrap items-end justify-between gap-6 pb-2">
            <p
              className="text-[length:var(--text-lead)] leading-relaxed text-muted-foreground"
              style={{ maxWidth: "42ch" }}
            >
              The moment a light resolves out of the dark and you know where you
              are. Fifteen of them along the Indian coast — and{" "}
              <span className="text-foreground">no two blink alike.</span>
            </p>
            <p className="eyebrow animate-pulse">Watch the horizon ↓</p>
          </div>
        </div>

        {/* ---- the horizon, and every light on it ----------------------- */}
        <div
          className="relative z-10 w-full"
          style={{ height: "26svh", minHeight: 170 }}
        >
          {LIGHTHOUSES.map((l, i) => {
            const c = parseCharacteristic(l.characteristic);
            const left = 3.5 + (i / (n - 1)) * 93;
            // Taller focal plane, higher on the skyline.
            const lift = 6 + ((l.focalHeight - lo) / (hi - lo)) * 26;
            return (
              <span
                key={l.id}
                className="absolute"
                style={{
                  left: `${left}%`,
                  bottom: `${lift}%`,
                  zIndex: 3,
                  width: 7,
                  height: 7,
                }}
                title={`${l.name} — ${l.characteristic}`}
              >
                {/* A station is always there; only its lamp comes and goes.
                    Without this the horizon reads as empty, because a flashing
                    light is dark about ninety per cent of the time. */}
                <span
                  aria-hidden
                  className="absolute rounded-full"
                  style={{
                    inset: 0,
                    background: "rgba(255,214,138,.28)",
                    boxShadow: "0 0 6px rgba(255,214,138,.25)",
                  }}
                />
                <span
                  data-light-anim=""
                  className="absolute rounded-full bg-lamp"
                  style={{
                    inset: 0,
                    animation: `${animationName(l.characteristic)} ${c.period}s linear infinite`,
                    animationDelay: `-${phaseOf(i, c.period)}s`,
                    boxShadow:
                      "0 0 10px var(--lamp), 0 0 26px rgba(255,214,138,.45)",
                  }}
                />
              </span>
            );
          })}

          {/* The waterline. Everything above it is sky. */}
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-px"
            style={{
              zIndex: 2,
              background:
                "linear-gradient(to right, transparent, rgba(111,211,232,.45) 18%, rgba(255,214,138,.4) 60%, transparent)",
            }}
          />
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-[26%]"
            style={{
              zIndex: 1,
              background:
                "linear-gradient(to bottom, rgba(9,22,36,0) 0%, rgba(6,16,26,.9) 70%, var(--ink-950) 100%)",
            }}
          />
        </div>
      </div>
    </section>
  );
}
