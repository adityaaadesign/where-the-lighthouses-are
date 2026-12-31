# Coastlight: where the lighthouses are

An interactive map of fifteen working lighthouses on the Indian coast. Each one blinks its light code in real time.

**[See it live](https://where-the-lighthouses-are.vercel.app)** (best experienced with audio)

[![The Coastlight wordmark on a night sky, above the line "Ever wondered where India's lighthouses are?"](docs/cover.png)](https://where-the-lighthouses-are.vercel.app)

## What it does

Sailors tell lighthouses apart by how they flash. Charts write that rhythm in a short code: `Fl(2) W 20s` means two white flashes every twenty seconds. This site reads the code and plays it back.

- **The coast:** pick a lighthouse from Dwarka to Sagar Island and see its tower, its light and a note about it.
- **The decoder:** takes the code apart one piece at a time, in plain English.
- **The optic:** the lens seen head-on, with its beams and a timing strip on the same clock.
- **Night watch:** a five-round game where you match a blinking light to its code.

## How it works

- **One parser runs every light.** [`src/lib/lights.ts`](src/lib/lights.ts) turns the code into on and off segments. The CSS animations, the timing strips, the 3D beam and the written description all come from those segments.
- **The map is made at build time.** [`scripts/build-map.mjs`](scripts/build-map.mjs) turns the coordinates and boundary into plain SVG paths, so no mapping library is sent to the browser.
- **The towers are drawn from data.** Shape, bands and height come from each lighthouse's record.
- **The sound is synthesised.** [`src/lib/audio/recipes.ts`](src/lib/audio/recipes.ts) holds the recipes for 27 short cues. The sea, wind, drone and foghorn are generated live in the browser.

You can use it with a keyboard, and it follows the reduced motion setting.

Built with Next.js 16, React 19, TypeScript, Tailwind CSS 4, React Three Fiber, GSAP and Howler.

## Run it

You need Node.js 20.9 or later.

```bash
git clone https://github.com/adityaaadesign/where-the-lighthouses-are.git
cd where-the-lighthouses-are
npm install
npm run dev
```

Then open http://localhost:3000. The first run downloads two fonts from Fontshare, because their licence doesn't allow them to be stored in this repository.

## About the data

**Not for navigation.** In December 2026 every record was checked against published lists: the US NGA List of Lights (Pub. 112, as copied by [mapped.earth](https://mapped.earth)), station records from India's Directorate General of Lighthouses and Lightships, and Russ Rowlett's [Lighthouse Directory](https://www.ibiblio.org/lighthouse/). Those lists sometimes disagree, and lights change. The notes at the top of [`src/lib/lighthouses.ts`](src/lib/lighthouses.ts) say which source each figure uses. The gap between flashes in a group is approximate.

The map uses the official Indian depiction of the boundary.

## Credits

- Designed and built by [Aditya](https://github.com/adityaaadesign), with [Claude Code](https://claude.com/claude-code).
- Clash Display and Gambetta by Indian Type Foundry, used under the [ITF Free Font License](https://www.fontshare.com/licenses/itf-ffl).
- Boundary data from [udit-001/india-maps-data](https://github.com/udit-001/india-maps-data), which collects it from public sources.
