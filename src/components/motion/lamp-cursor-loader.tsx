"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { whenIdle } from "@/lib/idle";

const LampCursor = dynamic(
  () => import("@/components/motion/lamp-cursor").then((m) => m.LampCursor),
  { ssr: false }
);

/**
 * The lamp cursor, and its spring library, only for a fine pointer that has
 * not asked for less motion — and only once the page is idle. A phone never
 * downloads it; a mouse gets the native cursor for the first second or so.
 */
export function LampCursorWhenIdle() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const want = window.matchMedia(
      "(pointer: fine) and (prefers-reduced-motion: no-preference)"
    );
    if (!want.matches) return;
    return whenIdle(() => setOn(true));
  }, []);
  return on ? <LampCursor /> : null;
}
