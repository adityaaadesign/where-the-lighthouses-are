"use client";

import { useEffect, useRef } from "react";
import { loadMotion } from "@/components/motion/gsap";
import { guardReveal } from "@/components/motion/rescue";

type Dir = "up" | "left" | "right" | "scale";

const FROM: Record<Dir, Record<string, number>> = {
  up: { y: 46 },
  left: { x: -40 },
  right: { x: 40 },
  scale: { scale: 0.94 },
};

/**
 * A section arriving.
 *
 * Children are staggered rather than moved as a block, which is the difference
 * between something appearing and something *arriving*.
 *
 * The failsafe matters more than the animation: this project has twice shipped
 * content parked at opacity 0 behind an animation that never ran. See
 * `guardReveal` for what it watches and why a plain timer was worse than
 * useless here.
 */
export function Reveal({
  children,
  dir = "up",
  stagger = 0.08,
  delay = 0,
  selector,
  className,
}: {
  children: React.ReactNode;
  dir?: Dir;
  stagger?: number;
  delay?: number;
  /** Stagger these descendants instead of the wrapper's own children. */
  selector?: string;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Until GSAP arrives the content simply stands where it is, visible. The
    // from-state is only ever applied by the tween that will undo it.
    let undo = () => {};
    let gone = false;
    void loadMotion().then(({ gsap }) => {
      if (gone) return;
      const ctx = gsap.context(() => {
        const targets = selector
          ? el.querySelectorAll(selector)
          : (Array.from(el.children) as Element[]);
        if (!targets.length) return;

        gsap.from(targets, {
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger,
          delay,
          ...FROM[dir],
          scrollTrigger: { trigger: el, start: "top 84%", once: true },
        });
      }, el);

      const release = guardReveal(gsap, el, () =>
        selector ? el.querySelectorAll(selector) : el.children
      );
      undo = () => {
        release();
        ctx.revert();
      };
    });

    return () => {
      gone = true;
      undo();
    };
  }, [dir, stagger, delay, selector]);

  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}

/**
 * Something that leans toward the pointer before you reach it. Used sparingly —
 * on the two or three things the page actually wants you to press.
 *
 * No animation library: the lean follows the pointer on a short ease, and the
 * release settles back on an overshooting curve, which is the spring the eye
 * reads. It is the one piece of motion in the hero, so it was not worth
 * shipping a physics engine with the first screen for it.
 */
export function Magnetic({
  children,
  strength = 0.34,
  className,
}: {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  const lean = (x: number, y: number, settle: boolean) => {
    const el = ref.current;
    if (!el) return;
    el.style.transition = settle
      ? "transform 620ms cubic-bezier(0.34, 1.56, 0.64, 1)"
      : "transform 180ms cubic-bezier(0.16, 1, 0.3, 1)";
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };

  return (
    <span
      ref={ref}
      className={className}
      style={{ display: "inline-block" }}
      onPointerMove={(e) => {
        const el = ref.current;
        if (!el || e.pointerType !== "mouse") return;
        const r = el.getBoundingClientRect();
        lean(
          (e.clientX - (r.left + r.width / 2)) * strength,
          (e.clientY - (r.top + r.height / 2)) * strength,
          false
        );
      }}
      onPointerLeave={() => lean(0, 0, true)}
    >
      {children}
    </span>
  );
}
