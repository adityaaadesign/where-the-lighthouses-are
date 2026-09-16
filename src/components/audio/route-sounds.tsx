"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { sfx } from "@/lib/audio/engine";

/**
 * Arriving on a new page.
 *
 * One low movement of air, and the sea underneath it dips and comes back up
 * rather than cutting — a crossfade, so the change of room is heard as a
 * change of room and not as a glitch. Never on the first render: the page you
 * loaded is not a page you navigated to.
 */
export function RouteSounds() {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    sfx.playTransition();
  }, [pathname]);

  return null;
}
