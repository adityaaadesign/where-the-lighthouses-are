"use client";

import { SoundToggle, useSound } from "@/components/sound-provider";
import { UtcClock } from "@/components/utc-clock";
import { cn } from "@/lib/utils";

/**
 * The furniture every hero carries, so that comparing five heroes compares
 * five *ideas* rather than five sets of navigation.
 */
export function HeroNav({ className }: { className?: string }) {
  const { cue } = useSound();

  return (
    <nav
      className={cn(
        "absolute inset-x-0 top-0 z-30 flex items-center justify-between px-5 py-6 md:px-10",
        className
      )}
    >
      <span className="eyebrow">Where the lighthouses are</span>
      <div className="glass pill hidden items-center gap-1 p-1.5 md:flex">
        {[
          ["The coast", "#coast"],
          ["Notation", "#notation"],
          ["Colophon", "#colophon"],
        ].map(([label, href]) => (
          <a
            key={href}
            href={href}
            onMouseEnter={() => cue("tick")}
            onClick={() => cue("click")}
            className="pill px-3.5 py-1.5 text-[12px] text-foreground/70 transition-colors hover:bg-white/[0.07] hover:text-foreground"
          >
            {label}
          </a>
        ))}
      </div>
      <UtcClock className="eyebrow tracking-[0.18em]" />
    </nav>
  );
}

/** Bottom-left sound toggle, bottom-right caption. */
export function HeroFooter({ caption }: { caption: string }) {
  return (
    <>
      <div className="absolute bottom-0 left-0 z-30 p-5 md:p-8">
        <SoundToggle />
      </div>
      <div className="absolute right-0 bottom-0 z-30 p-5 text-right md:p-8">
        <p className="eyebrow">{caption}</p>
      </div>
    </>
  );
}

/** The one line of copy every version shares, so the type is comparable. */
export const HERO_EYEBROW = "Fifteen lights · one coast · true speed";
export const HERO_LEAD =
  "A lighthouse is told apart from every other lighthouse by the exact rhythm of its flashes. That rhythm is written down as one line of notation and almost never seen.";
