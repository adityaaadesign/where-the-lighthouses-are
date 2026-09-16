# The sound

Twenty-seven cues, all of them generated. Nothing in here was downloaded.

```bash
node scripts/make-sounds.mjs
```

That script writes every file in these folders from filters and envelopes. It
is the sound design — the frequencies, lengths and decay curves in it *are* the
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
language is roughly 410 KB on disk, of which about 40 KB is preloaded; the rest
is fetched the first time it is actually needed.

## Layout

| Folder          | What lives there                                            |
| --------------- | ----------------------------------------------------------- |
| `ui/`           | hover, click, press, release, cta, disabled, toggles, detent, focus, select, expand, collapse, copy |
| `navigation/`   | hover, click, open, close, external, transition              |
| `scroll/`       | tick, section                                                |
| `3d/`           | enter, sweep, snap                                           |
| `notification/` | success, error                                               |
| `ambient/`      | the bed — **not committed**, see below                       |

`src/lib/audio/cues.ts` is the other half of this: it says how loud each one is,
how often it may retrigger, how many may sound at once and which are fetched up
front.

## The one file that is not generated

`ambient/sea.mp3` — a continuous sea bed, behind the "Sea, underneath" switch in
the mixer. A usable one is minutes long and has no business being synthesised or
committed, so it is absent, and the mixer says so plainly rather than leaving a
switch that looks on.

Drop an mp3 at `public/audio/ambient/sea.mp3` and it starts working. Look for
calm ocean waves or distant surf, one to three minutes, seamlessly looping, no
gulls and no music. Everything on Pixabay is royalty-free under the Pixabay
Content License.
