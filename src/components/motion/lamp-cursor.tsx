"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

/**
 * The cursor is a lamp.
 *
 * On a site about lights, the pointer had no business being an arrow. A hard
 * warm core sits exactly under the pointer; a much softer halo chases it on a
 * spring, so quick movement smears the light the way a real one would. Over
 * anything you can press it opens up and says what it is.
 *
 * Touch and coarse pointers never see it, and neither does anyone who has
 * asked for less motion.
 */
export function LampCursor() {
  const [hot, setHot] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const [down, setDown] = useState(false);

  const x = useMotionValue(-200);
  const y = useMotionValue(-200);

  // Two different weights of follow: the core is exact, the halo lags.
  const coreX = useSpring(x, { stiffness: 1400, damping: 70, mass: 0.32 });
  const coreY = useSpring(y, { stiffness: 1400, damping: 70, mass: 0.32 });
  const haloX = useSpring(x, { stiffness: 140, damping: 18, mass: 0.9 });
  const haloY = useSpring(y, { stiffness: 140, damping: 18, mass: 0.9 });

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || calm.matches) return;

    // Whether the lamp is shown at all is a CSS decision — see .lamp-pointer in
    // globals.css. Keeping it out of React state avoids setting state from an
    // effect body, which this project lints as an error.
    document.documentElement.classList.add("lamp-cursor");

    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const el = (e.target as Element | null)?.closest?.(
        "a, button, [role='button'], input, select, [data-cursor]"
      );
      setHot(Boolean(el));
      setLabel(el?.getAttribute("data-cursor") ?? null);
    };
    const leave = () => {
      x.set(-200);
      y.set(-200);
      setHot(false);
      setLabel(null);
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", () => setDown(true));
    window.addEventListener("pointerup", () => setDown(false));
    document.addEventListener("pointerleave", leave);

    return () => {
      document.documentElement.classList.remove("lamp-cursor");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, [x, y]);

  return (
    <>
      {/* the halo, trailing */}
      <motion.div
        aria-hidden
        className="lamp-pointer"
        style={{
          position: "fixed",
          left: 0,
          top: 0,
          x: haloX,
          y: haloY,
          zIndex: 9998,
          pointerEvents: "none",
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{
          width: hot ? 190 : 120,
          height: hot ? 190 : 120,
          opacity: hot ? 0.5 : 0.3,
        }}
        transition={{ type: "spring", stiffness: 260, damping: 26 }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: "50%",
            background:
              "radial-gradient(closest-side, rgba(255,214,138,.34), rgba(255,214,138,.09) 52%, transparent 72%)",
          }}
        />
      </motion.div>

      {/* the lamp itself */}
      <motion.div
        aria-hidden
        className="lamp-pointer"
        style={{
          position: "fixed",
          left: 0,
          top: 0,
          x: coreX,
          y: coreY,
          zIndex: 9999,
          pointerEvents: "none",
          translateX: "-50%",
          translateY: "-50%",
          display: "grid",
          placeItems: "center",
        }}
        animate={{ scale: down ? 0.72 : 1 }}
        transition={{ type: "spring", stiffness: 520, damping: 24 }}
      >
        <motion.div
          animate={{
            width: hot ? 46 : 9,
            height: hot ? 46 : 9,
            backgroundColor: hot ? "rgba(255,214,138,0.14)" : "#ffd68a",
            borderWidth: hot ? 1 : 0,
          }}
          transition={{ type: "spring", stiffness: 340, damping: 26 }}
          style={{
            borderRadius: "50%",
            borderStyle: "solid",
            borderColor: "rgba(255,214,138,.75)",
            boxShadow: "0 0 14px rgba(255,214,138,.9), 0 0 38px rgba(255,214,138,.45)",
          }}
        />
        {label && (
          <motion.span
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              position: "absolute",
              top: 34,
              whiteSpace: "nowrap",
              fontFamily: "var(--font-mono)",
              fontSize: 10,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#ffd68a",
            }}
          >
            {label}
          </motion.span>
        )}
      </motion.div>
    </>
  );
}
