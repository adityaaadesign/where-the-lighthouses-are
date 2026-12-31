import { animationName, parseCharacteristic } from "@/lib/lights";
import type { BandStyle, Lighthouse, TowerShape } from "@/lib/lighthouses";
import { cn } from "@/lib/utils";

const VB_W = 200;
const VB_H = 440;
const GROUND = 402;

type Geometry = {
  baseHalf: number;
  topHalf: number;
  height: number;
  /** Pulls the silhouette in or out between base and top. */
  bow: number;
};

const SHAPES: Record<TowerShape, Geometry> = {
  cylindrical: { baseHalf: 30, topHalf: 25, height: 1, bow: 0 },
  conical: { baseHalf: 37, topHalf: 19, height: 1, bow: 3 },
  tapered: { baseHalf: 41, topHalf: 17, height: 1.04, bow: 9 },
  triangular: { baseHalf: 44, topHalf: 11, height: 1, bow: -4 },
  masonry: { baseHalf: 45, topHalf: 36, height: 0.66, bow: 0 },
};

/**
 * Where the lamp sits in the drawing, as percentages of the viewBox — so a
 * caller can hang something off the lamp without re-deriving the geometry.
 */
export function lampAnchor(l: Lighthouse) {
  const g = SHAPES[l.shape];
  const h = drawnHeight(l.towerHeight, g.height);
  const lampY = GROUND - h - 9 - 40 + 20;
  return { x: 50, y: (lampY / VB_H) * 100 };
}

/** Real tower height, mapped to a drawn height that keeps the set comparable. */
function drawnHeight(metres: number, factor: number) {
  const t = Math.min(Math.max((metres - 18) / 30, 0), 1);
  return (186 + t * 130) * factor;
}

function towerPath(g: Geometry, h: number) {
  const cx = VB_W / 2;
  const top = GROUND - h;
  const midY = top + h * 0.5;
  const midHalf = (g.baseHalf + g.topHalf) / 2 + g.bow;
  return [
    `M ${cx - g.baseHalf} ${GROUND}`,
    `Q ${cx - midHalf} ${midY} ${cx - g.topHalf} ${top}`,
    `L ${cx + g.topHalf} ${top}`,
    `Q ${cx + midHalf} ${midY} ${cx + g.baseHalf} ${GROUND}`,
    "Z",
  ].join(" ");
}

function Bands({
  style,
  colour,
  h,
  clipId,
}: {
  style: BandStyle;
  colour: string;
  h: number;
  clipId: string;
}) {
  if (style === "plain") return null;
  const top = GROUND - h;

  // Bare stone: the whole tower takes the colour, softly enough to keep its
  // shading.
  if (style === "unpainted") {
    return (
      <rect
        x={0}
        y={top}
        width={VB_W}
        height={h}
        fill={colour}
        opacity={0.6}
        clipPath={`url(#${clipId})`}
      />
    );
  }

  // One painted band, and a dark base below it.
  if (style === "single") {
    return (
      <g clipPath={`url(#${clipId})`}>
        <rect x={0} y={top + h * 0.34} width={VB_W} height={h * 0.26} fill={colour} />
        <rect x={0} y={GROUND - h * 0.14} width={VB_W} height={h * 0.14} fill="#1B222A" />
      </g>
    );
  }

  if (style === "horizontal") {
    const count = 5;
    const band = h / count;
    return (
      <g clipPath={`url(#${clipId})`}>
        {Array.from({ length: count }).map((_, i) =>
          i % 2 === 0 ? (
            <rect
              key={i}
              x={0}
              y={top + i * band}
              width={VB_W}
              height={band}
              fill={colour}
            />
          ) : null
        )}
      </g>
    );
  }

  // Spiral: skewed stripes wrapping the tower.
  const stripes = 9;
  const step = (h + 150) / stripes;
  return (
    <g clipPath={`url(#${clipId})`}>
      {Array.from({ length: stripes }).map((_, i) => (
        <rect
          key={i}
          x={-90}
          y={top - 110 + i * step}
          width={VB_W + 180}
          height={step * 0.52}
          fill={colour}
          transform={`rotate(-24 ${VB_W / 2} ${top - 110 + i * step})`}
        />
      ))}
    </g>
  );
}

/**
 * A lighthouse drawn from its own record — the silhouette comes from the
 * structure, the proportions from the real tower height, and the lamp blinks
 * the station's true characteristic.
 */
export function LighthouseIllustration({
  lighthouse,
  phase = 0,
  beam = true,
  className,
}: {
  lighthouse: Lighthouse;
  phase?: number;
  beam?: boolean;
  className?: string;
}) {
  const g = SHAPES[lighthouse.shape];
  const h = drawnHeight(lighthouse.towerHeight, g.height);
  const cx = VB_W / 2;
  const top = GROUND - h;
  const uid = `lh-${lighthouse.id}`;
  const clipId = `${uid}-clip`;

  const c = parseCharacteristic(lighthouse.characteristic);
  const lampAnim = {
    animation: `${animationName(lighthouse.characteristic)} ${c.period}s linear -${phase}s infinite`,
  };

  const galleryHalf = g.topHalf + 11;
  const galleryY = top - 9;
  const lanternHalf = g.topHalf + 1;
  const lanternTop = galleryY - 40;
  const lampY = lanternTop + 20;

  return (
    <svg
      viewBox={`0 0 ${VB_W} ${VB_H}`}
      className={cn("block h-full w-full overflow-visible", className)}
      role="img"
      aria-label={`${lighthouse.name} lighthouse. ${lighthouse.structure}`}
    >
      <defs>
        <clipPath id={clipId}>
          <path d={towerPath(g, h)} />
        </clipPath>

        <linearGradient id={`${uid}-body`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#9AA3AC" />
          <stop offset="0.34" stopColor="#F2EFE8" />
          <stop offset="0.72" stopColor="#CBD1D6" />
          <stop offset="1" stopColor="#6E767F" />
        </linearGradient>

        <linearGradient id={`${uid}-shade`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.45" />
          <stop offset="0.35" stopColor="#000" stopOpacity="0" />
          <stop offset="0.75" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.5" />
        </linearGradient>

        <radialGradient id={`${uid}-glow`}>
          <stop offset="0" stopColor="#FFE7B0" stopOpacity="0.95" />
          <stop offset="0.25" stopColor="#FFE7B0" stopOpacity="0.4" />
          <stop offset="1" stopColor="#FFE7B0" stopOpacity="0" />
        </radialGradient>

        <linearGradient id={`${uid}-beam`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFE7B0" stopOpacity="0.3" />
          <stop offset="0.3" stopColor="#FFE7B0" stopOpacity="0.11" />
          <stop offset="1" stopColor="#FFE7B0" stopOpacity="0" />
        </linearGradient>

        <filter id={`${uid}-soft`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>

      {/* Beams. The optic burns continuously and turns; the "flash" a sailor
          counts is the moment a beam sweeps across them. */}
      {beam && (
        <g>
          <g
            className="lh-sweep-beam"
            style={{ transformOrigin: `${cx}px ${lampY}px` }}
            filter={`url(#${uid}-soft)`}
          >
            <path
              d={`M ${cx} ${lampY} L ${VB_W + 300} ${lampY - 92} L ${VB_W + 300} ${lampY + 92} Z`}
              fill={`url(#${uid}-beam)`}
            />
            <path
              d={`M ${cx} ${lampY} L ${-300} ${lampY - 92} L ${-300} ${lampY + 92} Z`}
              fill={`url(#${uid}-beam)`}
              transform={`rotate(180 ${cx} ${lampY})`}
            />
          </g>
        </g>
      )}

      {/* Tower */}
      <path d={towerPath(g, h)} fill={`url(#${uid}-body)`} />
      <Bands
        style={lighthouse.band}
        colour={lighthouse.bandColour}
        h={h}
        clipId={clipId}
      />
      <path d={towerPath(g, h)} fill={`url(#${uid}-shade)`} />
      <path
        d={towerPath(g, h)}
        fill="none"
        stroke="rgba(255,255,255,0.28)"
        strokeWidth="0.8"
      />

      {/* Gallery */}
      <rect
        x={cx - galleryHalf}
        y={galleryY}
        width={galleryHalf * 2}
        height={9}
        rx={1.5}
        fill="#4A525B"
      />
      <rect
        x={cx - galleryHalf}
        y={galleryY - 8}
        width={galleryHalf * 2}
        height={8}
        fill="none"
        stroke="rgba(226,232,240,0.5)"
        strokeWidth="0.9"
      />
      {Array.from({ length: 7 }).map((_, i) => (
        <line
          key={i}
          x1={cx - galleryHalf + (i * galleryHalf * 2) / 6}
          y1={galleryY - 8}
          x2={cx - galleryHalf + (i * galleryHalf * 2) / 6}
          y2={galleryY}
          stroke="rgba(226,232,240,0.4)"
          strokeWidth="0.8"
        />
      ))}

      {/* Lantern room */}
      <rect
        x={cx - lanternHalf}
        y={lanternTop}
        width={lanternHalf * 2}
        height={galleryY - lanternTop}
        fill="#141A21"
        stroke="rgba(226,232,240,0.45)"
        strokeWidth="0.9"
      />
      {Array.from({ length: 4 }).map((_, i) => (
        <line
          key={i}
          x1={cx - lanternHalf + ((i + 1) * lanternHalf * 2) / 5}
          y1={lanternTop}
          x2={cx - lanternHalf + ((i + 1) * lanternHalf * 2) / 5}
          y2={galleryY}
          stroke="rgba(226,232,240,0.3)"
          strokeWidth="0.7"
        />
      ))}

      {/* Dome and finial */}
      <path
        d={`M ${cx - lanternHalf - 2} ${lanternTop} Q ${cx} ${lanternTop - 24} ${cx + lanternHalf + 2} ${lanternTop} Z`}
        fill="#39424C"
        stroke="rgba(226,232,240,0.4)"
        strokeWidth="0.8"
      />
      <line
        x1={cx}
        y1={lanternTop - 17}
        x2={cx}
        y2={lanternTop - 30}
        stroke="rgba(226,232,240,0.55)"
        strokeWidth="1.2"
      />

      {/* The lamp: always burning, with the station's rhythm riding on top */}
      <g opacity="0.4">
        <circle cx={cx} cy={lampY} r={54} fill={`url(#${uid}-glow)`} />
        <rect
          x={cx - lanternHalf + 1}
          y={lampY - 9}
          width={lanternHalf * 2 - 2}
          height={18}
          fill="#FFEFC9"
        />
      </g>
      <g data-light-anim="" style={lampAnim}>
        <circle cx={cx} cy={lampY} r={86} fill={`url(#${uid}-glow)`} />
        <circle cx={cx} cy={lampY} r={7} fill="#FFF6E2" />
        <rect
          x={cx - lanternHalf + 1}
          y={lampY - 9}
          width={lanternHalf * 2 - 2}
          height={18}
          fill="#FFEFC9"
          opacity="0.9"
        />
      </g>

      {/* Rock */}
      <path
        d={`M ${cx - g.baseHalf - 46} ${GROUND + 22} Q ${cx - g.baseHalf - 6} ${GROUND - 6} ${cx} ${GROUND - 2} Q ${cx + g.baseHalf + 10} ${GROUND - 7} ${cx + g.baseHalf + 50} ${GROUND + 24} Z`}
        fill="#12181F"
      />
      <path
        d={`M ${cx - g.baseHalf - 46} ${GROUND + 22} Q ${cx - g.baseHalf - 6} ${GROUND - 6} ${cx} ${GROUND - 2} Q ${cx + g.baseHalf + 10} ${GROUND - 7} ${cx + g.baseHalf + 50} ${GROUND + 24}`}
        fill="none"
        stroke="rgba(180,205,220,0.25)"
        strokeWidth="0.9"
      />
    </svg>
  );
}
