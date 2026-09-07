# Audio

Every sound already works without any file here — each cue is synthesised in
`src/lib/sound.ts`. Dropping a file in this folder **overrides** the synthesised
version for that cue. Nothing breaks if a file is missing, and you can add them
one at a time.

## Why these aren't downloaded automatically

Pixabay's public API covers **images and videos only** — there is no audio or
music endpoint, and audio downloads go through the site rather than an API. So
these have to be fetched by hand. Everything on Pixabay is royalty-free under the
[Pixabay Content License](https://pixabay.com/service/license-summary/), which
allows commercial use without attribution.

## What to get

Search [pixabay.com/sound-effects](https://pixabay.com/sound-effects/) and
[pixabay.com/music](https://pixabay.com/music/), download as MP3, rename to the
filename below, and drop it in this folder.

| Filename            | What to search for                                                     | Used by |
| ------------------- | ---------------------------------------------------------------------- | ------- |
| `ambient-sea.mp3`   | calm ocean waves loop, distant surf — 1–3 min, no gulls, no music       | Background bed, everywhere |
| `ambient-music.mp3` | slow ambient drone or cinematic pad — no drums, no melody               | Second bed, sits under the first |
| `tick.mp3`          | soft UI hover tick, very short                                          | Hover on nav, switches, sort headers |
| `click.mp3`         | muted UI click / soft button press                                      | Buttons and links |
| `select.mp3`        | warm marimba or bell note, short decay                                  | Selecting a station; arriving at one on the voyage |
| `switch-on.mp3`     | mechanical toggle switch on, analog                                     | The Keeper's Desk switchboard |
| `switch-off.mp3`    | mechanical toggle switch off                                            | The Keeper's Desk switchboard |
| `ping.mp3`          | sonar ping / radar blip, clean and short                                | The Radar sweep |
| `close.mp3`         | soft UI dismiss / panel close                                           | Closing a panel |

## Two things worth knowing

**Keep them short.** Interaction cues should be well under 300 ms or they pile up
and turn to mush when you move quickly across the map.

**Levels are set in code, not in the file.** Each entry in
`src/lib/audio-manifest.ts` carries a `gain` between 0 and 1. Stock effects are
usually far too loud in this context — if something jumps out, lower the gain
there rather than re-editing the audio.

The loops (`ambient-sea`, `ambient-music`) should loop seamlessly; a file that
clicks at the loop point will click every time it comes round.
