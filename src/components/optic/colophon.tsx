import { LightPip } from "@/components/light-pip";
import { SoundControl } from "@/components/audio/sound-control";
import { Separator } from "@/components/ui/separator";
import { UtcClock } from "@/components/utc-clock";
import { LIGHTHOUSES } from "@/lib/lighthouses";
import { parseCharacteristic, phaseOf } from "@/lib/lights";

/**
 * Five claims, one line each.
 *
 * This was five paragraphs, and read as a technical appendix bolted to the
 * bottom of the page — the right facts at a size and density nobody finishes.
 * A colophon earns attention by being short. Each of these is now the claim
 * itself with the explanation cut away; anyone who wants the explanation is
 * reading the source, not the footer.
 */
const METHOD: Array<{ heading: string; body: string }> = [
  {
    heading: "One engine, every light",
    body: "The notation is parsed once. Those segments drive the keyframes, the strips, the beam and the sentence beside it. No blink is hand-authored.",
  },
  {
    heading: "The map is generated",
    body: "Coordinates and boundary are projected at build time into plain paths. No mapping library reaches the browser.",
  },
  {
    heading: "Towers from their own records",
    body: "Each silhouette, banding and height comes from that station's data. Nothing here is an image.",
  },
  {
    heading: "A real cone, in a real scene",
    body: "The opening is three-dimensional because a flat wedge was a lie about how an optic works. It turns on Kanyakumari's own Fl(3) W 20s.",
  },
  {
    heading: "Every sound is synthesised",
    body: "Twenty-seven cues built from filters and envelopes. Nothing plays until you ask for it.",
  },
];

export function Colophon() {
  return (
    <footer
      id="colophon"
      className="scroll-mt-8 border-t border-border px-5 py-16 md:px-10 md:py-24"
    >
      <div className="mx-auto max-w-5xl">
        {/* Larger than it was, but deliberately under the section headings
            above it — a colophon that shouts louder than the page is wrong. */}
        <h2
          className="max-w-[16ch] font-extralight text-balance"
          style={{ fontSize: "clamp(28px,3.4vw,42px)", lineHeight: 1.05, letterSpacing: "-0.03em" }}
        >
          How this was made.
        </h2>

        <p
          className="mt-6 text-[length:var(--text-lead)] leading-relaxed text-muted-foreground"
          style={{ maxWidth: "46ch" }}
        >
          Everything here — the beam, the fifteen dots, the lens, the strips —
          is one line of notation, read back.
        </p>

        <div className="mt-14 grid gap-x-14 gap-y-10 md:grid-cols-2">
          {METHOD.map((m) => (
            <div key={m.heading}>
              <h3 className="text-[length:var(--text-body)] font-medium tracking-tight text-foreground">
                {m.heading}
              </h3>
              <p className="mt-2 max-w-[46ch] text-[length:var(--text-body)] leading-relaxed text-muted-foreground">
                {m.body}
              </p>
            </div>
          ))}
        </div>

        <Separator className="mt-14" />

        {/* ---- What to trust, and what not to -------------------------- */}
        <div className="mt-10 grid gap-x-14 gap-y-10 md:grid-cols-2">
          <div>
            <h3 className="text-[length:var(--text-body)] font-medium tracking-tight text-foreground">
              On the data
            </h3>
            <p className="mt-2 max-w-[46ch] text-[length:var(--text-body)] leading-relaxed text-muted-foreground">
              Names, places and histories are held to a high bar.{" "}
              <span className="text-foreground/85">
                Characteristic, focal plane, tower height and range
              </span>{" "}
              are best-effort — check them against the current DGLL List of
              Lights. <span className="text-foreground/85">Not for navigation.</span>
            </p>
          </div>

          <div>
            <h3 className="text-[length:var(--text-body)] font-medium tracking-tight text-foreground">
              On the boundary
            </h3>
            <p className="mt-2 max-w-[46ch] text-[length:var(--text-body)] leading-relaxed text-muted-foreground">
              The official Indian depiction: Jammu &amp; Kashmir in full, Ladakh
              included, north to 37.08°N. Built from district polygons, because
              the common datasets get it wrong.
            </p>
          </div>
        </div>

        <Separator className="mt-14" />

        {/* The whole coast, at real speed, keeping time under everything
            else. Each pip runs its own station's characteristic off the same
            keyframes the map does, offset so they are never in step — which is
            the entire point of a characteristic. */}
        <div className="mt-10">
          <p
            className="text-[length:var(--text-body)] text-muted-foreground"
            style={{ maxWidth: "42ch" }}
          >
            Fifteen lights, at true speed. No two ever in step — which is how
            you tell them apart.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3.5">
            {LIGHTHOUSES.map((l, i) => {
              const c = parseCharacteristic(l.characteristic);
              return (
                <span key={l.id} className="flex items-center gap-2">
                  <LightPip
                    notation={l.characteristic}
                    phase={phaseOf(i, c.period)}
                    size={8}
                  />
                  <span className="font-mono text-[length:var(--text-fine)] tracking-[0.1em] text-muted-foreground/70">
                    {l.name}
                  </span>
                </span>
              );
            })}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-5 border-t border-border pt-7 sm:flex-row sm:items-center sm:justify-between">
          <SoundControl />
          <div className="flex flex-col gap-2 font-mono text-[length:var(--text-fine)] tracking-[0.18em] text-muted-foreground/60 uppercase sm:flex-row sm:items-center sm:gap-7">
            <span>Coastlight · {LIGHTHOUSES.length} stations</span>
            {/* The faces are free, but the foundry should still be named. */}
            <span>Cabinet Grotesk &amp; Switzer · Indian Type Foundry</span>
            <UtcClock />
          </div>
        </div>
      </div>
    </footer>
  );
}
