"use client";

import { useSound } from "@/components/sound-provider";
import { cn } from "@/lib/utils";

export const VERSIONS = [
  { n: 1, href: "/v1", name: "The Beacon", idea: "One tower, held still" },
  { n: 2, href: "/v2", name: "The Chart Table", idea: "Drag the coast around" },
  { n: 3, href: "/v3", name: "The Radar", idea: "A sweep that finds them" },
  { n: 4, href: "/v4", name: "The Keeper's Desk", idea: "Fifteen switches" },
  { n: 5, href: "/v5", name: "The Voyage", idea: "Scroll sails the coast" },
  { n: 6, href: "/v6", name: "The Ledger", idea: "No map at all" },
];

export function VersionNav({
  current,
  className,
}: {
  current: number;
  className?: string;
}) {
  const { cue } = useSound();
  return (
    <div
      className={cn(
        "fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/10 bg-black/70 p-1.5 pl-3.5 backdrop-blur-xl",
        className
      )}
    >
      <a
        href="/versions"
        onMouseEnter={() => cue("tick")}
        onClick={() => cue("click")}
        className="font-mono text-[9px] tracking-[0.2em] text-muted-foreground uppercase transition-colors hover:text-foreground"
      >
        All six
      </a>
      {VERSIONS.map((v) => (
        <a
          key={v.href}
          href={v.href}
          title={`${v.name} — ${v.idea}`}
          onMouseEnter={() => cue("tick")}
          onClick={() => cue("click")}
          className={cn(
            "flex size-7 items-center justify-center rounded-full font-mono text-[11px] transition-colors",
            v.n === current
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-white/10 hover:text-foreground"
          )}
        >
          {v.n}
        </a>
      ))}
    </div>
  );
}
