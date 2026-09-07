"use client";

import { useState } from "react";
import { TERMS, type TermKey } from "@/lib/terms";
import { cn } from "@/lib/utils";

/**
 * An inline word that explains itself. Hover on a pointer, tap on a phone.
 *
 * The definition is rendered in flow rather than positioned against the
 * viewport — no measuring, nothing to go stale on scroll or resize.
 */
export function Term({
  k,
  children,
  className,
}: {
  k: TermKey;
  children?: React.ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const t = TERMS[k];

  return (
    <span className="relative inline-block">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className={cn(
          "cursor-help border-b border-dotted border-lamp/55 text-lamp transition-colors",
          open && "bg-lamp/15",
          className
        )}
      >
        {children ?? t.title}
      </button>

      {open && (
        <span
          role="tooltip"
          className="absolute bottom-[calc(100%+8px)] left-1/2 z-50 w-[min(17rem,70vw)] -translate-x-1/2 rounded-xl border border-lamp/25 bg-ink-700 p-3 text-left text-[length:var(--text-fine)] leading-relaxed font-normal tracking-normal text-foreground normal-case shadow-[0_18px_50px_rgba(0,0,0,.65)]"
        >
          <span className="mb-1 block font-mono text-[length:var(--text-meta)] tracking-[0.16em] text-lamp uppercase">
            {t.title}
          </span>
          {t.body}
        </span>
      )}
    </span>
  );
}
