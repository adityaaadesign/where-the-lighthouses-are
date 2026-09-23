"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import {
  arm,
  duck,
  emit,
  getState,
  prefersQuiet,
  preloadEssential,
  resetMix,
  restore,
  setAmbient,
  setEnabled,
  setLevel,
  setMaster,
  sfx,
  subscribe,
  toggle,
  unavailable,
  type PlayOptions,
} from "@/lib/audio/engine";
import type { CueId } from "@/lib/audio/cues";

/**
 * The engine's state, read the way React wants to read external stores, plus
 * the whole named vocabulary. Components that need a cue for something the
 * delegated listener below cannot see — a right answer, a station on the west
 * coast — call one of these.
 */
export function useAudio() {
  const state = useSyncExternalStore(subscribe, getState, getState);

  const play = useCallback(
    (id: CueId, opts?: PlayOptions) => emit(id, opts),
    []
  );

  return {
    ...state,
    /** Reduced motion: unattended sound is off, but the choice is still theirs. */
    quiet: typeof window !== "undefined" && prefersQuiet(),
    play,
    toggle,
    setEnabled,
    setMaster,
    setLevel,
    setAmbient,
    resetMix,
    unavailable,
    duck,
    ...sfx,
  };
}

/* -------------------------------------------------------------------------
 * The listener that keeps audio out of every other component
 * ---------------------------------------------------------------------- */

/** Anything a person can press, plus anything that has opted in by hand. */
const PRESSABLE =
  "a, button, [role='button'], [role='switch'], summary, [data-sfx], [data-sfx-hover], [data-sfx-press]";

const FIELD = "input, select, textarea";

function attr(el: Element, name: string) {
  return el.getAttribute(name);
}

function isOff(el: Element) {
  return el.closest('[data-sfx="off"]') !== null;
}

function isDisabled(el: Element) {
  return (
    (el as HTMLButtonElement).disabled === true ||
    el.getAttribute("aria-disabled") === "true"
  );
}

/** Where a link goes decides what it sounds like. */
function linkKind(el: Element): "internal" | "external" | "anchor" | null {
  if (el.tagName !== "A") return null;
  const href = el.getAttribute("href");
  if (!href) return null;
  if (href.startsWith("#")) return "anchor";
  try {
    const url = new URL(href, location.href);
    return url.host === location.host ? "internal" : "external";
  } catch {
    return "internal";
  }
}

function hoverCue(el: Element): CueId | null {
  const override = attr(el, "data-sfx-hover");
  if (override) return override === "off" ? null : (override as CueId);
  if (isDisabled(el)) return null;
  return linkKind(el) ? "nav-hover" : "hover";
}

function pressCue(el: Element): CueId | null {
  // Before the override, because a control that cannot be pressed should say
  // so whatever it would otherwise have sounded like.
  if (isDisabled(el)) return "disabled";
  const override = attr(el, "data-sfx-press");
  if (override) return override === "off" ? null : (override as CueId);
  if (attr(el, "data-sfx-kind") === "cta") return "cta";

  const link = linkKind(el);
  if (link === "external") return "external";
  if (link) return "nav-click";
  return "click";
}

/**
 * Interface sound, wired once at the root.
 *
 * Every hover and press on the site sounds through one delegated listener
 * rather than an `onMouseEnter` bolted onto each component. Presentation stays
 * presentation: a button is a button, and what a button sounds like is decided
 * here, from what the DOM already says about it — its tag, its href, whether it
 * is disabled, whether it is expanded.
 *
 * Three attributes are the whole escape hatch:
 *
 *   data-sfx="off"          silence this element and everything inside it
 *   data-sfx-press="<cue>"  press this cue instead of the derived one, or "off"
 *                           when the component fires its own
 *   data-sfx-hover="<cue>"  hover this cue instead, or "off"
 *   data-sfx-kind="cta"     this is a primary action: a richer press, and a
 *                           release to close it
 */
export function UiSounds() {
  useEffect(() => {
    restore();
    // Nothing is fetched for someone who has not asked for sound. A returning
    // visitor who left it on gets the nine short cues that must answer with no
    // delay (forty-odd kilobytes); everyone else gets them from setEnabled()
    // the moment they switch it on, and not before.
    if (getState().enabled) preloadEssential();

    let lastHovered: Element | null = null;
    /** Sliders, remembered by element, so a drag ticks at notches not pixels. */
    const notched = new WeakMap<Element, number>();

    /* ---- the gesture that unlocks everything -------------------------- */
    // Capture phase, so the very first press both arms the page and sounds.
    const unlock = () => arm();

    /* ---- hover --------------------------------------------------------- */
    const over = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const el = (e.target as Element | null)?.closest?.(PRESSABLE);
      if (!el || el === lastHovered) return;
      lastHovered = el;
      if (isOff(el)) return;
      const cue = hoverCue(el);
      if (cue) emit(cue);
    };

    const out = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.(PRESSABLE);
      if (el && el === lastHovered) lastHovered = null;
    };

    /* ---- press and release --------------------------------------------- */
    const down = (e: PointerEvent) => {
      const target = e.target as Element | null;
      let el = target?.closest?.(PRESSABLE) ?? null;

      // A disabled control dispatches no pointer events at all, so the event
      // arrives on whatever is behind it. Asking what is actually under the
      // pointer is the only way to answer a press that did nothing.
      if (!el) {
        const under = document.elementFromPoint(e.clientX, e.clientY);
        const candidate = under?.closest?.(PRESSABLE);
        if (candidate && isDisabled(candidate)) el = candidate;
      }
      if (!el || isOff(el)) return;

      // Something that opens and closes says so itself. Wait a frame for the
      // state to land, then sound the direction it went rather than the press.
      if (el.hasAttribute("aria-expanded") && !attr(el, "data-sfx-press")) {
        const before = attr(el, "aria-expanded");
        const node = el;
        requestAnimationFrame(() => {
          const after = attr(node, "aria-expanded");
          if (after === before) emit("click");
          else emit(after === "true" ? "open" : "close");
        });
        return;
      }

      const cue = pressCue(el);
      if (cue) emit(cue);
    };

    const up = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.(PRESSABLE);
      if (!el || isOff(el)) return;
      // The other half of a press, only where the press had weight. On an
      // ordinary button it would double the event count and add nothing.
      if (attr(el, "data-sfx-kind") === "cta" || attr(el, "data-sfx-press") === "press") {
        emit("release");
      }
    };

    /* ---- fields: switches, sliders, steppers, pickers ------------------ */
    const changed = (e: Event) => {
      const el = e.target as HTMLElement | null;
      if (!el || !el.matches?.(FIELD) || isOff(el)) return;
      const input = el as HTMLInputElement;

      if (input.type === "checkbox" || input.type === "radio") {
        emit(input.checked ? "toggle-on" : "toggle-off");
        return;
      }
      if (el.tagName === "SELECT" || input.type === "color") {
        emit("select");
      }
    };

    /**
     * A slider is not a sound per pixel. The travel is divided into twenty
     * notches and one tick is allowed per notch crossed — and the tick rises in
     * pitch as the value does, so the ear can hear roughly where the handle is.
     */
    const dragged = (e: Event) => {
      const el = e.target as HTMLInputElement | null;
      if (!el || !el.matches?.("input") || isOff(el)) return;
      if (el.type !== "range" && el.type !== "number") return;

      const min = Number(el.min || 0);
      const max = Number(el.max || 100);
      const span = max - min || 1;
      const v = Number(el.value);
      const prev = notched.get(el);
      if (prev !== undefined && Math.abs(v - prev) < span / 20) return;
      notched.set(el, v);
      emit("detent", { rate: 0.94 + ((v - min) / span) * 0.24 });
    };

    /**
     * Only keyboard focus. A field focused by the click that already sounded
     * does not need a second sound for the same gesture.
     */
    const focused = (e: FocusEvent) => {
      const el = e.target as HTMLElement | null;
      if (!el || !el.matches?.("input, textarea") || isOff(el)) return;
      const input = el as HTMLInputElement;
      if (input.type === "range" || input.type === "checkbox") return;
      if (!el.matches(":focus-visible")) return;
      emit("focus");
    };

    document.addEventListener("pointerdown", unlock, { capture: true, passive: true });
    document.addEventListener("keydown", unlock, { capture: true, passive: true });
    document.addEventListener("pointerover", over, { passive: true });
    document.addEventListener("pointerout", out, { passive: true });
    document.addEventListener("pointerdown", down, { passive: true });
    document.addEventListener("pointerup", up, { passive: true });
    document.addEventListener("change", changed, { passive: true });
    document.addEventListener("input", dragged, { passive: true });
    document.addEventListener("focusin", focused, { passive: true });

    return () => {
      document.removeEventListener("pointerdown", unlock, { capture: true });
      document.removeEventListener("keydown", unlock, { capture: true });
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerout", out);
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("pointerup", up);
      document.removeEventListener("change", changed);
      document.removeEventListener("input", dragged);
      document.removeEventListener("focusin", focused);
    };
  }, []);

  return null;
}
