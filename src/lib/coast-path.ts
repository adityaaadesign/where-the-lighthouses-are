import { MAP_POINTS } from "@/lib/india-map.generated";
import { LIGHTHOUSES } from "@/lib/lighthouses";

/**
 * The track a vessel would make calling at all fifteen stations in order.
 *
 * The hero draws this curve on its own, abstracted and turned, so it reads as a
 * ribbon of light rather than a map. Scrolling rotates and scales it back into
 * place until the coast it traces appears underneath it — which only works
 * because it is the same path throughout, never a crossfade between two images.
 */

type Pt = { x: number; y: number };

/** Catmull-Rom through the points, emitted as cubic beziers. */
function smooth(points: Pt[], tension = 0.5): string {
  if (points.length < 2) return "";
  const d: string[] = [`M${points[0].x.toFixed(2)},${points[0].y.toFixed(2)}`];

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;

    const c1x = p1.x + ((p2.x - p0.x) / 6) * tension * 2;
    const c1y = p1.y + ((p2.y - p0.y) / 6) * tension * 2;
    const c2x = p2.x - ((p3.x - p1.x) / 6) * tension * 2;
    const c2y = p2.y - ((p3.y - p1.y) / 6) * tension * 2;

    d.push(
      `C${c1x.toFixed(2)},${c1y.toFixed(2)} ${c2x.toFixed(2)},${c2y.toFixed(2)} ${p2.x.toFixed(2)},${p2.y.toFixed(2)}`
    );
  }
  return d.join("");
}

export const TRACK_POINTS: Pt[] = LIGHTHOUSES.map((l) => {
  const p = MAP_POINTS[l.id];
  return { x: p.x, y: p.y };
});

/** The station track, in map coordinates. */
export const TRACK_PATH = smooth(TRACK_POINTS);

/** Rough length, for stroke-dash reveals. */
export const TRACK_LENGTH = TRACK_POINTS.reduce((total, p, i) => {
  if (i === 0) return 0;
  const q = TRACK_POINTS[i - 1];
  return total + Math.hypot(p.x - q.x, p.y - q.y);
}, 0);

/** Centre of the track, used as the pivot for the hero-to-map move. */
export const TRACK_CENTRE: Pt = (() => {
  const xs = TRACK_POINTS.map((p) => p.x);
  const ys = TRACK_POINTS.map((p) => p.y);
  return {
    x: (Math.min(...xs) + Math.max(...xs)) / 2,
    y: (Math.min(...ys) + Math.max(...ys)) / 2,
  };
})();

/** Linear interpolation helper for scroll-driven values. */
export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/** Maps t in [from, to] onto [0, 1], clamped. Keeps scroll stages readable. */
export function stage(t: number, from: number, to: number) {
  return Math.min(Math.max((t - from) / (to - from), 0), 1);
}

/** Smoothstep, so stages ease rather than snap. */
export function ease(t: number) {
  return t * t * (3 - 2 * t);
}
