"use client";

import DecryptedText from "@/components/reactbits/DecryptedText";
import { LogoMarquee } from "@/components/interior/logo-marquee";
import { LightPip } from "@/components/light-pip";
import { Separator } from "@/components/ui/separator";
import { HERO_EYEBROW, HERO_LEAD, HeroFooter, HeroNav } from "@/components/heroes/chrome";
import { useSound } from "@/components/sound-provider";
import { LIGHTHOUSES } from "@/lib/lighthouses";
import { parseCharacteristic, phaseOf } from "@/lib/lights";

/**
 * 3 · The Index — no picture at all.
 *
 * The argument is that the list *is* the subject: fifteen names, fifteen
 * rhythms, running past at their real periods. The only motion is the light.
 */
export function HeroIndex() {
  const { cue } = useSound();

  const items = LIGHTHOUSES.map((l, i) => {
    const c = parseCharacteristic(l.characteristic);
    return {
      id: l.id,
      label: `${l.name} · ${l.characteristic}`,
      mark: (
        <LightPip
          notation={l.characteristic}
          phase={phaseOf(i, c.period)}
          size={8}
        />
      ),
    };
  });

  return (
    <section className="relative flex h-svh min-h-[640px] flex-col overflow-hidden bg-ink-950">
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, var(--ink-900) 0%, var(--ink-950) 60%)",
        }}
      />
      {/* One faint sweep, so the page is not inert */}
      <div
        className="lh-drift pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            "radial-gradient(60% 40% at 18% 26%, rgba(255,214,138,0.10), transparent 70%), radial-gradient(50% 34% at 84% 70%, rgba(111,211,232,0.09), transparent 70%)",
        }}
      />

      <HeroNav />

      <div className="relative z-20 flex flex-1 flex-col justify-center px-5 md:px-10">
        <div className="mx-auto w-full max-w-6xl">
          <p className="eyebrow">{HERO_EYEBROW}</p>

          <h1 className="mt-8 text-[length:var(--text-hero)] leading-[0.94] font-extralight tracking-[-0.045em]">
            <span className="block">Where the</span>
            <span className="block">
              <DecryptedText
                text="lighthouses"
                animateOn="view"
                sequential
                revealDirection="start"
                speed={38}
                maxIterations={14}
                useOriginalCharsOnly={false}
                characters="FlOcIsVQWRG0123456789s()"
                parentClassName="beacon-glow font-serif text-[1.1em] italic"
                className="beacon-glow"
                encryptedClassName="text-muted-foreground/60"
              />{" "}
              are
            </span>
          </h1>

          <div className="mt-10 grid gap-8 md:grid-cols-[1fr_auto] md:items-end md:gap-16">
            <p className="max-w-[52ch] text-[length:var(--text-lead)] leading-relaxed text-muted-foreground">
              {HERO_LEAD}
            </p>
            <a
              href="#coast"
              onMouseEnter={() => cue("tick")}
              onClick={() => cue("click")}
              className="eyebrow shrink-0 transition-colors hover:text-foreground"
            >
              Sail the coast ↓
            </a>
          </div>
        </div>
      </div>

      {/* ---- The fifteen, running ----------------------------------------- */}
      <div className="relative z-20 pb-24">
        <Separator className="bg-white/[0.07]" />
        <LogoMarquee
          items={items}
          label="The fifteen stations, each blinking its own characteristic"
          speed={26}
          gap={56}
          className="py-6 text-[length:var(--text-fine)] text-muted-foreground"
        />
        <Separator className="bg-white/[0.07]" />
      </div>

      <HeroFooter caption="An index, not a picture" />
    </section>
  );
}
