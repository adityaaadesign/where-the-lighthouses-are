/**
 * The bed: a live-synthesised background, built from Web Audio nodes rather
 * than a recording.
 *
 * The site's one missing file was `sea.mp3` — a usable sea bed is minutes long
 * and has no business in a repo. Synthesising it instead keeps the promise the
 * colophon makes (every sound here is made, not downloaded) and costs a few
 * kilobytes of code instead of megabytes of audio. It never repeats, because
 * nothing in it is a loop of anything but white noise.
 *
 * Five layers, each with its own level, so a "type" of background is just a
 * mix: the sea (low noise that swells), foam (brighter noise on the back of each
 * swell), wind (a band of noise whose centre wanders), a drone (a slow detuned
 * chord) and a horn (a distant foghorn every so often).
 *
 * The drone can also move: a rhythm walks its root through a pattern of
 * frequencies, each a ratio of the root, and swells on the accented beats.
 * The chord is rebuilt on every step, so the harmony moves as one.
 */

import { buildSegments, parseCharacteristic } from "@/lib/lights";

export type Chord = "fifth" | "octaves" | "minor" | "major" | "sus";

export type Bed = {
  /** Overall level of the bed, 0–1. */
  level: number;
  sea: number;
  foam: number;
  wind: number;
  drone: number;
  horn: number;
  /** Low-pass cutoff of the sea, in Hz. Everything else is set relative to it. */
  bright: number;
  /** Seconds from one swell to the next. */
  swell: number;
  /** How far each swell falls away, 0–1. */
  depth: number;
  /** Root of the drone and horn, in Hz. */
  root: number;
  chord: Chord;
  /** Seconds between horns. */
  hornEvery: number;
  /** Which rhythm walks the drone, or "none" to hold it still. */
  rhythm: string;
  /** Beats per minute of that rhythm. */
  tempo: number;
  /** How far the drone swells on an accented beat, 0–1. */
  pulse: number;
  /** Seconds the drone takes to slide to a new root. */
  glide: number;
};

export const CHORDS: Record<Chord, number[]> = {
  fifth: [1, 1.5, 2],
  octaves: [0.5, 1, 2],
  minor: [1, 1.2, 1.5],
  major: [1, 1.25, 1.5],
  sus: [1, 4 / 3, 1.5],
};

/* ---- rhythms ----------------------------------------------------------- */

/** One beat of a rhythm: how long, which root (a ratio of the bed's), how hard. */
export type Step = { beats: number; ratio: number; accent: number };

export type Rhythm = {
  id: string;
  label: string;
  about: string;
  /** The tempo this rhythm is written for; picking it sets the bed's tempo. */
  tempo: number;
  steps: Step[];
};

/** A bar on one root, with the accent of each beat. */
const bar = (ratio: number, accents: number[]): Step[] =>
  accents.map((accent) => ({ beats: 1, ratio, accent }));

// Minor-key roots, as just ratios of the tonic.
const I = 1;
const bVII = 8 / 9; // a whole step down
const bVI = 4 / 5; // a major third down
const V = 3 / 4; // a fourth down
const bIII = 6 / 5; // a minor third up
const IVlow = 2 / 3; // a fifth down

/**
 * Kanyakumari's own light, read through the same notation engine the page's
 * blinking uses: each flash is a beat climbing the minor triad, and the long
 * dark is held a third below. At 60 bpm a beat is a second, so the music keeps
 * the lighthouse's real time.
 */
function lightRhythm(notation: string): Step[] {
  const segs = buildSegments(parseCharacteristic(notation));
  const climb = [I, bIII, 3 / 2];
  let flash = 0;
  return segs.map((seg) => {
    if (seg.on) return { beats: seg.dur, ratio: climb[flash++ % climb.length], accent: 1 };
    const held = climb[(flash + climb.length - 1) % climb.length];
    return { beats: seg.dur, ratio: seg.dur > 3 ? bVI : held, accent: 0 };
  });
}

export const RHYTHMS: Rhythm[] = [
  {
    id: "rupak",
    label: "Rupak taal · 7 beats (3+2+2)",
    about:
      "The Hindustani seven-beat cycle. Its sam is khali — the one is unstressed — and the claps fall on beats four and six. The root moves with each division.",
    tempo: 84,
    steps: [
      ...bar(I, [0.35, 0.12, 0.12]),
      ...bar(bVI, [1, 0.2]),
      ...bar(V, [1, 0.2]),
      ...bar(I, [0.35, 0.12, 0.12]),
      ...bar(bIII, [1, 0.2]),
      ...bar(bVII, [1, 0.2]),
    ],
  },
  {
    id: "andalusian",
    label: "Andalusian cadence · i–♭VII–♭VI–V",
    about:
      "Four chords walking down a step at a time, a bar each, then back to the top. Flamenco's progression, slowed until it moves like a tide.",
    tempo: 66,
    steps: [
      ...bar(I, [1, 0.15, 0.4, 0.15]),
      ...bar(bVII, [1, 0.15, 0.4, 0.15]),
      ...bar(bVI, [1, 0.15, 0.4, 0.15]),
      ...bar(V, [1, 0.15, 0.4, 0.15]),
    ],
  },
  {
    id: "tresillo",
    label: "Tresillo · 8 pulses (3+3+2)",
    about:
      "Eight pulses grouped three, three, two — the syncopation under music from West Africa to Havana to New Orleans. One bar on the root, one a fifth below.",
    tempo: 132,
    steps: [
      ...bar(I, [1, 0.08, 0.08, 0.85, 0.08, 0.08, 0.9, 0.08]),
      ...bar(IVlow, [1, 0.08, 0.08, 0.85, 0.08, 0.08, 0.9, 0.08]),
    ],
  },
  {
    id: "kanyakumari",
    label: "Kanyakumari’s light · Fl(3) 20s",
    about:
      "The lighthouse at the tip of India, as music: three flashes climbing the chord, then a long dark held low. Twenty seconds a cycle at 60 bpm — its real timing.",
    tempo: 60,
    steps: lightRhythm("Fl(3) W 20s"),
  },
];

/* ---- what ships, and the other mixes ----------------------------------- */

/** Chosen in the sound lab: a low minor drone walking a rhythm over a quiet sea. */
export const BED_DEFAULT: Bed = {
  level: 0.38,
  sea: 0.14,
  foam: 0.03,
  wind: 0.03,
  drone: 0.76,
  horn: 0.35,
  bright: 160,
  swell: 8,
  depth: 0.28,
  root: 182.2,
  chord: "minor",
  hornEvery: 20,
  rhythm: "rupak",
  tempo: 70,
  pulse: 0.6,
  glide: 0.35,
};

export const BED_PRESETS: Array<{ id: string; label: string; about: string; bed: Partial<Bed> }> = [
  {
    id: "ships",
    label: "What ships",
    about: "Your mix: a low minor drone walking a rhythm, a quiet sea, a horn every so often.",
    bed: {},
  },
  {
    id: "night-sea",
    label: "Night sea",
    about: "Slow swell and a little foam. Nothing tonal.",
    bed: { level: 0.5, sea: 0.8, foam: 0.35, wind: 0.1, drone: 0, horn: 0, bright: 700, swell: 9, depth: 0.7, rhythm: "none" },
  },
  {
    id: "harbour",
    label: "Harbour, 3 a.m.",
    about: "A calmer sea, a low chord, and a foghorn far off.",
    bed: { sea: 0.6, foam: 0.2, wind: 0.05, drone: 0.18, horn: 0.55, bright: 600, swell: 11, depth: 0.6, root: 73.4, chord: "fifth", hornEvery: 28, rhythm: "none" },
  },
  {
    id: "lantern",
    label: "Lantern room",
    about: "Inside the tower: a held chord and the wind outside the glass.",
    bed: { sea: 0.15, foam: 0, wind: 0.3, drone: 0.6, horn: 0, bright: 900, swell: 12, depth: 0.4, root: 73.4, chord: "fifth", rhythm: "none" },
  },
  {
    id: "monsoon",
    label: "Monsoon",
    about: "Wind first, a hard bright sea under it, short swells.",
    bed: { sea: 0.5, foam: 0.5, wind: 0.8, drone: 0, horn: 0, bright: 1500, swell: 5, depth: 0.5, rhythm: "none" },
  },
  {
    id: "deep",
    label: "Deep water",
    about: "Dark, slow and low. A minor chord under a muffled sea.",
    bed: { sea: 0.5, foam: 0.05, wind: 0, drone: 0.45, horn: 0, bright: 380, swell: 15, depth: 0.75, root: 55, chord: "minor", rhythm: "none" },
  },
  {
    id: "shimmer",
    label: "Shimmer",
    about: "Brighter and more musical: a major chord and fine spray.",
    bed: { sea: 0.25, foam: 0.35, wind: 0.1, drone: 0.5, horn: 0, bright: 2200, swell: 8, depth: 0.5, root: 110, chord: "major", rhythm: "none" },
  },
];

/* ---- the player -------------------------------------------------------- */

type Voice = { oscs: OscillatorNode[] };

export class BedPlayer {
  private ctx: AudioContext;
  private out: GainNode;
  private nodes: AudioNode[] = [];
  private sources: AudioScheduledSourceNode[] = [];
  private bed: Bed;
  private hornTimer = 0;
  private seqTimer = 0;
  private seqNext = 0;
  private seqIndex = 0;
  private seqRhythm = "";

  private seaFilter!: BiquadFilterNode;
  private seaGain!: GainNode;
  private seaLfoAmt!: GainNode;
  private foamFilter!: BiquadFilterNode;
  private foamGain!: GainNode;
  private foamLfoAmt!: GainNode;
  private swellLfo!: OscillatorNode;
  private foamDelay!: DelayNode;
  private windFilter!: BiquadFilterNode;
  private windWander!: GainNode;
  private windGain!: GainNode;
  private droneFilter!: BiquadFilterNode;
  private dronePulse!: GainNode;
  private droneGain!: GainNode;
  private droneTrem!: GainNode;
  private drone: Voice[] = [];

  constructor(ctx: AudioContext, destination: AudioNode, bed: Bed, gain = 1) {
    this.ctx = ctx;
    this.bed = bed;
    this.out = ctx.createGain();
    this.out.gain.value = 0;
    this.out.connect(destination);
    this.build();
    this.apply(true);
    // Arrive, never start.
    this.out.gain.setTargetAtTime(gain, ctx.currentTime, 1.2);
    this.scheduleHorn(4);
    this.seqTimer = window.setInterval(() => this.sequence(), 50);
  }

  private noise() {
    const len = this.ctx.sampleRate * 4;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.start();
    this.sources.push(src);
    return src;
  }

  private gain(v = 0) {
    const g = this.ctx.createGain();
    g.gain.value = v;
    this.nodes.push(g);
    return g;
  }

  private filter(type: BiquadFilterType, f: number, q = 0.7) {
    const b = this.ctx.createBiquadFilter();
    b.type = type;
    b.frequency.value = f;
    b.Q.value = q;
    this.nodes.push(b);
    return b;
  }

  private osc(type: OscillatorType, f: number) {
    const o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.value = f;
    o.start();
    this.sources.push(o);
    return o;
  }

  private build() {
    const n = this.noise();

    // The swell: one slow sine that everything wet breathes with.
    this.swellLfo = this.osc("sine", 1 / this.bed.swell);

    // Sea: dark noise whose level rides the swell.
    this.seaFilter = this.filter("lowpass", this.bed.bright, 0.5);
    this.seaGain = this.gain();
    this.seaLfoAmt = this.gain();
    n.connect(this.seaFilter).connect(this.seaGain).connect(this.out);
    this.swellLfo.connect(this.seaLfoAmt).connect(this.seaGain.gain);

    // Foam: brighter, and arriving on the back of each swell rather than with it.
    this.foamFilter = this.filter("bandpass", this.bed.bright * 2.4, 0.6);
    this.foamGain = this.gain();
    this.foamLfoAmt = this.gain();
    this.foamDelay = this.ctx.createDelay(60);
    this.nodes.push(this.foamDelay);
    n.connect(this.foamFilter).connect(this.foamGain).connect(this.out);
    this.swellLfo.connect(this.foamDelay).connect(this.foamLfoAmt).connect(this.foamGain.gain);

    // Wind: a narrow band of noise whose centre wanders on its own clock.
    this.windFilter = this.filter("bandpass", this.bed.bright * 0.8, 4);
    this.windGain = this.gain();
    this.windWander = this.gain();
    const wander = this.osc("sine", 0.047);
    wander.connect(this.windWander).connect(this.windFilter.frequency);
    n.connect(this.windFilter).connect(this.windGain).connect(this.out);

    // Drone: three notes, each a detuned pair, under a low pass, breathing
    // slowly — and pulsed by the rhythm, when one is running.
    this.droneFilter = this.filter("lowpass", 900, 0.4);
    this.dronePulse = this.gain(1);
    this.droneGain = this.gain();
    const trem = this.osc("sine", 0.07);
    this.droneTrem = this.gain();
    trem.connect(this.droneTrem).connect(this.droneGain.gain);
    this.droneFilter.connect(this.dronePulse).connect(this.droneGain).connect(this.out);
    for (let i = 0; i < 3; i++) {
      const pair = [this.osc("triangle", 110), this.osc("triangle", 110)];
      pair[0].detune.value = -5;
      pair[1].detune.value = 6;
      const g = this.gain(0.33);
      for (const o of pair) o.connect(g);
      g.connect(this.droneFilter);
      this.drone.push({ oscs: pair });
    }
  }

  private rhythm() {
    return RHYTHMS.find((r) => r.id === this.bed.rhythm) ?? null;
  }

  /** Move every parameter to the current bed, gliding rather than stepping. */
  private apply(instant = false) {
    const b = this.bed;
    const t = this.ctx.currentTime;
    const set = (p: AudioParam, v: number) =>
      instant ? p.setValueAtTime(v, t) : p.setTargetAtTime(v, t, 0.25);

    set(this.swellLfo.frequency, 1 / Math.max(1, b.swell));

    const sea = b.level * b.sea * 0.9;
    set(this.seaFilter.frequency, b.bright);
    set(this.seaGain.gain, sea * (1 - b.depth / 2));
    set(this.seaLfoAmt.gain, (sea * b.depth) / 2);

    const foam = b.level * b.foam * 0.5;
    set(this.foamFilter.frequency, Math.min(9000, b.bright * 2.4));
    this.foamDelay.delayTime.setValueAtTime(b.swell * 0.18, t);
    set(this.foamGain.gain, foam * (1 - b.depth * 0.6));
    set(this.foamLfoAmt.gain, foam * b.depth * 0.6);

    set(this.windFilter.frequency, b.bright * 0.8 + 200);
    set(this.windWander.gain, b.bright * 0.35 + 120);
    set(this.windGain.gain, b.level * b.wind * 1.4);

    set(this.droneFilter.frequency, Math.min(2400, 300 + b.bright * 0.6));
    const drone = b.level * b.drone * 0.18;
    set(this.droneGain.gain, drone);
    set(this.droneTrem.gain, drone * 0.3);

    // With a rhythm running, the sequencer owns the drone's pitch and pulse.
    if (!this.rhythm()) {
      set(this.dronePulse.gain, 1);
      CHORDS[b.chord].forEach((r, i) => {
        for (const o of this.drone[i].oscs) set(o.frequency, b.root * r);
      });
    }
  }

  /**
   * A look-ahead sequencer: every 50 ms, book any step due in the next quarter
   * second onto the audio clock. The timer only decides *what* to schedule;
   * the audio clock decides *when*, so a busy main thread never smears a beat.
   */
  private sequence() {
    const r = this.rhythm();
    const now = this.ctx.currentTime;
    if (!r) {
      this.seqRhythm = "";
      return;
    }
    if (r.id !== this.seqRhythm || this.seqNext < now) {
      this.seqRhythm = r.id;
      this.seqIndex = 0;
      this.seqNext = now + 0.05;
    }
    const beat = 60 / Math.max(20, this.bed.tempo);
    while (this.seqNext < now + 0.25) {
      const step = r.steps[this.seqIndex % r.steps.length];
      const dur = step.beats * beat;
      this.step(step, this.seqNext, dur);
      this.seqNext += dur;
      this.seqIndex++;
    }
  }

  private step(step: Step, t: number, dur: number) {
    const b = this.bed;
    const glide = Math.max(0.01, b.glide) / 3;
    CHORDS[b.chord].forEach((r, i) => {
      for (const o of this.drone[i].oscs) {
        o.frequency.setTargetAtTime(b.root * step.ratio * r, t, glide);
      }
    });
    // Swell on the accent, then settle back to rest for the rest of the beat.
    const rest = 1 - b.pulse * 0.8;
    const peak = rest + (1 - rest) * step.accent;
    const g = this.dronePulse.gain;
    g.setTargetAtTime(peak, t, 0.04);
    g.setTargetAtTime(rest, t + Math.min(0.15, dur * 0.3), Math.max(0.05, dur * 0.35));
  }

  private scheduleHorn(inSeconds: number) {
    window.clearTimeout(this.hornTimer);
    this.hornTimer = window.setTimeout(() => {
      if (this.bed.horn > 0 && this.bed.level > 0) this.sound();
      this.scheduleHorn(Math.max(6, this.bed.hornEvery) * (0.85 + Math.random() * 0.3));
    }, inSeconds * 1000);
  }

  /** One foghorn: two low saws a fifth apart, muffled by distance. */
  private sound() {
    const t = this.ctx.currentTime;
    const f = Math.max(40, Math.min(220, this.bed.root * 1.5));
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 420;
    const g = this.ctx.createGain();
    const peak = this.bed.level * this.bed.horn * 0.16;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.7);
    g.gain.setValueAtTime(peak, t + 2.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 4.8);
    lp.connect(g).connect(this.out);
    for (const m of [1, 1.5]) {
      const o = this.ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = f * m;
      o.connect(lp);
      o.start(t);
      o.stop(t + 5);
    }
  }

  update(bed: Bed) {
    this.bed = bed;
    this.apply();
  }

  /** The mixer's level for the whole bed, on top of the bed's own. */
  setGain(v: number) {
    this.out.gain.cancelScheduledValues(this.ctx.currentTime);
    this.out.gain.setTargetAtTime(v, this.ctx.currentTime, 0.2);
  }

  /** Fade out, then take every node down. */
  stop(fade = 1.2) {
    window.clearTimeout(this.hornTimer);
    window.clearInterval(this.seqTimer);
    const t = this.ctx.currentTime;
    this.out.gain.cancelScheduledValues(t);
    this.out.gain.setTargetAtTime(0, t, fade / 4);
    window.setTimeout(() => {
      for (const s of this.sources) {
        try {
          s.stop();
        } catch {
          /* already stopped */
        }
        s.disconnect();
      }
      for (const n of this.nodes) n.disconnect();
      this.out.disconnect();
    }, fade * 1000 + 200);
  }
}
