"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Rig = {
  ctx: AudioContext;
  gain: GainNode;
  source: AudioBufferSourceNode;
  lfo: OscillatorNode;
};

/**
 * Surf and wind, synthesised rather than sampled — filtered noise with a slow
 * swell on the cutoff. Off by default; browsers require a gesture anyway.
 */
export function SoundToggle({ className }: { className?: string }) {
  const rig = useRef<Rig | null>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    return () => {
      const r = rig.current;
      if (r) {
        try {
          r.lfo.stop();
          r.source.stop();
          void r.ctx.close();
        } catch {
          /* already torn down */
        }
        rig.current = null;
      }
    };
  }, []);

  function start() {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new Ctor();

    // Four seconds of noise, looped.
    const frames = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < frames; i++) {
      const white = Math.random() * 2 - 1;
      // Lean the spectrum downward so it reads as water, not static.
      last = 0.97 * last + 0.03 * white;
      data[i] = last * 5.5;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 420;
    filter.Q.value = 0.6;

    // The swell: cutoff drifting up and down over about twelve seconds.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.085;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 230;
    lfo.connect(lfoGain).connect(filter.frequency);

    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.gain.linearRampToValueAtTime(0.22, ctx.currentTime + 2.2);

    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start();
    lfo.start();

    rig.current = { ctx, gain, source, lfo };
  }

  function stop() {
    const r = rig.current;
    if (!r) return;
    r.gain.gain.cancelScheduledValues(r.ctx.currentTime);
    r.gain.gain.setValueAtTime(r.gain.gain.value, r.ctx.currentTime);
    r.gain.gain.linearRampToValueAtTime(0, r.ctx.currentTime + 0.6);
    window.setTimeout(() => {
      try {
        r.lfo.stop();
        r.source.stop();
        void r.ctx.close();
      } catch {
        /* already closed */
      }
    }, 700);
    rig.current = null;
  }

  function toggle() {
    if (on) stop();
    else start();
    setOn(!on);
  }

  return (
    <button
      onClick={toggle}
      aria-pressed={on}
      className={cn(
        "group/sound flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase transition-colors hover:text-foreground",
        className
      )}
    >
      <span className="relative flex size-3 items-center justify-center">
        <span
          className={cn(
            "block h-2 w-px origin-bottom bg-current transition-all duration-300",
            on ? "h-2.5" : "h-1"
          )}
        />
        <span
          className={cn(
            "absolute left-1 block w-px bg-current transition-all duration-300",
            on ? "h-3" : "h-1.5"
          )}
        />
        <span
          className={cn(
            "absolute left-2 block w-px bg-current transition-all duration-300",
            on ? "h-1.5" : "h-1"
          )}
        />
      </span>
      Sound: {on ? "On" : "Off"}
    </button>
  );
}
