"use client";

import type { CSSProperties, ReactNode } from "react";

/**
 * The small set of controls both development labs are built from.
 *
 * Plain inline styles on purpose: these panels exist to audition the site's
 * type and sound, so they must not be restyled by the very fonts and tokens
 * they are changing. Everything here sits in a system monospace and fixed
 * colours, and carries `data-lab` so the type lab's rules skip it.
 */

export const LAB_FONT = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
export const LAMP = "#ffd68a";
export const INK = "#e6eef5";
export const DIM = "rgba(230,238,245,.55)";

export const panelStyle: CSSProperties = {
  marginTop: 8,
  width: 348,
  maxHeight: "calc(100vh - 80px)",
  overflowY: "auto",
  overscrollBehavior: "contain",
  padding: 14,
  borderRadius: 14,
  border: "1px solid rgba(255,255,255,.12)",
  background: "rgba(8,14,22,.96)",
  backdropFilter: "blur(22px)",
  boxShadow: "0 24px 70px rgba(0,0,0,.6)",
  fontFamily: LAB_FONT,
  fontSize: 11,
  color: INK,
  letterSpacing: 0,
  lineHeight: 1.4,
  fontStyle: "normal",
  fontWeight: 400,
};

const caps: CSSProperties = {
  fontSize: 9,
  letterSpacing: ".14em",
  textTransform: "uppercase",
};

export function Section({
  title,
  children,
  aside,
}: {
  title: string;
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <section
      style={{
        borderTop: "1px solid rgba(255,255,255,.08)",
        paddingTop: 12,
        marginTop: 12,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 8,
        }}
      >
        <span style={{ ...caps, color: LAMP }}>{title}</span>
        {aside}
      </div>
      {children}
    </section>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return (
    <p style={{ margin: "0 0 10px", color: DIM, lineHeight: 1.5 }}>{children}</p>
  );
}

const fieldStyle: CSSProperties = {
  width: "100%",
  padding: "6px 7px",
  borderRadius: 7,
  border: "1px solid rgba(255,255,255,.14)",
  background: "#0d1724",
  color: INK,
  fontFamily: LAB_FONT,
  fontSize: 11,
};

export function Select({
  label,
  value,
  onChange,
  children,
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  children: ReactNode;
}) {
  return (
    <label style={{ display: "block", marginBottom: 8 }}>
      {label && <span style={{ ...caps, color: DIM }}>{label}</span>}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ ...fieldStyle, marginTop: label ? 4 : 0 }}
      >
        {children}
      </select>
    </label>
  );
}

/**
 * One slider. `value` of null means "leave the site's own value alone": the
 * slider then rests at `fallback` and reads "auto" until it is moved.
 */
export function Knob({
  label,
  value,
  fallback,
  min,
  max,
  step,
  unit = "",
  digits,
  onChange,
  onRelease,
  nullable = false,
}: {
  label: string;
  value: number | null;
  fallback?: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  digits?: number;
  onChange: (v: number | null) => void;
  onRelease?: () => void;
  nullable?: boolean;
}) {
  const shown = value ?? fallback ?? min;
  const d = digits ?? (step >= 1 ? 0 : step >= 0.1 ? 1 : step >= 0.01 ? 2 : 3);
  return (
    <label style={{ display: "block", marginBottom: 7 }}>
      <span
        style={{
          ...caps,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          color: DIM,
        }}
      >
        {label}
        <span style={{ display: "flex", gap: 6, alignItems: "center" }}>
          {nullable && value !== null && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onChange(null);
              }}
              title="Back to the site's own value"
              style={{
                border: 0,
                background: "none",
                color: DIM,
                cursor: "pointer",
                fontFamily: LAB_FONT,
                fontSize: 9,
                padding: 0,
              }}
            >
              ↺
            </button>
          )}
          <b style={{ color: value === null && nullable ? DIM : LAMP, fontWeight: 400 }}>
            {value === null && nullable ? "auto" : `${shown.toFixed(d)}${unit}`}
          </b>
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={shown}
        onChange={(e) => onChange(Number(e.target.value))}
        onPointerUp={onRelease}
        onKeyUp={onRelease}
        style={{ width: "100%", marginTop: 3, accentColor: LAMP }}
      />
    </label>
  );
}

export function Check({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        marginBottom: 8,
        cursor: "pointer",
      }}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        style={{ accentColor: LAMP }}
      />
      <span style={{ color: "rgba(230,238,245,.8)" }}>{label}</span>
    </label>
  );
}

export function Btn({
  children,
  onClick,
  strong,
  style,
}: {
  children: ReactNode;
  onClick: () => void;
  strong?: boolean;
  style?: CSSProperties;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        padding: "7px 10px",
        borderRadius: 8,
        border: `1px solid ${strong ? "rgba(255,214,138,.5)" : "rgba(255,255,255,.14)"}`,
        background: strong ? "rgba(255,214,138,.14)" : "transparent",
        color: strong ? LAMP : "#8fb3cc",
        fontFamily: LAB_FONT,
        fontSize: 10,
        letterSpacing: ".1em",
        textTransform: "uppercase",
        cursor: "pointer",
        ...style,
      }}
    >
      {children}
    </button>
  );
}

/** Copy text, falling back to a hidden textarea where the API is refused. */
export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

/** A tiny external store: state outside React, React only subscribes. */
export function createStore<T>(key: string, initial: () => T, hydrate: (saved: unknown) => T) {
  let current: T | null = null;
  const listeners = new Set<() => void>();
  const server = initial();
  return {
    get(): T {
      if (current) return current;
      try {
        const raw = localStorage.getItem(key);
        current = raw ? hydrate(JSON.parse(raw)) : initial();
      } catch {
        current = initial();
      }
      return current;
    },
    server: () => server,
    set(next: T) {
      current = next;
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* private browsing: the picks just will not survive a reload */
      }
      for (const fn of listeners) fn();
    },
    subscribe(fn: () => void) {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
  };
}
