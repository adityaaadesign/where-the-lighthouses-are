import { cn } from "@/lib/utils";
import {
  COLOURS,
  buildSegments,
  parseCharacteristic,
  segmentBlocks,
} from "@/lib/lights";

/**
 * One full period drawn to scale: lit blocks against dark, with a playhead
 * crossing the strip in exactly the time the real light takes to repeat.
 */
export function TimingStrip({
  notation,
  phase = 0,
  colour,
  className,
}: {
  notation: string;
  phase?: number;
  /** Overrides the colour the notation implies, for the tuner's custom tint. */
  colour?: string;
  className?: string;
}) {
  const c = parseCharacteristic(notation);
  const hex = colour ?? COLOURS[c.colours[0]];
  const blocks = segmentBlocks(buildSegments(c), c.period);

  return (
    <div
      className={cn(
        "strip relative h-9 w-full overflow-hidden rounded-md bg-black/50 ring-1 ring-inset ring-white/[0.06]",
        className
      )}
    >
      {blocks
        .filter((b) => b.on)
        .map((b, i) => (
          <span
            key={i}
            className="absolute inset-y-0"
            style={{
              left: `${b.left}%`,
              width: `${b.width}%`,
              background: `linear-gradient(to bottom, ${hex}00, ${hex}dd 45%, ${hex}00)`,
              boxShadow: `0 0 14px ${hex}55`,
            }}
          />
        ))}

      <span
        data-light-anim=""
        className="absolute inset-y-0 left-0 w-px bg-white/40"
        style={{
          animation: `lh-sweep ${c.period}s linear infinite`,
          animationDelay: `-${phase}s`,
        }}
      />

      <span className="absolute inset-y-0 right-0 flex items-center bg-gradient-to-l from-black/70 via-black/50 to-transparent pr-2 pl-6 font-mono text-[7.3px] tracking-[0.14em] text-muted-foreground tabular-nums">
        {c.period}s
      </span>
    </div>
  );
}
