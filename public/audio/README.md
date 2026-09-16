# Audio

These files are **generated, not downloaded**:

```bash
node scripts/make-sounds.mjs
```

Pixabay has no audio API, and hand-picking library clips is a licensing and
taste lottery. So every interface cue is synthesised from first principles in
that script and committed. The numbers in it *are* the sound design — change a
filter frequency or an envelope and re-run.

| File             | What it is                                    | Size   |
| ---------------- | --------------------------------------------- | ------ |
| `hover.wav`      | A dull tick. Barely a sound.                  | 4 KB   |
| `click.wav`      | Soft transient with a little body under it.   | 8 KB   |
| `select.wav`     | Warm short bell, for something actually chosen | 47 KB |
| `transition.wav` | Low air moving, for arriving somewhere        | 69 KB  |
| `sweep.wav`      | The beam going past. Panned live in the 3D scene | 129 KB |

Uncompressed WAV is the right call at this length: every cue is under two
seconds, so the file is kilobytes and there is no decode cost worth naming.

## The one file that is not here

`ambient-sea.mp3` — the bed under everything. A usable one is minutes long and
has no business in a repo, so it is not committed. Drop an mp3 at that exact
path and the "Sea, underneath" switch in the sound control starts working;
until then it is honest about having nothing to play.

Search [pixabay.com/sound-effects](https://pixabay.com/sound-effects/) for calm
ocean waves, 1–3 minutes, no gulls and no music. Everything there is
royalty-free under the [Pixabay licence](https://pixabay.com/service/license-summary/).

## Rules the engine will not break

See `src/lib/audio/engine.ts`. In short: nothing sounds until the toggle is
pressed, `prefers-reduced-motion` means silence and the toggle stays off, and
every cue carries a minimum gap so it can never pile up on itself.

**Only list files that exist** in `src/lib/audio/cues.ts`. Howler picks the
first source whose extension it thinks it can decode — it does not check the
file is there — so a hopeful `.webm` in front of a real `.wav` gets chosen,
404s, and writes the cue off for the session.
