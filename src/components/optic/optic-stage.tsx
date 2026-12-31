"use client";

import { Term } from "@/components/optic/term";
import { TimingStrip } from "@/components/timing-strip";
import { describeMechanism } from "@/lib/lighthouses";
import {
  animationName,
  buildSegments,
  keyframeBody,
  notationOf,
  panelAngles,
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
  const angles = panelAngles(char);
  const panels = angles.length;

  // Each beam reaches the top of the drawing at the moment its flash fires, so
  // a group's beams sit together and the rest of the turn is dark.
  const stops = angles
    .map((a, i) => {
      const next = angles[i + 1] ?? 360;
      const wide = Math.min(spread, next - a);
      return [
        `${tint}85 ${a}deg`,
        `${tint}14 ${a + wide * 0.45}deg`,
        `transparent ${a + wide}deg`,
        `transparent ${next}deg`,
      ].join(", ");
    })
    .join(", ");

  return (
    /* No box. The lens is the brightest thing on the page and the ground is
       already burning warm behind it at this scroll position — a border and a
       second gradient here only fought both.

       Clipped sideways: the beam is a square turning inside a circular mask,
       and at 45° its (invisible) corners reach past a phone's edge and gave
       the whole page a sideways scroll. */
    <div className="relative overflow-x-clip" style={{ minHeight: 420 }}>
      {/* One <style> per characteristic. This is the engine, not a loop. */}
      <style>{`@keyframes ${anim}{${keyframeBody(segs, char.period)}}`}</style>

      {/* Captions belong to the lens, not to the section. Pinned to the
          section edges they sat marooned in the dark once the panel came off;
          held to the lens width they read as annotations on a drawing. */}
      <div
        className="mx-auto mb-3 flex items-baseline justify-between gap-3 px-1"
        style={{ width: `min(80vw, ${opticSize}px)` }}
      >
        <span className="caption">Inside the lantern</span>
        <span className="caption">
          {rotating ? (
            <>
              <Term k="panel">Rotating</Term>, {panels} panel
              {panels > 1 ? "s" : ""}
            </>
          ) : (
            <>
              <Term k="eclipser">Eclipser</Term>,{" "}
              {char.kind === "Iso" ? "equal on and off" : "steady lamp"}
            </>
          )}
        </span>
      </div>

      <div
        className="relative mx-auto aspect-square pb-1"
        style={{ width: `min(80vw, ${opticSize}px)` }}
      >
        {showBeams && rotating && (
          <div
            data-light-anim=""
            className="absolute inset-x-0 top-0 bottom-1 rounded-full blur-[3px]"
            style={{
              background: `conic-gradient(from 0deg, ${stops})`,
              opacity: beamStrength / 100,
              animation: `lh-beam-rotate ${char.period}s linear infinite ${reverse ? "reverse" : "normal"}`,
              maskImage:
                "radial-gradient(closest-side, rgba(0,0,0,.15) 6%, #000 24%, rgba(0,0,0,.3) 76%, transparent 100%)",
              WebkitMaskImage:
                "radial-gradient(closest-side, rgba(0,0,0,.15) 6%, #000 24%, rgba(0,0,0,.3) 76%, transparent 100%)",
            }}
          />
        )}

        <svg viewBox="0 0 200 200" className="relative block h-auto w-full">
          <defs>
            <radialGradient id="optic-glass" cx="38%" cy="30%" r="78%">
              <stop offset="0" stopColor="#dff1f8" stopOpacity="0.16" />
              <stop offset="0.55" stopColor="#6fd3e8" stopOpacity="0.05" />
              <stop offset="1" stopColor="#6fd3e8" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="optic-glint" x1="0" y1="0" x2="0.9" y2="1">
              <stop offset="0" stopColor="#ffffff" stopOpacity="0.5" />
              <stop offset="0.45" stopColor="#ffffff" stopOpacity="0.06" />
              <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* the body of the lens */}
          <circle cx="100" cy="100" r={RINGS[0] + 2} fill="url(#optic-glass)" />

          {/* stepped prism rings: a lit edge, a shadow under it, and the
              bevel between them */}
          {RINGS.slice(0, rings).map((r, i) => (
            <g key={r}>
              <circle
                cx="100"
                cy="100"
                r={r}
                fill="none"
                stroke="rgba(223,241,248,.20)"
                strokeWidth={i % 2 ? 0.6 : 0.95}
              />
              <circle
                cx="100"
                cy="100"
                r={r - 1.3}
                fill="none"
                stroke="rgba(3,6,11,.4)"
                strokeWidth={0.9}
              />
            </g>
          ))}

          {/* the glass catching the light */}
          <circle cx="100" cy="100" r={RINGS[0]} fill="url(#optic-glint)" opacity="0.34" />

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
          className="text-foreground/90"
          style={{ fontSize: "clamp(16.6px,1.84vw,24.8px)", lineHeight: 1.45, maxWidth: "46ch" }}
        >
          {describeMechanism(notation)}
        </p>
        {/* Plain text: an outlined pill means "press me" everywhere else. */}
        <span
          className="font-mono text-[length:var(--text-fine)]"
          style={{ color: tint }}
        >
          {notation}
        </span>
      </div>

      {/* Held to the lens width. Spanning the column it read as a footer bar
          bolted under the drawing rather than as the same instrument measured
          out flat. */}
      <div className="mx-auto px-4 pb-4" style={{ maxWidth: 620 }}>
        <TimingStrip notation={notation} colour={tint} className="h-14 rounded-lg" />
      </div>
    </div>
  );
}
