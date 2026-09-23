import type { gsap as Gsap } from "gsap";
import type { ScrollTrigger as St } from "gsap/ScrollTrigger";

export type Motion = { gsap: typeof Gsap; ScrollTrigger: typeof St };

let loading: Promise<Motion> | null = null;

/**
 * GSAP and ScrollTrigger, fetched once, the first time anything needs them.
 *
 * Every use on this site is inside an effect — a pin, a scrub, a reveal — so
 * none of it has to be in the bundle that paints the first screen. Loading it
 * here instead takes roughly forty kilobytes off the critical path, and a
 * visitor who has asked for reduced motion never downloads it at all, because
 * every caller checks that first.
 */
export function loadMotion(): Promise<Motion> {
  loading ??= Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
    ([g, st]) => {
      g.gsap.registerPlugin(st.ScrollTrigger);
      return { gsap: g.gsap, ScrollTrigger: st.ScrollTrigger };
    }
  );
  return loading;
}
