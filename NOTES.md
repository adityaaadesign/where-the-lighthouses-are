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
- **Sound engine** — synthesised cues + ambient; file override wired.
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

One module owns every Howl: `src/lib/audio/engine.ts`. Components never build
one — they call `useAudio().play("click")` or, more often, nothing at all,
because hover and press sound through a single delegated listener
(`UiSounds` in `components/audio/audio-provider.tsx`). Presentation stays
presentation; opt an element out with `data-sound="off"` or name a cue with
`data-sound="select"`.

`src/lib/audio/cues.ts` is the sound design as data — level, throttle, preload,
fades, per cue.

**The files are generated.** `node scripts/make-sounds.mjs` synthesises all
five from first principles (filters and envelopes in that script) and writes
them to `public/audio`. 258 KB total. No licensing, no taste lottery, fully
tunable. `ambient-sea.mp3` is deliberately absent — drop one in and the "Sea,
underneath" switch starts working.

Verified behaviour: master volume is **0** before the toggle is pressed and only
`hover/click/select` are fetched; pressing it lazy-loads the rest. 48 rapid
hover events produce **one** play.

Two traps worth keeping:

- **Only list sources that exist.** Howler picks the first extension it thinks
  it can decode without checking the file is there, so a hopeful `.webm` ahead
  of a real `.wav` is chosen, 404s, and the cue is written off for the session.
  This silently disabled every cue on the first pass.
- **Hold `Howler.volume(0)` from the first frame.** The per-cue guard already
  refuses to play while disabled, but leaving the master at its default 1 means
  anything slipping past that guard arrives at full volume.

Cues with no file fall back to the pre-existing Web Audio synthesis in
`src/lib/sound.ts`, so the site is never silent. The older `SoundProvider` is
still mounted for the legacy `/`, `/heroes`, `/hero/N` and `/v5` routes.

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

- **Audio files** — none present. `public/audio/README.md` lists the filenames
  and what to search on Pixabay; they have to be fetched by hand (no audio API).
  Synthesis covers everything until then. Retune `gain` in `audio-manifest.ts`
  once real material is in.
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
2. **Add audio files** to `public/audio/` per its README.
3. **Decide on the vendored React Bits**, now that nothing imports them.

## Uncommitted

Nothing.
