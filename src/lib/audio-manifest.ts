/**
 * Recorded audio, when it is present.
 *
 * Pixabay has no audio endpoint on its public API — that API covers images and
 * videos only — so these files cannot be fetched programmatically. Drop them in
 * `public/audio/` using the filenames below and they are picked up automatically;
 * until then every cue falls back to the synthesised engine in `sound.ts`, so
 * the site is never silent and never broken.
 *
 * See `public/audio/README.md` for what to search for on Pixabay.
 * Everything on Pixabay is royalty-free under the Pixabay Content License.
 */

import type { Cue } from "@/lib/sound";

export type Track = {
  /** Path under /public. */
  src: string;
  /** Playback level, 0–1. Recorded material is usually far too loud here. */
  gain: number;
  /** What to search for on Pixabay, if the file is missing. */
  looking_for: string;
};

/** Continuous bed, started when sound is switched on. */
export const AMBIENT: Track = {
  src: "/audio/ambient-sea.mp3",
  gain: 0.28,
  looking_for: "calm ocean waves loop / distant surf ambience, 1–3 minutes",
};

/** Optional second bed, layered under the first at low level. */
export const AMBIENT_MUSIC: Track = {
  src: "/audio/ambient-music.mp3",
  gain: 0.16,
  looking_for:
    "slow ambient drone or cinematic pad, no drums, no melody — something that sits under a map",
};

/**
 * Only the cues the site actually fires. `sound.ts` can synthesise more than
 * this; a cue with no entry here simply never has a file to prefer.
 */
export const CUES: Partial<Record<Cue, Track>> = {
  tick: {
    src: "/audio/tick.mp3",
    gain: 0.3,
    looking_for: "soft UI hover tick, very short",
  },
  click: {
    src: "/audio/click.mp3",
    gain: 0.4,
    looking_for: "muted UI click / soft button press",
  },
  select: {
    src: "/audio/select.mp3",
    gain: 0.42,
    looking_for: "warm marimba or bell note, short decay",
  },
};
