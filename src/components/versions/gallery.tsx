"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { useSound } from "@/components/sound-provider";
import { VERSIONS } from "@/components/version-nav";

const STRUCTURE: Record<number, { model: string; note: string }> = {
  1: {
    model: "Held frame",
    note: "Nothing moves but the subject. Corner furniture, centred tower, arrow keys walk the coast.",
  },
  2: {
    model: "Direct manipulation",
    note: "The chart is an object: drag it, wheel to close in on it, pick a station off it. Nothing scrolls.",
  },
  3: {
    model: "Autonomous",
    note: "You do not browse it. A sweep turns and each station reports as the beam crosses its bearing.",
  },
  4: {
    model: "Control panel",
    note: "Fifteen throws. The repeater map shows only what you have actually switched on.",
  },
  5: {
    model: "Scroll as motion",
    note: "Scrolling sails a vessel. The chart pans so the next light drifts into a fixed reticle.",
  },
  6: {
    model: "Pure data",
    note: "No map, no seascape. Fifteen rhythms to one scale, in a table you can re-order.",
  },
};

/**
 * Live panels rather than screenshots: each version runs in an iframe, so what
 * you review is the real page including its motion.
 */
export function VersionGallery() {
  const [loaded, setLoaded] = useState<Set<number>>(new Set([1, 2]));
  const { cue } = useSound();

  return (
    <div className="grid gap-8 lg:grid-cols-2 2xl:grid-cols-3">
      {VERSIONS.map((v) => {
        const s = STRUCTURE[v.n];
        const isLoaded = loaded.has(v.n);
        return (
          <section key={v.href} className="flex flex-col">
            <div className="flex items-baseline justify-between gap-4">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                  {String(v.n).padStart(2, "0")}
                </span>
                <h2 className="text-[19px] font-light tracking-tight">
                  {v.name}
                </h2>
              </div>
              <Badge
                variant="outline"
                className="shrink-0 border-white/12 bg-white/[0.02] px-2.5 font-mono text-[10px] font-normal"
              >
                {s.model}
              </Badge>
            </div>

            <p className="mt-2.5 max-w-[46ch] text-[13px] leading-relaxed text-muted-foreground">
              {s.note}
            </p>

            <div className="relative mt-4 aspect-[16/10] overflow-hidden rounded-xl border border-white/[0.09] bg-[#05080D]">
              {isLoaded ? (
                <iframe
                  src={v.href}
                  title={v.name}
                  loading="lazy"
                  className="h-[200%] w-[200%] origin-top-left scale-50 border-0"
                />
              ) : (
                <button
                  onClick={() => {
                    setLoaded((prev) => new Set(prev).add(v.n));
                    cue("click");
                  }}
                  className="flex h-full w-full items-center justify-center font-mono text-[11px] tracking-[0.18em] text-muted-foreground uppercase transition-colors hover:bg-white/[0.03] hover:text-foreground"
                >
                  Load preview ↻
                </button>
              )}

              {/* The panel is a preview; interaction happens full-screen. */}
              <a
                href={v.href}
                onMouseEnter={() => cue("tick")}
                onClick={() => cue("click")}
                className="absolute inset-0 flex items-end justify-end bg-gradient-to-t from-black/70 via-transparent to-transparent p-4 opacity-0 transition-opacity hover:opacity-100"
              >
                <span className="rounded-full bg-primary px-4 py-2 font-mono text-[11px] text-primary-foreground">
                  Open full screen →
                </span>
              </a>
            </div>
          </section>
        );
      })}
    </div>
  );
}
