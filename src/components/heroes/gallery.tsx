"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { useSound } from "@/components/sound-provider";
import { HEROES, type HeroEntry } from "@/components/heroes/registry";
import { cn } from "@/lib/utils";

/** The frame each hero is rendered at before being scaled down to fit. */
const FRAMES = {
  desktop: { w: 1440, h: 900, label: "Desktop · 1440" },
  laptop: { w: 1280, h: 800, label: "Laptop · 1280" },
  mobile: { w: 390, h: 844, label: "Mobile · 390" },
} as const;

type FrameKey = keyof typeof FRAMES;

/**
 * Every hero, running live, each rendered at a real viewport size and scaled to
 * fit its panel — so what you compare is the actual desktop composition rather
 * than a squeezed one.
 */
export function HeroGallery() {
  const [frame, setFrame] = useState<FrameKey>("desktop");
  const { cue } = useSound();

  return (
    <div>
      {/* ---- Index, so you can jump straight to one ---------------------- */}
      <div className="sticky top-0 z-30 -mx-5 mb-12 border-y border-border bg-ink-950/85 px-5 py-3 backdrop-blur-xl md:-mx-10 md:px-10">
        <div className="mx-auto flex max-w-[110rem] flex-wrap items-center gap-x-5 gap-y-2">
          <span className="eyebrow shrink-0">Jump to</span>
          {HEROES.map((h) => (
            <a
              key={h.n}
              href={`#hero-${h.n}`}
              onMouseEnter={() => cue("tick")}
              onClick={() => cue("click")}
              className="text-[length:var(--text-fine)] text-muted-foreground transition-colors hover:text-foreground"
            >
              <span className="font-mono text-[length:var(--text-meta)] tracking-[0.18em]">
                {String(h.n).padStart(2, "0")}
              </span>{" "}
              {h.name}
            </a>
          ))}

          <div className="ml-auto flex items-center gap-1">
            {(Object.keys(FRAMES) as FrameKey[]).map((k) => (
              <button
                key={k}
                type="button"
                onMouseEnter={() => cue("tick")}
                onClick={() => {
                  setFrame(k);
                  cue("click");
                }}
                className={cn(
                  "pill px-3 py-1 font-mono text-[length:var(--text-meta)] tracking-[0.16em] uppercase transition-colors",
                  frame === k
                    ? "bg-lamp text-ink-950"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {k}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-20">
        {HEROES.map((h) => (
          <HeroPanel key={h.n} hero={h} frame={frame} />
        ))}
      </div>
    </div>
  );
}

function HeroPanel({ hero, frame }: { hero: HeroEntry; frame: FrameKey }) {
  const { w, h: frameH, label } = FRAMES[frame];
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const { cue } = useSound();

  /* Render the route at a real viewport size, then scale the whole frame down
     to whatever width the panel has. */
  const measure = useCallback(() => {
    const el = box.current;
    if (!el) return;
    setScale(Math.min(el.clientWidth / w, 1));
  }, [w]);

  useEffect(() => {
    measure();
    const el = box.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  return (
    <figure id={`hero-${hero.n}`} className="scroll-mt-24">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <figcaption className="flex items-baseline gap-4">
          <span className="font-mono text-[length:var(--text-title)] leading-none font-light text-muted-foreground/50 tabular-nums">
            {String(hero.n).padStart(2, "0")}
          </span>
          <h2 className="text-[length:var(--text-title)] leading-none font-extralight tracking-[-0.03em]">
            {hero.name}
          </h2>
        </figcaption>

        <div className="flex items-center gap-5">
          <span className="eyebrow">{label}</span>
          <a
            href={`/hero/${hero.n}`}
            target="_blank"
            rel="noreferrer"
            onMouseEnter={() => cue("tick")}
            onClick={() => cue("click")}
            className="eyebrow transition-colors hover:text-foreground"
          >
            Open full page ↗
          </a>
        </div>
      </div>

      <p className="mt-4 max-w-[76ch] text-[length:var(--text-body)] leading-relaxed text-muted-foreground">
        {hero.claim}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {hero.uses.map((u) => (
          <Badge
            key={u}
            variant="outline"
            className="font-mono text-[length:var(--text-meta)] tracking-[0.1em]"
          >
            {u}
          </Badge>
        ))}
      </div>

      {/* The live route, at true size, scaled to fit */}
      <div
        ref={box}
        className="mt-6 overflow-hidden rounded-xl border border-border bg-ink-950"
        style={{ height: frameH * scale }}
      >
        <iframe
          src={`/hero/${hero.n}`}
          title={`${hero.n} · ${hero.name}`}
          scrolling="no"
          style={{
            width: w,
            height: frameH,
            border: 0,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
        />
      </div>
    </figure>
  );
}
