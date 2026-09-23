"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
} from "react";
import { loadMotion } from "@/components/motion/gsap";
import { guardReveal } from "@/components/motion/rescue";
import { LightPip } from "@/components/light-pip";
import { cn } from "@/lib/utils";

import {
  LighthouseIllustration,
  lampAnchor,
} from "@/components/lighthouse-illustration";
import { buildSegments, keyframeBody } from "@/lib/lights";
import {
  MAP_HEIGHT,
  MAP_POINTS,
  MAP_WIDTH,
} from "@/lib/india-points.generated";
import { emit } from "@/lib/audio/engine";
import { LIGHTHOUSES, nmToKm, type Lighthouse } from "@/lib/lighthouses";
import { animationName, parseCharacteristic, phaseOf } from "@/lib/lights";

/**
 * Degrees of longitude per pixel, inverted — so a nominal range in nautical
 * miles can be drawn as an actual circle. One nautical mile is one minute of
 * latitude, which is why these circles come out so small: the reach of a light
 * is tiny against the length of a coast, and that is the honest picture.
 */
const PX_PER_NM = MAP_WIDTH / (97.39 - 68.1) / 60;

/**
 * Where each name tag sits against its dot. Several stations are close enough
 * that their tags would collide, so those are placed by hand. Presentation
 * only — the dots themselves stay on the projected coordinates.
 *
 * Offsets are in map units at the base tag size, and grow with the tag (see
 * `k` in CoastMap). The table was checked for tag-on-tag and tag-on-dot
 * collisions at every scale from 1× to MAX_LABEL_SCALE: move a number and
 * re-check the whole range, not just the width you happen to be looking at.
 */
type Anchor = "start" | "end" | "middle";
const LABEL: Record<string, { dx: number; dy: number; anchor: Anchor }> = {
  dwarka: { dx: 9, dy: -6, anchor: "start" },
  "diu-head": { dx: 9, dy: -3, anchor: "start" },
  "prongs-reef": { dx: 9, dy: -5, anchor: "start" },
  "kanhoji-angre": { dx: 9, dy: 12, anchor: "start" },
  chennai: { dx: 9, dy: -3, anchor: "start" },
  mahabalipuram: { dx: 9, dy: 13, anchor: "start" },
  alleppey: { dx: 9, dy: 2, anchor: "start" },
  // Minicoy is out in the Laccadive Sea, due west of Vizhinjam: one tag goes
  // above its dot and the other below, or they land on each other.
  minicoy: { dx: 0, dy: -10, anchor: "middle" },
  vizhinjam: { dx: -9, dy: 19, anchor: "end" },
  kanyakumari: { dx: 9, dy: 13, anchor: "start" },
  // Out of room at the right-hand edge, so it reads back over the land.
  "sagar-island": { dx: -9, dy: -3, anchor: "end" },
};
const DEFAULT_LABEL = { dx: 9, dy: 4, anchor: "start" as const };

/** The tag's type size in map units, at scale 1. */
const LABEL_FONT = 8.5;
/** No name on the map is ever drawn smaller than this on screen. */
const MIN_LABEL_PX = 11;
/**
 * Past this, the map is too small on screen to carry its own names at a size
 * anyone can read — they would cover the coast they are naming. The dots stay
 * and the names move to the list underneath instead.
 */
const MAX_LABEL_SCALE = 2;

/** A tag's box, laid out at scale `k`. */
function tagBox(id: string, name: string, x: number, y: number, k: number) {
  const o = LABEL[id] ?? DEFAULT_LABEL;
  const w = (name.length * 5.6 + 18) * k;
  const h = 16 * k;
  const left =
    o.anchor === "end"
      ? x + o.dx * k - w
      : o.anchor === "middle"
        ? x - w / 2
        : x + o.dx * k;
  return { x: left, y: y + o.dy * k - 11 * k, w, h };
}

/**
 * Where a station sits in the stereo field.
 *
 * Normalised across the stations themselves rather than across the map, so the
 * coast uses the whole width of your head: Dwarka is hard left and Sagar Island
 * hard right, instead of both sitting in the left third because that is where
 * India happens to fall inside the frame. Stops short of the edges, because a
 * cue panned all the way over is uncomfortable on headphones.
 */
const XS = Object.values(MAP_POINTS).map((p) => p.x);
const X0 = Math.min(...XS);
const X1 = Math.max(...XS);
const panOf = (x: number) => ((x - X0) / (X1 - X0)) * 1.7 - 0.85;

/** Below Tailwind's sm, where the names always come off the map. */
const NARROW = "(max-width: 639.98px)";
const onNarrow = (fn: () => void) => {
  const mq = window.matchMedia(NARROW);
  mq.addEventListener("change", fn);
  return () => mq.removeEventListener("change", fn);
};

/** The land, a shade up from the page ground so the coast has a side to it. */
const LAND = "color-mix(in srgb, var(--ink-900) 50%, var(--ink-800))";

export function CoastMap({
  selected,
  onSelect,
  showRange,
  showNames,
}: {
  selected: string;
  onSelect: (id: string) => void;
  showRange: boolean;
  showNames: boolean;
}) {
  const svg = useRef<SVGSVGElement>(null);

  /**
   * The coastline is a hundred kilobytes of path data and the first screen
   * never shows it, so it is fetched when the map comes within a couple of
   * screens — or once the page is idle, whichever is first, because an
   * observer is not always told about an anchor jump (see rescue.ts). The
   * frame, the stations and the list are all here before it; only the land
   * fades in.
   */
  const [land, setLand] = useState<string | null>(null);
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    let done = false;
    const fetchLand = () => {
      if (done) return;
      done = true;
      void import("@/lib/india-map.generated").then((m) => setLand(m.INDIA_LANDMASS));
    };
    const io = new IntersectionObserver(
      (entries) => entries.some((e) => e.isIntersecting) && fetchLand(),
      { rootMargin: "200% 0px" }
    );
    io.observe(el);
    const idle = () => window.setTimeout(fetchLand, 1500);
    if (document.readyState === "complete") idle();
    else window.addEventListener("load", idle, { once: true });
    return () => {
      done = true;
      io.disconnect();
      window.removeEventListener("load", idle);
    };
  }, []);

  /**
   * How much the tags are scaled up so a name is never drawn under
   * MIN_LABEL_PX, however small the map is on screen. The map is letterboxed
   * inside its box (a width and a max height), so the drawing scale is the
   * smaller of the two ratios.
   */
  const [k, setK] = useState(1);
  const labelsFit = k <= MAX_LABEL_SCALE;

  /**
   * Whenever the list is doing the naming, the dots are a picture of the
   * coast rather than fifteen controls. A 5px dot is not a target anyone can
   * hit on purpose, and two of them are 4px apart, so they stop being
   * separate widgets and the list — every button 44px tall — is the way in.
   * A tap on a dot still selects it; it is just not offered as the way to.
   */
  const narrow = useSyncExternalStore(
    onNarrow,
    () => window.matchMedia(NARROW).matches,
    () => false
  );
  const listed = narrow || !labelsFit;

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      const scale = Math.min(r.width / MAP_WIDTH, r.height / MAP_HEIGHT);
      if (scale > 0) setK(Math.max(1, MIN_LABEL_PX / (LABEL_FONT * scale)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /**
   * The map is one Tab stop, not fifteen: a roving tabindex. The station that
   * holds the stop is the one last focused or chosen, and the arrow keys walk
   * it along the coast in sailing order — Dwarka to Sagar Island — without
   * choosing anything until Enter or Space.
   */
  const [stop, setStop] = useState<string | null>(null);
  const holder = stop ?? selected;
  const help = useId();

  /**
   * One way to choose a station, whichever surface it was chosen from. The
   * cue is sounded here rather than by the delegated listener because this is
   * the one cue on the site that knows where it is: a station is panned to
   * where it stands on the coast, so pressing down the west side and up the
   * east is audibly a journey.
   */
  const choose = (id: string) => {
    const p = MAP_POINTS[id as keyof typeof MAP_POINTS];
    emit("select", p ? { pan: panOf(p.x) } : undefined);
    setStop(id);
    onSelect(id);
  };

  const rove = (e: KeyboardEvent<SVGGElement>, i: number, id: string) => {
    const n = LIGHTHOUSES.length;
    const to =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? (i + 1) % n
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? (i - 1 + n) % n
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? n - 1
              : -1;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choose(id);
    } else if (to >= 0) {
      e.preventDefault();
      setStop(LIGHTHOUSES[to].id);
      svg.current
        ?.querySelectorAll<SVGGElement>("g[data-station]")
        [to]?.focus();
    }
  };

  /**
   * The coast lights up the way you would sail it: Dwarka first, Sagar Island
   * last, about a second of travel between the two ends of the country. It is
   * the one entrance on this page that carries information — the order *is*
   * the geography — which is why it earns being something other than a fade.
   *
   * Built as a `from` tween off the resting state, plus the rescue this
   * project learned to fit the hard way: if the trigger never fires, every
   * property is cleared and fifteen stations are simply there.
   */
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const stations = () =>
      Array.from(el.querySelectorAll<SVGGElement>("g[data-station]"));

    let undo = () => {};
    let gone = false;
    void loadMotion().then(({ gsap }) => {
      if (gone) return;
      const ctx = gsap.context(() => {
        const west = stations().sort(
          (a, b) => Number(a.dataset.x) - Number(b.dataset.x)
        );
        if (!west.length) return;

        gsap.from(west, {
          opacity: 0,
          scale: 0.35,
          transformOrigin: "50% 50%",
          duration: 0.55,
          ease: "power2.out",
          stagger: 0.062,
          scrollTrigger: { trigger: el, start: "top 78%", once: true },
        });
      }, el);

      const release = guardReveal(gsap, el, stations);
      undo = () => {
        release();
        ctx.revert();
      };
    });

    return () => {
      gone = true;
      undo();
    };
  }, []);

  return (
    /* The map hangs in the night rather than sitting in a panel: a chart is a
       picture, and a picture with a 1px border round it is a widget. */
    <div className="relative">
      <svg
        ref={svg}
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        className="block h-auto max-h-[74svh] w-full"
        role={listed ? "img" : "group"}
        aria-label="The Indian coast, with fifteen lighthouse stations"
        aria-describedby={listed ? undefined : help}
      >
        <defs>
          <filter id="coast-edge" x="-12%" y="-12%" width="124%" height="124%">
            <feMorphology in="SourceAlpha" operator="dilate" radius="0.9" result="fat" />
            <feComposite in="fat" in2="SourceAlpha" operator="out" result="ring" />
            <feFlood style={{ floodColor: "var(--tide)" }} floodOpacity="0.7" result="ink" />
            <feComposite in="ink" in2="ring" operator="in" result="edge" />
            <feGaussianBlur in="edge" stdDeviation="0.9" result="soft" />
            <feMerge>
              <feMergeNode in="soft" />
              <feMergeNode in="edge" />
            </feMerge>
          </filter>
        </defs>

        {land && (
          <g className="coast-land">
            <path d={land} fillRule="nonzero" fill={LAND} />
            <path
              d={land}
              fillRule="nonzero"
              fill={LAND}
              filter="url(#coast-edge)"
            />
          </g>
        )}

        {LIGHTHOUSES.map((l, i) => {
          const p = MAP_POINTS[l.id as keyof typeof MAP_POINTS];
          if (!p) return null;
          const c = parseCharacteristic(l.characteristic);
          const on = l.id === selected;

          return (
            <g
              key={l.id}
              data-station=""
              data-x={p.x}
              role={listed ? undefined : "button"}
              tabIndex={listed ? undefined : l.id === holder ? 0 : -1}
              aria-pressed={listed ? undefined : on}
              aria-label={listed ? undefined : `${l.name} — ${l.characteristic}`}
              data-cursor={`Show ${l.name}`}
              data-sfx-press="off"
              className="cursor-pointer"
              onClick={() => choose(l.id)}
              onFocus={() => setStop(l.id)}
              onKeyDown={(e) => rove(e, i, l.id)}
            >
              {showRange && (
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={l.range * PX_PER_NM}
                  fill="none"
                  stroke="color-mix(in srgb, var(--lamp) 40%, transparent)"
                  strokeDasharray="3 4"
                />
              )}
              <circle
                cx={p.x}
                cy={p.y}
                r={4}
                fill="none"
                stroke={
                  on
                    ? "var(--lamp)"
                    : "color-mix(in srgb, var(--foreground) 30%, transparent)"
                }
                strokeWidth={on ? 1.6 : 0.8}
              />
              <circle
                data-light-anim=""
                cx={p.x}
                cy={p.y}
                r={2.3}
                fill="var(--lamp)"
                style={{
                  animation: `${animationName(l.characteristic)} ${c.period}s linear -${phaseOf(i, c.period)}s infinite`,
                  filter: "drop-shadow(0 0 5px var(--lamp))",
                }}
              />
              {showNames &&
                (() => {
                  const t = tagBox(l.id, l.name, p.x, p.y, k);
                  return (
                    <g
                      className={cn(
                        "stn-tag",
                        // On a phone the names come off the map and into the
                        // list underneath it. The dots stay.
                        "max-sm:hidden",
                        !labelsFit && "hidden"
                      )}
                    >
                      {/* A name you can press should look like one: a tag with
                          an edge, a ground of its own, and a lit state. */}
                      <rect
                        x={t.x}
                        y={t.y}
                        width={t.w}
                        height={t.h}
                        rx={t.h / 2}
                        fill={
                          on
                            ? "color-mix(in srgb, var(--lamp) 16%, transparent)"
                            : "color-mix(in srgb, var(--ink-950) 72%, transparent)"
                        }
                        stroke={
                          on
                            ? "var(--lamp)"
                            : "color-mix(in srgb, var(--haze) 32%, transparent)"
                        }
                        strokeWidth={(on ? 1.1 : 0.7) * k}
                      />
                      <text
                        x={t.x + t.w / 2}
                        y={t.y + 11.5 * k}
                        textAnchor="middle"
                        className="font-mono"
                        fontSize={LABEL_FONT * k}
                        fill={
                          on
                            ? "var(--lamp)"
                            : "color-mix(in srgb, var(--foreground) 95%, transparent)"
                        }
                        style={{ letterSpacing: "0.04em" }}
                      >
                        {l.name}
                      </text>
                    </g>
                  );
                })()}
            </g>
          );
        })}
      </svg>
      {!listed && (
        <p id={help} className="sr-only">
          One stop on the map. Use the arrow keys to move along the coast, Home
          and End for the first and last station, and Enter or Space to show
          one.
        </p>
      )}

      {/* The same fifteen as a list a thumb can hit, wherever the map is too
          small to carry its own names. It is not a second picker: it reads
          and writes the one selection the map does, so choosing from either
          lights the station in both. */}
      <ul
        aria-label="Stations"
        className={cn(
          "mt-5 grid grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-2",
          labelsFit && "sm:hidden"
        )}
      >
        {LIGHTHOUSES.map((l, i) => {
          const on = l.id === selected;
          const period = parseCharacteristic(l.characteristic).period;
          return (
            <li key={l.id}>
              <button
                type="button"
                data-sfx-press="off"
                aria-pressed={on}
                onClick={() => choose(l.id)}
                className={cn(
                  "pill flex min-h-11 w-full items-center gap-2.5 border px-3.5 py-2 text-left font-mono text-[length:var(--text-body)] transition-colors",
                  on
                    ? "border-lamp bg-lamp/[0.14] text-lamp"
                    : "border-border text-foreground hover:border-lamp/50 hover:bg-lamp/[0.08]"
                )}
              >
                <LightPip
                  notation={l.characteristic}
                  phase={phaseOf(i, period)}
                  size={7}
                />
                {l.name}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* -------------------------------------------------------------------------
 * The card, with an elevation drawing — because "focal plane" is the number
 * everyone reads as "how tall is the lighthouse", and it isn't.
 * ---------------------------------------------------------------------- */


/**
 * The tower flat, the light in the round.
 *
 * A lighthouse read from the shore is a silhouette — it does not tumble about.
 * What moves is the beam, and it moves in three dimensions: these wedges turn
 * on the Y axis inside a perspective, so each one foreshortens as it swings
 * away and widens as it comes back at you. The blink is the station's real
 * characteristic, off the same keyframes as everything else.
 */
function TowerWithBeams({ l, tint }: { l: Lighthouse; tint: string }) {
  const c = parseCharacteristic(l.characteristic);
  const anchor = lampAnchor(l);
  const panels = c.kind === "Iso" ? 1 : (c.groups[0] ?? 1);
  const anim = animationName(l.characteristic);

  return (
    <div
      className="relative my-2 flex justify-center"
      style={{ perspective: "760px" }}
    >
      <div className="relative" style={{ height: "min(40svh, 330px)" }}>
        <LighthouseIllustration
          lighthouse={l}
          beam={false}
          className="h-full w-auto"
        />

        <div
          aria-hidden
          className="pointer-events-none absolute"
          style={{
            left: `${anchor.x}%`,
            top: `${anchor.y}%`,
            transformStyle: "preserve-3d",
            animation: `lh-beam-3d ${c.period}s linear infinite`,
          }}
        >
          {Array.from({ length: panels }).map((_, i) => (
            <span
              key={i}
              data-light-anim=""
              className="absolute block"
              style={{
                animation: `${anim} ${c.period}s linear infinite`,
                width: 300,
                height: 150,
                left: 0,
                top: -75,
                transformOrigin: "0 50%",
                transform: `rotateY(${(360 / panels) * i}deg)`,
                clipPath: "polygon(0 48%, 100% 0, 100% 100%, 0 52%)",
                background: `linear-gradient(to right, ${tint}66, ${tint}18 34%, transparent 78%)`,
                filter: "blur(1.5px)",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function StationCard({ l, tint }: { l: Lighthouse; tint: string }) {
  return (
    <div
      className="relative overflow-hidden px-1 py-2"
      style={{
        // Just enough light behind the tower to separate it from the ground,
        // with no edge anywhere. Elevation is declared once, by the glow.
        background:
          "radial-gradient(80% 55% at 50% 26%, color-mix(in srgb, var(--tide-deep) 20%, transparent) 0%, color-mix(in srgb, var(--tide-deep) 2%, transparent) 46%, transparent 74%)",
      }}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3
            style={{ fontSize: "clamp(26.6px,2.85vw,38px)", letterSpacing: "-0.03em" }}
          >
            {l.name}
          </h3>
          <p className="mt-2 text-[length:var(--text-fine)] text-muted-foreground">
            {l.place} · {l.state} · lit since {l.established}
          </p>
        </div>
        <span
          className="pill border px-3 py-1.5 font-mono text-[length:var(--text-fine)]"
          style={{ borderColor: `${tint}55`, color: tint }}
        >
          {l.characteristic}
        </span>
      </div>

      {/* The tower, built from its own record — profile from its shape, daymark
          from its banding, height from the real metres — and turning, because a
          lighthouse is a solid thing and a flat drawing kept saying otherwise. */}
      <style>{`@keyframes ${animationName(l.characteristic)}{${keyframeBody(
        buildSegments(parseCharacteristic(l.characteristic)),
        parseCharacteristic(l.characteristic).period
      )}}`}</style>
      <TowerWithBeams l={l} tint={tint} />

      {/* The figures, said out loud instead of tabulated. */}
      <p className="text-center text-[length:var(--text-body)] leading-relaxed text-foreground/85">
        Its lamp stands{" "}
        <span className="font-mono text-[0.81em]" style={{ color: tint }}>
          {l.focalHeight} m
        </span>{" "}
        above the water and can be seen{" "}
        <span className="font-mono text-[0.81em]" style={{ color: tint }}>
          {nmToKm(l.range)} km
        </span>{" "}
        out to sea.
      </p>

      <blockquote className="mt-5 border-l-2 border-lamp/45 pl-4">
        <p className="text-foreground/90 italic" style={{ fontSize: "clamp(14.7px,1.29vw,17.5px)", lineHeight: 1.5 }}>
          {l.note}
        </p>
      </blockquote>
    </div>
  );
}
