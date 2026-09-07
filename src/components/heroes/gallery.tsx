"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { useSound } from "@/components/sound-provider";
import { HEROES } from "@/components/heroes/registry";
import { cn } from "@/lib/utils";

/**
 * The five heroes, running live and side by side. Each panel is the real route
 * in an iframe, so what you are judging is the actual page, not a picture.
 */
export function HeroGallery() {
  const [wide, setWide] = useState<number | null>(null);
  const { cue } = useSound();

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      {HEROES.map((h) => (
        <figure
          key={h.n}
          className={cn(
            "group flex flex-col",
            wide === h.n && "lg:col-span-2"
          )}
        >
          <div className="flex items-baseline justify-between gap-4">
            <figcaption className="flex items-baseline gap-3">
              <span className="font-mono text-[length:var(--text-meta)] tracking-[0.2em] text-muted-foreground">
                {String(h.n).padStart(2, "0")}
              </span>
              <h2 className="text-[length:var(--text-title)] leading-none font-extralight tracking-[-0.03em]">
                {h.name}
              </h2>
            </figcaption>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onMouseEnter={() => cue("tick")}
                onClick={() => {
                  cue("click");
                  setWide((w) => (w === h.n ? null : h.n));
                }}
                className="eyebrow transition-colors hover:text-foreground"
              >
                {wide === h.n ? "Shrink" : "Widen"}
              </button>
              <a
                href={`/hero/${h.n}`}
                target="_blank"
                rel="noreferrer"
                onMouseEnter={() => cue("tick")}
                onClick={() => cue("click")}
                className="eyebrow transition-colors hover:text-foreground"
              >
                Open ↗
              </a>
            </div>
          </div>

          <p className="mt-3 max-w-[64ch] text-[length:var(--text-fine)] leading-relaxed text-muted-foreground">
            {h.claim}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {h.uses.map((u) => (
              <Badge
                key={u}
                variant="outline"
                className="font-mono text-[length:var(--text-meta)] tracking-[0.1em]"
              >
                {u}
              </Badge>
            ))}
          </div>

          {/* The real route, running */}
          <div className="mt-5 overflow-hidden rounded-xl border border-border bg-ink-950">
            <iframe
              src={`/hero/${h.n}`}
              title={`Hero ${h.n} — ${h.name}`}
              loading="lazy"
              className={cn(
                "w-full border-0",
                wide === h.n ? "h-[78svh]" : "h-[58svh] min-h-[420px]"
              )}
            />
          </div>
        </figure>
      ))}
    </div>
  );
}
