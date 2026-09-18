"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, useMotionValue, useSpring } from "motion/react";
import { guardReveal } from "@/components/motion/rescue";

type Dir = "up" | "left" | "right" | "scale";

const FROM: Record<Dir, gsap.TweenVars> = {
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

    gsap.registerPlugin(ScrollTrigger);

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

    const release = guardReveal(el, () =>
      selector ? el.querySelectorAll(selector) : el.children
    );

    return () => {
      release();
      ctx.revert();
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
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 18, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 260, damping: 18, mass: 0.5 });

  return (
    <motion.span
      ref={ref}
      className={className}
      style={{ x: sx, y: sy, display: "inline-block" }}
      onPointerMove={(e) => {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.span>
  );
}
