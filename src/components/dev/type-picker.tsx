"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

/**
 * A wordmark type auditioner. Development only.
 *
 * Picking a display face from a list of names is guesswork; the only way to
 * know is to see the actual word, at the actual size, against the actual sea.
 * So this sets the face live on the page.
 *
 * Nothing is fetched until a face is chosen — each candidate's stylesheet is
 * injected on first selection and then cached — so carrying eleven fonts costs
 * nothing until you ask for one. These load from the Google Fonts and Fontshare
 * CDNs, which is fine for an audition and is *not* how the winner should ship:
 * whichever one is chosen gets downloaded and self-hosted next to Cabinet
 * Grotesk and Switzer, the way the rest of the type already is.
 */

type Face = {
  id: string;
  name: string;
  stack: string;
  /** Stylesheet to inject on first use. Absent for what is already self-hosted. */
  href?: string;
  min: number;
  max: number;
  weight: number;
  track: number;
  note: string;
};

const G = (q: string) => `https://fonts.googleapis.com/css2?family=${q}&display=swap`;
const F = (slug: string) =>
  `https://api.fontshare.com/v2/css?f[]=${slug}@1,2,3,4,5,6,7,8,9`;

const FACES: Face[] = [
  {
    id: "cabinet",
    name: "Cabinet Grotesk",
    stack: "var(--font-display)",
    min: 100, max: 900, weight: 800, track: -0.04,
    note: "Current. Editorial display grotesque, Indian Type Foundry.",
  },
  {
    id: "clash",
    name: "Clash Display",
    stack: "'Clash Display'",
    href: F("clash-display"),
    min: 200, max: 700, weight: 600, track: -0.03,
    note: "Condensed, architectural. Indian Type Foundry.",
  },
  {
    id: "bricolage",
    name: "Bricolage Grotesque",
    stack: "'Bricolage Grotesque'",
    href: G("Bricolage+Grotesque:opsz,wght@12..96,200..800"),
    min: 200, max: 800, weight: 800, track: -0.035,
    note: "Variable display sans with real quirk. Brutal, contemporary.",
  },
  {
    id: "bigshoulders",
    name: "Big Shoulders Display",
    stack: "'Big Shoulders Display'",
    href: G("Big+Shoulders+Display:wght@100..900"),
    min: 100, max: 900, weight: 700, track: -0.01,
    note: "Industrial condensed. Signage, harbours, stencilled metal.",
  },
  {
    id: "anton",
    name: "Anton",
    stack: "Anton",
    href: G("Anton"),
    min: 400, max: 400, weight: 400, track: -0.02,
    note: "One heavy condensed weight. Poster voice, no subtlety.",
  },
  {
    id: "spacegro",
    name: "Space Grotesk",
    stack: "'Space Grotesk'",
    href: G("Space+Grotesk:wght@300..700"),
    min: 300, max: 700, weight: 700, track: -0.03,
    note: "Geometric grotesque, slightly odd. Technical register.",
  },
  {
    id: "fraunces",
    name: "Fraunces",
    stack: "Fraunces",
    href: G("Fraunces:opsz,wght@9..144,100..900"),
    min: 100, max: 900, weight: 700, track: -0.025,
    note: "Variable serif with optical size. Editorial, warm, characterful.",
  },
  {
    id: "bodoni",
    name: "Bodoni Moda",
    stack: "'Bodoni Moda'",
    href: G("Bodoni+Moda:opsz,wght@6..96,400..900"),
    min: 400, max: 900, weight: 700, track: -0.02,
    note: "High-contrast modern serif. Dramatic, nineteenth-century.",
  },
  {
    id: "generalsans",
    name: "General Sans",
    stack: "'General Sans'",
    href: F("general-sans"),
    min: 200, max: 700, weight: 700, track: -0.035,
    note: "Clean modern grotesque. Quieter than Cabinet.",
  },
  {
    id: "archivo",
    name: "Archivo",
    stack: "Archivo",
    href: G("Archivo:wght@100..900"),
    min: 100, max: 900, weight: 200, track: -0.04,
    note: "What the site used before, at its old extralight. For comparison.",
  },
  {
    id: "instrument",
    name: "Instrument Serif",
    stack: "'Instrument Serif'",
    href: G("Instrument+Serif:ital@0;1"),
    min: 400, max: 400, weight: 400, track: -0.02,
    note: "The old serif. Included so you can see why it was replaced.",
  },
];

const STORE = "coastlight.wordmark";
const loaded = new Set<string>();

function ensureFont(face: Face) {
  if (!face.href || loaded.has(face.id)) return;
  loaded.add(face.id);
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = face.href;
  link.dataset.typePicker = face.id;
  document.head.appendChild(link);
}

/* -------------------------------------------------------------------------
 * The choice lives outside React, like the audio engine's state: it is read
 * from localStorage, written to the document, and React only subscribes. That
 * way restoring last session's pick never has to set state from an effect.
 * ---------------------------------------------------------------------- */

type Pick = { id: string; w: number; t: number; all: boolean };

const DEFAULT: Pick = { id: "cabinet", w: 800, t: -0.04, all: false };
let current: Pick | null = null;
const listeners = new Set<() => void>();

function read(): Pick {
  if (current) return current;
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || "{}") as Partial<Pick>;
    const f = FACES.find((x) => x.id === saved.id) ?? FACES[0];
    current = {
      id: f.id,
      w: saved.w ?? f.weight,
      t: saved.t ?? f.track,
      all: Boolean(saved.all),
    };
  } catch {
    current = DEFAULT;
  }
  return current;
}

/** Push a pick onto the page: load the face, set the variables, remember it. */
function paint(p: Pick) {
  const f = FACES.find((x) => x.id === p.id) ?? FACES[0];
  ensureFont(f);
  const root = document.documentElement;
  root.style.setProperty("--wm-family", f.stack);
  root.style.setProperty("--wm-weight", String(p.w));
  root.style.setProperty("--wm-track", `${p.t}em`);
  root.dataset.wmScope = p.all ? "all" : "word";
  try {
    localStorage.setItem(STORE, JSON.stringify(p));
  } catch {
    /* private browsing; the choice just will not survive a reload */
  }
}

function commit(next: Partial<Pick>) {
  current = { ...read(), ...next };
  paint(current);
  for (const fn of listeners) fn();
}

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export function TypePicker() {
  const [open, setOpen] = useState(false);
  const pickState = useSyncExternalStore(subscribe, read, () => DEFAULT);
  const { id, w: weight, t: track, all } = pickState;
  const face = FACES.find((f) => f.id === id) ?? FACES[0];

  // Restore last session's experiment onto the page. Touches only the DOM.
  useEffect(() => {
    paint(read());
  }, []);

  const pick = (nextId: string) => {
    const f = FACES.find((x) => x.id === nextId) ?? FACES[0];
    commit({ id: f.id, w: f.weight, t: f.track });
  };

  const spec = `font-family: ${face.stack}; font-weight: ${weight}; letter-spacing: ${track}em;`;

  return (
    <div
      data-sfx="off"
      style={{
        position: "fixed",
        top: 16,
        right: 16,
        zIndex: 2147483000,
        fontFamily: "var(--font-mono)",
        fontSize: 11,
        color: "#e6eef5",
      }}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        style={{
          display: "block",
          marginLeft: "auto",
          padding: "7px 12px",
          borderRadius: 999,
          border: "1px solid rgba(255,255,255,.14)",
          background: "rgba(10,18,28,.82)",
          backdropFilter: "blur(18px)",
          color: "#ffd68a",
          letterSpacing: ".16em",
          textTransform: "uppercase",
          fontSize: 10,
          cursor: "pointer",
        }}
      >
        {open ? "Close" : "Type"} · {face.name}
      </button>

      {open && (
        <div
          style={{
            marginTop: 8,
            width: 300,
            padding: 14,
            borderRadius: 14,
            border: "1px solid rgba(255,255,255,.12)",
            background: "rgba(8,14,22,.94)",
            backdropFilter: "blur(22px)",
            boxShadow: "0 24px 70px rgba(0,0,0,.6)",
          }}
        >
          <p style={{ margin: "0 0 10px", opacity: 0.55, lineHeight: 1.5 }}>
            Development only. Auditions the wordmark live; the face you keep gets
            self-hosted properly.
          </p>

          <label style={{ display: "block", marginBottom: 10 }}>
            <span style={{ opacity: 0.6, letterSpacing: ".14em", textTransform: "uppercase", fontSize: 9 }}>
              Face
            </span>
            <select
              value={id}
              onChange={(e) => pick(e.target.value)}
              style={{
                width: "100%",
                marginTop: 5,
                padding: "7px 8px",
                borderRadius: 8,
                border: "1px solid rgba(255,255,255,.14)",
                background: "#0d1724",
                color: "#e6eef5",
                fontFamily: "inherit",
                fontSize: 11,
              }}
            >
              {FACES.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </label>

          <p style={{ margin: "0 0 12px", opacity: 0.6, lineHeight: 1.5, minHeight: 30 }}>
            {face.note}
          </p>

          <label style={{ display: "block", marginBottom: 9 }}>
            <span style={{ display: "flex", justifyContent: "space-between", opacity: 0.6, fontSize: 9, letterSpacing: ".14em", textTransform: "uppercase" }}>
              Weight <b style={{ color: "#ffd68a", fontWeight: 400 }}>{weight}</b>
            </span>
            <input
              type="range"
              min={face.min}
              max={face.max}
              step={face.min === face.max ? 1 : 25}
              value={weight}
              disabled={face.min === face.max}
              onChange={(e) => {
                commit({ w: Number(e.target.value) });
              }}
              style={{ width: "100%", marginTop: 4, accentColor: "#ffd68a" }}
            />
          </label>

          <label style={{ display: "block", marginBottom: 12 }}>
            <span style={{ display: "flex", justifyContent: "space-between", opacity: 0.6, fontSize: 9, letterSpacing: ".14em", textTransform: "uppercase" }}>
              Tracking <b style={{ color: "#ffd68a", fontWeight: 400 }}>{track}em</b>
            </span>
            <input
              type="range"
              min={-0.08}
              max={0.04}
              step={0.005}
              value={track}
              onChange={(e) => {
                commit({ t: Number(e.target.value) });
              }}
              style={{ width: "100%", marginTop: 4, accentColor: "#ffd68a" }}
            />
          </label>

          <label style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={all}
              onChange={(e) => {
                commit({ all: e.target.checked });
              }}
              style={{ accentColor: "#ffd68a" }}
            />
            <span style={{ opacity: 0.75 }}>Apply to every heading too</span>
          </label>

          <code
            style={{
              display: "block",
              padding: 8,
              borderRadius: 8,
              background: "#060b12",
              border: "1px solid rgba(255,255,255,.08)",
              fontSize: 10,
              lineHeight: 1.6,
              wordBreak: "break-all",
              opacity: 0.8,
            }}
          >
            {spec}
          </code>

          <button
            type="button"
            onClick={() => pick("cabinet")}
            style={{
              marginTop: 10,
              width: "100%",
              padding: "7px 0",
              borderRadius: 8,
              border: "1px solid rgba(255,255,255,.14)",
              background: "transparent",
              color: "#8fb3cc",
              fontFamily: "inherit",
              fontSize: 10,
              letterSpacing: ".14em",
              textTransform: "uppercase",
              cursor: "pointer",
            }}
          >
            Reset to Cabinet Grotesk
          </button>
        </div>
      )}
    </div>
  );
}
