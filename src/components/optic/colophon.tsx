import { LightPip } from "@/components/light-pip";
import { SoundControl } from "@/components/audio/sound-control";
import { Separator } from "@/components/ui/separator";
import { UtcClock } from "@/components/utc-clock";
import { LIGHTHOUSES } from "@/lib/lighthouses";
import { parseCharacteristic, phaseOf } from "@/lib/lights";

/** Method, sources and the honest limits of the data. */
const METHOD: Array<{ heading: string; body: string }> = [
  {
    heading: "One engine drives every light",
    body: "The characteristic string is parsed once, into on/off segments. Those same segments become the CSS keyframes each blinking element runs, the timing strips drawn to scale, the brightness of the beam in the opening scene, and the plain-English sentence beside it. Change a station's notation and all four change together — there is no hand-authored blink anywhere in the project.",
  },
  {
    heading: "The map is generated, not drawn",
    body: "Station coordinates and the national boundary are projected through one shared Mercator at build time and written out as plain path data. No mapping library reaches the browser. The coastline is lifted out of the filled silhouette by an SVG edge filter rather than stroked, so land and coast can never disagree.",
  },
  {
    heading: "Towers are drawn from their own records",
    body: "Every illustration is parametric — the silhouette, banding and proportions come from each station's shape, band and height fields. Nothing is an image, so the fifteen towers differ from one another in exactly the ways the data says they do.",
  },
  {
    heading: "The beam is a real cone in a real scene",
    body: "An optic throws a cone of light that sweeps through the air, and a flat wedge on a flat circle was always a lie about how the thing works. The opening is three-dimensional for that reason. It is not choreographed: the cone turns once every twenty seconds and brightens three times a turn because that is what Kanyakumari's Fl(3) W 20s says, read by the same parser as everything else.",
  },
  {
    heading: "Every sound is generated",
    body: "Twenty-seven cues, built from filters and envelopes rather than sampled, so they belong to one instrument instead of to twenty-seven unrelated recordings. Nothing is heard until you have both asked for sound and touched the page, and anyone who has asked for reduced motion keeps the cues that answer a gesture while losing the ones that arrive on their own.",
  },
];

export function Colophon() {
  return (
    <footer
      id="colophon"
      className="scroll-mt-8 border-t border-border px-5 py-16 md:px-10 md:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <h2 className="max-w-[20ch] text-[length:var(--text-title)] leading-[1.1] font-extralight tracking-[-0.025em] text-balance">
          How this was made.
        </h2>

        <p className="mt-6 max-w-[62ch] text-[length:var(--text-body)] leading-relaxed text-muted-foreground">
          A lighthouse is told apart from every other lighthouse by the exact
          rhythm of its flashes. That rhythm is written down as one line of
          notation, and almost never seen. Everything here — the beam over the
          water, the fifteen dots on the map, the lens turning, the strips
          measuring out a period — is that one line, read back.
        </p>

        <div className="mt-12 grid gap-x-12 gap-y-9 md:grid-cols-2">
          {METHOD.map((m) => (
            <div key={m.heading}>
              <h3 className="text-[length:var(--text-fine)] font-medium tracking-tight text-foreground/90">
                {m.heading}
              </h3>
              <p className="mt-2 max-w-[52ch] text-[length:var(--text-fine)] leading-relaxed text-muted-foreground">
                {m.body}
              </p>
            </div>
          ))}
        </div>

        <Separator className="mt-14" />

        {/* ---- What to trust, and what not to -------------------------- */}
        <div className="mt-8 grid gap-x-12 gap-y-8 md:grid-cols-2">
          <div>
            <h3 className="text-[length:var(--text-fine)] font-medium tracking-tight text-foreground/90">
              On the data
            </h3>
            <p className="mt-2 max-w-[58ch] text-[length:var(--text-fine)] leading-relaxed text-muted-foreground">
              Names, states, coordinates, structures and histories are held to a
              high bar. The engineering figures —{" "}
              <span className="text-foreground/80">
                characteristic, focal plane, tower height and nominal range
              </span>{" "}
              — are best-effort and should be checked against the current
              Directorate General of Lighthouses and Lightships List of Lights
              before anyone relies on them.{" "}
              <span className="text-foreground/80">Not for navigation.</span>
            </p>
          </div>

          <div>
            <h3 className="text-[length:var(--text-fine)] font-medium tracking-tight text-foreground/90">
              On the boundary
            </h3>
            <p className="mt-2 max-w-[58ch] text-[length:var(--text-fine)] leading-relaxed text-muted-foreground">
              The outline follows the official Indian depiction: Jammu &amp;
              Kashmir in full, Ladakh included, northern extent 37.08°N. Several
              common public datasets do not, which is why the geometry here is
              built from district polygons rather than a ready-made silhouette.
            </p>
          </div>
        </div>

        <Separator className="mt-12" />

        {/* The whole coast, at real speed, keeping time under everything
            else. Each pip runs its own station's characteristic off the same
            keyframes the map does, offset so they are never in step — which is
            the entire point of a characteristic. */}
        <div className="mt-8">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            {LIGHTHOUSES.map((l, i) => {
              const c = parseCharacteristic(l.characteristic);
              return (
                <span key={l.id} className="flex items-center gap-2">
                  <LightPip
                    notation={l.characteristic}
                    phase={phaseOf(i, c.period)}
                    size={7}
                  />
                  <span className="font-mono text-[length:var(--text-meta)] tracking-[0.14em] text-muted-foreground/60 uppercase">
                    {l.name}
                  </span>
                </span>
              );
            })}
          </div>
          <p className="mt-4 text-[length:var(--text-fine)] text-muted-foreground/70">
            Fifteen lights, running at true speed. None of them is ever in step
            with another — that is how you tell which one you are looking at.
          </p>
        </div>

        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <SoundControl />
          <UtcClock className="font-mono text-[length:var(--text-meta)] tracking-[0.2em] text-muted-foreground/70 uppercase" />
        </div>

        <div className="mt-8 flex flex-col gap-3 font-mono text-[length:var(--text-meta)] tracking-[0.2em] text-muted-foreground/70 uppercase sm:flex-row sm:items-center sm:justify-between">
          <span>Coastlight</span>
          <span>Indian coast · {LIGHTHOUSES.length} stations</span>
        </div>
      </div>
    </footer>
  );
}
