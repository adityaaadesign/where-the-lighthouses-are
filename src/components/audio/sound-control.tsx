"use client";

import { useAudio } from "@/components/audio/audio-provider";
import { cn } from "@/lib/utils";

/** Four bars that stand still when the sound is off and breathe when it is on. */
function Bars({ on }: { on: boolean }) {
  return (
    <span aria-hidden className="flex h-3 items-end gap-[2px]">
      {[0.55, 1, 0.7, 0.85].map((h, i) => (
        <span
          key={i}
          className="w-[2px] rounded-full bg-current transition-all duration-300"
          style={{
            height: on ? `${h * 12}px` : "2px",
            animation: on
              ? `lh-eq 1.${4 + i}s ease-in-out ${i * 0.13}s infinite`
              : undefined,
          }}
        />
      ))}
    </span>
  );
}

/**
 * Sound on or off, and nothing else.
 *
 * Deliberately a real control rather than a speaker glyph: the state is legible
 * from across the room. The mix is set once, by the site — there is no mixer
 * for a visitor to find. The background plays with sound on; the engine
 * handles everything else (a gesture first, reduced motion, fades).
 */
export function SoundControl({ className }: { className?: string }) {
  const { enabled, toggle } = useAudio();

  return (
    <button
      type="button"
      data-sfx="off"
      data-cursor={enabled ? "Sound on" : "Sound off"}
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={enabled ? "Turn sound off" : "Turn sound on"}
      className={cn(
        "glass pill hit flex items-center gap-2.5 px-3 py-2 font-mono text-[length:var(--text-meta)] tracking-[0.2em] uppercase transition-colors sm:px-3.5",
        enabled ? "text-lamp" : "text-muted-foreground hover:text-foreground",
        className
      )}
    >
      <Bars on={enabled} />
      {/* On a phone the label is most of the control, and the control is
          fixed over the page — so below sm it is the bars alone, and the
          accessible name carries the rest. */}
      <span className="hidden sm:inline">{enabled ? "Sound on" : "Sound off"}</span>
    </button>
  );
}
