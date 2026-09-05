"use client";

import { useCallback, useEffect, useState } from "react";
import ClickSpark from "@/components/reactbits/ClickSpark";
import Magnet from "@/components/reactbits/Magnet";
import { HeroAnnotations } from "@/components/hero-annotations";
import { LighthouseIllustration } from "@/components/lighthouse-illustration";
import { SeaCanvas } from "@/components/sea-canvas";
import { SoundToggle, useSound } from "@/components/sound-provider";
import { UtcClock } from "@/components/utc-clock";
import { LIGHTHOUSES, describeCharacteristic } from "@/lib/lighthouses";
import { phaseOf, parseCharacteristic } from "@/lib/lights";

/**
 * Version 1 — The Beacon.
 * One tower, held still and centred, the way the reference holds its igloo.
 * Everything else is pushed to the corners. The only navigation is stepping
 * along the coast, so the frame never changes; only the subject does.
 */
export function Beacon() {
  const [i, setI] = useState(6);
  const { cue } = useSound();
  const l = LIGHTHOUSES[i];
  const c = parseCharacteristic(l.characteristic);

  const step = useCallback(
    (d: number) => {
      setI((prev) => (prev + d + LIGHTHOUSES.length) % LIGHTHOUSES.length);
      cue("select", 0.8 + ((i * 7) % 10) / 14);
    },
    [cue, i]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step]);

  return (
    <ClickSpark sparkColor="#FFE7B0" sparkCount={10} sparkRadius={22} duration={520}>
      <section className="relative h-svh min-h-[680px] w-full overflow-hidden">
        <SeaCanvas className="absolute inset-0" lamps={false} />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-52 bg-gradient-to-b from-black/80 to-transparent" />

        {/* Subject */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            key={l.id}
            className="lh-in relative h-[62vh] max-h-[580px] min-h-[360px] w-[min(52vw,360px)]"
            style={{ animationDuration: "900ms" }}
          >
            <LighthouseIllustration
              lighthouse={l}
              phase={phaseOf(i, c.period)}
            />
            <HeroAnnotations lighthouse={l} className="absolute inset-0" />
          </div>
        </div>

        {/* Wordmark */}
        <div className="absolute top-0 left-0 z-20 p-5 md:p-8">
          <h1 className="text-[clamp(1.6rem,3.4vw,2.6rem)] leading-[0.94] font-extralight tracking-[-0.04em]">
            LIGHT
            <br />
            HOUSES
          </h1>
          <p className="mt-3 font-mono text-[10px] leading-relaxed tracking-[0.14em] text-muted-foreground">
            {"// Fifteen stations"}
            <br />
            Indian coast, west to east
          </p>
        </div>

        {/* Manifesto */}
        <div className="absolute top-0 right-0 z-20 max-w-[24ch] p-5 text-right md:p-8">
          <p className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
            {"////// Manifesto"}
          </p>
          <p className="mt-3 font-mono text-[10px] leading-relaxed tracking-[0.06em] text-foreground/85">
            A lighthouse is told apart from every other lighthouse by the rhythm
            of its flashes. Here it is, at true speed.
          </p>
        </div>

        {/* The subject's name, low and centred */}
        <div className="absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-4 pb-24">
          <p className="font-mono text-[10px] tracking-[0.24em] text-muted-foreground uppercase">
            {String(i + 1).padStart(2, "0")} · {l.state}
          </p>
          <h2 className="text-[clamp(1.8rem,5vw,3.4rem)] leading-none font-extralight tracking-[-0.03em]">
            {l.name}
          </h2>
          <p className="max-w-[46ch] px-6 text-center text-[13px] leading-relaxed text-muted-foreground">
            {describeCharacteristic(l.characteristic)}
          </p>

          <div className="mt-2 flex items-center gap-3">
            <Magnet padding={70} magnetStrength={5}>
              <button
                onClick={() => step(-1)}
                onMouseEnter={() => cue("tick")}
                className="size-9 rounded-full border border-white/15 font-mono text-[13px] text-foreground/70 transition-colors hover:bg-white/10 hover:text-foreground"
                aria-label="Previous light"
              >
                ←
              </button>
            </Magnet>
            <span className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground">
              {l.coast.toUpperCase()} COAST
            </span>
            <Magnet padding={70} magnetStrength={5}>
              <button
                onClick={() => step(1)}
                onMouseEnter={() => cue("tick")}
                className="size-9 rounded-full border border-white/15 font-mono text-[13px] text-foreground/70 transition-colors hover:bg-white/10 hover:text-foreground"
                aria-label="Next light"
              >
                →
              </button>
            </Magnet>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 z-20 p-5 md:p-8">
          <SoundToggle />
        </div>
        <div className="absolute right-0 bottom-0 z-20 p-5 text-right md:p-8">
          <UtcClock className="block font-mono text-[10px] tracking-[0.18em] text-muted-foreground" />
          <p className="mt-1 font-mono text-[9px] tracking-[0.18em] text-muted-foreground/60 uppercase">
            ← → to walk the coast
          </p>
        </div>
      </section>
    </ClickSpark>
  );
}
