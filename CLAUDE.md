@AGENTS.md

# Where the Lighthouses Are

Portfolio piece. Fifteen working lighthouses of the Indian coast. Next.js 16
(App Router, Turbopack) · React 19 · Tailwind v4 · shadcn/ui (`base-nova`, Base
UI under the hood, **not** Radix).

## Commands

```bash
npm run dev                  # dev server, port 3000
npm run build                # all routes must stay statically prerendered
npx tsc --noEmit             # must be clean
npx eslint src --max-warnings 0   # must be clean; React-compiler rules are ON
node scripts/build-map.mjs   # regenerate src/lib/india-map.generated.ts
```

Add components:

```bash
npx shadcn@latest add <name>                    # shadcn
npx shadcn@latest add @react-bits/<Name>-TS-TW  # React Bits (registry configured)
```

Never run dev servers with the Bash tool — use `preview_start`.

## Routes

**One route: `/`.** It is the whole site — hero, the coast, the decoder, the
instrument, night watch, colophon. `/optic`, where this used to live while it
was one direction among several, 308s to `/` from `next.config.ts`.

Everything else was deleted on promotion: the old homepage (Arrival, Voyage,
Notation), the five-hero review gallery at `/heroes` and `/hero/N`, `/v5`, and
the author-only knobs at `/optic/tune` along with `ControlPanel`. The optic now
renders at the defaults in `components/optic/state.ts`; change a number there
to retune it.

## Architecture

**The notation engine is the single source of truth.** `src/lib/lights.ts` parses
admiralty strings (`Fl(2) W 20s`) into on/off segments. Those segments produce:
the CSS `@keyframes` every blinking element uses, the to-scale timing strips, the
canvas lamp intensity, and the plain-English sentence in
`describeCharacteristic()`. Change a characteristic string and everything
downstream changes. Never hand-author a blink loop or duplicate a description.

**Map geometry is generated, never hand-edited.** `scripts/stations.mjs` holds
the station coordinates (source of truth). `scripts/build-map.mjs` projects them
and the boundary through one shared Mercator and writes
`src/lib/india-map.generated.ts`. No mapping library ships to the browser.

- The India boundary **must** be the official Indian depiction — J&K in full,
  Ladakh included, north to 37.08°N. Natural Earth is wrong for this (stops at
  35.50°N, gives Aksai Chin to China) and was replaced for exactly that reason.
- Districts in the source share no arcs, so `topojson.merge` does **not** work.
  Per-state paths are concatenated and filled with `fill-rule: nonzero` to get
  the silhouette; the coastline is lifted from that silhouette with an SVG
  dilate/subtract edge filter, never stroked.
- `scripts/data/` is gitignored (4 MB third-party GeoJSON from
  `udit-001/india-maps-data`). The generated module is committed so the app
  builds without it.

**Illustrations are parametric.** `lighthouse-illustration.tsx` draws each tower
from its own `shape`/`band`/height record. No images.

**Sound is one system, and the cues are generated.** `src/lib/audio/cues.ts` is
the sound design as data — category, level, minimum gap, voice limit, priority,
what is preloaded. `src/lib/audio/engine.ts` owns every Howl on the site;
components never construct one. Every cue is a recipe of filters and envelopes
in `src/lib/audio/recipes.ts`; `node scripts/make-sounds.mjs` renders them to
the 27 WAVs, so retuning a cue means changing a number there, not editing an
asset. The dev sound lab renders the same recipes live.

- Almost nothing calls the engine directly. One delegated listener in
  `UiSounds` derives a cue from what the DOM already says — tag, href, disabled,
  `aria-expanded` — so presentation components stay presentation. The escape
  hatches are `data-sfx="off"`, `data-sfx-press`, `data-sfx-hover` and
  `data-sfx-kind="cta"`.
- The exceptions earn it: the map pans a station by its longitude, Night Watch
  answers with success/error, and the R3F scene sounds the beam when it is
  actually about to point at the camera.
- Sound is **on by default**, but nothing is heard until the first real gesture
  (pointerdown or keydown) arms the page — browsers refuse audio before one. A
  visitor who switches it off is remembered (`coastlight.audio.v3`; the key was
  bumped because every v2 visit had stored `enabled:false` unchosen). Reduced motion silences the unattended cues (scroll, sea, beam) and
  leaves the ones that answer a press, because that is feedback.
- The background has no file: `src/lib/audio/bed.ts` synthesises it live
  (sea, foam, wind, a minor drone, a foghorn) through Howler's context and
  master. Its drone can walk a rhythm — Rupak taal, the Andalusian cadence,
  tresillo, or Kanyakumari's own Fl(2) 20s read through the notation engine.
  `BED_DEFAULT` is what ships. It plays whenever sound is on, unless turned off.
- The shipped voice (`VOICE` in `recipes.ts`) multiplies every recipe's
  pitch, brightness, length and level; `FLAT` is the recipes as written.
  Focus, transition, scroll and section ship muted (volume 0 in `cues.ts`),
  and the beam category ships at 0 — both are choices, not bugs.

**Type is six faces, one job each, all self-hosted.** Chosen by eye in the
type lab and written into the unlayered "TYPE ROLES" block of `globals.css`:

| Role | Face | Token |
| --- | --- | --- |
| Headings h1–h3 | Bricolage Grotesque 350, line-height 1.2 | `--font-display` |
| Wordmark "Coast" | Clash Display 500 | `--font-wordmark` |
| Wordmark "light" | Plus Jakarta Sans 300 italic | `--font-light` |
| Hero line | Gambetta 400 italic | `--font-sub` |
| Body | Archivo | `--font-sans` |
| Labels & figures | Inter 400, tracked 0.105em | `--font-mono` |

The Google faces come through `next/font/google` (downloaded at build, served
from this origin); Clash Display and Gambetta are Indian Type Foundry faces
fetched into `src/app/fonts/` by `scripts/get-fonts.mjs` before every dev and
build, one weight and style each — so they have no other weights to give. **Never
commit them:** their licence forbids redistribution, repositories included, and
this repo is public. `--font-mono` is a name kept for
the role; the face is not monospaced, so use `tabular-nums` where digits must
line up.

- Role sizes are scaled by redefining the `--text-*` tokens on the role's own
  elements (headings ×0.95, reading text ×0.92, labels ×0.81). Inline
  `clamp()` sizes were multiplied by hand to match; keep them in step.
- **Nothing is set under 11px, at any width.** `--text-min` is the floor and
  the role scales clamp to it rather than going under it. Labels were Inter
  275 at 8–10px and were the least legible text on the page; they are 400 now.
  The map scales its name tags so they never render under 11px either.
- **Headings are never italic.** Emphasis comes from the lamp colour. An
  italicised word inside an upright heading is the loudest signal that a page
  was generated rather than designed; it was here four times. Italic is allowed
  in the wordmark and the hero line only: Archivo ships upright, so an italic
  anywhere else would be a slant the browser fakes.

**Design tokens live at the top of `src/app/globals.css`.** One ground ramp
(`--ink-950…600`), one warm light (`--lamp`), one cold water (`--tide`), plus the
real `--sector-red`/`--sector-green` a navigator sees. Type scale is
`--text-meta…--text-hero`. Use tokens, not literals.

## Dev labs

In `npm run dev` only, two pills sit top-right: **Type lab** (face, weight,
tracking, line height, style and size for each text role, plus one face for the
whole site) and **Sound lab** (palette, mixer, every cue's recipe parameters,
and the live-synthesised background in `src/lib/audio/bed.ts`). Both save to
localStorage (`coastlight.lab.type`, `coastlight.lab.sound`), and "Copy my
picks" produces a message listing every change. They are reached only through
the dev-only dynamic import in the layout, so none of it ships. When picks come
back, bake them in: self-host any new face via `next/font/local`, move numbers
into `recipes.ts` / `cues.ts` / `bed.ts` and regenerate the WAVs.

## Conventions

- **Lint is strict and non-negotiable.** `react-hooks/purity`, `refs`,
  `set-state-in-effect` are errors. No `performance.now()` in render, no ref
  writes during render (put them in an effect), no `setState` directly in an
  effect body. Fix the code; don't disable the rule.
- Vendored React Bits live in `src/components/reactbits/` with a **scoped**
  ESLint relaxation in `eslint.config.mjs`. That relaxation stops at that
  directory. Keep them close to upstream so they can be re-pulled.
- **Never park content at `opacity: 0` waiting on an animation.** A stalled
  animation then hides real content. Anything that animates in from hidden must
  go through `guardReveal` (`components/motion/rescue.ts`), which polls for the
  one invariant that matters — nothing on screen may be invisible. Read the
  comment in that file before changing it: the three obvious implementations
  (a flat timer, a `played` flag, an IntersectionObserver) each failed in a way
  that looked fine.
- **The page has a ground.** `components/motion/ground.tsx` is one fixed
  backdrop whose layers cross-fade on a scrubbed timeline, so sections below the
  hero sit in a continuous night rather than on a flat fill. Sections should not
  reintroduce their own opaque panels; let the ground show through.
- **No eyebrow above a heading.** A kicker over a display heading is banned
  outright — the heading carries its own weight. Corner captions next to content
  (the optic's "Inside the lantern") are a different thing and are fine.
- **Labels are sentence case, never tracked capitals.** The one exception is
  "Best experienced with audio" in the hero. An outlined pill always means a
  control; a code or a score on its own is plain text.
- **On-page copy says "code"** for a light characteristic, and uses no long
  dashes or middle dots.
- Base UI's `Collapsible` height/starting-style handshake is unreliable here — a
  `useState` + conditional render was used instead. Don't reintroduce it.
- Anchors rendered through shadcn `Button` need `nativeButton={false}`.
- Literal `//` at the start of JSX text parses as a comment — wrap in braces:
  `{"// Fifteen stations"}`.
- Respect `prefers-reduced-motion`; `[data-light-anim]` is the hook that stops
  all blinking.

## Data honesty

Names, states, coordinates, structures and histories are held to a high bar.
Every record was checked on 2026-12-31 against NGA Pub. 112, DGLL master ledgers
and Rowlett's Lighthouse Directory. The header of `src/lib/lighthouses.ts` says
which source each figure uses and where they conflict. Change a figure only with
a source, and keep the colophon's "Not for navigation" note.

Lens panels are placed by `panelAngles()` in `lights.ts`, from the same timed
segments as the flashes. Never space them evenly.
