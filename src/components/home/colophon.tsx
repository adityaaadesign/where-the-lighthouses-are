import { Separator } from "@/components/ui/separator";
import { UtcClock } from "@/components/utc-clock";
import { LIGHTHOUSES } from "@/lib/lighthouses";

/** Method, sources and the honest limits of the data. */
const METHOD: Array<{ heading: string; body: string }> = [
  {
    heading: "One engine drives every light",
    body: "The characteristic string is parsed once, into on/off segments. Those same segments become the CSS keyframes each blinking element runs, the timing strips drawn to scale, the lamp intensity on the canvas, and the plain-English sentence beside it. Change a station's notation and all four change together — there is no hand-authored blink anywhere in the project.",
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
    heading: "Sound is synthesised",
    body: "Every cue is generated with the Web Audio API rather than sampled, so the site is never silent and never waiting on an asset to download. Sound is off until you ask for it.",
  },
];

export function Colophon() {
  return (
    <footer
      id="colophon"
      className="scroll-mt-8 border-t border-border px-5 py-16 md:px-10 md:py-24"
    >
      <div className="mx-auto max-w-6xl">
        <span className="eyebrow">Colophon</span>

        <h2 className="mt-5 max-w-[20ch] text-[length:var(--text-title)] leading-[1.1] font-extralight tracking-[-0.025em] text-balance">
          How this was made.
        </h2>

        <p className="mt-6 max-w-[62ch] text-[length:var(--text-body)] leading-relaxed text-muted-foreground">
          The ribbon of light in the opening is not decoration — it is the track
          through all fifteen stations, drawn from the same coordinates the map
          uses. Scrolling turns it upright and fades the coast in beneath it, so
          what you arrived on turns out to have been the coastline the whole
          time.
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
            <span className="eyebrow">On the data</span>
            <p className="mt-3 max-w-[58ch] text-[length:var(--text-fine)] leading-relaxed text-muted-foreground">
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
            <span className="eyebrow">On the boundary</span>
            <p className="mt-3 max-w-[58ch] text-[length:var(--text-fine)] leading-relaxed text-muted-foreground">
              The outline follows the official Indian depiction: Jammu &amp;
              Kashmir in full, Ladakh included, northern extent 37.08°N. Several
              common public datasets do not, which is why the geometry here is
              built from district polygons rather than a ready-made silhouette.
            </p>
          </div>
        </div>

        <Separator className="mt-12" />

        <div className="mt-6 flex flex-col gap-3 font-mono text-[length:var(--text-meta)] tracking-[0.2em] text-muted-foreground/70 uppercase sm:flex-row sm:items-center sm:justify-between">
          <span>Where the lighthouses are</span>
          <span>Indian coast · {LIGHTHOUSES.length} stations</span>
          <UtcClock />
        </div>
      </div>
    </footer>
  );
}
