import type { gsap as Gsap } from "gsap";

/**
 * The safety net for anything that animates in from a hidden state.
 *
 * This project has shipped content parked at `opacity: 0` behind an animation
 * that never ran more than once, so every reveal carries a rescue. Getting the
 * rescue right took four tries, and every failure is worth keeping, because
 * each one looked correct:
 *
 * **A flat timer** — clear everything if the trigger has not fired within a few
 * seconds — quietly killed every reveal on the site. Nothing below the first
 * screen can have fired its trigger that soon; you have not scrolled to it yet.
 * So the timer cleared the from-state of every section before the reader
 * arrived and the animations simply never happened. Nothing ever *looked*
 * broken, which is why it survived so long: a dead reveal and a finished reveal
 * are identical once you get there.
 *
 * **A `played` flag** from ScrollTrigger's `onEnter` failed on the page's own
 * navigation. Click an anchor, jump the scroll straight past a trigger, and
 * ScrollTrigger reports the enter while the tween never plays — so the guard
 * concluded all was well and left the map invisible.
 *
 * **An IntersectionObserver** turned out not to be dependable here at the exact
 * moment it was needed: straight after an anchor jump, an observer on an
 * element sitting plainly in the viewport did not call back at all. Neither did
 * a scroll listener, because a programmatic jump through Lenis emits no scroll
 * event. The rescue was listening for news that never arrived.
 *
 * So it stopped listening and started looking. A cheap poll, asking the only
 * question that ever mattered — **is something on screen invisible** — of the
 * live computed style, which cannot be lied to by any of the above. It costs a
 * few microseconds a second, it stops the moment the content is confirmed
 * visible, and it cannot be starved by whichever browser API is having a bad
 * frame.
 */

/** Longer than any reveal here, so a running animation is never cut short. */
const SETTLE = 1600;
/** How often to look. Cheap: a rect and a computed style per guarded root. */
const EVERY = 500;
/** Stop looking eventually, even if something is permanently offscreen. */
const GIVE_UP = 30_000;

export function guardReveal(
  gsap: typeof Gsap,
  root: Element,
  targets: () => ArrayLike<Element>
): () => void {
  let onScreenSince = 0;
  let poll = 0;
  const started = Date.now();

  const hiddenNow = () =>
    Array.from(targets()).filter((el) => getComputedStyle(el).opacity === "0");

  const stop = () => window.clearInterval(poll);

  poll = window.setInterval(() => {
    if (Date.now() - started > GIVE_UP) return stop();

    const r = root.getBoundingClientRect();
    const onScreen = r.top < window.innerHeight && r.bottom > 0;
    if (!onScreen) {
      onScreenSince = 0;
      return;
    }

    const hidden = hiddenNow();
    // Visible and nothing hidden: the reveal did its job. Stop watching.
    if (!hidden.length) return stop();

    // On screen but still invisible. Give a legitimate animation time to run
    // before concluding that nothing is going to.
    if (!onScreenSince) onScreenSince = Date.now();
    if (Date.now() - onScreenSince < SETTLE) return;

    // Kill first. A ScrollTrigger tween that has not reached its start
    // re-asserts its from-state on every update, so clearProps alone loses the
    // argument and the content flickers straight back to hidden.
    gsap.killTweensOf(hidden);
    gsap.set(hidden, { clearProps: "all" });
    stop();
  }, EVERY);

  return stop;
}
