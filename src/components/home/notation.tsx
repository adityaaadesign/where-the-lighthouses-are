import { LightPip } from "@/components/light-pip";
import { TimingStrip } from "@/components/timing-strip";
import { describeCharacteristic } from "@/lib/lighthouses";
import { GLOSSARY, SPECIMENS, anatomy, phaseOf } from "@/lib/lights";

/** The string taken apart in full. Every part of it is in the glossary. */
const SPECIMEN_IN_FULL = "Fl(3) W 20s";

function meaningOf(part: string): string {
  return GLOSSARY.find((g) => g.term === part)?.meaning ?? "";
}

/**
 * How to read a light. One notation string dismantled, then the four kinds
 * running side by side at their real periods — all of it driven by the same
 * parser the map and the timing strips use.
 */
export function Notation() {
  return (
    <section
      id="notation"
      className="scroll-mt-8 border-t border-border px-5 py-24 md:px-10 md:py-32"
    >
      <div className="mx-auto max-w-6xl">
        <span className="eyebrow">The characteristic</span>
        <h2 className="mt-5 max-w-[18ch] text-[length:var(--text-display)] leading-[1.05] font-extralight tracking-[-0.03em] text-balance">
          A rhythm, written down.
        </h2>

        <div className="mt-8 grid gap-8 text-[length:var(--text-body)] leading-relaxed text-muted-foreground md:max-w-[70ch] md:grid-cols-2 md:gap-12">
          <p>
            At night a coast is only a set of points in the dark, and every
            point looks the same. What separates them is timing. Chennai gives
            two white flashes every fifteen seconds. Kanyakumari gives three,
            then stays dark. Read it wrong and you are somewhere other than
            where you believe you are.
          </p>
          <p>
            The pattern is recorded as a single line of notation in a list of
            lights, in shorthand that has barely changed in a century. Every
            light on this site — on the map, in the margins, in the timing
            strips — is animated from that line rather than from a hand-drawn
            loop.
          </p>
        </div>

        {/* ---- One string, taken apart ---------------------------------- */}
        <div className="mt-20">
          <span className="eyebrow">Anatomy</span>

          <div className="mt-8 flex flex-wrap items-start gap-x-1 gap-y-10 sm:gap-x-2">
            {anatomy(SPECIMEN_IN_FULL).map(({ part, label }) => (
              <div key={label} className="min-w-[7rem] flex-1 basis-40">
                <div className="font-mono text-[clamp(1.75rem,5vw,3rem)] leading-none font-light tracking-tight text-foreground">
                  {part}
                </div>
                <div className="mt-4 h-px w-full bg-gradient-to-r from-lamp/50 to-transparent" />
                <div className="eyebrow mt-3 block">{label}</div>
                <p className="mt-2 max-w-[26ch] text-[length:var(--text-fine)] leading-relaxed text-muted-foreground/80">
                  {meaningOf(part)}
                </p>
              </div>
            ))}
          </div>

          <p className="mt-10 max-w-[62ch] text-[length:var(--text-fine)] leading-relaxed text-muted-foreground/70">
            Said out loud, that is:{" "}
            <span className="text-foreground/80">
              {describeCharacteristic(SPECIMEN_IN_FULL)}
            </span>{" "}
            Two stations on this coast keep it — Alleppey and Kanyakumari — and
            they are told apart by where they stand, not by how they blink.
          </p>
        </div>

        {/* ---- The four kinds, running ---------------------------------- */}
        <div className="mt-24">
          <span className="eyebrow">The four kinds</span>
          <p className="mt-4 max-w-[62ch] text-[length:var(--text-body)] leading-relaxed text-muted-foreground">
            Each strip below is one full period drawn to scale, with the
            playhead crossing it in exactly the time the real light takes to
            repeat. The pip beside it is running the same rhythm.
          </p>

          <div className="mt-10 grid gap-x-12 gap-y-12 md:grid-cols-2">
            {SPECIMENS.map((s, i) => (
              <div key={s.notation}>
                <div className="flex items-baseline gap-3">
                  <LightPip
                    notation={s.notation}
                    phase={phaseOf(i, 20)}
                    size={9}
                    className="translate-y-[1px]"
                  />
                  <h3 className="text-[length:var(--text-lead)] leading-tight font-light tracking-tight">
                    {s.name}
                  </h3>
                  <span className="ml-auto font-mono text-[length:var(--text-fine)] tracking-tight text-muted-foreground tabular-nums">
                    {s.notation}
                  </span>
                </div>

                <TimingStrip
                  notation={s.notation}
                  phase={phaseOf(i, 20)}
                  className="mt-4"
                />

                <p className="mt-4 max-w-[46ch] text-[length:var(--text-fine)] leading-relaxed text-muted-foreground">
                  {s.gloss}
                </p>

                <p className="eyebrow mt-3 block">
                  {s.station
                    ? `On this coast · ${s.station}`
                    : "Not used on this coast"}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
