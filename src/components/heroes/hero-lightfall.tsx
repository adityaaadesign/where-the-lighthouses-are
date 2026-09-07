"use client";

import LightRays from "@/components/reactbits/LightRays";
import ShinyText from "@/components/reactbits/ShinyText";
import { PressDepth } from "@/components/interior/press-depth";
import { HERO_EYEBROW, HERO_LEAD, HeroFooter, HeroNav } from "@/components/heroes/chrome";
import { useSound } from "@/components/sound-provider";
import { LIGHTHOUSES } from "@/lib/lighthouses";

/**
 * 1 · Lightfall — you are at the foot of the tower, looking up.
 *
 * The whole screen is the beam itself: volumetric rays pouring down from a lamp
 * just out of frame. Atmosphere first; the data waits until you scroll.
 */
export function HeroLightfall() {
  const { cue } = useSound();

  return (
    <section className="relative h-svh min-h-[640px] overflow-hidden">
      {/* Ground: a night sea under a lit sky */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 80% at 50% 0%, #123449 0%, #0a1a28 38%, var(--ink-900) 70%, var(--ink-950) 100%)",
        }}
      />

      {/* The beam */}
      <div className="absolute inset-0">
        <LightRays
          raysOrigin="top-center"
          raysColor="#ffd68a"
          raysSpeed={0.7}
          lightSpread={0.72}
          rayLength={2.4}
          pulsating
          fadeDistance={1.5}
          saturation={0.85}
          followMouse
          mouseInfluence={0.06}
          noiseAmount={0.08}
          distortion={0.03}
          className="opacity-90"
        />
      </div>

      {/* Sea, catching the bottom of it */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[38%]"
        style={{
          background:
            "linear-gradient(to bottom, transparent, rgba(9,22,36,0.85) 42%, var(--ink-950))",
        }}
      />
      <div
        className="lh-drift pointer-events-none absolute inset-x-0 bottom-[30%] h-px"
        style={{
          background:
            "linear-gradient(to right, transparent, rgba(255,214,138,0.35), rgba(111,211,232,0.28), transparent)",
        }}
      />

      <HeroNav />

      {/* Type */}
      <div className="relative z-20 flex h-full flex-col items-center justify-center px-6 text-center">
        <ShinyText
          text={HERO_EYEBROW}
          speed={6}
          className="eyebrow"
        />

        <h1 className="mt-7 max-w-[14ch] text-[length:var(--text-hero)] leading-[1.04] font-extralight tracking-[-0.04em]">
          <span className="block">Where the</span>
          <span className="block">
            <em className="beacon-glow font-serif text-[1.1em] italic">
              lighthouses
            </em>{" "}
            are
          </span>
        </h1>

        <p className="mt-8 max-w-[48ch] text-[length:var(--text-body)] leading-relaxed text-muted-foreground">
          {HERO_LEAD}
        </p>

        <PressDepth
          className="glass pill mt-10 px-6 py-3 text-[13px] tracking-[0.14em] text-foreground/90 uppercase transition-colors hover:text-foreground"
          depth={3}
          tilt={4}
          onClick={() => {
            cue("click");
            document.querySelector("#coast")?.scrollIntoView({ behavior: "smooth" });
          }}
          aria-label="Scroll to the coast"
        >
          Make landfall ↓
        </PressDepth>
      </div>

      <HeroFooter caption={`${LIGHTHOUSES.length} stations · Gujarat to Bengal`} />
    </section>
  );
}
