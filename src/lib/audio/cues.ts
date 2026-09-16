/**
 * The sound design, as data.
 *
 * Everything about how a cue behaves — which family it belongs to, how loud,
 * how often it may retrigger, how many copies of it may sound at once, whether
 * it is worth downloading before it is needed — is declared here, so tuning the
 * feel of the site never means touching a component.
 *
 * The files themselves are generated: `node scripts/make-sounds.mjs`. That
 * script is the other half of this table, and the two are meant to be read
 * together.
 */

/** Categories exist so a person can turn down one kind of sound, not all. */
export type Category = "ui" | "nav" | "scroll" | "three" | "notify" | "ambient";

export type CueId =
  // interface
  | "hover"
  | "click"
  | "press"
  | "release"
  | "cta"
  | "disabled"
  | "toggle-on"
  | "toggle-off"
  | "detent"
  | "focus"
  | "select"
  | "expand"
  | "collapse"
  | "copy"
  // navigation
  | "nav-hover"
  | "nav-click"
  | "open"
  | "close"
  | "external"
  | "transition"
  // scroll
  | "scroll"
  | "section"
  // three dimensions
  | "enter3d"
  | "sweep"
  | "snap"
  // notification
  | "success"
  | "error"
  // the bed
  | "ambient";

export type CueSpec = {
  category: Category;
  /**
   * Sources in preference order.
   *
   * Only ever list files that exist. Howler picks the first source whose
   * extension it believes it can decode — it does not check that the file is
   * there — so a hopeful "/audio/x.webm" ahead of a real "/audio/x.wav" gets
   * chosen, 404s, and the cue is written off as missing for the session.
   */
  src: string[];
  /** Resting level, 0–1, before the category and master volumes are applied. */
  volume: number;
  /** Fetched up front. Only the cues that must answer instantly. */
  preload: boolean;
  /**
   * Shortest gap between retriggers, in ms. This is what stops a hover sound
   * from turning into a machine-gun when the pointer crosses a row of buttons.
   */
  throttle?: number;
  /**
   * How many copies of this one cue may sound at once. Past this the new one
   * is dropped rather than layered — two hovers on top of each other is not
   * twice the feedback, it is a different and worse sound.
   */
  voices?: number;
  /**
   * What happens when the site is already making as much noise as it is
   * allowed to. "low" is the first thing sacrificed; "high" is never dropped,
   * because a confirmation that sometimes does not arrive is worse than none.
   */
  priority?: "low" | "normal" | "high";
  /**
   * This one sounds without anybody asking for it — a scroll, the sea, the
   * beam coming round. Those are the cues someone who has asked for reduced
   * motion does not get, even with sound on. Cues that answer a gesture are
   * feedback, and feedback stays.
   */
  unattended?: boolean;
  /**
   * This cue is sometimes panned. Howler builds a sound's node chain when the
   * sound is created and rebuilds it — by stopping and restarting the sound —
   * the first time a panner is attached to one that is already playing. Saying
   * so up front puts the panner in the chain before anything starts.
   */
  spatial?: boolean;
  loop?: boolean;
  /** Seconds of fade when started and stopped. */
  fade?: { in: number; out: number };
};

const f = (name: string) => [`/audio/${name}.wav`];

export const CUES: Record<CueId, CueSpec> = {
  /* --- interface: short, quiet, always ready ---------------------------- */
  hover: {
    category: "ui",
    src: f("ui/hover"),
    volume: 0.2,
    preload: true,
    throttle: 70,
    voices: 2,
    priority: "low",
  },
  click: {
    category: "ui",
    src: f("ui/click"),
    volume: 0.32,
    preload: true,
    throttle: 50,
    voices: 3,
  },
  press: {
    category: "ui",
    src: f("ui/press"),
    volume: 0.3,
    preload: true,
    throttle: 50,
    voices: 2,
    spatial: true,
  },
  release: {
    category: "ui",
    src: f("ui/release"),
    volume: 0.24,
    preload: true,
    throttle: 40,
    voices: 2,
    priority: "low",
  },
  cta: {
    category: "ui",
    src: f("ui/cta"),
    volume: 0.34,
    preload: false,
    throttle: 180,
    voices: 1,
    priority: "high",
  },
  disabled: {
    category: "ui",
    src: f("ui/disabled"),
    volume: 0.26,
    preload: false,
    throttle: 220,
    voices: 1,
  },
  "toggle-on": {
    category: "ui",
    src: f("ui/toggle-on"),
    volume: 0.3,
    preload: false,
    throttle: 90,
    voices: 2,
    priority: "high",
  },
  "toggle-off": {
    category: "ui",
    src: f("ui/toggle-off"),
    volume: 0.3,
    preload: false,
    throttle: 90,
    voices: 2,
    priority: "high",
  },
  detent: {
    category: "ui",
    src: f("ui/detent"),
    volume: 0.26,
    preload: true,
    throttle: 42,
    voices: 2,
    priority: "low",
  },
  focus: {
    category: "ui",
    src: f("ui/focus"),
    volume: 0.22,
    preload: false,
    throttle: 140,
    voices: 1,
    priority: "low",
  },
  select: {
    category: "ui",
    src: f("ui/select"),
    volume: 0.28,
    preload: true,
    throttle: 110,
    voices: 2,
    spatial: true,
  },
  expand: {
    category: "ui",
    src: f("ui/expand"),
    volume: 0.28,
    preload: false,
    throttle: 120,
    voices: 2,
  },
  collapse: {
    category: "ui",
    src: f("ui/collapse"),
    volume: 0.26,
    preload: false,
    throttle: 120,
    voices: 2,
  },
  copy: {
    category: "ui",
    src: f("ui/copy"),
    volume: 0.3,
    preload: false,
    throttle: 200,
    voices: 1,
    priority: "high",
  },

  /* --- navigation: lower, and it takes you somewhere -------------------- */
  "nav-hover": {
    category: "nav",
    src: f("navigation/hover"),
    volume: 0.2,
    preload: true,
    throttle: 75,
    voices: 2,
    priority: "low",
  },
  "nav-click": {
    category: "nav",
    src: f("navigation/click"),
    volume: 0.32,
    preload: true,
    throttle: 60,
    voices: 2,
  },
  open: {
    category: "nav",
    src: f("navigation/open"),
    volume: 0.3,
    preload: false,
    throttle: 160,
    voices: 1,
    fade: { in: 0.04, out: 0.2 },
  },
  close: {
    category: "nav",
    src: f("navigation/close"),
    volume: 0.28,
    preload: false,
    throttle: 160,
    voices: 1,
    fade: { in: 0.03, out: 0.2 },
  },
  external: {
    category: "nav",
    src: f("navigation/external"),
    volume: 0.3,
    preload: false,
    throttle: 300,
    voices: 1,
    priority: "high",
  },
  transition: {
    category: "nav",
    src: f("navigation/transition"),
    volume: 0.26,
    preload: false,
    throttle: 500,
    voices: 1,
    priority: "high",
    fade: { in: 0.05, out: 0.35 },
  },

  /* --- scroll: the quietest things here --------------------------------- */
  scroll: {
    category: "scroll",
    src: f("scroll/tick"),
    volume: 0.3,
    preload: true,
    throttle: 150,
    voices: 2,
    priority: "low",
    unattended: true,
  },
  section: {
    category: "scroll",
    src: f("scroll/section"),
    volume: 0.26,
    preload: false,
    throttle: 1400,
    voices: 1,
    fade: { in: 0.18, out: 0.5 },
    unattended: true,
  },

  /* --- three dimensions: the only sounds with a direction --------------- */
  enter3d: {
    category: "three",
    src: f("3d/enter"),
    volume: 0.26,
    preload: false,
    throttle: 420,
    voices: 1,
    spatial: true,
  },
  /** The beam going past. Panned live, so it is left as one instance. */
  sweep: {
    category: "three",
    src: f("3d/sweep"),
    volume: 0.24,
    preload: false,
    throttle: 2000,
    voices: 1,
    unattended: true,
    spatial: true,
  },
  snap: {
    category: "three",
    src: f("3d/snap"),
    volume: 0.28,
    preload: false,
    throttle: 90,
    voices: 2,
    spatial: true,
  },

  /* --- notification: never dropped, never loud -------------------------- */
  success: {
    category: "notify",
    src: f("notification/success"),
    volume: 0.3,
    preload: false,
    throttle: 200,
    voices: 1,
    priority: "high",
  },
  error: {
    category: "notify",
    src: f("notification/error"),
    volume: 0.3,
    preload: false,
    throttle: 200,
    voices: 1,
    priority: "high",
  },

  /* --- the bed: only ever loaded if someone turns it on ----------------- */
  ambient: {
    category: "ambient",
    // Not shipped: a usable sea bed is minutes long and has no business in a
    // repo. Drop an mp3 here and the bed turns on; until then the switch is
    // honest about there being nothing to play.
    src: ["/audio/ambient/sea.mp3"],
    volume: 0.3,
    preload: false,
    loop: true,
    fade: { in: 3.5, out: 2 },
    unattended: true,
  },
};

/**
 * Cues worth having in memory before the first pointer move: the six that
 * answer a gesture, and the two that answer a scroll. Forty-odd kilobytes, all
 * of it under a tenth of a second long. Everything else is fetched the first
 * time it is actually asked for.
 */
export const ESSENTIAL = (Object.keys(CUES) as CueId[]).filter(
  (id) => CUES[id].preload
);

export const CATEGORIES: Category[] = [
  "ui",
  "nav",
  "scroll",
  "three",
  "notify",
  "ambient",
];

/** What the mixer calls each category. */
export const CATEGORY_LABEL: Record<Category, string> = {
  ui: "Interface",
  nav: "Links",
  scroll: "Scroll",
  three: "The beam",
  notify: "Answers",
  ambient: "Sea",
};
