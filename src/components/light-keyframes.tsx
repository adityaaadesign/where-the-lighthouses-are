import {
  LIGHTS,
  SPECIMENS,
  animationName,
  buildSegments,
  keyframeBody,
  parseCharacteristic,
} from "@/lib/lights";

/**
 * Every characteristic on the page becomes a real CSS @keyframes, so each light
 * blinks its own rhythm without a single frame of JavaScript.
 */
export function LightKeyframes() {
  const notations = Array.from(
    new Set([
      ...LIGHTS.map((l) => l.characteristic),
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
