import { cn } from "@/lib/utils";
import {
  COLOURS,
  animationName,
  parseCharacteristic,
} from "@/lib/lights";

export function LightPip({
  notation,
  phase = 0,
  size = 10,
  className,
}: {
  notation: string;
  phase?: number;
  size?: number;
  className?: string;
}) {
  const c = parseCharacteristic(notation);
  const hex = COLOURS[c.colours[0]];

  return (
    <span
      className={cn("relative inline-block shrink-0", className)}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <span
        className="absolute inset-0 rounded-full ring-1 ring-inset ring-white/15"
        style={{ background: "rgba(255,255,255,0.05)" }}
      />
      <span
        data-light-anim=""
        className="absolute inset-0 rounded-full"
        style={{
          background: hex,
          boxShadow: `0 0 ${size}px ${hex}, 0 0 ${size * 2.6}px ${hex}66`,
          animation: `${animationName(notation)} ${c.period}s linear infinite`,
          animationDelay: `-${phase}s`,
        }}
      />
    </span>
  );
}
