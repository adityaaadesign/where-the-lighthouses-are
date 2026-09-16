/**
 * The sound design, as data.
 *
 * Everything about how a cue behaves — how loud, how often it may retrigger,
 * whether it is worth downloading before it is needed — is declared here, so
 * tuning the feel of the site never means touching a component.
 */

export type CueId =
  | "hover"
  | "click"
  | "select"
  | "transition"
  | "sweep"
  | "ambient";

export type CueSpec = {
  /**
   * Sources in preference order.
   *
   * Only ever list files that exist. Howler picks the first source whose
   * extension it believes it can decode — it does not check that the file is
   * there — so a hopeful "/audio/x.webm" ahead of a real "/audio/x.wav" gets
   * chosen, 404s, and the cue is written off as missing for the session.
   */
  src: string[];
  /** Resting level, 0–1, before the master volume is applied. */
  volume: number;
  /** Fetched up front. Only the cues that must answer instantly. */
  preload: boolean;
  /**
   * Shortest gap between retriggers, in ms. This is what stops a hover sound
   * from turning into a machine-gun when the pointer crosses a row of buttons.
   */
  throttle?: number;
  loop?: boolean;
  /** Seconds of fade when started and stopped. */
  fade?: { in: number; out: number };
};

export const CUES: Record<CueId, CueSpec> = {
  /* --- interface: short, quiet, always ready ---------------------------- */
  hover: {
    src: ["/audio/hover.wav"],
    volume: 0.18,
    preload: true,
    throttle: 70,
  },
  click: {
    src: ["/audio/click.wav"],
    volume: 0.3,
    preload: true,
    throttle: 50,
  },
  select: {
    src: ["/audio/select.wav"],
    volume: 0.26,
    preload: true,
    throttle: 120,
  },

  /* --- moments: bigger, fetched when first asked for -------------------- */
  transition: {
    src: ["/audio/transition.wav"],
    volume: 0.24,
    preload: false,
    throttle: 700,
    fade: { in: 0.05, out: 0.35 },
  },
  /** The beam going past. Panned live, so it is left as one instance. */
  sweep: {
    src: ["/audio/sweep.wav"],
    volume: 0.2,
    preload: false,
    throttle: 2000,
  },

  /* --- bed: only ever loaded if someone turns it on --------------------- */
  ambient: {
    // Not shipped: a usable sea bed is minutes long and has no business in a
    // repo. Drop an mp3 here and the bed turns on; until then the toggle is
    // honest about there being nothing to play.
    src: ["/audio/ambient-sea.mp3"],
    volume: 0.3,
    preload: false,
    loop: true,
    fade: { in: 3.5, out: 2 },
  },
};

/** Cues worth having in memory before the first pointer move. */
export const ESSENTIAL = (Object.keys(CUES) as CueId[]).filter(
  (id) => CUES[id].preload
);
