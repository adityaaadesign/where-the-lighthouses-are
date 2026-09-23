"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { TERMS, type TermKey } from "@/lib/terms";
import { cn } from "@/lib/utils";

type Box = { x: number; y: number; flip: boolean };

/**
 * An inline word that explains itself. Hover on a pointer, tap on a phone.
 *
 * The definition is portalled to <body> rather than nested next to the word.
 * Several of the surfaces these sit on — the optic stage, the spec grid — clip
 * their overflow to get their rounded corners, and no z-index escapes that.
 * Leaving the subtree is the only fix.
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
  const ref = useRef<HTMLButtonElement>(null);
  const [box, setBox] = useState<Box | null>(null);
  const t = TERMS[k];

  const open = () => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    // Above the word unless it would leave the top of the screen.
    setBox({ x: r.left + r.width / 2, y: r.top, flip: r.top < 150 });
  };
  const close = () => setBox(null);

  // A pinned position goes stale the moment anything moves.
  useEffect(() => {
    if (!box) return;
    window.addEventListener("scroll", close, { passive: true, capture: true });
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("scroll", close, { capture: true });
      window.removeEventListener("resize", close);
    };
  }, [box]);

  return (
    <>
      <button
        ref={ref}
        type="button"
        aria-expanded={box !== null}
        onClick={() => (box ? close() : open())}
        onMouseEnter={open}
        onMouseLeave={close}
        onFocus={open}
        onBlur={close}
        onKeyDown={(e) => e.key === "Escape" && close()}
        className={cn(
          "hit cursor-help border-b border-dotted border-lamp/55 text-lamp transition-colors",
          box && "bg-lamp/15",
          className
        )}
      >
        {children ?? t.title}
      </button>

      {box !== null &&
        createPortal(
          <span
            role="tooltip"
            className="pointer-events-none rounded-xl border border-lamp/30 p-3 text-left text-[length:var(--text-fine)] leading-relaxed font-normal tracking-normal text-foreground normal-case shadow-[0_18px_50px_rgba(0,0,0,.55)]"
            style={{
              // Glass: the page reads through it, so the word underneath is
              // never fully hidden by its own definition.
              background: "color-mix(in oklab, var(--ink-700) 68%, transparent)",
              backdropFilter: "blur(20px) saturate(1.3)",
              WebkitBackdropFilter: "blur(20px) saturate(1.3)",
              position: "fixed",
              zIndex: 999,
              width: "min(18rem, 72vw)",
              transform: "translateX(-50%)",
              left: Math.min(Math.max(box.x, 150), window.innerWidth - 150),
              top: box.flip ? box.y + 26 : undefined,
              bottom: box.flip ? undefined : window.innerHeight - box.y + 10,
            }}
          >
            <span className="mb-1 block font-mono text-[length:var(--text-meta)] tracking-[0.16em] text-lamp uppercase">
              {t.title}
            </span>
            {t.body}
          </span>,
          document.body
        )}
    </>
  );
}
