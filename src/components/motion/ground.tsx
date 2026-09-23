"use client";

import { useEffect, useRef } from "react";
import { loadMotion } from "@/components/motion/gsap";

/**
 * The night the page happens in.
 *
 * Every section below the hero used to be a bordered card floating on one flat
 * colour, which is why the quality fell off a cliff the moment you scrolled:
 * the hero is a *place*, and what followed was a stack of widgets. This is the
 * place, continued — one fixed backdrop whose layers cross-fade as you move,
 * so the page reads as a single descent rather than five stops.
 *
 * Three moments, in the order you meet them:
 *
 *   sea    cold light off the water, strongest while the hero is still behind
 *          you, thinning as you come inland
 *   lamp   the lantern's own warmth, rising through the decoder and burning
 *          brightest behind the optic — the one section that *is* a lamp
 *   deep   the light going out of it again, for the watch and the colophon
 *
 * Only opacity is animated, on four fixed elements that never reflow. The base
 * layer is unconditional, so with no JavaScript at all the page still has a
 * ground; the three that scrub are decoration, and decoration is the one thing
 * this project allows to start at zero.
 */
export function Ground() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Hold the middle of the journey rather than the start, so a page that
      // never scrubs still looks composed instead of unfinished.
      for (const n of el.querySelectorAll<HTMLElement>(".ground-lamp")) n.style.opacity = "0.5";
      for (const n of el.querySelectorAll<HTMLElement>(".ground-deep")) n.style.opacity = "0.4";
      return;
    }

    let undo = () => {};
    let gone = false;
    void loadMotion().then(({ gsap }) => {
      if (gone) return;
      const ctx = gsap.context(() => {
        // One timeline on the document, scrubbed. ScrollTrigger is already
        // driven from Lenis through GSAP's ticker in SmoothScroll, so this adds
        // no second loop — it is the same clock the hero and the reveals run on.
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: 1.1,
          },
        });

        tl.to(".ground-sea", { opacity: 0.18, duration: 0.4 }, 0)
          .fromTo(".ground-lamp", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.18)
          .to(".ground-lamp", { opacity: 0.12, duration: 0.28 }, 0.62)
          .fromTo(".ground-deep", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.58);
      }, el);
      undo = () => ctx.revert();
    });

    return () => {
      gone = true;
      undo();
    };
  }, []);

  return (
    <div
      ref={root}
      aria-hidden
      style={{
        position: "fixed",
        inset: 0,
        zIndex: -1,
        pointerEvents: "none",
        overflow: "hidden",
      }}
    >
      {/* Unconditional: the ground exists before any script runs. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(to bottom, #02060d 0%, #04101c 45%, #030a14 100%)",
        }}
      />

      {/* Cold light off the water, low and wide. */}
      <div
        className="ground-sea"
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.55,
          background:
            "radial-gradient(120% 60% at 50% 108%, rgba(63,140,178,0.30) 0%, rgba(20,60,88,0.12) 42%, transparent 72%)",
        }}
      />

      {/* The lantern, burning behind the middle of the page. */}
      <div
        className="ground-lamp"
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0,
          background:
            "radial-gradient(70% 55% at 50% 42%, rgba(255,196,110,0.16) 0%, rgba(214,140,60,0.06) 38%, transparent 68%)",
        }}
      />

      {/* And the light going out of it. */}
      <div
        className="ground-deep"
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0,
          background:
            "linear-gradient(to bottom, transparent 0%, rgba(1,3,7,0.55) 48%, rgba(1,3,7,0.92) 100%)",
        }}
      />
    </div>
  );
}
