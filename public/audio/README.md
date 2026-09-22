# The sound

Twenty-seven cues, all of them generated. Nothing in here was downloaded.

```bash
node scripts/make-sounds.mjs
```

That script renders every recipe in `src/lib/audio/recipes.ts` to a file here.
The recipes are the sound design — the frequencies, lengths and decay curves in it *are* the
instrument — so a cue is retuned by changing a number there and running it
again, never by editing a `.wav`.

## Why generated

Pixabay has no audio endpoint on its public API, so library clips cannot be
fetched programmatically, and hand-picking twenty-seven of them is a licensing
and taste lottery. More to the point, cues that have to sound like one
instrument cannot be assembled from twenty-seven unrelated recordings. Five
families — ticks, taps, bells, movements, air — built from the same handful of
functions is what makes the set cohere.

Mono 16-bit PCM WAV at 22.05 kHz. Nothing here carries content above about
5 kHz, so the ceiling costs nothing audible and halves every file. The whole
language is roughly 850 KB on disk, of which about 40 KB is preloaded; the rest
is fetched the first time it is actually needed.

## Layout

| Folder          | What lives there                                            |
| --------------- | ----------------------------------------------------------- |
| `ui/`           | hover, click, press, release, cta, disabled, toggles, detent, focus, select, expand, collapse, copy |
| `navigation/`   | hover, click, open, close, external, transition              |
| `scroll/`       | tick, section                                                |
| `3d/`           | enter, sweep, snap                                           |
| `notification/` | success, error                                               |

`src/lib/audio/cues.ts` is the other half of this: it says how loud each one is,
how often it may retrigger, how many may sound at once and which are fetched up
front.

## The background has no file

The bed behind the "Background" switch is synthesised live in the browser by
`src/lib/audio/bed.ts` — noise shaped into sea, foam and wind, a detuned
minor drone that can walk a rhythm, and a distant foghorn. It never loops, costs
no download, and is tuned in the development sound lab.
