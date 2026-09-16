"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import {
  emit,
  getState,
  prefersQuiet,
  preloadEssential,
  restore,
  setAmbient,
  setEnabled,
  setVolume,
  subscribe,
  toggle,
  type PlayOptions,
} from "@/lib/audio/engine";
import type { CueId } from "@/lib/audio/cues";

/** The engine's state, read the way React wants to read external stores. */
export function useAudio() {
  const state = useSyncExternalStore(subscribe, getState, getState);

  const play = useCallback(
    (id: CueId, opts?: PlayOptions) => emit(id, opts),
    []
  );

  return {
    ...state,
    quiet: typeof window !== "undefined" && prefersQuiet(),
    play,
    toggle,
    setEnabled,
    setVolume,
    setAmbient,
  };
}

/* -------------------------------------------------------------------------
 * The listener that keeps audio out of every other component
 * ---------------------------------------------------------------------- */

const HOVERABLE =
  "a, button, [role='button'], summary, [data-sound-hover]";

/**
 * Interface sound, wired once at the root.
 *
 * Every hover and press on the site sounds through one delegated listener
 * rather than an `onMouseEnter` bolted onto each component. Presentation stays
 * presentation; if the sound design changes, nothing else is touched.
 *
 * Opt a specific element out with `data-sound="off"`, or name a different cue
 * with `data-sound="select"`.
 */
export function UiSounds() {
  useEffect(() => {
    if (prefersQuiet()) return;

    restore();
    // Only the three short interface cues. Nothing larger is fetched until
    // someone turns sound on and actually needs it.
    preloadEssential();

    let lastHovered: Element | null = null;

    const over = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const el = (e.target as Element | null)?.closest?.(HOVERABLE);
      if (!el || el === lastHovered) return;
      lastHovered = el;
      if (el.getAttribute("data-sound") === "off") return;
      emit("hover");
    };

    const out = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.(HOVERABLE);
      if (el && el === lastHovered) lastHovered = null;
    };

    const press = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.(HOVERABLE);
      if (!el) return;
      const tag = el.getAttribute("data-sound");
      if (tag === "off") return;
      emit((tag as CueId) || "click");
    };

    document.addEventListener("pointerover", over, { passive: true });
    document.addEventListener("pointerout", out, { passive: true });
    document.addEventListener("pointerdown", press, { passive: true });

    return () => {
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerout", out);
      document.removeEventListener("pointerdown", press);
    };
  }, []);

  return null;
}
