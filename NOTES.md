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

Nothing. Last commit is the stuck-lights fix, the homepage below-the-fold work
and the prune.
