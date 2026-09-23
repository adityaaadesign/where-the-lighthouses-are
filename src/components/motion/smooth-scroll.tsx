"use client";

import { useEffect } from "react";
import { loadMotion } from "@/components/motion/gsap";

/**
 * Smooth scrolling, and the one clock everything scroll-driven runs on.
 *
 * Lenis and ScrollTrigger both want to own the frame loop. If they are left to
 * their own, pinned sections drift a frame behind the page and the whole thing
 * looks loose — so Lenis is driven from GSAP's ticker and reports every scroll
 * straight into ScrollTrigger.
 *
 * Anyone who has asked for less motion gets the browser's own scrolling, and
 * never downloads Lenis or GSAP. Everyone else fetches both after hydration:
 * native scrolling works in the meantime, and Lenis picks up from wherever
 * the page already is.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let undo = () => {};
    let gone = false;
    void Promise.all([loadMotion(), import("lenis")]).then(
      ([{ gsap, ScrollTrigger }, { default: Lenis }]) => {
        if (gone) return;

        const lenis = new Lenis({
          duration: 1.05,
          // Long tail, so a flick coasts to a stop like a heavy thing.
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          wheelMultiplier: 0.9,
          touchMultiplier: 1.6,
        });

        lenis.on("scroll", ScrollTrigger.update);

        const tick = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);

        // Fonts and the 3D canvases change layout after first paint.
        const refresh = () => ScrollTrigger.refresh();
        const t = window.setTimeout(refresh, 900);
        if (document.readyState !== "complete") {
          window.addEventListener("load", refresh, { once: true });
        }

        undo = () => {
          window.clearTimeout(t);
          window.removeEventListener("load", refresh);
          gsap.ticker.remove(tick);
          lenis.destroy();
        };
      }
    );

    return () => {
      gone = true;
      undo();
    };
  }, []);

  return null;
}
