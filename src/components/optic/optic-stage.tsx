"use client";

import { Term } from "@/components/optic/term";
import { TimingStrip } from "@/components/timing-strip";
import { describeCharacteristic } from "@/lib/lighthouses";
import {
  animationName,
  buildSegments,
  keyframeBody,
  notationOf,
  segmentBlocks,
  type Characteristic,
} from "@/lib/lights";

/** Fresnel rings, outermost first. The slider takes the first N of these. */
const RINGS = [86, 74, 62, 50, 38, 28, 21];

/**
 * The lens, head-on.
 *
 * Nothing here is animated by JavaScript. The characteristic is turned into
 * real @keyframes by the same function the rest of the site uses, so the lamp,
 * the beams and the timing strip below cannot drift apart — they are all
 * running one period on one clock the browser owns.
 */
export function OpticStage({
  char,
  tint,
  spread = 20,
  rings = 5,
  lampSize = 6,
  glow = 10,
  opticSize = 500,
  beamStrength = 100,
  reverse = false,
  showBeams = true,
  showTicks = true,
}: {
  char: Characteristic;
  tint: string;
  spread?: number;
  rings?: number;
  lampSize?: number;
  glow?: number;
  opticSize?: number;
  beamStrength?: number;
  reverse?: boolean;
  showBeams?: boolean;
  showTicks?: boolean;
}) {
  const notation = notationOf(char);
  const segs = buildSegments(char);
  const blocks = segmentBlocks(segs, char.period);
  const anim = animationName(notation);

  // A rotating optic makes flashes; a steady one is interrupted by a shade.
  const rotating = char.kind === "Fl" || char.kind === "VQ";
  const panels = char.kind === "Iso" ? 1 : (char.groups[0] ?? 1);

  const step = 360 / panels;
  const stops = Array.from({ length: panels }, (_, i) => {
    const a = step * i;
    return [
      `${tint}85 ${a}deg`,
      `${tint}14 ${a + spread * 0.45}deg`,
      `transparent ${a + spread}deg`,
      `transparent ${a + step}deg`,
    ].join(", ");
  }).join(", ");

  return (
    <div className="relative min-h-[420px] overflow-hidden rounded-2xl border border-border bg-[radial-gradient(85%_70%_at_50%_46%,#0c2334_0%,var(--ink-900)_62%,var(--ink-950)_100%)]">
      {/* One <style> per characteristic. This is the engine, not a loop. */}
      <style>{`@keyframes ${anim}{${keyframeBody(segs, char.period)}}`}</style>

      <div className="pointer-events-none absolute inset-x-4 top-3.5 z-10 flex justify-between gap-3">
        <span className="eyebrow">Inside the lantern</span>
        <span className="eyebrow pointer-events-auto normal-case">
          {rotating ? (
            <>
              <Term k="panel">Rotating</Term> · {panels} panel
              {panels > 1 ? "s" : ""}
            </>
          ) : (
            <>
              <Term k="eclipser">Eclipser</Term> ·{" "}
              {char.kind === "Iso" ? "equal on and off" : "steady lamp"}
            </>
          )}
        </span>
      </div>

      <div
        className="relative mx-auto aspect-square pt-14 pb-1"
        style={{ width: `min(80vw, ${opticSize}px)` }}
      >
        {showBeams && rotating && (
          <div
            data-light-anim=""
            className="absolute inset-x-0 top-14 bottom-1 rounded-full blur-[3px]"
            style={{
              background: `conic-gradient(from 0deg, ${stops})`,
              opacity: beamStrength / 100,
              animation: `lh-beam-rotate ${char.period}s linear infinite`,
              animationDirection: reverse ? "reverse" : "normal",
              maskImage:
                "radial-gradient(closest-side, rgba(0,0,0,.15) 6%, #000 24%, rgba(0,0,0,.3) 76%, transparent 100%)",
              WebkitMaskImage:
                "radial-gradient(closest-side, rgba(0,0,0,.15) 6%, #000 24%, rgba(0,0,0,.3) 76%, transparent 100%)",
            }}
          />
        )}

        <svg viewBox="0 0 200 200" className="relative block h-auto w-full">
          {RINGS.slice(0, rings).map((r, i) => (
            <circle
              key={r}
              cx="100"
              cy="100"
              r={r}
              fill="none"
              stroke="rgba(143,179,204,.18)"
              strokeWidth={i % 2 ? 0.5 : 0.9}
            />
          ))}

          {/* Each lit stretch of the period, marked round the rim to scale. */}
          {showTicks &&
            blocks
              .filter((b) => b.on)
              .map((b, i) => {
                const a = (b.left / 100) * 2 * Math.PI - Math.PI / 2;
                const w = Math.max((b.width / 100) * 2 * Math.PI, 0.02);
                const R1 = 93;
                const R2 = 88;
                const pt = (ang: number, r: number) =>
                  `${(100 + Math.cos(ang) * r).toFixed(3)},${(100 + Math.sin(ang) * r).toFixed(3)}`;
                return (
                  <path
                    key={i}
                    d={`M${pt(a, R1)} A${R1},${R1} 0 0 1 ${pt(a + w, R1)} L${pt(a + w, R2)} A${R2},${R2} 0 0 0 ${pt(a, R2)} Z`}
                    fill={tint}
                    opacity="0.85"
                  />
                );
              })}

          <circle cx="100" cy="100" r={lampSize * 2.8} fill={tint} opacity="0.1" />
          <circle
            data-light-anim=""
            cx="100"
            cy="100"
            r={lampSize}
            fill={tint}
            style={{
              animation: `${anim} ${char.period}s linear infinite`,
              filter: `drop-shadow(0 0 ${glow}px ${tint})`,
            }}
          />
        </svg>
      </div>

      <div className="flex flex-col items-center gap-3 px-5 pt-1 pb-6 text-center">
        <p
          className="font-serif text-foreground/90 italic"
          style={{ fontSize: "clamp(18px,2vw,27px)", lineHeight: 1.4, maxWidth: "30ch" }}
        >
          {describeCharacteristic(notation)}
        </p>
        <span
          className="pill border px-4 py-1.5 font-mono"
          style={{
            borderColor: `${tint}55`,
            color: tint,
            fontSize: "var(--text-fine)",
          }}
        >
          {notation}
        </span>
      </div>

      <div className="px-4 pb-4">
        <TimingStrip
          notation={notation}
          colour={tint}
          className="h-[76px] rounded-lg"
        />
      </div>
    </div>
  );
}
