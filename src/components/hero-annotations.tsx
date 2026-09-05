import type { Lighthouse } from "@/lib/lighthouses";
import { cn } from "@/lib/utils";

type Mark = {
  /** Crosshair position, in the illustration's own 200x440 space. */
  x: number;
  y: number;
  /** Where the leader line lands on the tower. */
  tx: number;
  ty: number;
  value: string;
  unit: string;
  anchor: "start" | "end";
};

/**
 * Survey marks read off the tower — the figures that decide how far the light
 * reaches, annotated on the thing itself rather than listed underneath it.
 */
export function HeroAnnotations({
  lighthouse: l,
  className,
}: {
  lighthouse: Lighthouse;
  className?: string;
}) {
  const marks: Mark[] = [
    { x: 152, y: 40, tx: 108, ty: 54, value: `${l.focalHeight}`, unit: "m focal", anchor: "start" },
    { x: 172, y: 104, tx: 124, ty: 76, value: `${l.range}`, unit: "nm range", anchor: "start" },
    { x: 40, y: 178, tx: 84, ty: 208, value: `${l.towerHeight}`, unit: "m tower", anchor: "end" },
    { x: 30, y: 322, tx: 78, ty: 350, value: `${l.established}`, unit: "first lit", anchor: "end" },
  ];

  const web = marks.map((m) => `${m.x},${m.y}`).join(" ");

  return (
    <svg
      viewBox="0 0 200 440"
      className={cn("pointer-events-none block h-full w-full", className)}
      aria-hidden="true"
    >
      {/* The web between marks, as on a survey plate */}
      <polyline
        points={web}
        fill="none"
        stroke="rgba(226,232,240,0.22)"
        strokeWidth="0.5"
        className="lh-draw"
        style={{ ["--len" as string]: "420", animationDelay: "900ms" }}
      />

      {marks.map((m, i) => (
        <g
          key={m.unit}
          className="lh-in"
          style={{ animationDelay: `${1100 + i * 130}ms` }}
        >
          <line
            x1={m.x}
            y1={m.y}
            x2={m.tx}
            y2={m.ty}
            stroke="rgba(226,232,240,0.5)"
            strokeWidth="0.5"
          />
          <circle cx={m.tx} cy={m.ty} r="1.4" fill="rgba(255,231,176,0.9)" />
          <path
            d={`M ${m.x - 3} ${m.y} H ${m.x + 3} M ${m.x} ${m.y - 3} V ${m.y + 3}`}
            stroke="rgba(226,232,240,0.8)"
            strokeWidth="0.6"
          />
          <text
            x={m.anchor === "start" ? m.x + 6 : m.x - 6}
            y={m.y + 3}
            textAnchor={m.anchor}
            fill="rgba(255,255,255,0.92)"
            fontSize="9"
            className="font-mono"
            style={{ letterSpacing: "0.04em" }}
          >
            {m.value}
          </text>
          <text
            x={m.anchor === "start" ? m.x + 6 : m.x - 6}
            y={m.y + 12}
            textAnchor={m.anchor}
            fill="rgba(226,232,240,0.45)"
            fontSize="5.4"
            className="font-mono"
            style={{ letterSpacing: "0.14em", textTransform: "uppercase" }}
          >
            {m.unit}
          </text>
        </g>
      ))}
    </svg>
  );
}
