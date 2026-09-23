"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useAudio } from "@/components/audio/audio-provider";
import { loadMotion } from "@/components/motion/gsap";
import { Magnetic } from "@/components/motion/reveal";
import { approach } from "@/components/optic/three/approach";
import { whenIdle } from "@/lib/idle";

/**
 * The scene is three.js — most of the weight of the whole page — and nothing
 * about the first paint needs it: the sky it sits in is a CSS gradient, and
 * every word of the hero is plain markup. So it is fetched once the page has
 * loaded and gone idle, and fades in over the sky when WebGL says it is ready.
 */
const BeaconScene = dynamic(
  () => import("@/components/optic/three/beacon-scene").then((m) => m.BeaconScene),
  { ssr: false }
);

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
  const root = useRef<HTMLElement>(null);
  const reserve = useRef<HTMLDivElement>(null);
  const { enabled } = useAudio();
  const [scene, setScene] = useState(false);
  const [lit, setLit] = useState(false);

  useEffect(() => whenIdle(() => setScene(true)), []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let undo = () => {};
    let gone = false;
    void loadMotion().then(({ gsap }) => {
      if (gone) return;
      const ctx = gsap.context(() => {
        // Hold the hero still and let the scroll walk you into the lantern: the
        // wordmark's two halves part, the rest lifts away, and the camera closes
        // in. The light itself keeps true time throughout — only the view moves.
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "+=110%",
            scrub: 0.9,
            pin: true,
            pinSpacing: true,
            onUpdate: (self) => {
              approach.value = self.progress;
            },
          },
        });

        tl.to(".hero-coast", { xPercent: -16, ease: "none" }, 0)
          .to(".hero-light", { xPercent: 18, ease: "none" }, 0)
          .to(".hero-eyebrow", { y: -70, opacity: 0, ease: "none" }, 0)
          .to(".hero-nav", { y: -60, opacity: 0, ease: "none" }, 0)
          .to(".hero-sub", { y: 54, opacity: 0, ease: "none" }, 0.04)
          .to(".hero-cta", { y: 80, opacity: 0, ease: "none" }, 0.02)
          .to(".hero-word", { opacity: 0, filter: "blur(9px)", ease: "none" }, 0.55)
          .to(".hero-veil", { opacity: 0.85, ease: "none" }, 0.45);
      }, el);
      // The pin now holds its own scroll distance; the stand-in goes in the
      // same task, so nothing below the hero moves between two frames.
      if (reserve.current) reserve.current.style.display = "none";
      undo = () => {
        ctx.revert();
        if (reserve.current) reserve.current.style.display = "";
      };
    });

    return () => {
      gone = true;
      approach.value = 0;
      undo();
    };
  }, []);

  return (
    <>
      <section
        ref={root}
        className="relative w-full overflow-hidden"
        style={{ height: "100svh", minHeight: 620 }}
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

        <div
          aria-hidden
          className="hero-scene"
          style={{ position: "absolute", inset: 0, opacity: lit ? 1 : 0 }}
        >
          {scene && <BeaconScene notation={DRIVER} onReady={() => setLit(true)} />}
        </div>

        <div
          aria-hidden
          className="hero-veil pointer-events-none absolute inset-0"
          style={{ background: "var(--ink-950)", opacity: 0, zIndex: 25 }}
        />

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
        {/* The column fills the hero, so left as it was it swallows every pointer
            event before the scene ever sees one. Only the parts you can actually
            touch or select take events back. */}
        <div className="pointer-events-none relative z-20 flex h-full flex-col items-center px-5 pt-10 text-center md:px-9">
          <nav className="hero-nav glass pill pointer-events-auto flex items-center p-1.5 sm:gap-1">
            {[
              ["The coast", "#coast"],
              ["Decoder", "#decoder"],
              ["Night watch", "#watch"],
              ["Colophon", "#colophon"],
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                className="pill hit px-2 py-1.5 text-[13px] whitespace-nowrap text-foreground/70 transition-colors hover:bg-white/[0.08] hover:text-foreground min-[360px]:px-2.5 sm:px-3.5"
              >
                {label}
              </a>
            ))}
          </nav>

          <p className="hero-eyebrow eyebrow" style={{ marginTop: "clamp(3.5rem, 9vh, 7rem)" }}>
            Fifteen working lights · Gujarat to Bengal
          </p>

          <h1
            className="hero-word pointer-events-auto mt-5"
            style={{
              fontSize: "clamp(3.23rem, 10.45vw, 8.55rem)",
              letterSpacing: "-0.04em",
            }}
          >
            <span className="hero-coast inline-block">Coast</span>
            {/* The italic needs air after the roman, or the two faces touch. */}
            <em
              className="hero-light beacon-glow inline-block italic"
              style={{ marginLeft: "0.12em" }}
            >
              light
            </em>
          </h1>

          <p
            className="hero-sub pointer-events-auto mt-6 text-foreground/90 italic"
            style={{ fontSize: "clamp(1.104rem, 2.112vw, 1.824rem)", maxWidth: "22ch" }}
          >
            Ever wondered where India&rsquo;s lighthouses are?
          </p>

          {/* The scroll timeline moves the wrapper; the lean moves what is in it.
              On one element the two transforms fought. */}
          <div className="hero-cta pointer-events-auto mt-9">
            <Magnetic>
              <a
                href="#coast"
                data-cursor="Make landfall"
                data-sfx-kind="cta"
                className="glass pill block px-6 py-3 text-[13px] tracking-[0.14em] text-foreground/90 uppercase transition-colors hover:bg-white/[0.1] hover:text-foreground"
              >
                Find out ↓
              </a>
            </Magnetic>
          </div>

          {/* A pointer to the switch, not a second one: the only sound control
              on the site is the pill in the bottom-left corner. */}
          <p
            aria-live="polite"
            className="hero-cta mt-5 font-mono text-xs tracking-[0.2em] text-foreground uppercase"
          >
            {/* The one line on the page the site most wants read, so it is the
                largest label here and at full strength rather than muted. */}
            {enabled ? (
              <span className="text-lamp">Sound on · listen to the coast</span>
            ) : (
              <>
                Best experienced with sound on
                <span className="hidden sm:inline"> · switch, bottom left</span>
                {/* Too long for one line on a phone; broken where it reads. */}
                <span className="mt-1.5 block text-muted-foreground sm:hidden">
                  Switch, bottom left
                </span>
              </>
            )}
          </p>
        </div>
      </section>
      {/* Stands in for the pin's scroll distance (end: "+=110%") until GSAP
          arrives, so creating the pin does not push the page down after it has
          painted. Not there for reduced motion, which never pins. */}
      <div ref={reserve} aria-hidden className="hero-pin-reserve" />
    </>
  );
}
