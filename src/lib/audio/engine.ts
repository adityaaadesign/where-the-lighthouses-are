import { Howl, Howler } from "howler";
import { CUES, ESSENTIAL, type CueId } from "@/lib/audio/cues";
import { play as synthesise, type Cue as SynthCue } from "@/lib/sound";

/**
 * The audio manager.
 *
 * One module owns every Howl on the site. Components never construct one; they
 * ask for a cue by name and this decides whether it is allowed to sound, how
 * loud, and whether it should be a file or a synthesised stand-in.
 *
 * Three rules it will not break:
 *
 *  1. Nothing plays until someone asks for sound. Not on load, not on the first
 *     click — only after the toggle is turned on. Sound arriving uninvited is
 *     the single rudest thing a site can do.
 *  2. Anyone who has asked for reduced motion gets silence, and the toggle
 *     stays off. That preference is about vestibular and attention load, and
 *     unexpected audio is squarely part of it.
 *  3. A cue can never pile up on itself. Every one carries a minimum gap.
 */

type State = {
  enabled: boolean;
  volume: number;
  ambient: boolean;
};

const STORE = "coastlight.audio";

let state: State = { enabled: false, volume: 0.7, ambient: false };
const howls = new Map<CueId, Howl>();
const lastPlayed = new Map<CueId, number>();
const missing = new Set<CueId>();
const listeners = new Set<(s: State) => void>();

/* -------------------------------------------------------------------------
 * State, and who is watching it
 * ---------------------------------------------------------------------- */

export function getState(): State {
  return state;
}

export function subscribe(fn: (s: State) => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function commit(next: Partial<State>) {
  state = { ...state, ...next };
  Howler.volume(state.enabled ? state.volume : 0);
  try {
    localStorage.setItem(STORE, JSON.stringify(state));
  } catch {
    // Private browsing. The preference simply will not survive the session.
  }
  for (const fn of listeners) fn(state);
}

export function prefersQuiet(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Reads a stored preference but never turns sound on by itself. */
export function restore() {
  // Hold the master at zero from the very first frame. The per-cue guard in
  // emit() already refuses to play while disabled, but leaving Howler's master
  // at its default 1 means anything that ever slips past that guard arrives at
  // full volume. Belt and braces, on the one thing you cannot take back.
  Howler.volume(0);
  if (prefersQuiet()) return;
  try {
    const raw = localStorage.getItem(STORE);
    if (!raw) return;
    const saved = JSON.parse(raw) as Partial<State>;
    // Volume and the ambient choice come back; `enabled` does not. Returning
    // to a page and being played at is the same rudeness as autoplay.
    commit({
      volume: typeof saved.volume === "number" ? saved.volume : state.volume,
      ambient: Boolean(saved.ambient),
      enabled: false,
    });
  } catch {
    /* ignore a corrupt entry */
  }
}

/* -------------------------------------------------------------------------
 * Loading
 * ---------------------------------------------------------------------- */

function load(id: CueId): Howl | null {
  if (missing.has(id)) return null;
  const existing = howls.get(id);
  if (existing) return existing;

  const spec = CUES[id];
  const howl = new Howl({
    src: spec.src,
    volume: spec.volume,
    loop: spec.loop ?? false,
    preload: true,
    html5: Boolean(spec.loop), // stream the long one, decode the short ones
    onloaderror: () => {
      // No file for this cue. Fall back to synthesis rather than silence —
      // see the note on `emit`.
      missing.add(id);
      howls.delete(id);
    },
  });

  howls.set(id, howl);
  return howl;
}

/** Fetch the handful of cues that have to answer with no delay. */
export function preloadEssential() {
  for (const id of ESSENTIAL) load(id);
}

/* -------------------------------------------------------------------------
 * Playing
 * ---------------------------------------------------------------------- */

/** Cue names the synthesiser already knows, for anything with no file. */
const SYNTH_EQUIVALENT: Partial<Record<CueId, SynthCue>> = {
  hover: "tick",
  click: "click",
  select: "select",
  transition: "sweep",
  sweep: "sweep",
};

export type PlayOptions = {
  /** -1 hard left, 1 hard right. Only used where it means something. */
  pan?: number;
  /** Multiplies the cue's resting volume, for one shot. */
  gain?: number;
  /** Ignore the cue's minimum gap. */
  force?: boolean;
};

export function emit(id: CueId, opts: PlayOptions = {}) {
  if (!state.enabled || prefersQuiet()) return;

  const spec = CUES[id];
  const now = performance.now();
  const gap = spec.throttle ?? 0;
  if (!opts.force && gap) {
    const last = lastPlayed.get(id) ?? -Infinity;
    if (now - last < gap) return;
  }
  lastPlayed.set(id, now);

  const howl = load(id);
  if (!howl) {
    // The file is absent. The site stays audible on the synthesiser that
    // predates this module — quieter and plainer, but never silent.
    const fallback = SYNTH_EQUIVALENT[id];
    if (fallback) synthesise(fallback);
    return;
  }

  const sound = howl.play();
  const vol = spec.volume * (opts.gain ?? 1);
  howl.volume(vol, sound);
  if (typeof opts.pan === "number") {
    howl.stereo(Math.max(-1, Math.min(1, opts.pan)), sound);
  }
  if (spec.fade) {
    howl.fade(0, vol, spec.fade.in * 1000, sound);
  }
}

/**
 * A cue that travels across the stereo field while it plays.
 *
 * Used for exactly one thing: the beam crossing you. A beam sweeping past is
 * the only sound on this site with a direction, so it is the only one that
 * earns a moving pan — everything else stays where it is, because panned
 * interface clicks are a gimmick and they get tiring fast.
 */
export function emitMoving(
  id: CueId,
  from: number,
  to: number,
  ms: number,
  gain = 1
) {
  if (!state.enabled || prefersQuiet()) return;

  const spec = CUES[id];
  const now = performance.now();
  const gap = spec.throttle ?? 0;
  if (gap && now - (lastPlayed.get(id) ?? -Infinity) < gap) return;
  lastPlayed.set(id, now);

  const howl = load(id);
  if (!howl) return; // no synthesised stand-in: better silent than wrong

  const sound = howl.play();
  howl.volume(spec.volume * gain, sound);
  howl.stereo(from, sound);

  const start = performance.now();
  const step = () => {
    const t = Math.min(1, (performance.now() - start) / ms);
    // Ease so the pass feels like it accelerates through the middle.
    const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    howl.stereo(from + (to - from) * e, sound);
    if (t < 1 && howl.playing(sound)) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* -------------------------------------------------------------------------
 * The bed
 * ---------------------------------------------------------------------- */

export function setAmbient(on: boolean) {
  commit({ ambient: on });
  if (!state.enabled) return;

  const spec = CUES.ambient;
  const howl = load("ambient");
  if (!howl) return; // no bed file; the site is simply quiet between cues

  if (on) {
    if (!howl.playing()) {
      const s = howl.play();
      howl.volume(0, s);
      howl.fade(0, spec.volume, (spec.fade?.in ?? 2) * 1000, s);
    }
  } else if (howl.playing()) {
    howl.fade(howl.volume(), 0, (spec.fade?.out ?? 1.5) * 1000);
    howl.once("fade", () => howl.stop());
  }
}

/* -------------------------------------------------------------------------
 * The controls a person actually touches
 * ---------------------------------------------------------------------- */

/**
 * Turning sound on is the explicit interaction the whole module waits for —
 * it is the first moment anything is allowed to make a noise, and the first
 * moment anything beyond the essentials is fetched.
 */
export function setEnabled(on: boolean) {
  if (on && prefersQuiet()) return;
  commit({ enabled: on });

  if (on) {
    preloadEssential();
    emit("transition", { force: true, gain: 0.7 });
    if (state.ambient) setAmbient(true);
  } else {
    const bed = howls.get("ambient");
    if (bed?.playing()) {
      bed.fade(bed.volume(), 0, 600);
      bed.once("fade", () => bed.stop());
    }
  }
}

export function toggle() {
  setEnabled(!state.enabled);
}

export function setVolume(v: number) {
  commit({ volume: Math.max(0, Math.min(1, v)) });
}

export function teardown() {
  for (const howl of howls.values()) howl.unload();
  howls.clear();
  lastPlayed.clear();
  listeners.clear();
}
