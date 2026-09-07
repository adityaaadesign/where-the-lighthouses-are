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
- **Six versions** at `/v1`–`/v6` + `/versions` gallery (live iframes).
- **v5 Voyage chosen.**
- **Homepage** — hero ribbon (= real track through all 15 stations) scroll-
  resolves into the map, hands off to Voyage. `src/components/home/arrival.tsx`.
- **Design system** — tokens at top of `globals.css`.
- **Sound engine** — synthesised cues + ambient; file override wired.
- **React Bits** — registry configured; ClickSpark, Magnet, CountUp, BlurText,
  DecryptedText, Threads vendored.

Build, `tsc`, and `eslint --max-warnings 0` all clean. All 8 routes static.

## In progress / not started

- **Audio files** — none present. `public/audio/README.md` lists 9 filenames +
  what to search on Pixabay. Synthesis covers everything until then.
- **Homepage below-the-fold** — notation + colophon sections are placeholder-
  thin. Coast explorer (`coast-explorer.tsx`) is now orphaned; either fold into
  the homepage or delete.
- **v1–v4, v6** — kept for reference. Decide whether to delete now that v5 won.

## Known bugs / risks

1. **Browser preview pane renders black when the Claude window is not
   focused.** Environment, not code — confirmed by the tool's own error
   ("page did not finish rendering… window may be behind another window").
   Keep the window in front or screenshots are useless.
2. **Map outline never visually confirmed by the user.** Numerically correct;
   `scripts/data/map-check.svg` was sent for review, no verdict yet. Five
   surfaces depend on it.
3. **Engineering figures are best-effort**, not DGLL-verified. Flagged in the
   colophon. Must stay flagged.
4. **Homepage ships the map path twice** (Arrival + Voyage) — ~512 KB dev HTML.
   Hoist to one shared module if it matters.
5. Natural-Earth-era caveat is gone, but **any new map source must keep the
   official Indian depiction**.

## Next 2–3 steps

1. **Get the map confirmed** by the user, then finish the homepage below the
   fold (notation section with live specimens, real colophon).
2. **Add audio files** to `public/audio/` per its README; retune `gain` values
   in `audio-manifest.ts` once real material is in.
3. **Prune** — delete losing versions and `coast-explorer.tsx`, or consciously
   keep them as portfolio process artefacts.

## Uncommitted

`globals.css`, `page.tsx`, `voyage.tsx`, `sound.ts` modified;
`public/audio/`, `src/components/home/`, `audio-manifest.ts`, `coast-path.ts`
untracked. Last commit `4666d23`.
