"use client";

import { Term } from "@/components/optic/term";
import { LIGHTHOUSES } from "@/lib/lighthouses";
import { buildSegments, type Characteristic } from "@/lib/lights";
import type { OpticState } from "@/components/optic/state";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------
 * Small pieces, so every row in the panel lines up with every other one.
 * ---------------------------------------------------------------------- */

function Group({
  label,
  children,
}: {
  label: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-white/[0.06] py-3.5 last:border-b-0">
      <p className="eyebrow mb-2.5 block normal-case">{label}</p>
      <div className="flex flex-col gap-1">{children}</div>
    </div>
  );
}

function Slider({
  id,
  label,
  a11y,
  value,
  min,
  max,
  step = 1,
  suffix = "",
  disabled,
  onChange,
  stepper = true,
}: {
  id: string;
  label: React.ReactNode;
  /** Spoken name. Required when the visible label carries a <Term> button. */
  a11y?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  disabled?: boolean;
  onChange: (v: number) => void;
  stepper?: boolean;
}) {
  const clamp = (v: number) =>
    Math.min(max, Math.max(min, Number.isFinite(v) ? v : min));

  return (
    <div className={cn("flex flex-col gap-1.5 py-1.5", disabled && "opacity-40")}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-[length:var(--text-fine)] text-muted-foreground">
          {label}
        </span>
        {stepper ? (
          <input
            type="number"
            aria-label={a11y ?? (typeof label === "string" ? label : id)}
            value={value}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            onChange={(e) => onChange(clamp(Number(e.target.value)))}
            className="w-[74px] rounded-md border border-border bg-ink-800 px-2 py-1 text-right font-mono text-[length:var(--text-fine)] tabular-nums"
          />
        ) : (
          <span className="font-mono text-[length:var(--text-fine)] text-lamp tabular-nums">
            {value}
            {suffix}
          </span>
        )}
      </div>
      <input
        id={id}
        type="range"
        aria-label={a11y ?? (typeof label === "string" ? label : id)}
        value={value}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className="lh-range"
      />
    </div>
  );
}

function Switch({
  label,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-center gap-2.5 py-1.5 text-[length:var(--text-fine)] text-muted-foreground",
        disabled && "cursor-not-allowed opacity-40"
      )}
    >
      <input
        type="checkbox"
        className="peer sr-only"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="relative h-[21px] w-[38px] shrink-0 rounded-full border border-border bg-ink-700 transition-colors peer-checked:border-lamp/50 peer-checked:bg-lamp/25 peer-focus-visible:outline-2 peer-focus-visible:outline-lamp after:absolute after:top-[2px] after:left-[2px] after:h-[15px] after:w-[15px] after:rounded-full after:bg-muted-foreground after:transition-transform peer-checked:after:translate-x-[17px] peer-checked:after:bg-lamp" />
      <span>{label}</span>
    </label>
  );
}

const SELECT =
  "w-full rounded-lg border border-border bg-ink-800 px-2.5 py-2 font-mono text-[length:var(--text-fine)]";

/* -------------------------------------------------------------------------
 * The panel
 * ---------------------------------------------------------------------- */

export function ControlPanel({
  s,
  set,
  reset,
  char,
}: {
  s: OpticState;
  set: (patch: Partial<OpticState>) => void;
  reset: () => void;
  char: Characteristic;
}) {
  const segs = buildSegments(char);
  const litSeconds = segs
    .filter((x) => x.on)
    .reduce((t, x) => t + x.dur, 0);
  const flashes = char.kind === "Iso" ? 1 : char.groups.reduce((a, b) => a + b, 0) || 1;

  const iso = s.kind === "Iso";
  const vq = s.kind === "VQ";

  return (
    <aside
      aria-label="Parameters and knobs"
      className="rounded-2xl border border-border bg-ink-850/75 backdrop-blur-xl lg:sticky lg:top-4 lg:max-h-[calc(100svh-2rem)] lg:overflow-auto"
    >
      <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-3.5">
        <div>
          <p className="eyebrow">Parameters &amp; knobs</p>
          <p className="mt-1 text-[length:var(--text-meta)] text-muted-foreground/70">
            Authoring only — not in the published page
          </p>
        </div>
        <button
          type="button"
          onClick={reset}
          className="pill shrink-0 border border-border px-3.5 py-1.5 text-[length:var(--text-fine)] text-muted-foreground transition-colors hover:border-lamp/45 hover:bg-lamp/[0.07] hover:text-foreground"
        >
          Reset
        </button>
      </div>

      <div className="px-4 pt-1 pb-4">
        <Group label="Load a real station">
          <select
            className={SELECT}
            aria-label="Preset station"
            value={s.preset}
            onChange={(e) => set({ preset: e.target.value })}
          >
            <option value="custom">Custom — your own</option>
            {LIGHTHOUSES.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name} — {l.characteristic}
              </option>
            ))}
          </select>
        </Group>

        <Group label={<Term k="characteristic">Character</Term>}>
          <div className="flex flex-col gap-1.5 py-1.5">
            <span className="text-[length:var(--text-fine)] text-muted-foreground">
              Kind of light
            </span>
            <select
              className={SELECT}
              aria-label="Kind of light"
              value={s.kind}
              onChange={(e) =>
                set({ kind: e.target.value as OpticState["kind"] })
              }
            >
              <option value="Fl">Flashing — Fl</option>
              <option value="Oc">Occulting — Oc</option>
              <option value="Iso">Isophase — Iso</option>
              <option value="VQ">Very quick — VQ</option>
            </select>
          </div>

          <Slider
            id="g1"
            label={<>Flashes in the <Term k="group">group</Term></>}
            a11y="Flashes in the group"
            value={s.g1}
            min={1}
            max={6}
            disabled={iso}
            onChange={(v) => set({ g1: v })}
          />

          <Switch
            label="Composite — add a second group"
            checked={s.comp}
            disabled={iso || vq}
            onChange={(v) => set({ comp: v })}
          />

          <Slider
            id="g2"
            label="Second group"
            value={s.g2}
            min={1}
            max={3}
            disabled={iso || vq || !s.comp}
            onChange={(v) => set({ g2: v })}
          />

          <Slider
            id="period"
            label={<Term k="period">Period</Term>}
            a11y="Period in seconds"
            value={s.period}
            min={2}
            max={40}
            step={0.5}
            suffix=" s"
            stepper={false}
            onChange={(v) => set({ period: v })}
          />
        </Group>

        <Group label={<Term k="colour">Colour</Term>}>
          <div className="flex items-center justify-between gap-3">
            <div className="flex gap-1.5">
              {(
                [
                  ["W", "#ffd68a", "White"],
                  ["R", "#ff6a55", "Red sector"],
                  ["G", "#5be8a8", "Green sector"],
                ] as const
              ).map(([c, hex, title]) => (
                <button
                  key={c}
                  type="button"
                  title={title}
                  aria-pressed={s.colour === c}
                  onClick={() => set({ colour: c, tint: hex })}
                  className={cn(
                    "grid h-[30px] w-[30px] place-items-center rounded-lg border border-border font-mono text-[10px] font-medium text-ink-950 transition-transform hover:-translate-y-px",
                    s.colour === c && "outline-2 outline-offset-2 outline-foreground"
                  )}
                  style={{ background: hex }}
                >
                  {c}
                </button>
              ))}
            </div>
            <input
              type="color"
              aria-label="Custom lamp colour"
              value={s.tint}
              onChange={(e) => set({ tint: e.target.value })}
              className="h-[30px] w-11 cursor-pointer rounded-lg border border-border bg-ink-800 p-0.5"
            />
          </div>
        </Group>

        <Group label={<Term k="fresnel">Optic</Term>}>
          <Slider
            id="spread"
            label={<><Term k="panel">Beam</Term> spread</>}
            a11y="Beam spread in degrees"
            value={s.spread}
            min={4}
            max={48}
            suffix="°"
            stepper={false}
            onChange={(v) => set({ spread: v })}
          />
          <Slider
            id="beamStrength"
            label="Beam strength"
            value={s.beamStrength}
            min={0}
            max={100}
            step={5}
            suffix="%"
            stepper={false}
            disabled={!s.showBeams}
            onChange={(v) => set({ beamStrength: v })}
          />
          <Slider
            id="rings"
            label="Fresnel rings"
            value={s.rings}
            min={0}
            max={7}
            onChange={(v) => set({ rings: v })}
          />
          <Slider
            id="lampSize"
            label="Lamp size"
            value={s.lampSize}
            min={3}
            max={14}
            stepper={false}
            onChange={(v) => set({ lampSize: v })}
          />
          <Slider
            id="glow"
            label="Glow"
            value={s.glow}
            min={0}
            max={40}
            suffix=" px"
            stepper={false}
            onChange={(v) => set({ glow: v })}
          />
          <Slider
            id="opticSize"
            label="Lens size"
            value={s.opticSize}
            min={280}
            max={620}
            step={10}
            suffix=" px"
            stepper={false}
            onChange={(v) => set({ opticSize: v })}
          />
          <Switch
            label="Show beams"
            checked={s.showBeams}
            onChange={(v) => set({ showBeams: v })}
          />
          <Switch
            label="Show flash marks"
            checked={s.showTicks}
            onChange={(v) => set({ showTicks: v })}
          />
          <Switch
            label="Turn anticlockwise"
            checked={s.reverse}
            onChange={(v) => set({ reverse: v })}
          />
        </Group>

        <Group label="Map">
          <Switch
            label="Draw nominal range"
            checked={s.showRange}
            onChange={(v) => set({ showRange: v })}
          />
          <Switch
            label="Station names"
            checked={s.showNames}
            onChange={(v) => set({ showNames: v })}
          />

          <div className="grid grid-cols-3 gap-2.5 pt-3">
            {[
              [`${Math.round((litSeconds / char.period) * 100)}%`, "Lit"],
              [String(Math.round((flashes * 60) / char.period)), "Flash/min"],
              [(char.period - litSeconds).toFixed(1), "Dark s"],
            ].map(([v, k]) => (
              <div
                key={k}
                className="rounded-lg border border-white/[0.06] bg-black/20 px-2.5 py-2"
              >
                <b className="block font-mono text-[17px] leading-tight font-normal tracking-[-0.02em] text-lamp-soft tabular-nums">
                  {v}
                </b>
                <span className="font-mono text-[10px] tracking-[0.1em] text-muted-foreground/70 uppercase">
                  {k}
                </span>
              </div>
            ))}
          </div>
        </Group>
      </div>
    </aside>
  );
}
