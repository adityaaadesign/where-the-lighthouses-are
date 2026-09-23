/**
 * Run `fn` once the page has loaded and the main thread is free — or soon
 * after load if it never is. For anything that improves the page but is not
 * part of its first paint. Returns a cancel.
 */
export function whenIdle(fn: () => void): () => void {
  let handle = 0;
  const go = () => {
    handle =
      typeof window.requestIdleCallback === "function"
        ? window.requestIdleCallback(fn, { timeout: 2500 })
        : window.setTimeout(fn, 600);
  };
  if (document.readyState === "complete") go();
  else window.addEventListener("load", go, { once: true });
  return () => {
    window.removeEventListener("load", go);
    if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(handle);
    window.clearTimeout(handle);
  };
}
