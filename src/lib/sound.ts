/**
 * The sound layer.
 *
 * Every cue works with no assets at all: if a recorded file has been supplied
 * in `public/audio/` it is used, and otherwise the cue is synthesised here. So
 * the site is never silent and never depends on a download having happened.
 *
 * Browsers refuse to start audio without a gesture, so the context is created
 * lazily on the first deliberate enable and torn down on disable.
 */

import { AMBIENT, AMBIENT_MUSIC, CUES, type Track } from "@/lib/audio-manifest";

export type Cue =
  | "tick"
  | "click"
  | "select"
  | "switchOn"
  | "switchOff"
  | "sweep"
  | "close";

type Ambient = {
  source: AudioBufferSourceNode;
  lfo: OscillatorNode;
  gain: GainNode;
};

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let ambient: Ambient | null = null;
let enabled = false;

/* --------------------------------------------------------------------------
 * Recorded audio, if any has been supplied.
 *
 * Each file is fetched once, on demand. A miss is remembered, so a cue whose
 * file is absent falls straight through to the synthesised version below on
 * every subsequent call rather than re-requesting a 404.
 * ------------------------------------------------------------------------ */

const buffers = new Map<string, AudioBuffer | null>();
const pending = new Map<string, Promise<AudioBuffer | null>>();
let beds: AudioBufferSourceNode[] = [];

async function load(c: AudioContext, src: string): Promise<AudioBuffer | null> {
  if (buffers.has(src)) return buffers.get(src)!;
  const inflight = pending.get(src);
  if (inflight) return inflight;

  const job = (async () => {
    try {
      const res = await fetch(src);
      if (!res.ok) throw new Error(String(res.status));
      const decoded = await c.decodeAudioData(await res.arrayBuffer());
      buffers.set(src, decoded);
      return decoded;
    } catch {
      // No file supplied, or it would not decode. Synthesis covers it.
      buffers.set(src, null);
      return null;
    } finally {
      pending.delete(src);
    }
  })();

  pending.set(src, job);
  return job;
}

/** True if a recorded file played; false means the caller should synthesise. */
function playFile(c: AudioContext, out: GainNode, track: Track): boolean {
  const buf = buffers.get(track.src);
  if (buf === undefined) {
    // Not looked at yet — warm it for next time, synthesise now.
    void load(c, track.src);
    return false;
  }
  if (buf === null) return false;

  const src = c.createBufferSource();
  src.buffer = buf;
  const g = c.createGain();
  g.gain.value = track.gain;
  src.connect(g).connect(out);
  src.start();
  return true;
}

function startBed(c: AudioContext, out: GainNode, track: Track) {
  void load(c, track.src).then((buf) => {
    if (!buf || !enabled || !master) return;
    const src = c.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const g = c.createGain();
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(track.gain, c.currentTime + 3);
    src.connect(g).connect(out);
    src.start();
    beds.push(src);
  });
}

function context(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(ctx.destination);
  }
  return ctx;
}

/** Four seconds of spectrally-tilted noise, looped, standing in for surf. */
function surfBuffer(c: AudioContext) {
  const frames = c.sampleRate * 4;
  const buffer = c.createBuffer(1, frames, c.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < frames; i++) {
    const white = Math.random() * 2 - 1;
    last = 0.97 * last + 0.03 * white;
    data[i] = last * 5.5;
  }
  return buffer;
}

function startAmbient(c: AudioContext, out: GainNode) {
  const source = c.createBufferSource();
  source.buffer = surfBuffer(c);
  source.loop = true;

  const filter = c.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 420;
  filter.Q.value = 0.6;

  const lfo = c.createOscillator();
  lfo.frequency.value = 0.085;
  const depth = c.createGain();
  depth.gain.value = 230;
  lfo.connect(depth).connect(filter.frequency);

  const gain = c.createGain();
  gain.gain.value = 0;
  gain.gain.linearRampToValueAtTime(0.16, c.currentTime + 2.4);

  source.connect(filter).connect(gain).connect(out);
  source.start();
  lfo.start();
  ambient = { source, lfo, gain };
}

export function isEnabled() {
  return enabled;
}

export function enable() {
  const c = context();
  if (!c || !master) return false;
  void c.resume();
  master.gain.cancelScheduledValues(c.currentTime);
  master.gain.setValueAtTime(master.gain.value, c.currentTime);
  master.gain.linearRampToValueAtTime(1, c.currentTime + 0.35);
  if (!ambient) {
    startAmbient(c, master);
    // Recorded beds layer over the synthesised surf when supplied.
    startBed(c, master, AMBIENT);
    startBed(c, master, AMBIENT_MUSIC);
  }
  enabled = true;
  return true;
}

export function disable() {
  if (!ctx || !master) {
    enabled = false;
    return;
  }
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
  master.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.4);
  enabled = false;
}

/** A short pitched body with a fast decay — the basis of most cues here. */
function blip(
  c: AudioContext,
  out: GainNode,
  {
    freq,
    type = "sine",
    attack = 0.004,
    decay = 0.14,
    level = 0.16,
    sweepTo,
  }: {
    freq: number;
    type?: OscillatorType;
    attack?: number;
    decay?: number;
    level?: number;
    sweepTo?: number;
  }
) {
  const t = c.currentTime;
  const osc = c.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (sweepTo) osc.frequency.exponentialRampToValueAtTime(sweepTo, t + decay);

  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(level, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + decay);

  osc.connect(g).connect(out);
  osc.start(t);
  osc.stop(t + decay + 0.02);
}

/** A filtered noise burst — the mechanical half of switches and clicks. */
function tick(
  c: AudioContext,
  out: GainNode,
  { freq = 2200, decay = 0.05, level = 0.14, q = 1.2 } = {}
) {
  const t = c.currentTime;
  const frames = Math.ceil(c.sampleRate * (decay + 0.02));
  const buffer = c.createBuffer(1, frames, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) data[i] = Math.random() * 2 - 1;

  const src = c.createBufferSource();
  src.buffer = buffer;

  const filter = c.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  filter.Q.value = q;

  const g = c.createGain();
  g.gain.setValueAtTime(level, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + decay);

  src.connect(filter).connect(g).connect(out);
  src.start(t);
}

/**
 * Play one cue. Silent unless sound has been enabled, so callers can sprinkle
 * these freely without guarding.
 *
 * `pitch` shifts tonal cues — the map uses it so each station rings differently.
 */
export function play(cue: Cue, pitch = 1) {
  if (!enabled) return;
  const c = context();
  if (!c || !master) return;

  // A supplied recording wins; otherwise the synthesised cue plays.
  const track = CUES[cue];
  if (track && playFile(c, master, track)) return;

  switch (cue) {
    case "tick":
      tick(c, master, { freq: 3400, decay: 0.02, level: 0.05, q: 2 });
      break;
    case "click":
      tick(c, master, { freq: 1800, decay: 0.035, level: 0.12 });
      blip(c, master, { freq: 190, decay: 0.07, level: 0.1 });
      break;
    case "select":
      blip(c, master, {
        freq: 520 * pitch,
        type: "triangle",
        decay: 0.5,
        level: 0.14,
      });
      blip(c, master, {
        freq: 1040 * pitch,
        type: "sine",
        decay: 0.32,
        level: 0.06,
      });
      break;
    case "switchOn":
      tick(c, master, { freq: 900, decay: 0.045, level: 0.2, q: 0.8 });
      blip(c, master, { freq: 150, decay: 0.09, level: 0.14, sweepTo: 90 });
      break;
    case "switchOff":
      tick(c, master, { freq: 620, decay: 0.05, level: 0.16, q: 0.8 });
      blip(c, master, { freq: 110, decay: 0.08, level: 0.1, sweepTo: 70 });
      break;
    case "sweep":
      blip(c, master, {
        freq: 880 * pitch,
        type: "sine",
        decay: 0.26,
        level: 0.09,
      });
      break;
    case "close":
      blip(c, master, { freq: 320, decay: 0.16, level: 0.1, sweepTo: 190 });
      break;
  }
}

export function teardown() {
  for (const b of beds) {
    try {
      b.stop();
    } catch {
      /* already stopped */
    }
  }
  beds = [];
  if (ambient) {
    try {
      ambient.lfo.stop();
      ambient.source.stop();
    } catch {
      /* already stopped */
    }
    ambient = null;
  }
  if (ctx) {
    void ctx.close();
    ctx = null;
    master = null;
  }
  enabled = false;
}
