"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  Btn,
  Check,
  DIM,
  Knob,
  Note,
  Section,
  Select,
  createStore,
} from "@/components/dev/lab-ui";
import { BED_DEFAULT, BED_PRESETS, RHYTHMS, type Bed, type Chord } from "@/lib/audio/bed";
import { CATEGORIES, CATEGORY_LABEL, CUES, type Category, type CueId } from "@/lib/audio/cues";
import {
  emit,
  getState,
  setAmbient,
  setEnabled,
  setLevel,
  setMaster,
  subscribe as subscribeEngine,
  tuneBed,
  tuneCue,
} from "@/lib/audio/engine";
import { FLAT, RECIPES, VOICE, render, wav, type Voice } from "@/lib/audio/recipes";

/**
 * The sound lab. Development only.
 *
 * Every cue on the site is a recipe of filters and envelopes (recipes.ts), so
 * instead of choosing between files this re-renders the recipes live: move a
 * pitch and the next hover on the page plays the new sound. The engine is
 * handed a freshly rendered WAV for the cue and otherwise behaves exactly as it
 * does for a visitor — same throttles, same voice limits, same mixer.
 *
 * Four layers of control, broad to narrow: a voice that moves the whole
 * language at once (pitch, brightness, length, level) with a few named
 * palettes; the mixer's category levels; each cue on its own, including which
 * recipe it uses or none at all; and the background bed, synthesised live.
 */

/* ---- palettes ---------------------------------------------------------- */

const PALETTES: Array<{ id: string; label: string; about: string; voice: Voice }> = [
  { id: "ships", label: "What ships (your mix)", about: "Lower, brighter, longer and louder than the recipes as written.", voice: VOICE },
  { id: "lamp", label: "Lamp room (the original)", about: "The recipes exactly as written.", voice: FLAT },
  { id: "glass", label: "Glass", about: "Higher, brighter, shorter. Crisp and small.", voice: { pitch: 1.6, bright: 1.5, length: 0.8, level: 1 } },
  { id: "pin", label: "Pin-drop", about: "Tiny and quiet. Barely there.", voice: { pitch: 1.25, bright: 1.2, length: 0.6, level: 0.65 } },
  { id: "wood", label: "Driftwood", about: "Lower and duller. Knocks rather than clicks.", voice: { pitch: 0.65, bright: 0.55, length: 1.1, level: 1 } },
  { id: "sonar", label: "Sonar", about: "Longer tails, softer tops. Underwater.", voice: { pitch: 0.8, bright: 0.7, length: 1.8, level: 0.9 } },
  { id: "deep", label: "Deep water", about: "An octave down, dark, slow.", voice: { pitch: 0.5, bright: 0.45, length: 1.4, level: 1 } },
];

/* ---- state ------------------------------------------------------------- */

type CuePick = {
  /** Recipe key to use instead of the cue's own, or "silent". */
  use?: string;
  params?: Record<string, number>;
  volume?: number;
};

type SoundState = {
  palette: string;
  voice: Voice;
  cues: Partial<Record<CueId, CuePick>>;
  open: CueId;
  autoplay: boolean;
  bedPreset: string;
  bed: Bed;
};

const fresh = (): SoundState => ({
  palette: "ships",
  voice: { ...VOICE },
  cues: {},
  open: "hover",
  autoplay: true,
  bedPreset: "ships",
  bed: { ...BED_DEFAULT },
});

const store = createStore<SoundState>("coastlight.lab.sound", fresh, (saved) => {
  const s = saved as Partial<SoundState>;
  const base = fresh();
  return {
    ...base,
    ...s,
    voice: { ...base.voice, ...(s.voice ?? {}) },
    bed: { ...base.bed, ...(s.bed ?? {}) },
    cues: s.cues ?? {},
  };
});

/** The bed and the ambient cue are handled separately; these are the cues. */
const CUE_IDS = (Object.keys(CUES) as CueId[]).filter((id) => id !== "ambient");
const ownRecipe = (id: CueId) => CUES[id].src[0].replace(/^\/audio\//, "").replace(/\.wav$/, "");

/* ---- rendering onto the engine ---------------------------------------- */

const urls = new Map<CueId, string>();

const isDefaultVoice = (v: Voice) =>
  v.pitch === VOICE.pitch && v.bright === VOICE.bright && v.length === VOICE.length && v.level === VOICE.level;

/** Render one cue as the lab currently describes it and hand it to the engine. */
function apply(id: CueId, s: SoundState) {
  const pick = s.cues[id] ?? {};
  const old = urls.get(id);

  if (pick.use === "silent") {
    tuneCue(id, { src: null, volume: 0 });
    return;
  }

  const key = pick.use && RECIPES[pick.use] ? pick.use : ownRecipe(id);
  const untouched = !pick.use && !pick.params && isDefaultVoice(s.voice);

  if (untouched) {
    tuneCue(id, { src: null });
  } else {
    // Parameters belong to a recipe; if the cue borrows another recipe, only
    // the ones that recipe actually has apply.
    const bytes = wav(render(key, pick.params, s.voice));
    const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "audio/wav" }));
    urls.set(id, url);
    tuneCue(id, { src: url });
  }
  if (old) URL.revokeObjectURL(old);
  if (untouched) urls.delete(id);
  tuneCue(id, { volume: pick.volume ?? null });
}

function applyAll(s: SoundState) {
  for (const id of CUE_IDS) apply(id, s);
}

function commit(next: SoundState, rerender: CueId[] | "all" | null) {
  store.set(next);
  if (rerender === "all") applyAll(next);
  else if (rerender) for (const id of rerender) apply(id, next);
  tuneBed(next.bed);
}

function patchCue(id: CueId, patch: Partial<CuePick>) {
  const s = store.get();
  const cur = { ...(s.cues[id] ?? {}), ...patch };
  for (const k of Object.keys(cur) as Array<keyof CuePick>) {
    if (cur[k] === undefined) delete cur[k];
  }
  commit({ ...s, cues: { ...s.cues, [id]: cur } }, [id]);
}

function preview(id: CueId) {
  // A small delay lets a freshly rendered cue finish decoding before it plays.
  window.setTimeout(() => emit(id, { force: true }), 60);
}

/* ---- export ------------------------------------------------------------ */

export function soundPicks() {
  const s = store.get();
  const e = getState();
  const lines: string[] = [];
  const data: Record<string, unknown> = {};

  if (!isDefaultVoice(s.voice)) {
    data.voice = { palette: s.palette, ...s.voice };
    lines.push(
      `- Voice: ${PALETTES.find((p) => p.id === s.palette)?.label ?? "custom"} — pitch ×${s.voice.pitch}, brightness ×${s.voice.bright}, length ×${s.voice.length}, level ×${s.voice.level}`
    );
  }

  const cues: Record<string, CuePick> = {};
  for (const id of CUE_IDS) {
    const p = s.cues[id];
    if (!p || Object.keys(p).length === 0) continue;
    cues[id] = p;
    const bits: string[] = [];
    if (p.use === "silent") bits.push("silent");
    else if (p.use) bits.push(`uses ${p.use}`);
    if (p.volume !== undefined) bits.push(`level ${p.volume}`);
    if (p.params) bits.push(Object.entries(p.params).map(([k, v]) => `${k} ${v}`).join(", "));
    lines.push(`- Cue ${id}: ${bits.join("; ")}`);
  }
  if (Object.keys(cues).length) data.cues = cues;

  data.mix = { master: e.master, ...e.levels };
  lines.push(
    `- Mix: master ${e.master}, ${CATEGORIES.filter((c) => c !== "ambient").map((c) => `${CATEGORY_LABEL[c]} ${e.levels[c]}`).join(", ")}`
  );

  data.bed = { preset: s.bedPreset, ...s.bed };
  lines.push(
    `- Background: ${BED_PRESETS.find((p) => p.id === s.bedPreset)?.label ?? "custom"} — ${Object.entries(s.bed).map(([k, v]) => `${k} ${v}`).join(", ")}`
  );

  return { lines, data };
}

export function resetSound() {
  commit(fresh(), "all");
}

/* ---- the panel --------------------------------------------------------- */

const MIX: Category[] = ["ui", "nav", "scroll", "three", "notify"];

const round = (v: number, d = 3) => Number(v.toFixed(d));

export function SoundLab() {
  const state = useSyncExternalStore(store.subscribe, store.get, store.server);
  const engine = useSyncExternalStore(subscribeEngine, getState, getState);

  // Put last session's tuning back onto the engine. The engine is outside
  // React; this only hands it files.
  useEffect(() => {
    applyAll(store.get());
    tuneBed(store.get().bed);
  }, []);

  const id = state.open;
  const pick = state.cues[id] ?? {};
  const key = pick.use && RECIPES[pick.use] ? pick.use : ownRecipe(id);
  const recipe = RECIPES[key];
  const heard = engine.enabled && engine.armed;

  const release = () => {
    if (state.autoplay) preview(id);
  };

  const setBed = (patch: Partial<Bed>, preset = "custom") => {
    const s = store.get();
    commit({ ...s, bed: { ...s.bed, ...patch }, bedPreset: preset }, null);
  };

  return (
    <>
      <Note>
        Re-renders the site&rsquo;s own sound recipes live. Tweak, then use the page — every
        hover, click and scroll plays what you set. Development only.
      </Note>

      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
        <Btn strong={!heard} onClick={() => setEnabled(!engine.enabled)}>
          {engine.enabled ? "Sound is on" : "Turn sound on"}
        </Btn>
        {!heard && <span style={{ color: DIM, fontSize: 10 }}>Nothing plays until this is on.</span>}
      </div>

      {/* ---- voice --------------------------------------------------- */}
      <Section title="Voice · the whole language">
        <Select
          label="Palette"
          value={state.palette}
          onChange={(v) => {
            const p = PALETTES.find((x) => x.id === v);
            if (!p) return;
            commit({ ...store.get(), palette: v, voice: { ...p.voice } }, "all");
            preview("click");
          }}
        >
          {PALETTES.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
          {state.palette === "custom" && <option value="custom">Custom</option>}
        </Select>
        <Note>{PALETTES.find((p) => p.id === state.palette)?.about ?? "Your own mix of the four below."}</Note>
        {(
          [
            ["pitch", "Pitch", 0.4, 2.5],
            ["bright", "Brightness", 0.3, 2.5],
            ["length", "Length", 0.4, 2.5],
            ["level", "Loudness", 0.2, 1.8],
          ] as const
        ).map(([k, label, min, max]) => (
          <Knob
            key={k}
            label={label}
            value={state.voice[k]}
            min={min}
            max={max}
            step={0.01}
            unit="×"
            onChange={(v) => {
              const s = store.get();
              store.set({ ...s, palette: "custom", voice: { ...s.voice, [k]: v ?? 1 } });
            }}
            onRelease={() => {
              applyAll(store.get());
              preview("click");
            }}
          />
        ))}
      </Section>

      {/* ---- mixer --------------------------------------------------- */}
      <Section title="Mix · how loud each kind is">
        <Knob label="Master" value={engine.master} min={0} max={1} step={0.01} onChange={(v) => setMaster(v ?? 0.7)} />
        {MIX.map((c) => (
          <Knob
            key={c}
            label={CATEGORY_LABEL[c]}
            value={engine.levels[c]}
            min={0}
            max={1}
            step={0.01}
            onChange={(v) => setLevel(c, v ?? 1)}
          />
        ))}
      </Section>

      {/* ---- one cue ------------------------------------------------- */}
      <Section
        title="One sound at a time"
        aside={
          <Btn onClick={() => emit(id, { force: true })} strong style={{ padding: "4px 9px" }}>
            ▶ Play
          </Btn>
        }
      >
        <Select label="Cue" value={id} onChange={(v) => store.set({ ...store.get(), open: v as CueId })}>
          {MIX.map((c) => (
            <optgroup key={c} label={CATEGORY_LABEL[c]}>
              {CUE_IDS.filter((x) => CUES[x].category === c).map((x) => (
                <option key={x} value={x}>
                  {x}
                  {state.cues[x] && Object.keys(state.cues[x]!).length ? " •" : ""}
                </option>
              ))}
            </optgroup>
          ))}
        </Select>
        <Note>{RECIPES[ownRecipe(id)]?.about}</Note>

        <Select
          label="Sound type"
          value={pick.use ?? ""}
          onChange={(v) => {
            patchCue(id, { use: v || undefined, params: undefined });
            preview(id);
          }}
        >
          <option value="">its own ({ownRecipe(id)})</option>
          <option value="silent">silent — never plays</option>
          {(["tick", "tap", "bell", "movement", "air"] as const).map((fam) => (
            <optgroup key={fam} label={`borrow a ${fam}`}>
              {Object.entries(RECIPES)
                .filter(([k, r]) => r.family === fam && k !== ownRecipe(id))
                .map(([k]) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
            </optgroup>
          ))}
        </Select>

        {pick.use !== "silent" && (
          <>
            <Knob
              label="Level"
              nullable
              value={pick.volume ?? null}
              fallback={CUES[id].volume}
              min={0}
              max={1}
              step={0.01}
              onChange={(v) => patchCue(id, { volume: v === null ? undefined : v })}
              onRelease={release}
            />
            {Object.entries(recipe.params).map(([k, p]) => {
              const span = p.max - p.min;
              const step = p.kind === "hz" || p.kind === "filter" ? (span > 1000 ? 10 : 1) : span > 5 ? 0.1 : span > 0.5 ? 0.005 : 0.001;
              return (
                <Knob
                  key={`${key}-${k}`}
                  label={`${p.label}${p.kind === "hz" || p.kind === "filter" ? " (Hz)" : p.kind === "time" ? " (s)" : ""}`}
                  value={pick.params?.[k] ?? p.v}
                  min={p.min}
                  max={p.max}
                  step={step}
                  onChange={(v) =>
                    patchCue(id, { params: { ...(pick.params ?? {}), [k]: round(v ?? p.v, 4) } })
                  }
                  onRelease={release}
                />
              );
            })}
          </>
        )}

        <Check
          label="Play the sound whenever a slider is let go"
          checked={state.autoplay}
          onChange={(v) => store.set({ ...store.get(), autoplay: v })}
        />
        <Btn
          onClick={() => {
            const s = store.get();
            const cues = { ...s.cues };
            delete cues[id];
            commit({ ...s, cues }, [id]);
          }}
        >
          Reset this sound
        </Btn>
      </Section>

      {/* ---- the bed ------------------------------------------------- */}
      <Section title="Background">
        <Check
          label="Play the background"
          checked={engine.ambient && engine.enabled}
          onChange={(on) => {
            if (on && !getState().enabled) setEnabled(true);
            setAmbient(on);
          }}
        />
        <Select
          label="Type"
          value={state.bedPreset}
          onChange={(v) => {
            const p = BED_PRESETS.find((x) => x.id === v);
            if (p) setBed({ ...BED_DEFAULT, ...p.bed, level: store.get().bed.level }, v);
          }}
        >
          {BED_PRESETS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
          {state.bedPreset === "custom" && <option value="custom">Custom</option>}
        </Select>
        <Note>{BED_PRESETS.find((p) => p.id === state.bedPreset)?.about ?? "Your own mix."}</Note>

        <Knob label="Volume" value={state.bed.level} min={0} max={1} step={0.01} onChange={(v) => setBed({ level: v ?? 0.5 }, state.bedPreset)} />
        <span style={{ display: "block", color: DIM, fontSize: 9, letterSpacing: ".14em", textTransform: "uppercase", margin: "8px 0 6px" }}>
          Layers
        </span>
        {(
          [
            ["sea", "Sea"],
            ["foam", "Foam"],
            ["wind", "Wind"],
            ["drone", "Drone (chord)"],
            ["horn", "Foghorn"],
          ] as const
        ).map(([k, label]) => (
          <Knob key={k} label={label} value={state.bed[k]} min={0} max={1} step={0.01} onChange={(v) => setBed({ [k]: v ?? 0 })} />
        ))}
        <span style={{ display: "block", color: DIM, fontSize: 9, letterSpacing: ".14em", textTransform: "uppercase", margin: "8px 0 6px" }}>
          Rhythm
        </span>
        <Select
          label="Drone rhythm"
          value={state.bed.rhythm}
          onChange={(v) => {
            const r = RHYTHMS.find((x) => x.id === v);
            setBed(r ? { rhythm: v, tempo: r.tempo } : { rhythm: "none" });
          }}
        >
          <option value="none">None — hold the chord still</option>
          {RHYTHMS.map((r) => (
            <option key={r.id} value={r.id}>
              {r.label}
            </option>
          ))}
        </Select>
        <Note>{RHYTHMS.find((r) => r.id === state.bed.rhythm)?.about ?? "The drone holds one chord."}</Note>
        {state.bed.rhythm !== "none" && (
          <>
            <Knob label="Tempo (bpm)" value={state.bed.tempo} min={30} max={180} step={1} onChange={(v) => setBed({ tempo: v ?? 84 })} />
            <Knob label="Pulse on the beat" value={state.bed.pulse} min={0} max={1} step={0.01} onChange={(v) => setBed({ pulse: v ?? 0.6 })} />
            <Knob label="Glide between roots (s)" value={state.bed.glide} min={0.01} max={2} step={0.01} onChange={(v) => setBed({ glide: v ?? 0.35 })} />
          </>
        )}
        <span style={{ display: "block", color: DIM, fontSize: 9, letterSpacing: ".14em", textTransform: "uppercase", margin: "8px 0 6px" }}>
          Character
        </span>
        <Knob label="Brightness (Hz)" value={state.bed.bright} min={150} max={4000} step={10} onChange={(v) => setBed({ bright: v ?? 700 })} />
        <Knob label="Seconds per swell" value={state.bed.swell} min={2} max={24} step={0.5} onChange={(v) => setBed({ swell: v ?? 9 })} />
        <Knob label="Swell depth" value={state.bed.depth} min={0} max={1} step={0.01} onChange={(v) => setBed({ depth: v ?? 0.7 })} />
        <Knob label="Drone root (Hz)" value={state.bed.root} min={36} max={220} step={0.1} onChange={(v) => setBed({ root: v ?? 73.4 })} />
        <Select label="Drone chord" value={state.bed.chord} onChange={(v) => setBed({ chord: v as Chord })}>
          <option value="fifth">Open fifth</option>
          <option value="octaves">Octaves</option>
          <option value="minor">Minor</option>
          <option value="major">Major</option>
          <option value="sus">Suspended</option>
        </Select>
        <Knob label="Seconds between horns" value={state.bed.hornEvery} min={8} max={90} step={1} onChange={(v) => setBed({ hornEvery: v ?? 32 })} />
      </Section>
    </>
  );
}
