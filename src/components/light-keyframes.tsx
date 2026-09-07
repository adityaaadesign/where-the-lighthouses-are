import { LIGHTHOUSES } from "@/lib/lighthouses";
import {
  SPECIMENS,
  animationName,
  buildSegments,
  keyframeBody,
  parseCharacteristic,
} from "@/lib/lights";

/**
 * Every characteristic on the page becomes a real CSS @keyframes, so each light
 * blinks its own rhythm without a single frame of JavaScript.
 *
 * This must cover every notation that is actually rendered. A named animation
 * with no matching rule does not fail loudly — the element simply keeps its
 * static style and sits permanently lit, which is worse than not animating.
 */
export function LightKeyframes() {
  const notations = Array.from(
    new Set([
      ...LIGHTHOUSES.map((l) => l.characteristic),
      ...SPECIMENS.map((s) => s.notation),
    ])
  );

  const css = notations
    .map((raw) => {
      const c = parseCharacteristic(raw);
      return `@keyframes ${animationName(raw)}{${keyframeBody(
        buildSegments(c),
        c.period
      )}}`;
    })
    .join("");

  return <style>{css}</style>;
}
