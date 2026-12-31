import { LightPip } from "@/components/light-pip";
import { SoundControl } from "@/components/audio/sound-control";
import { UtcClock } from "@/components/utc-clock";
import { LIGHTHOUSES } from "@/lib/lighthouses";
import { parseCharacteristic, phaseOf } from "@/lib/lights";

/**
 * Six claims, one line each.
 *
 * This was five paragraphs, and read as a technical appendix bolted to the
 * bottom of the page — the right facts at a size and density nobody finishes.
 * A colophon earns attention by being short. Each of these is now the claim
 * itself with the explanation cut away; anyone who wants the explanation is
 * reading the source, not the footer.
 */
const METHOD: Array<{ heading: string; body: string }> = [
  {
    heading: "One parser runs every light",
    body: "It turns the code into timed on and off steps. The animations, the timing strips, the 3D beam and the written descriptions all use those steps.",
  },
  {
    heading: "The map is made at build time",
    body: "The coordinates and boundary become plain SVG paths, so no mapping library is sent to your browser.",
  },
  {
    heading: "The towers are drawn from data",
    body: "Shape, bands and height come from each lighthouse's record. None of the towers is an image file.",
  },
  {
    heading: "The opening scene is 3D",
    body: "Its beams follow the code for Kanyakumari, Fl(2) W 20s, and turn once every twenty seconds.",
  },
  {
    heading: "The lenses are simplified",
    body: "Each one is drawn with one panel per flash and one turn per pattern. Some real lenses carry several sets of panels and turn more slowly.",
  },
  {
    heading: "The sound is synthesised",
    body: "There are 27 short cues, and the sea, wind, drone and foghorn are generated in your browser. Sound starts with your first click or key press. You can turn it off at any time.",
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
          className="max-w-[16ch] text-balance"
          style={{ fontSize: "clamp(26.6px,3.23vw,39.9px)", letterSpacing: "-0.03em" }}
        >
          How this was made
        </h2>

        <p
          className="mt-6 text-[length:var(--text-lead)] leading-relaxed text-muted-foreground"
          style={{ maxWidth: "46ch" }}
        >
          Every lighthouse here has a short code, such as Fl(2)&nbsp;W&nbsp;20s. The
          dots, the beams, the lens and the timing strips all run from it.
        </p>

        <div className="mt-14 grid gap-x-14 gap-y-10 md:grid-cols-2">
          {METHOD.map((m) => (
            <div key={m.heading}>
              <h3 className="text-[length:var(--text-body)] tracking-tight text-foreground">
                {m.heading}
              </h3>
              <p className="mt-2 max-w-[46ch] text-[length:var(--text-body)] leading-relaxed text-muted-foreground">
                {m.body}
              </p>
            </div>
          ))}
        </div>

        <hr className="mt-14 h-px border-0 bg-border" />

        {/* ---- What to trust, and what not to -------------------------- */}
        <div className="mt-10 grid gap-x-14 gap-y-10 md:grid-cols-2">
          <div>
            <h3 className="text-[length:var(--text-body)] tracking-tight text-foreground">
              About the data
            </h3>
            <p className="mt-2 max-w-[46ch] text-[length:var(--text-body)] leading-relaxed text-muted-foreground">
              <span className="text-foreground/85">Not for navigation.</span>{" "}
              In December 2026 every record was checked against published
              lists: the US List of Lights (Pub. 112), station records from
              India&rsquo;s Directorate General of Lighthouses and Lightships,
              and the Lighthouse Directory. Those lists sometimes disagree, and
              lights change. The gap between flashes in a group is
              approximate.
            </p>
          </div>

          <div>
            <h3 className="text-[length:var(--text-body)] tracking-tight text-foreground">
              About the boundary
            </h3>
            <p className="mt-2 max-w-[46ch] text-[length:var(--text-body)] leading-relaxed text-muted-foreground">
              The map uses the official Indian depiction, with Jammu &amp;
              Kashmir in full and Ladakh included, north to 37.08°N. It is built
              from district outlines because Natural Earth, a common source for
              web maps, draws this boundary differently.
            </p>
          </div>
        </div>

        <hr className="mt-14 h-px border-0 bg-border" />

        {/* The whole coast, at real speed, keeping time under everything
            else. Each pip runs its own station's characteristic off the same
            keyframes the map does. The start offsets are ours, there so that
            stations sharing a characteristic do not blink together. */}
        <div className="mt-10">
          <p
            className="text-[length:var(--text-body)] text-muted-foreground"
            style={{ maxWidth: "42ch" }}
          >
            All fifteen lights in real time. Sailors recognise a light by its
            pattern of flashes.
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
                  <span className="font-mono text-[length:var(--text-fine)] tracking-[0.1em] text-muted-foreground">
                    {l.name}
                  </span>
                </span>
              );
            })}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-5 border-t border-border pt-7 sm:flex-row sm:items-center sm:justify-between">
          <SoundControl />
          <div className="flex flex-col gap-2 font-mono text-[length:var(--text-fine)] text-muted-foreground sm:flex-row sm:items-center sm:gap-7">
            <span>Coastlight, {LIGHTHOUSES.length} stations</span>
            {/* The faces are free, but the foundry should still be named. */}
            <span>Clash Display and Gambetta by Indian Type Foundry</span>
            <UtcClock />
          </div>
        </div>
      </div>
    </footer>
  );
}
