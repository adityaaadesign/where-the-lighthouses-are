# State — 7 Sep 2026

## Complete

- **Notation engine** (`src/lib/lights.ts`) — parses `Fl(3) W 20s` into segments;
  drives keyframes, timing strips, canvas lamps, plain-English text.
- **Data** (`src/lib/lighthouses.ts`) — 15 Indian stations, Gujarat → Bengal,
  incl. Minicoy (Lakshadweep). Simple + advanced fields.
- **Map** — official Indian boundary, north 37.08°N, east 97.39°E. Generated to
  `india-map.generated.ts` (112 KB landmass + 13 coastal state paths).
  Regenerate: `node scripts/build-map.mjs`.
- **Parametric tower illustrations** — silhouette/banding from the data.
- **v5 Voyage chosen**, and the losing five directions have now been deleted.
  `/v5` still exists as the full-chrome version of it.
- **Homepage** — hero ribbon (= real track through all 15 stations) scroll-
  resolves into the map, hands off to Voyage, then **Notation** and
  **Colophon**. All four live in `src/components/home/`.
- **Design system** — tokens at top of `globals.css`.
- **Sound** — 27 generated cues, one engine, a mixer. See below.
- **React Bits** — registry configured; ClickSpark, Magnet, CountUp, BlurText,
  DecryptedText, Threads vendored.

Build, `tsc`, and `eslint --max-warnings 0` all clean. Both routes (`/`,
`/v5`) static.

## Fixed this session

- **8 of 15 stations were stuck permanently lit.** `LightKeyframes` built its
  `@keyframes` from a leftover Iroise-Sea `LIGHTS` array in `lights.ts`, not
  from `LIGHTHOUSES`. Seven station notations therefore named an animation that
  had no matching rule — CSS fails silently there, so those elements kept their
  static style and never blinked. Affected every route. Now built from
  `LIGHTHOUSES` + `SPECIMENS`; verified in-browser, 0 unresolved names, and the
  duty cycles come out right (Fl 5–13% lit, Iso 52%, Oc 87%).
- **Dead Iroise data removed** — the twelve-light French array, the `Light`
  type, `scenePosition`, `primaryColour`. `sea-canvas.tsx` now derives its
  horizon positions from `LIGHTHOUSES` order (west → east).
- **Stale copy** — the site-wide meta description still said "Twelve lights of
  the Iroise Sea" (inherited by `/versions` and `/v1`–`/v6`, which only override
  `title`). Nav wordmark said "Iroise of the East".
- **Homepage below the fold** — `notation.tsx` (anatomy of one string, then the
  four kinds running live at their real periods, each attributed to the station
  that keeps it) and `colophon.tsx` (method, sources, data-honesty note).
  `SPECIMENS` rewritten to be true of *this* coast; `anatomy()` added.

## Pruned this session

Deleted: `/v1`–`/v4`, `/v6`, `/versions`; `beacon`, `chart-table`,
`keepers-desk`, `radar`, `ledger`, `gallery`, `version-nav`,
`coast-explorer`; and `hero-annotations` + `sea-canvas`, which only ever
served the Beacon. `/v5` lost its `VersionNav` (nothing left to navigate to)
and the colophon lost its link to the gallery. `audio-manifest.ts` and
`public/audio/README.md` were trimmed to the three cues still fired — `tick`,
`click`, `select`.

## Five hero directions — awaiting a pick

`/heroes` reviews all five live — each panel is the real route rendered at a
true viewport (desktop / laptop / mobile, switchable) and scaled to fit, with a
sticky jump index. `/hero/1`–`/hero/5` are the full pages.
Only the first screen differs — voyage, notation and colophon are identical in
each, so the comparison is about the opening alone.

1. **Lightfall** — React Bits `LightRays` beam overhead, interior.dev
   `PressDepth` CTA, `ShinyText` eyebrow.
2. **The Optic** — the lens head-on. Panel count and rotation period come from
   `Fl(3) W 20s` via the notation engine; interior.dev `ValueFlash` on the
   bearing readout, shadcn `Badge`.
3. **The Index** — no picture. React Bits `DecryptedText` headline, interior.dev
   `LogoMarquee` carrying all fifteen names with live pips.
4. **The Signal** — one period drawn the width of the screen, reusing
   `TimingStrip`; interior.dev `SegmentedControl` switches station.
5. **Deep Water** — the existing Arrival unchanged, with React Bits `Threads`
   as a live current and an interior.dev `ReadingProgress` landfall bar.
   `Arrival` gained one optional `field` slot for this; default is unchanged.

**If a hero other than 5 wins**, the colophon's opening paragraph still
describes the ribbon-into-map sequence and must be rewritten.

## Vendored animation: what stalls

Three text-animation components were tried on the headline and two were
removed, all for the same reason — **an entrance animation that does not finish
takes the copy with it**, which is the failure this project already hit twice.

- **React Bits `SplitText` — removed, package uninstalled.** GSAP +
  ScrollTrigger do not run while a tab is hidden, but the `once` trigger is
  still consumed, so a page opened in a background tab keeps every character at
  its pre-animation offset permanently. Verified in the browser: characters
  frozen at `translateY` 9.4→25.2 for six seconds while visible. The hero
  headline is now plain markup.
- **interior.dev `TextReveal` — removed.** Same class of problem: parks at
  `opacity: 0` behind `useInView`.
- **`DecryptedText` — kept, but its `encryptedClassName` must not change the
  typeface.** Before animating it renders the real text, so it degrades to
  legible; it was switching the headline to mono until the reveal ran.

Rule of thumb for this project: on the hero headline, animate nothing that can
hide or displace it. Background motion (WebGL fields, CSS beams) is free —
it carries no content.

## Vendored code conventions

`LightRays` carries one **local edit marked in the file**: upstream will not
start WebGL until IntersectionObserver reports the container visible, and a
nested iframe inside a hidden or backgrounded parent never receives that
callback — so hero 1 rendered as a bare gradient in the review gallery. A 600 ms
fallback sets it visible if the observer has said nothing. Re-apply after any
re-pull from the registry.


`src/components/interior/` joins `src/components/reactbits/` under a scoped
ESLint relaxation in `eslint.config.mjs`. interior.dev ships copy-and-own
source, so its `stone-*` palette was mapped onto this project's tokens, and
`LogoMarquee`'s `face()` was changed to show the label beside the mark rather
than `sr-only` behind it. Both are deliberate local edits, not upstream drift.

## Audio (Howler)

A micro-interaction system, not a background track. Twenty-seven cues, one
engine, and almost no audio code anywhere else.

**The vocabulary.** Five families, so the set sounds like one instrument:
*ticks* (band-passed noise, milliseconds long — hover, detents, scroll),
*taps* (a tick with a sine body — presses), *bells* (stacked sines — choices
and confirmations), *movements* (a band pass and a pitch travelling together —
open, close, expand, collapse), *air* (noise swelling and falling — sections,
the beam). Six categories — ui, nav, scroll, three, notify, ambient — each with
its own fader.

**The files are generated.** `node scripts/make-sounds.mjs` writes all 27 from
filters and envelopes; the numbers in that script *are* the sound design. Mono
16-bit WAV at 22.05 kHz, laid out under `public/audio/{ui,navigation,scroll,3d,
notification,ambient}/`. 410 KB on disk, **67 KB over the wire** — 9 cues (40 KB
raw) preloaded, the rest warmed the moment sound is switched on, and the three
long swells left lazy. Only `ambient/sea.mp3` is absent, and the mixer says so.

**`src/lib/audio/cues.ts`** is the design as data: category, level, minimum gap,
voice limit, priority, preload, fades, whether the cue is *unattended*.
**`src/lib/audio/engine.ts`** owns every Howl. Components never build one.

**One delegated listener does almost everything.** `UiSounds` derives a cue from
what the DOM already says — tag, `href` (anchor / internal / external),
`disabled`, `aria-expanded`, input type — so a button is just a button.
Escape hatches: `data-sfx="off"`, `data-sfx-press`, `data-sfx-hover`,
`data-sfx-kind="cta"`. Three places call the engine directly, and each earns
it: the map pans a station by its longitude, Night Watch answers with
success/error, and the R3F scene sounds the beam when it is actually about to
point at the camera.

**Scroll** (`scroll-sounds.tsx`) asks two questions separately: distance (a tick
per 240 px) and speed (silent below 0.35 px/ms; speed sets pitch and level up
to 2.2). Section boundaries are an IntersectionObserver on the middle band of
the screen, and play a slow swell rather than a tick.

**Two rules about when.** Nothing sounds until someone has *both* asked for
sound and touched the page — the preference is remembered, the permission is
not. And reduced motion silences the unattended cues (scroll, section, sea,
beam) while leaving everything that answers a gesture, because that is
feedback; the control stays visible either way, so the choice is still theirs.

Verified: 60 hovers across 60 elements → **2 sounds**. 30 presses in one tick →
**6**. 1800 px of real scrolling under reduced motion → **0**. A slider dragged
its full travel in 60 steps → **6 detents**. Map pan runs −0.85 (Dwarka) to
+0.85 (Sagar Island).

Gone in this pass: the older `SoundProvider`, the `src/lib/sound.ts` Web Audio
synthesiser and `audio-manifest.ts` — two sound systems with two toggles and
two vocabularies, which is one too many of each. Every `cue("tick")` bolted
onto a component went with them; the delegated listener covers all of it.

Four traps worth keeping:

- **Only list sources that exist.** Howler picks the first extension it thinks
  it can decode without checking the file is there, so a hopeful `.webm` ahead
  of a real `.wav` is chosen, 404s, and the cue is written off for the session.
  This silently disabled every cue on the first pass.
- **Hold `Howler.volume(0)` from the first frame.** The per-cue guard already
  refuses to play while disabled, but leaving the master at its default 1 means
  anything slipping past that guard arrives at full volume.
- **Declare panning up front.** `howl.stereo(pan, id)` on a sound that is
  already playing makes Howler rebuild the node chain by stopping and
  restarting it — an audible doubled attack. `stereo: 0.0001` at construction
  (dead centre, but not falsy, which Howler reads as "no panner wanted") puts
  the node in the chain before anything starts. `spatial: true` in `cues.ts`.
- **Warm on arm, not just on toggle.** A returning visitor arrives with the
  preference already on and never presses the control, so the warm-up has to
  happen in `arm()` too. Without it their first expand/close/success was a
  fetch away and arrived late.

## The motion layer

`src/components/motion/`, mounted once in `layout.tsx`:

- **`smooth-scroll.tsx`** — Lenis, driven from GSAP's ticker with
  `lenis.on("scroll", ScrollTrigger.update)`. Both libraries want the frame
  loop; if you let them keep their own, pinned sections drift a frame behind.
- **`lamp-cursor.tsx`** — the pointer is a lamp. Hard core exactly under the
  pointer, soft halo chasing on a slower spring, opens up and labels itself
  over anything pressable (`data-cursor="…"`). Visibility is a *CSS* decision
  (`.lamp-pointer`), not React state — setting state in an effect body is an
  error under this project's lint.
- **`reveal.tsx`** — `Reveal` staggers a section's children in on
  ScrollTrigger; `Magnetic` leans an element toward the pointer.

**`Reveal` has a rescue timer and it is not optional.** This project has twice
shipped content parked at `opacity: 0` behind an animation that never ran. If
the trigger has not fired 2.6s after mount, every property it set is cleared.

**Scroll moves the camera, never the rhythm.** The hero pins and a scrubbed
timeline parts the wordmark, lifts the rest away and writes `approach.value`,
which the 3D scene reads each frame to walk the camera toward the lantern. The
optic keeps true time throughout — the whole site rests on that being real.

**R3F + pinning:** ScrollTrigger transforms the pinned section, so
`getBoundingClientRect` reports a transformed box and the canvas can measure
nothing. `resize={{ offsetSize: true }}` reads layout dimensions instead.

## Three.js / React Three Fiber

`three`, `@react-three/fiber` (v9, React 19), `@react-three/drei` and `gsap`
are installed. Two scenes live in `src/components/optic/three/`:

- **`beacon-scene.tsx`** — the hero. A tower on a headland with real cones of
  light turning about the lantern. The cone geometry carries a vertex-colour
  falloff (bright at the apex, gone by the far end) so additive blending reads
  as light in haze rather than a solid ramp; without it the beams look like
  runways. Camera sits near the beam plane on purpose — from above, horizontal
  beams read as fans lying on the water.
- **The station card is deliberately *not* 3D.** A modelled tower turning on
  its axis read as odd — a lighthouse seen from shore is a silhouette, it does
  not tumble. So the tower is the parametric SVG again and only the *light*
  moves in space: CSS wedges rotating on the Y axis inside a `perspective`,
  anchored at `lampAnchor(l)`, so each foreshortens as it swings away. No
  canvas in the card at all.

Both drive brightness from `intensityAt()` inside `useFrame`, so the 3D is on
the same engine as everything else — no choreography, no hand-tuned loops.

**Canvas sizing:** R3F measures its parent, and only an absolutely-filled box
reports a size reliably. A canvas stuck at 300×150 is usually this — but it is
also what a starved main thread looks like: a 150×150 ocean recomputing vertex
normals every frame kept the hero canvas from ever learning its real size.
96×96 and normals every other frame fixed it. (The other canvas on the page
belongs to the Agentation toolbar, not to us.)

**Spline is not wired up.** It loads a scene authored in Spline's editor from
their CDN; there is no scene to load until one is designed and its URL handed
over. Say the word and it is a small component.

## Coastlight

The project is **Coastlight** — "ever wondered where India's lighthouses are?"
is the question the hero asks. ("Landfall" and "The Optic" were both earlier
names; The Optic is the *section*, not the site.) `layout.tsx`, `/optic` and
`/optic/tune` carry it; `/`, `/heroes` and `/hero/N` still say "Where the
lighthouses are" and want a sweep once the homepage is settled.

`coastlight-hero.tsx` is a night headland, drawn not photographed, because this
project ships no images. A seeded star field, fog on the water, a tower
silhouette, and a beam that turns once every twenty seconds and flashes three
times a turn — because that is Kanyakumari's `Fl(3) W 20s`. The light landing
on the sea blinks off the same keyframes. Glass pill nav and CTA.

Page order: hero → coast → decoder → the optic → night watch.

The brief for this pass was "less technical, more eye candy", so:
- The station card lost its four-cell spec grid. It now draws the tower from
  its own record via `LighthouseIllustration` and says the figures out loud —
  "its lamp stands 53 m above the water and can be seen 37 km out to sea".
- The decoder asks a question instead of labelling fields. Chips read "what
  kind / how many / what colour / how often", and the payoff is the plain
  sentence in the serif.
- Map names are pressable tags with a ground, an edge, a lit state and a hover
  lift, because a name that is a button should look like one.
- The optic leads with the sentence; the notation is a caption under it.
- The six-word strip is gone. Every term in it is explained inline anyway.

### Tailwind arbitrary values are unreliable here

Repeatedly bitten: `z-[999]`, `w-[min(18rem,72vw)]`, `text-[clamp(...)]`,
`min-h-[76svh]` and `h-[7px] w-[7px]` all silently failed to generate — the
last one gave the hero lamps a 0×0 box, so they were invisible while present in
the DOM. Anything load-bearing (size, stacking, position) in these components is
set with inline `style` instead. Worth a proper look at the Tailwind v4 +
Turbopack content scan; until then, do not trust an arbitrary value to render.

## The Optic, on localhost

`/optic` is what a visitor gets. `/optic/tune` is the same component with a
**Parameters & knobs** panel bolted on — `<OpticView tune />`, one prop. The
panel is an authoring tool only; it never renders on the public route, so
tuning there is tuning the real page rather than a preview of it.

Built on the existing engine, not a copy of it: `notationOf()` was added to
`lights.ts` as the inverse of the parser, and `describeCharacteristic()` now
mentions the second half of a composite group (no station uses one, but the
tuner can build them). `TimingStrip` takes an optional `colour` override for
the custom tint.

**There is no requestAnimationFrame anywhere in it.** The dialled-in
characteristic is turned into real `@keyframes` by `keyframeBody()` and
injected as a `<style>`, so the lamp, the beams, the timing strip and all
fifteen map pips run on one clock the browser owns and cannot drift apart.

Sections: the optic · a decoder that takes the notation apart a field at a
time · the coast map (click a station, the optic becomes it) · a 23-entry
glossary in `src/lib/terms.ts` · Night Watch, a name-that-rhythm game. Terms
are explained inline by `<Term k="...">`, which renders its definition in flow
rather than positioned against the viewport — nothing to go stale on scroll.

Two defects found and fixed while building: SVG rim marks used full-precision
trig, which serialises differently on server and client and tripped a
hydration mismatch (now rounded to 3dp); and sliders whose visible label
carries a `<Term>` fell back to their raw id as the accessible name, so they
announced as "g1" (now an explicit `a11y` prop).

## In progress / not started

- **The sea bed** — `public/audio/ambient/sea.mp3` is the one cue with no file.
  Everything else is generated; a usable sea is minutes long and has no business
  being synthesised. Drop one in and the "Sea, underneath" switch starts
  working. See `public/audio/README.md`.
- **Page transitions are wired but unexercised.** `RouteSounds` plays a
  transition and ducks the bed on a pathname change, but the site has no
  same-tab internal link — every one is a hash anchor or `target="_blank"` —
  so nothing triggers it yet. It will work the day a `<Link>` appears.
- **All six vendored React Bits are now unused** — BlurText, ClickSpark,
  CountUp, DecryptedText, Magnet, Threads. They only ever appeared in the
  deleted directions. Left in place deliberately: they are a vendored
  dependency with a scoped ESLint carve-out, and re-adding one is a single
  `npx shadcn add` away. Delete them if the homepage is never going to use one.

## Known bugs / risks

1. **Browser preview pane renders black / returns stale frames when the Claude
   window is not focused.** Environment, not code. Screenshots of a long page
   after a programmatic scroll are the worst case; hiding the other sections so
   the target sits at scroll 0 works around it. DOM/`innerText` checks are
   unaffected and are the reliable path.
2. **Map outline never visually confirmed by the user.**
   `scripts/data/map-check.svg` exists (regenerate with `node
   scripts/build-map.mjs`). Numerically correct; five surfaces depend on it.
3. **Engineering figures are best-effort**, not DGLL-verified. Flagged in the
   colophon. Must stay flagged.
4. **Homepage ships the map path twice** (Arrival + Voyage) — ~512 KB dev HTML.
   Hoist to one shared module if it matters.
5. **Any new map source must keep the official Indian depiction.**
6. A named animation with no `@keyframes` rule fails *silently* and leaves the
   element permanently lit. `LightKeyframes` must cover every notation that is
   actually rendered — see the note in that file before adding data.

## Next 2–3 steps

1. **Get the map confirmed** by the user (`scripts/data/map-check.svg`) — sent
   for review 7 Sep, still no verdict. Five surfaces depend on it.
2. **Add a sea bed** at `public/audio/ambient/sea.mp3` (the only missing cue).
3. **Decide on the vendored React Bits**, now that nothing imports them.

## Uncommitted

Nothing.
