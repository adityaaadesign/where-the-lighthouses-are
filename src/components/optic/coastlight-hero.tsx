"use client";

import { animationName, buildSegments, keyframeBody, parseCharacteristic } from "@/lib/lights";

/** The beam you are watching belongs to Kanyakumari, at the very tip. */
const DRIVER = "Fl(3) W 20s";

/** Deterministic star field — same sky on the server and in the browser. */
function stars(count: number) {
  let s = 20260914;
  const rnd = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
  return Array.from({ length: count }, () => ({
    x: +(rnd() * 100).toFixed(2),
    y: +(rnd() * 62).toFixed(2),
    r: +(0.4 + rnd() * 1).toFixed(2),
    o: +(0.18 + rnd() * 0.55).toFixed(2),
  }));
}
const STARS = stars(90);

/* The lamp, in percentages of the frame. Everything else is placed off it. */
const LAMP = { x: 71, y: 63 };

/**
 * Coastlight.
 *
 * A tower on a headland at night with its beam going round — drawn, not
 * photographed, because this project ships no images. The beam is not a loop
 * someone animated: it turns once every twenty seconds and flashes three times
 * a turn because that is what Kanyakumari's Fl(3) W 20s means. The rest is
 * atmosphere — a seeded star field, fog on the water, and the light landing on
 * the sea underneath.
 */
export function CoastlightHero() {
  const c = parseCharacteristic(DRIVER);
  const segs = buildSegments(c);
  const anim = animationName(DRIVER);
  const panels = c.groups[0] ?? 1;

  // One bright sector per flash, radiating from the lamp.
  const step = 360 / panels;
  const beam = Array.from({ length: panels }, (_, i) => {
    const a = step * i;
    return [
      `rgba(255,214,138,.30) ${a}deg`,
      `rgba(255,214,138,.05) ${a + 7}deg`,
      `transparent ${a + 17}deg`,
      `transparent ${a + step}deg`,
    ].join(", ");
  }).join(", ");

  return (
    <section
      className="relative -mx-5 overflow-hidden md:-mx-9"
      style={{ minHeight: "min(94svh, 900px)" }}
    >
      <style>{`@keyframes ${anim}{${keyframeBody(segs, c.period)}}`}</style>

      {/* ---- sky ---------------------------------------------------------- */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, #02060d 0%, #061321 34%, #0a2236 58%, #0d2c41 70%, #071825 82%, #03080f 100%)",
        }}
      />

      <svg aria-hidden className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100">
        {STARS.map((st, i) => (
          <circle key={i} cx={st.x} cy={st.y} r={st.r * 0.12} fill="#dce9f5" opacity={st.o} />
        ))}
      </svg>

      {/* ---- the beam, turning ------------------------------------------- */}
      <div
        aria-hidden
        className="absolute"
        style={{
          left: `${LAMP.x}%`,
          top: `${LAMP.y}%`,
          width: "230vmax",
          height: "230vmax",
          transform: "translate(-50%, -50%)",
          maskImage:
            "radial-gradient(closest-side, rgba(0,0,0,.9) 0%, rgba(0,0,0,.5) 26%, transparent 62%)",
          WebkitMaskImage:
            "radial-gradient(closest-side, rgba(0,0,0,.9) 0%, rgba(0,0,0,.5) 26%, transparent 62%)",
        }}
      >
        <div
          data-light-anim=""
          className="h-full w-full rounded-full"
          style={{
            background: `conic-gradient(from 0deg, ${beam})`,
            animation: `lh-beam-rotate ${c.period}s linear infinite`,
            filter: "blur(14px)",
          }}
        />
      </div>

      {/* Haze the beam has to push through. */}
      <div
        aria-hidden
        className="lh-drift absolute inset-0"
        style={{
          background:
            "radial-gradient(58% 34% at 24% 70%, rgba(111,211,232,.10), transparent 72%), radial-gradient(46% 26% at 82% 58%, rgba(255,214,138,.08), transparent 72%)",
        }}
      />

      {/* ---- sea ---------------------------------------------------------- */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0"
        style={{
          top: "72%",
          background:
            "linear-gradient(to bottom, rgba(9,28,44,.35) 0%, rgba(5,16,26,.9) 38%, #02070d 100%)",
        }}
      />
      <div
        aria-hidden
        className="absolute inset-x-0"
        style={{
          top: "72%",
          height: 1,
          background:
            "linear-gradient(to right, transparent, rgba(111,211,232,.34) 26%, rgba(255,214,138,.30) 62%, transparent)",
        }}
      />
      {/* The light, landing on the water. */}
      <div
        data-light-anim=""
        aria-hidden
        className="absolute"
        style={{
          left: `${LAMP.x - 16}%`,
          top: "72%",
          width: "32%",
          height: "26%",
          animation: `${anim} ${c.period}s linear infinite`,
          background:
            "radial-gradient(60% 100% at 50% 0%, rgba(255,214,138,.20), transparent 70%)",
          filter: "blur(10px)",
        }}
      />

      {/* ---- the tower ---------------------------------------------------- */}
      <svg
        aria-hidden
        className="absolute"
        viewBox="0 0 120 260"
        style={{
          left: `${LAMP.x}%`,
          top: `${LAMP.y}%`,
          height: "34%",
          transform: "translate(-50%, -13%)",
          overflow: "visible",
        }}
      >
        {/* headland */}
        <path d="M-140,258 C-60,236 -8,224 22,214 L98,214 C132,226 190,240 260,258 Z" fill="#02070d" />
        {/* tower */}
        <path d="M46,212 L50,54 L70,54 L74,212 Z" fill="#050c14" />
        {/* gallery */}
        <path d="M43,54 L77,54 L74,44 L46,44 Z" fill="#050c14" />
        {/* lantern housing */}
        <rect x="50" y="22" width="20" height="22" fill="#050c14" />
        <path d="M48,22 L72,22 L60,8 Z" fill="#050c14" />
        {/* the lamp itself */}
        <circle
          data-light-anim=""
          cx="60"
          cy="33"
          r="7"
          fill="var(--lamp)"
          style={{
            animation: `${anim} ${c.period}s linear infinite`,
            filter: "drop-shadow(0 0 16px var(--lamp)) drop-shadow(0 0 44px rgba(255,214,138,.65))",
          }}
        />
      </svg>

      {/* ---- type --------------------------------------------------------- */}
      <div className="relative z-20 flex min-h-inherit flex-col items-center px-5 pt-10 text-center md:px-9">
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

        <p
          className="eyebrow"
          style={{ marginTop: "clamp(3.5rem, 9vh, 7rem)" }}
        >
          Fifteen working lights · Gujarat to Bengal
        </p>

        <h1
          className="mt-5 font-extralight"
          style={{
            fontSize: "clamp(3.4rem, 11vw, 9rem)",
            lineHeight: 0.92,
            letterSpacing: "-0.055em",
          }}
        >
          Coast<em className="beacon-glow font-serif italic">light</em>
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
