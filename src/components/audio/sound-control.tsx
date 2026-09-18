"use client";

import { useState } from "react";
import { useAudio } from "@/components/audio/audio-provider";
import { CATEGORY_LABEL, type Category } from "@/lib/audio/cues";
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

/** One fader. The ticks you hear while dragging it are the detent cue. */
function Fader({
  label,
  value,
  onChange,
  dim,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  dim?: boolean;
}) {
  return (
    <label
      className={cn(
        "grid grid-cols-[4.9rem_1fr_1.7rem] items-center gap-2",
        dim && "opacity-45"
      )}
    >
      <span className="font-mono text-[9px] tracking-[0.14em] whitespace-nowrap text-muted-foreground uppercase">
        {label}
      </span>
      <input
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="lh-range"
        aria-label={label}
      />
      <span className="text-right font-mono text-[9px] text-lamp tabular-nums">
        {Math.round(value * 100)}
      </span>
    </label>
  );
}

/** The six faders, in the order you would reach for them. */
const MIX: Category[] = ["ui", "nav", "scroll", "three", "notify"];

/**
 * Sound on or off, and everything it costs you.
 *
 * Deliberately a real control rather than a speaker glyph: the state is legible
 * from across the room. Behind it is a mixer, because "sound on" is too blunt a
 * question — someone may want the interface to answer them and the sea to stay
 * out of it, and that is a reasonable thing to want.
 */
export function SoundControl({ className }: { className?: string }) {
  const {
    enabled,
    ambient,
    master,
    levels,
    quiet,
    toggle,
    setMaster,
    setLevel,
    setAmbient,
    resetMix,
    unavailable,
  } = useAudio();
  const [open, setOpen] = useState(false);
  const [noBed, setNoBed] = useState(false);

  return (
    <div
      className={cn("relative", className)}
      onPointerLeave={() => setOpen(false)}
    >
      <button
        type="button"
        data-sfx="off"
        data-cursor={enabled ? "Sound on" : "Sound off"}
        onClick={toggle}
        onPointerEnter={() => setOpen(true)}
        aria-pressed={enabled}
        aria-label={enabled ? "Turn sound off" : "Turn sound on"}
        className={cn(
          "glass pill flex items-center gap-2.5 px-3 py-2 font-mono text-[10px] tracking-[0.2em] uppercase transition-colors sm:px-3.5",
          enabled ? "text-lamp" : "text-muted-foreground hover:text-foreground"
        )}
      >
        <Bars on={enabled} />
        {/* On a phone the label is most of the control, and the control is
            fixed over the page — so below sm it is the bars alone, and the
            accessible name carries the rest. */}
        <span className="hidden sm:inline">
          {enabled ? "Sound on" : "Sound off"}
        </span>
      </button>

      {/* The mixer only matters once something is audible. */}
      {enabled && open && (
        <div className="glass absolute bottom-[calc(100%+10px)] left-0 w-60 rounded-xl p-3.5">
          <div className="mb-2.5 flex items-center justify-between gap-3">
            <span className="font-mono text-[9px] tracking-[0.18em] text-muted-foreground uppercase">
              Mix
            </span>
            <button
              type="button"
              onClick={resetMix}
              className="font-mono text-[9px] tracking-[0.14em] text-muted-foreground uppercase transition-colors hover:text-foreground"
            >
              Reset
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <Fader label="Master" value={master} onChange={setMaster} />
            <span aria-hidden className="my-0.5 block h-px bg-white/[0.07]" />
            {MIX.map((c) => (
              <Fader
                key={c}
                label={CATEGORY_LABEL[c]}
                value={levels[c]}
                onChange={(v) => setLevel(c, v)}
                dim={quiet && c === "scroll"}
              />
            ))}
          </div>

          <span aria-hidden className="my-3 block h-px bg-white/[0.07]" />

          <label
            className={cn(
              "flex cursor-pointer items-center justify-between gap-3 text-[length:var(--text-fine)] text-muted-foreground",
              quiet && "opacity-45"
            )}
          >
            <span>Sea, underneath</span>
            <input
              type="checkbox"
              className="peer sr-only"
              checked={ambient}
              disabled={quiet}
              onChange={(e) => {
                setAmbient(e.target.checked);
                // The bed is the one cue with no file committed. If the load
                // fails, say so rather than leaving a switch that looks on.
                if (e.target.checked) {
                  window.setTimeout(
                    () => setNoBed(unavailable().includes("ambient")),
                    900
                  );
                }
              }}
            />
            <span className="relative h-[20px] w-[36px] shrink-0 rounded-full border border-border bg-ink-700 transition-colors peer-checked:border-lamp/50 peer-checked:bg-lamp/25 after:absolute after:top-[2px] after:left-[2px] after:h-[14px] after:w-[14px] after:rounded-full after:bg-muted-foreground after:transition-transform peer-checked:after:translate-x-[16px] peer-checked:after:bg-lamp" />
          </label>

          {ambient && !quiet && (
            <div className="mt-2">
              <Fader
                label={CATEGORY_LABEL.ambient}
                value={levels.ambient}
                onChange={(v) => setLevel("ambient", v)}
                dim={noBed}
              />
            </div>
          )}

          {noBed && (
            <p className="mt-2 text-[length:var(--text-meta)] leading-relaxed text-muted-foreground/70">
              No sea recording installed — see public/audio/README.
            </p>
          )}

          {quiet && (
            <p className="mt-3 text-[length:var(--text-meta)] leading-relaxed text-muted-foreground/70">
              You have asked for reduced motion, so the scroll and the sea stay
              off. Everything that answers a press still sounds.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
