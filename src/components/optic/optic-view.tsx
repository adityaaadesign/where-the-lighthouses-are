"use client";

import { useState } from "react";
import { ControlPanel } from "@/components/optic/control-panel";
import { CoastMap, StationCard } from "@/components/optic/coast-map";
import { NightWatch } from "@/components/optic/night-watch";
import { OpticStage } from "@/components/optic/optic-stage";
import { Term } from "@/components/optic/term";
import {
  charOf,
  DEFAULT_STATION,
  DEFAULTS,
  HEX,
  stateFromStation,
  type OpticState,
} from "@/components/optic/state";
import { LIGHTHOUSES } from "@/lib/lighthouses";
import { notationOf } from "@/lib/lights";
import { TERMS, TERM_KEYS, type TermKey } from "@/lib/terms";
import { cn } from "@/lib/utils";

/** Which piece of the notation a decoder chip explains. */
function decoderChips(s: OpticState): Array<{ text: string; role: string; k: TermKey }> {
  const c = charOf(s);
  const chips: Array<{ text: string; role: string; k: TermKey }> = [
    {
      text: c.kind,
      role: "kind",
      k: ({ Fl: "flashing", Oc: "occulting", Iso: "isophase", VQ: "vq" } as const)[c.kind],
    },
  ];
  if (c.groups.length)
    chips.push({
      text: `(${c.groups.join("+")})`,
      role: "group",
      k: c.groups.length > 1 ? "composite" : "group",
    });
  chips.push({ text: c.colours[0], role: "colour", k: "colour" });
  chips.push({ text: `${c.period}s`, role: "period", k: "period" });
  return chips;
}

/**
 * The Optic.
 *
 * `tune` is the only difference between what a visitor sees and what the
 * author sees: it adds the knobs. Everything else — the lens, the coast, the
 * decoder, the glossary, the game — is identical, so tuning here is tuning the
 * real page rather than a preview of it.
 */
export function OpticView({ tune = false }: { tune?: boolean }) {
  const [s, setS] = useState<OpticState>(DEFAULTS);
  const [openTerm, setOpenTerm] = useState<TermKey | null>(null);

  const set = (patch: Partial<OpticState>) =>
    setS((prev) => {
      const next = { ...prev, ...patch };
      // Turning a character knob means this is no longer a listed station.
      const characterKeys: Array<keyof OpticState> = [
        "kind",
        "g1",
        "g2",
        "comp",
        "period",
        "colour",
      ];
      if (characterKeys.some((k) => k in patch)) next.preset = "custom";
      if ("preset" in patch && patch.preset && patch.preset !== "custom") {
        return stateFromStation(patch.preset);
      }
      if (next.kind === "VQ" && next.comp) next.comp = false;
      return next;
    });

  const selectStation = (id: string) => setS(stateFromStation(id));

  const char = charOf(s);
  const notation = notationOf(char);
  const tint = s.colour === "W" ? s.tint : HEX[s.colour];
  const station =
    LIGHTHOUSES.find((l) => l.id === s.preset) ??
    LIGHTHOUSES.find((l) => l.id === DEFAULT_STATION)!;

  return (
    <main className="flex-1">
      <div className="mx-auto max-w-[82rem] px-5 md:px-9">
        <header className="flex flex-wrap items-baseline justify-between gap-5 border-b border-white/[0.07] pt-6 pb-7">
          <div>
            <p className="eyebrow">Fifteen lights · one coast · true speed</p>
            <h1 className="mt-2 text-[clamp(28px,4.4vw,52px)] leading-none font-extralight tracking-[-0.03em]">
              The{" "}
              <em className="beacon-glow font-serif text-[1.12em] italic">
                Optic
              </em>
            </h1>
          </div>
          <p className="max-w-[44ch] flex-[1_1_320px] text-[length:var(--text-fine)] text-muted-foreground">
            Every lighthouse keeps a different rhythm. That rhythm is its name at
            sea — and the only thing telling one point of light from another.
          </p>
        </header>

        {/* ---- the instrument -------------------------------------------- */}
        <div
          className={cn(
            "grid gap-5 pt-6",
            tune && "lg:grid-cols-[minmax(0,1fr)_356px] lg:items-start"
          )}
        >
          <OpticStage
            char={char}
            tint={tint}
            spread={s.spread}
            showBeams={s.showBeams}
            showTicks={s.showTicks}
          />
          {tune && (
            <ControlPanel
              s={s}
              set={set}
              reset={() => setS(DEFAULTS)}
              char={char}
            />
          )}
        </div>

        {/* ---- decoder ---------------------------------------------------- */}
        <section className="py-14">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="eyebrow">Decoder</p>
              <h2 className="mt-2 text-[length:var(--text-title)] leading-none font-extralight tracking-[-0.03em]">
                Tap any piece.
              </h2>
            </div>
            <p className="max-w-[50ch] text-[length:var(--text-fine)] text-muted-foreground">
              Four fields, always in this order. That is the whole language.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-2.5 pb-5">
            {decoderChips(s).map((chip) => (
              <button
                key={chip.role}
                type="button"
                onClick={() => setOpenTerm(chip.k)}
                className={cn(
                  "rounded-xl border border-border bg-ink-850 px-4 py-2.5 font-mono text-[clamp(20px,3vw,30px)] leading-none font-light transition-all hover:-translate-y-0.5 hover:border-lamp/50 hover:bg-lamp/[0.09]",
                  openTerm === chip.k && "border-lamp/60 bg-lamp/[0.12]"
                )}
              >
                {chip.text}
                <small className="mt-1 block font-mono text-[9px] tracking-[0.16em] text-muted-foreground/70 uppercase">
                  {chip.role}
                </small>
              </button>
            ))}
          </div>

          <p className="mx-auto min-h-[3.25rem] max-w-[60ch] text-center text-[length:var(--text-fine)] text-muted-foreground">
            {openTerm ? (
              <>
                <span className="text-lamp">{TERMS[openTerm].title}</span> —{" "}
                {TERMS[openTerm].body}
              </>
            ) : (
              <>
                Right now that reads{" "}
                <span className="font-mono text-foreground">{notation}</span>.
                Tap a piece of it.
              </>
            )}
          </p>
        </section>

        {/* ---- the coast --------------------------------------------------- */}
        <section className="py-14">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="eyebrow">The coast</p>
              <h2 className="mt-2 text-[length:var(--text-title)] leading-none font-extralight tracking-[-0.03em]">
                Fifteen, blinking their own.
              </h2>
            </div>
            <p className="max-w-[52ch] text-[length:var(--text-fine)] text-muted-foreground">
              Every light runs its real rhythm. Pick one and the optic above
              becomes it. The outline follows the{" "}
              <Term k="boundary">official Indian depiction</Term>, and each{" "}
              <Term k="station">station</Term> sits at its true position.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] md:items-start">
            <CoastMap
              selected={station.id}
              onSelect={selectStation}
              showRange={s.showRange}
              showNames={s.showNames}
            />
            <StationCard l={station} tint={tint} />
          </div>
        </section>

        {/* ---- glossary ---------------------------------------------------- */}
        <section className="py-14">
          <div className="mb-5">
            <p className="eyebrow">Every term, once</p>
            <h2 className="mt-2 text-[length:var(--text-title)] leading-none font-extralight tracking-[-0.03em]">
              Plain words.
            </h2>
          </div>
          <dl className="grid gap-px overflow-hidden rounded-xl border border-white/[0.06] bg-white/[0.06] sm:grid-cols-2 xl:grid-cols-3">
            {TERM_KEYS.map((k) => (
              <div key={k} className="bg-ink-850 px-4 py-3.5">
                <dt className="font-mono text-[length:var(--text-fine)] text-lamp-soft">
                  {TERMS[k].title}
                </dt>
                <dd className="mt-1 text-[length:var(--text-fine)] leading-relaxed text-muted-foreground">
                  {TERMS[k].body}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* ---- night watch ------------------------------------------------- */}
        <section className="pb-16">
          <NightWatch />
        </section>
      </div>
    </main>
  );
}
