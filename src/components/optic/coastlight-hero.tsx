"use client";

import { BeaconScene } from "@/components/optic/three/beacon-scene";

/** The beam you are watching belongs to Kanyakumari, at the very tip. */
const DRIVER = "Fl(3) W 20s";

/**
 * Coastlight.
 *
 * A tower on a headland at night, in three dimensions, because that is the
 * only way a beam makes sense: an optic throws a cone of light that sweeps
 * through the air, and a flat wedge on a flat circle was always a lie about
 * how the thing works.
 *
 * The scene is not choreographed. The cone turns once every twenty seconds and
 * brightens three times a turn because that is what Kanyakumari's Fl(3) W 20s
 * says, read by the same parser the rest of the site uses — right down to the
 * pool of light lying on the water.
 */
export function CoastlightHero() {
  return (
    <section
      className="relative -mx-5 overflow-hidden md:-mx-9"
      style={{ minHeight: "min(94svh, 900px)" }}
    >
      {/* Sky behind the scene, so the canvas has something to sit in. */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, #02060d 0%, #061321 36%, #0a2236 60%, #071825 84%, #02070d 100%)",
        }}
      />

      <div aria-hidden style={{ position: "absolute", inset: 0 }}>
        <BeaconScene notation={DRIVER} />
      </div>

      {/* A little haze over the lot, to seat the type on the scene. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(68% 46% at 50% 26%, rgba(3,8,15,.72) 0%, rgba(3,8,15,.28) 58%, transparent 100%)",
        }}
      />

      {/* ---- type --------------------------------------------------------- */}
      <div className="relative z-20 flex flex-col items-center px-5 pt-10 text-center md:px-9">
        <nav className="glass pill flex items-center gap-1 p-1.5">
          {[
            ["The coast", "#coast"],
            ["Decoder", "#decoder"],
            ["Night watch", "#watch"],
          ].map(([label, href]) => (
            <a
              key={href}
              href={href}
              className="pill px-3.5 py-1.5 text-[13px] text-foreground/70 transition-colors hover:bg-white/[0.08] hover:text-foreground"
            >
              {label}
            </a>
          ))}
        </nav>

        <p className="eyebrow" style={{ marginTop: "clamp(3.5rem, 9vh, 7rem)" }}>
          Fifteen working lights · Gujarat to Bengal
        </p>

        <h1
          className="mt-5 font-extralight"
          style={{
            fontSize: "clamp(3.4rem, 11vw, 9rem)",
            lineHeight: 0.92,
            letterSpacing: "-0.04em",
          }}
        >
          Coast
          {/* The serif italic needs air after the sans, or the two faces touch. */}
          <em
            className="beacon-glow font-serif italic"
            style={{ marginLeft: "0.12em", letterSpacing: "0.01em" }}
          >
            light
          </em>
        </h1>

        <p
          className="mt-6 font-serif text-foreground/90 italic"
          style={{ fontSize: "clamp(1.15rem, 2.2vw, 1.9rem)", maxWidth: "22ch" }}
        >
          Ever wondered where India&rsquo;s lighthouses are?
        </p>

        <a
          href="#coast"
          className="glass pill mt-9 px-6 py-3 text-[13px] tracking-[0.14em] text-foreground/90 uppercase transition-colors hover:bg-white/[0.1] hover:text-foreground"
        >
          Find out ↓
        </a>
      </div>
    </section>
  );
}
