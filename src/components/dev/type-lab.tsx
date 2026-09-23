"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  Btn,
  DIM,
  Knob,
  Note,
  Section,
  Select,
  createStore,
} from "@/components/dev/lab-ui";

/**
 * The type lab. Development only.
 *
 * Choosing a face from a list of names is guesswork; the only way to know is
 * to see the actual words, at the actual size, against the actual sea. So this
 * restyles the live page: every text role on the site has its own face, weight,
 * tracking, line height, style and size, and one control sets a face for the
 * whole site at once.
 *
 * It works by writing a single stylesheet of `!important` rules — the only way
 * to beat Tailwind utilities *and* the inline styles some headings carry — and
 * by overriding the three font tokens directly, so anything that uses
 * `font-display`, `font-sans` or `font-mono` follows along. A role left on
 * "auto" writes nothing at all.
 *
 * Candidate faces load from the Google Fonts and Fontshare CDNs on first use.
 * That is fine for an audition and is not how the winner ships: whichever face
 * is chosen gets self-hosted alongside the faces that already ship.
 */

/* ---- the faces --------------------------------------------------------- */

type Group = "Current" | "Display" | "Sans" | "Serif" | "Mono";

type Face = {
  id: string;
  name: string;
  group: Group;
  /** CSS family. For the shipped faces this is filled in from the live tokens. */
  stack: string;
  href?: string;
  min: number;
  max: number;
  italic: boolean;
};

const G = (q: string) => `https://fonts.googleapis.com/css2?family=${q}&display=swap`;
const GV = (name: string, min: number, max: number, italic = true) =>
  G(
    `${name.replace(/ /g, "+")}:${
      italic ? `ital,wght@0,${min}..${max};1,${min}..${max}` : `wght@${min}..${max}`
    }`
  );
// Fontshare: @1 is the variable roman, @2 the variable italic.
const F = (slug: string, italic = true) =>
  `https://api.fontshare.com/v2/css?f[]=${slug}@${italic ? "1,2" : "1"}&display=swap`;

const face = (
  id: string,
  name: string,
  group: Group,
  min: number,
  max: number,
  italic: boolean,
  href?: string,
  fallback = group === "Serif" ? "serif" : group === "Mono" ? "monospace" : "sans-serif"
): Face => ({ id, name, group, min, max, italic, href, stack: `'${name}', ${fallback}` });

const FACES: Face[] = [
  // What ships. Stacks are read from the page's own tokens at start-up.
  face("bricolage", "Bricolage Grotesque", "Current", 200, 800, false),
  face("clash", "Clash Display", "Current", 500, 500, false),
  face("jakarta", "Plus Jakarta Sans", "Current", 300, 300, true),
  face("gambetta", "Gambetta", "Current", 400, 400, true),
  face("archivo", "Archivo", "Current", 100, 900, true),
  face("inter", "Inter", "Current", 100, 900, false),
  face("cabinet", "Cabinet Grotesk", "Display", 100, 900, false, F("cabinet-grotesk", false)),
  face("switzer", "Switzer", "Sans", 100, 900, true, F("switzer")),
  face("plexmono", "IBM Plex Mono", "Mono", 100, 700, true, G("IBM+Plex+Mono:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;1,300;1,400")),

  face("bigshoulders", "Big Shoulders Display", "Display", 100, 900, false, GV("Big Shoulders Display", 100, 900, false)),
  face("anton", "Anton", "Display", 400, 400, false, G("Anton")),
  face("syne", "Syne", "Display", 400, 800, false, GV("Syne", 400, 800, false)),
  face("unbounded", "Unbounded", "Display", 200, 900, false, GV("Unbounded", 200, 900, false)),
  face("spacegro", "Space Grotesk", "Display", 300, 700, false, GV("Space Grotesk", 300, 700, false)),

  face("generalsans", "General Sans", "Sans", 200, 700, true, F("general-sans")),
  face("satoshi", "Satoshi", "Sans", 300, 900, true, F("satoshi")),
  face("manrope", "Manrope", "Sans", 200, 800, false, GV("Manrope", 200, 800, false)),
  face("dmsans", "DM Sans", "Sans", 100, 900, true, GV("DM Sans", 100, 900)),
  face("instrumentsans", "Instrument Sans", "Sans", 400, 700, true, GV("Instrument Sans", 400, 700)),
  face("plexsans", "IBM Plex Sans", "Sans", 100, 700, true, GV("IBM Plex Sans", 100, 700)),
  face("geist", "Geist", "Sans", 100, 900, false, GV("Geist", 100, 900, false)),

  face("fraunces", "Fraunces", "Serif", 100, 900, true, GV("Fraunces", 100, 900)),
  face("newsreader", "Newsreader", "Serif", 200, 800, true, GV("Newsreader", 200, 800)),
  face("sourceserif", "Source Serif 4", "Serif", 200, 900, true, GV("Source Serif 4", 200, 900)),
  face("playfair", "Playfair Display", "Serif", 400, 900, true, GV("Playfair Display", 400, 900)),
  face("bodoni", "Bodoni Moda", "Serif", 400, 900, true, GV("Bodoni Moda", 400, 900)),
  face("instrumentserif", "Instrument Serif", "Serif", 400, 400, true, G("Instrument+Serif:ital@0;1")),

  face("jetbrains", "JetBrains Mono", "Mono", 100, 800, true, GV("JetBrains Mono", 100, 800)),
  face("dmmono", "DM Mono", "Mono", 300, 500, true, G("DM+Mono:ital,wght@0,300;0,400;0,500;1,300;1,400;1,500")),
  face("spacemono", "Space Mono", "Mono", 400, 700, true, G("Space+Mono:ital,wght@0,400;0,700;1,400;1,700")),
  face("geistmono", "Geist Mono", "Mono", 100, 900, false, GV("Geist Mono", 100, 900, false)),
  face("martian", "Martian Mono", "Mono", 100, 800, false, GV("Martian Mono", 100, 800, false)),
  face("fragment", "Fragment Mono", "Mono", 400, 400, true, G("Fragment+Mono:ital@0;1")),
];

const GROUPS: Group[] = ["Current", "Display", "Sans", "Serif", "Mono"];
const faceById = (id: string | null) => FACES.find((f) => f.id === id);

/* ---- the roles --------------------------------------------------------- */

type RoleId = "wordmark" | "light" | "headings" | "sub" | "body" | "mono";

type Role = {
  id: RoleId;
  label: string;
  /** Elements whose weight, tracking, leading, style and size this role sets. */
  sel: string;
  /** Set the family by overriding a token, so everything using it follows. */
  token?: string;
  /** What an unset face falls back to, for the dropdown's first option. */
  follows: string;
  /** What the site ships, shown on sliders that are still on auto. */
  ships: { face: string; w: number; t: number; lh: number };
};

const ROLES: Role[] = [
  { id: "headings", label: "Headings (h1–h3)", sel: "h1, h2, h3", token: "--font-display", follows: "Bricolage Grotesque (ships)", ships: { face: "bricolage", w: 350, t: -0.03, lh: 1.2 } },
  { id: "wordmark", label: "Wordmark · “Coast”", sel: ".hero-coast", follows: "Clash Display (ships)", ships: { face: "clash", w: 500, t: -0.04, lh: 1.2 } },
  { id: "light", label: "Wordmark · “light”", sel: ".hero-light", follows: "Plus Jakarta Sans (ships)", ships: { face: "jakarta", w: 300, t: -0.02, lh: 1.2 } },
  { id: "sub", label: "Hero line", sel: ".hero-sub", follows: "Gambetta (ships)", ships: { face: "gambetta", w: 400, t: 0, lh: 1.25 } },
  { id: "body", label: "Body text", sel: "p, li, dd, blockquote", token: "--font-sans", follows: "Archivo (ships)", ships: { face: "archivo", w: 400, t: 0, lh: 1.6 } },
  { id: "mono", label: "Labels & figures (mono)", sel: ".font-mono, code, kbd", token: "--font-mono", follows: "Inter (ships)", ships: { face: "inter", w: 400, t: 0.105, lh: 1.4 } },
];

type Style = "auto" | "normal" | "italic";

type RoleSet = {
  face: string | null;
  w: number | null;
  t: number | null;
  lh: number | null;
  style: Style;
  scale: number;
};

type TypeState = { roles: Record<RoleId, RoleSet>; open: RoleId };

const blank = (): RoleSet => ({ face: null, w: null, t: null, lh: null, style: "auto", scale: 1 });

const fresh = (): TypeState => ({
  roles: Object.fromEntries(ROLES.map((r) => [r.id, blank()])) as Record<RoleId, RoleSet>,
  open: "wordmark",
});

const store = createStore<TypeState>("coastlight.lab.type", fresh, (saved) => {
  const s = saved as Partial<TypeState>;
  const base = fresh();
  for (const r of ROLES) base.roles[r.id] = { ...blank(), ...(s.roles?.[r.id] ?? {}) };
  if (s.open && ROLES.some((r) => r.id === s.open)) base.open = s.open;
  return base;
});

/* ---- writing it onto the page ----------------------------------------- */

const loaded = new Set<string>();
function ensureFont(f: Face | undefined) {
  if (!f?.href || loaded.has(f.id)) return;
  loaded.add(f.id);
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = f.href;
  link.dataset.typeLab = f.id;
  document.head.appendChild(link);
}

/** The shipped faces' real family names, read once from the page's tokens. */
let shippedRead = false;
function readShipped(sheet: HTMLStyleElement | null) {
  if (shippedRead) return;
  if (sheet) sheet.disabled = true;
  const cs = getComputedStyle(document.documentElement);
  const tok = (name: string) => cs.getPropertyValue(name).trim();
  const set = (id: string, v: string) => {
    const f = faceById(id);
    if (f && v) f.stack = v;
  };
  set("bricolage", tok("--font-display"));
  set("archivo", tok("--font-sans"));
  set("inter", tok("--font-mono"));
  set("clash", tok("--font-wordmark"));
  set("jakarta", tok("--font-light"));
  set("gambetta", tok("--font-sub"));
  if (sheet) sheet.disabled = false;
  shippedRead = true;
}

const NOT_LAB = ":not([data-lab], [data-lab] *)";

function css(state: TypeState): string {
  const out: string[] = [];
  const tokens: string[] = [];
  for (const role of ROLES) {
    const r = state.roles[role.id];
    const f = faceById(r.face);
    const sel = `:is(${role.sel})${NOT_LAB}`;
    const decl: string[] = [];
    if (f) {
      ensureFont(f);
      if (role.token) tokens.push(`${role.token}: ${f.stack} !important;`);
      else decl.push(`font-family: ${f.stack} !important;`);
    }
    if (r.w !== null) decl.push(`font-weight: ${r.w} !important;`);
    if (r.t !== null) decl.push(`letter-spacing: ${r.t}em !important;`);
    if (r.lh !== null) decl.push(`line-height: ${r.lh} !important;`);
    if (r.style !== "auto") decl.push(`font-style: ${r.style} !important;`);
    if (decl.length) out.push(`${sel} { ${decl.join(" ")} }`);
    if (r.scale !== 1) {
      out.push(
        `:is(${role.sel})[data-lab-o-${role.id}]${NOT_LAB} { font-size: calc(var(--lab-o-${role.id}) * ${r.scale}) !important; }`
      );
    }
  }
  if (tokens.length) out.unshift(`html:root { ${tokens.join(" ")} }`);
  return out.join("\n");
}

/**
 * Sizes are scaled from what each element measures at with the lab switched
 * off, so a heading set with a clamp() and one set with a class scale alike.
 */
function measure(state: TypeState, sheet: HTMLStyleElement) {
  sheet.disabled = true;
  for (const role of ROLES) {
    const attr = `data-lab-o-${role.id}`;
    for (const el of document.querySelectorAll<HTMLElement>(`[${attr}]`)) {
      el.removeAttribute(attr);
      el.style.removeProperty(`--lab-o-${role.id}`);
    }
    if (state.roles[role.id].scale === 1) continue;
    for (const el of document.querySelectorAll<HTMLElement>(role.sel)) {
      if (el.closest("[data-lab]")) continue;
      el.style.setProperty(`--lab-o-${role.id}`, getComputedStyle(el).fontSize);
      el.setAttribute(attr, "");
    }
  }
  sheet.disabled = false;
}

function paint(state: TypeState) {
  let sheet = document.getElementById("type-lab") as HTMLStyleElement | null;
  readShipped(sheet);
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "type-lab";
    document.head.appendChild(sheet);
  }
  sheet.textContent = css(state);
  measure(state, sheet);
}

function commit(next: TypeState) {
  store.set(next);
  paint(next);
}

function setRole(id: RoleId, patch: Partial<RoleSet>) {
  const s = store.get();
  commit({ ...s, roles: { ...s.roles, [id]: { ...s.roles[id], ...patch } } });
}

/** One face for the whole site: every role but the mono labels takes it. */
function everywhere(id: string, mono: boolean) {
  const s = store.get();
  const roles = { ...s.roles };
  const f = id === "" ? null : id;
  roles.headings = { ...roles.headings, face: f };
  roles.body = { ...roles.body, face: f };
  roles.wordmark = { ...roles.wordmark, face: f };
  roles.light = { ...roles.light, face: f };
  roles.sub = { ...roles.sub, face: f };
  if (mono) roles.mono = { ...roles.mono, face: f };
  commit({ ...s, roles });
}

/* ---- export ------------------------------------------------------------ */

/** Only what was changed, in words and in numbers. */
export function typePicks() {
  const s = store.get();
  const lines: string[] = [];
  const data: Record<string, Partial<RoleSet> & { faceName?: string }> = {};
  for (const role of ROLES) {
    const r = s.roles[role.id];
    const d: Partial<RoleSet> & { faceName?: string } = {};
    const bits: string[] = [];
    if (r.face) {
      d.face = r.face;
      d.faceName = faceById(r.face)?.name;
      bits.push(d.faceName ?? r.face);
    }
    if (r.w !== null) {
      d.w = r.w;
      bits.push(`weight ${r.w}`);
    }
    if (r.t !== null) {
      d.t = r.t;
      bits.push(`tracking ${r.t}em`);
    }
    if (r.lh !== null) {
      d.lh = r.lh;
      bits.push(`line-height ${r.lh}`);
    }
    if (r.style !== "auto") {
      d.style = r.style;
      bits.push(r.style);
    }
    if (r.scale !== 1) {
      d.scale = r.scale;
      bits.push(`size ×${r.scale}`);
    }
    if (bits.length) {
      data[role.id] = d;
      lines.push(`- ${role.label}: ${bits.join(", ")}`);
    }
  }
  return { lines, data };
}

export function resetType() {
  commit(fresh());
}

/* ---- the panel --------------------------------------------------------- */

function FaceOptions({ first }: { first: string }) {
  return (
    <>
      <option value="">— {first} —</option>
      {GROUPS.map((g) => (
        <optgroup key={g} label={g === "Current" ? "What ships now" : g}>
          {FACES.filter((f) => f.group === g).map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </optgroup>
      ))}
    </>
  );
}

export function TypeLab() {
  const state = useSyncExternalStore(store.subscribe, store.get, store.server);

  // Put last session's experiment back on the page, and keep scaled sizes true
  // when the window changes. DOM only.
  useEffect(() => {
    paint(store.get());
    let t = 0;
    const onResize = () => {
      window.clearTimeout(t);
      t = window.setTimeout(() => paint(store.get()), 200);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.clearTimeout(t);
    };
  }, []);

  const role = ROLES.find((r) => r.id === state.open) ?? ROLES[0];
  const r = state.roles[role.id];
  const f = faceById(r.face) ?? faceById(role.ships.face)!;
  const changed = (id: RoleId) => {
    const x = state.roles[id];
    return Boolean(x.face || x.w !== null || x.t !== null || x.lh !== null || x.style !== "auto" || x.scale !== 1);
  };

  return (
    <>
      <Note>
        Restyles the live page. Anything left on <b style={{ fontWeight: 400 }}>auto</b> keeps
        what the site ships. Development only.
      </Note>

      <Section title="Whole site">
        <Select label="One face everywhere" value="" onChange={(v) => everywhere(v, false)}>
          <FaceOptions first="pick one face for all text" />
        </Select>
        <div style={{ display: "flex", gap: 6 }}>
          <Btn onClick={() => everywhere("", false)}>Back to shipped faces</Btn>
          <Btn onClick={resetType}>Reset everything</Btn>
        </div>
      </Section>

      <Section title="One role at a time">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 10 }}>
          {ROLES.map((x) => (
            <button
              key={x.id}
              type="button"
              onClick={() => store.set({ ...store.get(), open: x.id })}
              style={{
                padding: "4px 8px",
                borderRadius: 999,
                border: `1px solid ${x.id === role.id ? "rgba(255,214,138,.6)" : "rgba(255,255,255,.14)"}`,
                background: x.id === role.id ? "rgba(255,214,138,.14)" : "transparent",
                color: x.id === role.id ? "#ffd68a" : "#cfdeea",
                fontFamily: "inherit",
                fontSize: 10,
                cursor: "pointer",
              }}
            >
              {x.label.replace(/ \(.*\)$/, "")}
              {changed(x.id) ? " •" : ""}
            </button>
          ))}
        </div>

        <Select label={`${role.label} · face`} value={r.face ?? ""} onChange={(v) => setRole(role.id, { face: v || null })}>
          <FaceOptions first={role.follows} />
        </Select>

        <Knob
          label="Weight"
          nullable
          value={r.w}
          fallback={role.ships.w}
          min={Math.min(f.min, 100)}
          max={Math.max(f.max, 100)}
          step={25}
          onChange={(w) => setRole(role.id, { w })}
        />
        {r.w !== null && (r.w < f.min || r.w > f.max) && (
          <Note>{f.name} only runs {f.min}–{f.max}; the browser will use the nearest.</Note>
        )}
        <Knob
          label="Tracking"
          nullable
          value={r.t}
          fallback={role.ships.t}
          min={-0.1}
          max={0.3}
          step={0.005}
          unit="em"
          onChange={(t) => setRole(role.id, { t })}
        />
        <Knob
          label="Line height"
          nullable
          value={r.lh}
          fallback={role.ships.lh}
          min={0.75}
          max={2.2}
          step={0.01}
          onChange={(lh) => setRole(role.id, { lh })}
        />
        <Knob
          label="Size"
          value={r.scale}
          min={0.5}
          max={1.8}
          step={0.01}
          unit="×"
          onChange={(scale) => setRole(role.id, { scale: scale ?? 1 })}
        />

        <Select label="Style" value={r.style} onChange={(v) => setRole(role.id, { style: v as Style })}>
          <option value="auto">auto (as the site sets it)</option>
          <option value="normal">upright</option>
          <option value="italic">italic{f.italic ? "" : " (no real italic — synthesised)"}</option>
        </Select>

        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <Btn onClick={() => setRole(role.id, blank())}>Reset this role</Btn>
          <span style={{ color: DIM, fontSize: 10 }}>
            {f.group === "Current" ? "self-hosted" : f.href?.includes("fontshare") ? "Fontshare" : "Google Fonts"}
          </span>
        </div>
      </Section>
    </>
  );
}
