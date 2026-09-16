"use client";

import { useState } from "react";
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
 * Sound on or off, and what it costs you.
 *
 * Deliberately a real control rather than a speaker glyph: the state is legible
 * from across the room, and the bed can be turned on separately, because a
 * continuous sea is a different commitment from a click when you press a thing.
 */
export function SoundControl({ className }: { className?: string }) {
  const { enabled, ambient, volume, quiet, toggle, setAmbient, setVolume } =
    useAudio();
  const [open, setOpen] = useState(false);

  if (quiet) return null;

  return (
    <div className={cn("relative", className)}>
      <button
        type="button"
        data-sound="off"
        data-cursor={enabled ? "Sound on" : "Sound off"}
        onClick={toggle}
        onPointerEnter={() => setOpen(true)}
        aria-pressed={enabled}
        aria-label={enabled ? "Turn sound off" : "Turn sound on"}
        className={cn(
          "glass pill flex items-center gap-2.5 px-3.5 py-2 font-mono text-[10px] tracking-[0.2em] uppercase transition-colors",
          enabled ? "text-lamp" : "text-muted-foreground hover:text-foreground"
        )}
      >
        <Bars on={enabled} />
        {enabled ? "Sound on" : "Sound off"}
      </button>

      {/* Volume and the bed only matter once something is audible. */}
      {enabled && open && (
        <div
          onPointerLeave={() => setOpen(false)}
          className="glass absolute bottom-[calc(100%+10px)] left-0 w-52 rounded-xl p-3.5"
        >
          <label className="flex flex-col gap-2">
            <span className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
              Volume
              <span className="text-lamp tabular-nums">
                {Math.round(volume * 100)}
              </span>
            </span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              data-sound="off"
              onChange={(e) => setVolume(Number(e.target.value))}
              className="lh-range"
              aria-label="Volume"
            />
          </label>

          <label className="mt-3 flex cursor-pointer items-center justify-between gap-3 text-[length:var(--text-fine)] text-muted-foreground">
            <span>Sea, underneath</span>
            <input
              type="checkbox"
              className="peer sr-only"
              checked={ambient}
              data-sound="off"
              onChange={(e) => setAmbient(e.target.checked)}
            />
            <span className="relative h-[20px] w-[36px] shrink-0 rounded-full border border-border bg-ink-700 transition-colors peer-checked:border-lamp/50 peer-checked:bg-lamp/25 after:absolute after:top-[2px] after:left-[2px] after:h-[14px] after:w-[14px] after:rounded-full after:bg-muted-foreground after:transition-transform peer-checked:after:translate-x-[16px] peer-checked:after:bg-lamp" />
          </label>
        </div>
      )}
    </div>
  );
}
