import type { Howl } from "howler";
import {
  CATEGORIES,
  CUES,
  ESSENTIAL,
  type Category,
  type CueId,
} from "@/lib/audio/cues";
import type { Bed, BedPlayer } from "@/lib/audio/bed";

/**
 * The audio manager.
 *
 * One module owns every Howl on the site. Components never construct one; they
 * ask for a cue by name and this decides whether it is allowed to sound, how
 * loud, where in the stereo field, and at what pitch.
 *
 * Four rules it will not break:
 *
 *  1. Nothing is heard until a person has both asked for sound and touched the
 *     page. The preference is remembered; the permission is not — coming back
 *     to a tab and being played at is the same rudeness as autoplay.
 *  2. A cue can never pile up on itself, and the site as a whole can never
 *     exceed a fixed number of voices. Twenty buttons crossed in a second is
 *     one sound, not twenty.
 *  3. Anything that sounds without being asked for — the scroll, the sea, the
 *     beam going past — stays silent for anyone who has asked for reduced
 *     motion. Sounds that answer a gesture still work, because that is
 *     feedback, and they are the reason the system exists.
 *  4. Nothing long ever starts or stops at full volume. It fades.
 */

type State = {
  /** The remembered preference: does this person want sound at all. */
  enabled: boolean;
  /** Has a real gesture happened on this page yet. Never persisted. */
  armed: boolean;
  master: number;
  levels: Record<Category, number>;
  ambient: boolean;
};

/**
 * v3: sound became on by default. Every earlier visit wrote enabled:false into
 * v2 without anyone choosing it (arming the page commits state), so reading v2
 * would have kept the old default for everyone who had ever been here.
 */
const STORE = "coastlight.audio.v3";

/**
 * How many sounds may be in flight at once across the whole site. Eight is
 * enough that a fast hand never notices the ceiling and low enough that it can
 * never turn into a wall.
 */
const MAX_VOICES = 8;

/** The mix as chosen in the sound lab. The beam is silent unless asked for. */
const DEFAULT_MASTER = 1;
const DEFAULT_LEVELS: Record<Category, number> = {
  ui: 1,
  nav: 1,
  scroll: 1,
  three: 0,
  notify: 1,
  ambient: 0.8,
};

let state: State = {
  // On by default. Nothing is heard until the first real gesture arms the page
  // (browsers refuse audio before one), and a visitor who switches it off is
  // remembered.
  enabled: true,
  armed: false,
  master: DEFAULT_MASTER,
  levels: { ...DEFAULT_LEVELS },
  // The background plays whenever sound is on, unless someone turns it off.
  ambient: true,
};

const howls = new Map<CueId, Howl>();
const lastPlayed = new Map<CueId, number>();
const missing = new Set<CueId>();
const listeners = new Set<(s: State) => void>();

/**
 * Live replacements, written only by the development sound lab: a freshly
 * rendered file for a cue, or a different resting level. Empty in production.
 */
const srcOverride = new Map<CueId, string>();
const volOverride = new Map<CueId, number>();

let voices = 0;
const cueVoices = new Map<CueId, number>();

/* -------------------------------------------------------------------------
 * The voice
 *
 * Howler and the bed synthesiser — the part that actually makes sound — are
 * fetched the first time sound is wanted, not with the page. Most visitors
 * never switch it on, and until someone does, every cue is refused by
 * claim() long before it would need a Howl. The state, the preference and
 * the throttling policy are all here from the start; only the voice waits.
 * ---------------------------------------------------------------------- */

type Voice = {
  Howl: typeof import("howler").Howl;
  Howler: typeof import("howler").Howler;
  BedPlayer: typeof BedPlayer;
  bed: Bed;
};

let voice: Voice | null = null;
let voicing: Promise<Voice> | null = null;

function loadVoice(): Promise<Voice> {
  voicing ??= Promise.all([import("howler"), import("@/lib/audio/bed")]).then(
    ([h, b]) => {
      voice = { Howl: h.Howl, Howler: h.Howler, BedPlayer: b.BedPlayer, bed: b.BED_DEFAULT };
      // The master takes the state's word from the moment it exists: silent
      // unless sound is both wanted and armed.
      voice.Howler.volume(audible() ? state.master : 0);
      return voice;
    }
  );
  return voicing;
}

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

/** Enabled is a wish; audible is a fact. Both have to be true. */
function audible() {
  return state.enabled && state.armed;
}

function commit(next: Partial<State>) {
  state = { ...state, ...next };
  voice?.Howler.volume(audible() ? state.master : 0);
  applyAmbientLevel();
  try {
    const { enabled, master, levels, ambient } = state;
    localStorage.setItem(STORE, JSON.stringify({ enabled, master, levels, ambient }));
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

/**
 * Reads the stored preference. It does not make the site audible: that needs a
 * gesture, which `arm()` supplies.
 */
export function restore() {
  // Hold the master at zero from the very first frame. The guard in emit()
  // already refuses to play while inaudible, but leaving Howler's master at its
  // default 1 means anything that ever slips past that guard arrives at full
  // volume. Belt and braces, on the one thing you cannot take back. (Before
  // the voice has loaded there is nothing to hold; loadVoice() sets it.)
  voice?.Howler.volume(0);
  try {
    const raw = localStorage.getItem(STORE);
    if (!raw) return;
    const saved = JSON.parse(raw) as Partial<State>;
    commit({
      enabled: Boolean(saved.enabled),
      master: typeof saved.master === "number" ? saved.master : state.master,
      levels: { ...DEFAULT_LEVELS, ...(saved.levels ?? {}) },
      ambient: saved.ambient === undefined ? state.ambient : Boolean(saved.ambient),
    });
  } catch {
    /* ignore a corrupt entry */
  }
}

/**
 * The first real gesture on the page. Until this has happened the site is
 * silent no matter what is stored, which is both the polite reading of a
 * remembered preference and what every browser's autoplay policy wants anyway.
 */
export function arm() {
  if (state.armed) return;
  commit({ armed: true });
  if (state.enabled) {
    // A returning visitor arrives with sound already on, so the warm-up that
    // normally happens when the control is pressed has to happen here instead.
    void loadVoice().then(() => {
      if (!state.enabled) return;
      warm();
      if (state.ambient) setAmbient(true);
    });
  }
}

/* -------------------------------------------------------------------------
 * Loading
 * ---------------------------------------------------------------------- */

function load(id: CueId): Howl | null {
  // No voice yet, no Howl: the cue is dropped. Anything that wants sound has
  // already asked for the voice (setEnabled, arm, preloadEssential).
  if (!voice) return null;
  if (missing.has(id)) return null;
  // Muted cues cost nothing: no fetch, no decode.
  if ((volOverride.get(id) ?? CUES[id].volume) <= 0 || CUES[id].src.length === 0) return null;
  const existing = howls.get(id);
  if (existing) return existing;

  const spec = CUES[id];
  const override = srcOverride.get(id);
  const howl = new voice.Howl({
    src: override ? [override] : spec.src,
    // A blob URL has no extension for Howler to read the codec from.
    ...(override ? { format: ["wav"] } : {}),
    volume: spec.volume,
    loop: spec.loop ?? false,
    preload: true,
    html5: Boolean(spec.loop), // stream the long one, decode the short ones
    // Dead centre, but not zero: Howler treats a falsy stereo value as "no
    // panning wanted" and skips building the node, which means the first
    // panned play of each sound has to stop and restart itself to insert one.
    // That doubled attack is audible. A ten-thousandth of the field is not.
    ...(spec.spatial ? { stereo: 0.0001 } : {}),
    onloaderror: () => {
      // No file for this cue. It goes quiet rather than retrying on every
      // gesture for the rest of the session.
      missing.add(id);
      howls.delete(id);
    },
  });

  howls.set(id, howl);
  return howl;
}

/** Fetch the handful of cues that have to answer with no delay. */
export function preloadEssential() {
  void loadVoice().then(() => {
    for (const id of ESSENTIAL) load(id);
  });
}

/** Warm a cue before it is first needed, without playing it. */
export function prime(...ids: CueId[]) {
  for (const id of ids) load(id);
}

/**
 * Every cue with a sharp front, warmed the moment someone has committed to
 * sound. These are the ones where arriving a few hundred milliseconds late is
 * audible — a tap that lands after the release it belongs to is worse than no
 * tap at all. The long swells stay lazy: nobody can hear the front of a sound
 * that takes a fifth of a second to rise.
 */
function warm() {
  preloadEssential();
  prime(
    "cta",
    "disabled",
    "toggle-on",
    "toggle-off",
    "focus",
    "expand",
    "collapse",
    "copy",
    "open",
    "close",
    "external",
    "transition",
    "snap",
    "success",
    "error"
  );
}

/* -------------------------------------------------------------------------
 * Playing
 * ---------------------------------------------------------------------- */

export type PlayOptions = {
  /** -1 hard left, 1 hard right. Only used where it means something. */
  pan?: number;
  /** Multiplies the cue's resting volume, for one shot. */
  gain?: number;
  /** Playback rate. Used to give one cue a range of brightness. */
  rate?: number;
  /** Ignore the cue's minimum gap. */
  force?: boolean;
};

function levelOf(id: CueId, gain = 1) {
  const spec = CUES[id];
  const rest = volOverride.get(id) ?? spec.volume;
  return rest * state.levels[spec.category] * gain;
}

/** Book a voice, or refuse. The whole throttling policy is in here. */
function claim(id: CueId, force: boolean): boolean {
  const spec = CUES[id];

  if (!audible()) return false;
  // A sound nobody asked for is a sound someone who asked for calm does not get.
  if (spec.unattended && prefersQuiet()) return false;
  if (state.levels[spec.category] <= 0) return false;
  if ((volOverride.get(id) ?? spec.volume) <= 0) return false;

  const now = performance.now();
  const gap = spec.throttle ?? 0;
  if (!force && gap && now - (lastPlayed.get(id) ?? -Infinity) < gap) {
    return false;
  }

  if ((cueVoices.get(id) ?? 0) >= (spec.voices ?? 3)) return false;

  const priority = spec.priority ?? "normal";
  const cap =
    priority === "low"
      ? MAX_VOICES - 3
      : priority === "normal"
        ? MAX_VOICES
        : Infinity;
  if (voices >= cap) return false;

  lastPlayed.set(id, now);
  return true;
}

/** Give the voice back, exactly once, whatever happens to the sound. */
function hold(howl: Howl, sid: number, id: CueId) {
  voices++;
  cueVoices.set(id, (cueVoices.get(id) ?? 0) + 1);

  let done = false;
  const free = () => {
    if (done) return;
    done = true;
    voices = Math.max(0, voices - 1);
    cueVoices.set(id, Math.max(0, (cueVoices.get(id) ?? 1) - 1));
  };

  howl.once("end", free, sid);
  // Howler does not fire "end" for a sound that is stopped, or for one that
  // never decoded. Without this timer the count only ever drifts upward, and
  // a long session eventually goes silent for no visible reason.
  // A sound asked for before its file has decoded has no duration yet —
  // Howler throws rather than answering — so assume a generous one.
  let length = 1.5;
  try {
    length = howl.duration(sid) || length;
  } catch {
    /* still loading */
  }
  window.setTimeout(free, length * 1000 + 250);
}

export function emit(id: CueId, opts: PlayOptions = {}) {
  if (!voice) {
    if (audible()) void loadVoice();
    return;
  }
  if (!claim(id, Boolean(opts.force))) return;

  const howl = load(id);
  if (!howl) return;

  const spec = CUES[id];
  const sid = howl.play();
  hold(howl, sid, id);

  const vol = levelOf(id, opts.gain);
  howl.volume(vol, sid);
  if (typeof opts.rate === "number") {
    howl.rate(Math.max(0.5, Math.min(2, opts.rate)), sid);
  }
  if (typeof opts.pan === "number") {
    howl.stereo(Math.max(-1, Math.min(1, opts.pan)), sid);
  }
  // Anything long enough to have a shape gets a fade onto it, so it arrives
  // rather than starts.
  if (spec.fade) howl.fade(0, vol, spec.fade.in * 1000, sid);
}

/**
 * A cue that travels across the stereo field while it plays.
 *
 * Used for exactly one thing: the beam crossing you. A beam sweeping past is
 * the only sound on this site with a direction of travel, so it is the only one
 * that earns a moving pan — everything else stays where it is, because panned
 * interface clicks are a gimmick and they get tiring fast.
 */
export function emitMoving(
  id: CueId,
  from: number,
  to: number,
  ms: number,
  gain = 1
) {
  if (!voice) return;
  if (!claim(id, false)) return;

  const howl = load(id);
  if (!howl) return;

  const sid = howl.play();
  hold(howl, sid, id);
  howl.volume(levelOf(id, gain), sid);
  howl.stereo(from, sid);

  const start = performance.now();
  const step = () => {
    const t = Math.min(1, (performance.now() - start) / ms);
    // Ease so the pass feels like it accelerates through the middle.
    const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    howl.stereo(from + (to - from) * e, sid);
    if (t < 1 && howl.playing(sid)) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* -------------------------------------------------------------------------
 * The bed
 * ---------------------------------------------------------------------- */

/**
 * The bed is synthesised live (lib/audio/bed.ts) through Howler's own context
 * and master, so the master volume and the on/off switch govern it exactly as
 * they govern every cue.
 */
let bedPlayer: BedPlayer | null = null;
/** Set only by the sound lab; otherwise the shipped bed (BED_DEFAULT). */
let bedParams: Bed | null = null;

function ambientTarget() {
  return state.levels.ambient;
}

/** Keep a playing bed in step with the mixer, without stepping its volume. */
function applyAmbientLevel() {
  bedPlayer?.setGain(ambientTarget());
}

function stopBed() {
  bedPlayer?.stop(CUES.ambient.fade?.out ?? 1.5);
  bedPlayer = null;
}

export function setAmbient(on: boolean) {
  commit({ ambient: on });
  if (!on) return stopBed();
  if (!audible() || prefersQuiet() || bedPlayer) return;
  if (!voice) {
    void loadVoice().then(() => state.ambient && setAmbient(true));
    return;
  }
  const { Howler } = voice;
  // Howler.volume() is what makes Howler build its AudioContext.
  Howler.volume(Howler.volume());
  const ctx = Howler.ctx;
  if (!ctx) return;
  void ctx.resume();
  bedPlayer = new voice.BedPlayer(
    ctx,
    Howler.masterGain,
    bedParams ?? voice.bed,
    ambientTarget()
  );
}

/** Retune the bed while it plays. For the development sound lab. */
export function tuneBed(bed: Bed) {
  bedParams = bed;
  bedPlayer?.update(bed);
}

/**
 * Pull the bed down and let it back up. Used across a route change, so the
 * page arrives on a crossfade instead of on a cut.
 */
export function duck(ms = 900) {
  if (!bedPlayer) return;
  const player = bedPlayer;
  player.setGain(ambientTarget() * 0.25);
  window.setTimeout(() => player.setGain(ambientTarget()), 340 + ms / 4);
}

/* -------------------------------------------------------------------------
 * The controls a person actually touches
 * ---------------------------------------------------------------------- */

export function setEnabled(on: boolean) {
  // Pressing the control is itself the gesture that arms the page.
  commit({ enabled: on, armed: true });

  if (on) {
    // The first time, this waits a beat for the voice to arrive; the switch
    // itself has already changed state and redrawn.
    void loadVoice().then(() => {
      if (!state.enabled) return;
      warm();
      emit("transition", { force: true, gain: 0.7 });
      if (state.ambient) setAmbient(true);
    });
  } else {
    // Stop everything that is in flight, gently. Turning sound off has to be
    // instant in intent and smooth in fact.
    stopBed();
    for (const howl of howls.values()) howl.stop();
  }
}

export function toggle() {
  setEnabled(!state.enabled);
}

export function setMaster(v: number) {
  commit({ master: Math.max(0, Math.min(1, v)) });
}

export function setLevel(category: Category, v: number) {
  commit({
    levels: { ...state.levels, [category]: Math.max(0, Math.min(1, v)) },
  });
}

export function resetMix() {
  commit({ master: DEFAULT_MASTER, levels: { ...DEFAULT_LEVELS } });
}

/** Cues with no file behind them. The mixer greys these out rather than lying. */
export function unavailable(): CueId[] {
  return [...missing];
}

/**
 * Swap what a cue plays, or how loud it rests. For the development sound lab:
 * `src` is a blob URL of a freshly rendered WAV, and null puts the shipped file
 * back. The cue's Howl is thrown away so the next play builds a new one.
 */
export function tuneCue(
  id: CueId,
  change: { src?: string | null; volume?: number | null }
) {
  if (change.src !== undefined) {
    if (change.src) srcOverride.set(id, change.src);
    else srcOverride.delete(id);
    howls.get(id)?.unload();
    howls.delete(id);
    missing.delete(id);
  }
  if (change.volume !== undefined) {
    if (change.volume === null) volOverride.delete(id);
    else volOverride.set(id, change.volume);
  }
}

export function teardown() {
  for (const howl of howls.values()) howl.unload();
  howls.clear();
  lastPlayed.clear();
  cueVoices.clear();
  listeners.clear();
  voices = 0;
}

/* -------------------------------------------------------------------------
 * The named vocabulary
 *
 * Anything outside React reaches the system through this — including the R3F
 * scene, which has no hooks to spare on a frame loop.
 * ---------------------------------------------------------------------- */

export const sfx = {
  playHover: () => emit("hover"),
  playClick: () => emit("click"),
  playSoftClick: () => emit("click", { gain: 0.6 }),
  playPress: () => emit("press"),
  playRelease: () => emit("release"),
  playCta: () => emit("cta"),
  playDisabled: () => emit("disabled"),
  playToggle: (on: boolean) => emit(on ? "toggle-on" : "toggle-off"),
  playDetent: () => emit("detent"),
  playFocus: () => emit("focus"),
  playSelect: (opts?: PlayOptions) => emit("select", opts),
  playExpand: () => emit("expand"),
  playCollapse: () => emit("collapse"),
  playCopy: () => emit("copy"),
  playNavigation: () => emit("nav-click"),
  playNavHover: () => emit("nav-hover"),
  playOpen: () => emit("open"),
  playClose: () => emit("close"),
  playExternal: () => emit("external"),
  playTransition: () => {
    emit("transition");
    duck();
  },
  playScroll: (opts?: PlayOptions) => emit("scroll", opts),
  playSectionTransition: () => emit("section"),
  play3DInteraction: (opts?: PlayOptions) => emit("enter3d", opts),
  playSnap: (opts?: PlayOptions) => emit("snap", opts),
  playSuccess: () => emit("success"),
  playError: () => emit("error"),
};

export { CATEGORIES };
