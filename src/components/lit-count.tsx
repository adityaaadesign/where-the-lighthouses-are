"use client";

import { useEffect, useState } from "react";
import {
  LIGHTS,
  buildSegments,
  intensityAt,
  parseCharacteristic,
  phaseOf,
} from "@/lib/lights";
import { cn } from "@/lib/utils";

const PREPARED = LIGHTS.map((l, i) => {
  const c = parseCharacteristic(l.characteristic);
  return { segs: buildSegments(c), period: c.period, phase: phaseOf(i, c.period) };
});

/** How many of the twelve are showing light at this exact moment. */
export function LitCount({ className }: { className?: string }) {
  const [lit, setLit] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => {
      const t = Date.now() / 1000;
      setLit(
        PREPARED.filter((p) => intensityAt(p.segs, p.period, t + p.phase) > 0.5)
          .length
      );
    };
    tick();
    const id = window.setInterval(tick, 140);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span className={cn("tabular-nums", className)}>
      {lit ?? "–"} of {LIGHTS.length} lit
    </span>
  );
}
