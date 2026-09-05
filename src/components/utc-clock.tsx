"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/** The lights are running on the real clock, so the page shows the real clock. */
export function UtcClock({ className }: { className?: string }) {
  const [now, setNow] = useState<string | null>(null);

  useEffect(() => {
    const tick = () =>
      setNow(
        new Date().toISOString().slice(11, 19).replace(/:/g, " : ")
      );
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span className={cn("tabular-nums", className)}>
      {now ?? "  :  :  "} UTC
    </span>
  );
}
