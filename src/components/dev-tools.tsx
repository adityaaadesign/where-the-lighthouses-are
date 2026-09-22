"use client";

import { Agentation } from "agentation";
import { TypePicker } from "@/components/dev/type-picker";

/**
 * The annotation toolbar, behind its own module boundary.
 *
 * It used to be imported straight into the root layout and rendered behind a
 * `NODE_ENV` check. That hides it in production but does not remove it: the
 * import is static, so 523 KB of development tooling was bundled and fetched
 * by every visitor to display nothing at all. Keeping it in a separate module
 * that is only ever reached through a dev-only dynamic import lets the bundler
 * prove the whole branch is unreachable and drop it.
 */
export default function DevTools() {
  return (
    <>
      <Agentation />
      <TypePicker />
    </>
  );
}
