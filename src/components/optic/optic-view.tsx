"use client";

import { useEffect, useRef, useState } from "react";
import { CoastMap, StationCard } from "@/components/optic/coast-map";
import { Colophon } from "@/components/optic/colophon";
import { CoastlightHero } from "@/components/optic/coastlight-hero";
import { Reveal } from "@/components/motion/reveal";
import { SoundControl } from "@/components/audio/sound-control";
import { NightWatch } from "@/components/optic/night-watch";
import { OpticStage } from "@/components/optic/optic-stage";
import {
  charOf,
  DEFAULT_STATION,
  DEFAULTS,
  HEX,
  stateFromStation,
  type OpticState,
} from "@/components/optic/state";
import { describeCharacteristic, LIGHTHOUSES } from "@/lib/lighthouses";
import { notationOf } from "@/lib/lights";
import { TERMS, type TermKey } from "@/lib/terms";
import { cn } from "@/lib/utils";

/** Each field of the notation, and the word that explains it. */
function chips(
  s: OpticState,
): Array<{ text: string; role: string; k: TermKey }> {
  const c = charOf(s);
  const out: Array<{ text: string; role: string; k: TermKey }> = [
    {
      text: c.kind,
      role: "what kind",
      k: (
        { Fl: "flashing", Oc: "occulting", Iso: "isophase", VQ: "vq" } as const
      )[c.kind],
    },
  ];
  if (c.groups.length)
    out.push({
      text: `(${c.groups.join("+")})`,
      role: "how many",
      k: c.groups.length > 1 ? "composite" : "group",
    });
  out.push({ text: c.colours[0], role: "what colour", k: "colour" });
  out.push({ text: `${c.period}s`, role: "how often", k: "period" });
  return out;
}

export function OpticView() {
  const [s, setS] = useState<OpticState>(DEFAULTS);
  const [open, setOpen] = useState<TermKey | null>(null);

  const dock = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = dock.current;
    const foot = document.getElementById("colophon");
    if (!el || !foot) return;
    const io = new IntersectionObserver((entries) => {
      const hit = entries[0]?.isIntersecting ?? false;
      el.style.opacity = hit ? "0" : "1";
      el.style.pointerEvents = hit ? "none" : "";
    });
    io.observe(foot);
    return () => io.disconnect();
  }, []);

  const char = charOf(s);
  const notation = notationOf(char);
  const tint = s.colour === "W" ? s.tint : HEX[s.colour];
  const station =
    LIGHTHOUSES.find((l) => l.id === s.preset) ??
    LIGHTHOUSES.find((l) => l.id === DEFAULT_STATION)!;

  return (
    <main className="flex-1">
      {/* Full bleed: the hero owns the window, not a column inside it. */}
      <CoastlightHero />

      {/* Fixed, until the colophon arrives underneath it. That footer is the
          one dense block of text on the page and a floating control parked on
          top of it was simply covering words; below, the colophon carries its
          own copy of the control in the flow. */}
      <div
        ref={dock}
        className="fixed bottom-5 left-5 z-50 transition-opacity duration-300 md:bottom-7 md:left-7"
      >
        <SoundControl />
      </div>

      <div className="mx-auto max-w-[82rem] px-5 md:px-9">
        {/* ---- the coast --------------------------------------------------- */}
        <section id="coast" className="scroll-mt-6 py-16">
          <Reveal className="mb-10" dir="up">
            <div>
              <h2
                className="mt-2 font-bold"
                style={{
                  fontSize: "clamp(30px,4vw,48px)",
                  lineHeight: 1.02,
                  letterSpacing: "-0.03em",
                }}
              >
                Fifteen,{" "}
                {/* Emphasis by light, not by italic. The glow was already
                    carrying it; the italic was decoration on top. */}
                <em className="beacon-glow not-italic">blinking their own</em>
              </h2>
              <p
                className="mt-4 text-[length:var(--text-body)] text-muted-foreground"
                style={{ maxWidth: "48ch" }}
              >
                Every name on the map is a button. Press one and the record
                beside it becomes that station.
              </p>
            </div>
          </Reveal>

          <Reveal
            className="grid gap-5 md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] md:items-start"
            dir="up"
            stagger={0.14}
          >
            <CoastMap
              selected={station.id}
              onSelect={(id) => setS(stateFromStation(id))}
              showRange={s.showRange}
              showNames={s.showNames}
            />
            <StationCard l={station} tint={tint} />
          </Reveal>
        </section>

        {/* ---- decoder ----------------------------------------------------- */}
        <section id="decoder" className="scroll-mt-6 py-16">
          <div className="mb-8 text-center">
            <h2
              className="mx-auto font-bold"
              style={{
                fontSize: "clamp(28px,3.6vw,46px)",
                lineHeight: 1.05,
                letterSpacing: "-0.03em",
                maxWidth: "20ch",
              }}
            >
              {/* Explicit: the heading is bold now, and Plex Mono is only
                  loaded at 300/400/500 — inheriting 700 would have asked for a
                  weight that does not exist, and synthesis is off. */}
              <span className="font-mono font-normal" style={{ color: tint }}>
                {notation}
              </span>{" "}
              <span className="font-light text-muted-foreground">
                — what does that even mean?
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            {chips(s).map((chip) => (
              <button
                key={chip.role}
                type="button"
                data-cursor="Pull it apart"
                /* Pulling a piece out and putting it back are different
                   gestures, so they are different sounds. */
                data-sfx-press={open === chip.k ? "collapse" : "expand"}
                aria-expanded={open === chip.k}
                onClick={() => setOpen(chip.k === open ? null : chip.k)}
                className={cn(
                  "group rounded-2xl border px-6 py-4 text-center transition-all hover:-translate-y-1",
                  open === chip.k
                    ? "border-lamp/60 bg-lamp/[0.12]"
                    : "border-border bg-ink-850 hover:border-lamp/50 hover:bg-lamp/[0.08]",
                )}
              >
                <span
                  className="block font-mono font-light"
                  style={{ fontSize: "clamp(26px,3.4vw,40px)", lineHeight: 1 }}
                >
                  {chip.text}
                </span>
                <span className="mt-2 block font-mono text-[10px] tracking-[0.18em] text-muted-foreground/80 uppercase">
                  {chip.role}
                </span>
              </button>
            ))}
          </div>

          <div className="mx-auto mt-8 max-w-[62ch] text-center">
            {open ? (
              <p
                className="italic"
                style={{ fontSize: "clamp(17px,1.7vw,23px)", lineHeight: 1.45 }}
              >
                <span className="not-italic" style={{ color: tint }}>
                  {TERMS[open].title}.
                </span>{" "}
                {TERMS[open].body}
              </p>
            ) : (
              <p
                className="text-foreground/85 italic"
                style={{ fontSize: "clamp(17px,1.7vw,23px)", lineHeight: 1.45 }}
              >
                {describeCharacteristic(notation)}
              </p>
            )}
            <p className="mt-4 text-[length:var(--text-meta)] tracking-[0.18em] text-muted-foreground/60 uppercase">
              {open
                ? "Press it again to hear the whole thing"
                : "Press a piece to pull it apart"}
            </p>
          </div>
        </section>

        {/* ---- the instrument ---------------------------------------------- */}
        <div className="pt-2">
          <OpticStage
            char={char}
            tint={tint}
            spread={s.spread}
            rings={s.rings}
            lampSize={s.lampSize}
            glow={s.glow}
            opticSize={s.opticSize}
            beamStrength={s.beamStrength}
            reverse={s.reverse}
            showBeams={s.showBeams}
            showTicks={s.showTicks}
          />
        </div>

        {/* ---- night watch -------------------------------------------------- */}
        <section id="watch" className="scroll-mt-6 pt-16 pb-20">
          <NightWatch />
        </section>
      </div>

      {/* Full width, like the hero — the page opens and closes on the sea. */}
      <Colophon />
    </main>
  );
}
