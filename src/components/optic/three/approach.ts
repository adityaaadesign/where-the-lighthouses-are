/**
 * How far the camera has been pushed toward the lantern, 0–1. The hero's
 * scroll timeline writes to this; the scene reads it every frame. Deliberately
 * outside React — this changes on every frame of a scroll and must never cause
 * a re-render.
 *
 * In its own module so the hero can write to it without importing the scene,
 * which is three.js and loads after the first paint.
 */
export const approach = { value: 0 };
