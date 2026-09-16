"use client";

import { useEffect } from "react";
import { emit } from "@/lib/audio/engine";

/**
 * Scrolling, made audible without being made annoying.
 *
 * The naive version plays a sound per scroll event and is unbearable inside
 * two seconds. This one asks two separate questions:
 *
 *   how far  — a tick is allowed once per STRIDE pixels travelled, so the
 *              feedback is tied to distance covered rather than to the number
 *              of events the browser happened to fire;
 *   how fast — below FLOOR nothing plays at all, so reading is silent, and
 *              between FLOOR and CEIL the speed sets the tick's pitch and
 *              level, so a flick is brighter and louder than a nudge.
 *
 * Section boundaries are the other half. Those are not ticks: crossing into a
 * new section plays a slow swell, once, because the room has changed.
 */

/** Pixels between ticks. About a third of a screen. */
const STRIDE = 240;
/** Below this speed, in pixels per millisecond, scrolling is silent. */
const FLOOR = 0.35;
/** The speed at which the tick is as bright as it gets. */
const CEIL = 2.2;

export function ScrollSounds() {
  useEffect(() => {
    let y = window.scrollY;
    let t = performance.now();
    let v = 0;
    let travelled = 0;

    const onScroll = () => {
      const now = performance.now();
      const ny = window.scrollY;
      const dt = Math.max(1, now - t);
      const dy = ny - y;
      y = ny;
      t = now;

      // Smoothed, because a single frame's delta is far too noisy to set a
      // pitch from — one stray large frame would fire a bright tick mid-read.
      v = v * 0.7 + (Math.abs(dy) / dt) * 0.3;
      travelled = Math.min(travelled + Math.abs(dy), STRIDE * 2);

      if (v < FLOOR || travelled < STRIDE) return;
      travelled = 0;

      const k = Math.min(1, (v - FLOOR) / (CEIL - FLOOR));
      emit("scroll", { rate: 0.92 + k * 0.5, gain: 0.5 + k * 0.5 });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("section[id], [data-sfx-section]")
    );
    if (sections.length < 2) return;

    let current: Element | null = null;
    // The first callbacks arrive on load and describe where the page already
    // is, which is not an arrival anywhere.
    let settled = false;
    const settle = window.setTimeout(() => (settled = true), 1200);

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          if (entry.target === current) continue;
          current = entry.target;
          if (settled) emit("section");
        }
      },
      // Only the band across the middle of the screen counts as "here", so one
      // boundary fires once instead of twice as a tall section slides through.
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );

    for (const s of sections) io.observe(s);
    return () => {
      window.clearTimeout(settle);
      io.disconnect();
    };
  }, []);

  return null;
}
