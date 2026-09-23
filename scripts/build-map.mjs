/**
 * Bakes the India map and the projected station positions into a static
 * TypeScript module, so the site ships no mapping library at runtime.
 *
 *   node scripts/build-map.mjs
 *
 * Source: scripts/data/candidate.json — district-level GeoJSON covering all 36
 * states and union territories, northern extent 37.08°N. That includes Jammu &
 * Kashmir in full and Ladakh, which is the official Indian depiction. Natural
 * Earth, used previously, truncates the north at 35.50°N and assigns Aksai Chin
 * to China, which is why this map was wrong.
 *
 * Districts are grouped into per-state MultiPolygons and projected. Filling the
 * concatenation of every state path with the nonzero rule yields the country
 * silhouette, so no topological union is needed; the coastline is drawn from
 * that silhouette with an SVG edge filter at runtime.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { geoMercator, geoBounds } from "d3-geo";
import { STATIONS } from "./stations.mjs";

const SOURCE_URL =
  "https://raw.githubusercontent.com/udit-001/india-maps-data/main/geojson/india.geojson";
const SOURCE_FILE = "scripts/data/candidate.json";

/** The raw download is large and not committed; fetch it on demand. */
async function ensureSource() {
  if (existsSync(SOURCE_FILE)) return;
  console.log(`fetching ${SOURCE_URL}`);
  const res = await fetch(SOURCE_URL);
  if (!res.ok) throw new Error(`Source fetch failed: ${res.status}`);
  mkdirSync("scripts/data", { recursive: true });
  writeFileSync(SOURCE_FILE, await res.text(), "utf8");
}

await ensureSource();

const WIDTH = 620;
const HEIGHT = 780;
const PAD = 16;

/** States and union territories that hold a station in this set. */
const COASTAL = new Set([
  "Gujarat",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Maharashtra",
  "Goa",
  "Karnataka",
  "Kerala",
  "Tamil Nadu",
  "Andhra Pradesh",
  "Odisha",
  "West Bengal",
  "Lakshadweep",
  "Puducherry",
  "Andaman and Nicobar Islands",
]);

/** Simplification, in projected pixels. */
const TOLERANCE = 1.4;
/** Rings smaller than this in both dimensions are dropped. */
const MIN_RING = 2.2;
const DIGITS = 1;

function sqSegDist(p, a, b) {
  let x = a[0];
  let y = a[1];
  let dx = b[0] - x;
  let dy = b[1] - y;
  if (dx || dy) {
    const t = ((p[0] - x) * dx + (p[1] - y) * dy) / (dx * dx + dy * dy);
    if (t > 1) {
      x = b[0];
      y = b[1];
    } else if (t > 0) {
      x += dx * t;
      y += dy * t;
    }
  }
  dx = p[0] - x;
  dy = p[1] - y;
  return dx * dx + dy * dy;
}

/** Douglas–Peucker. Keeps the shape of a coastline while dropping most points. */
function simplifyRing(points, sqTolerance) {
  if (points.length < 3) return points;
  const keep = new Array(points.length).fill(false);
  keep[0] = true;
  keep[points.length - 1] = true;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [first, last] = stack.pop();
    let maxDist = 0;
    let index = -1;
    for (let i = first + 1; i < last; i++) {
      const d = sqSegDist(points[i], points[first], points[last]);
      if (d > maxDist) {
        maxDist = d;
        index = i;
      }
    }
    if (maxDist > sqTolerance) {
      keep[index] = true;
      stack.push([first, index], [index, last]);
    }
  }
  return points.filter((_, i) => keep[i]);
}

/** Project, simplify and serialise one MultiPolygon. */
function toPath(geometry, projection) {
  const parts = [];
  for (const polygon of geometry.coordinates) {
    for (const ring of polygon) {
      let pts = [];
      for (const c of ring) {
        const xy = projection(c);
        if (xy) pts.push(xy);
      }
      if (pts.length < 4) continue;
      pts = simplifyRing(pts, TOLERANCE * TOLERANCE);
      if (pts.length < 4) continue;

      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (const [x, y] of pts) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
      if (maxX - minX < MIN_RING && maxY - minY < MIN_RING) continue;

      parts.push(
        "M" +
          pts
            .map((p) => `${p[0].toFixed(DIGITS)},${p[1].toFixed(DIGITS)}`)
            .join("L") +
          "Z"
      );
    }
  }
  return parts.join("");
}

const raw = JSON.parse(readFileSync(SOURCE_FILE, "utf8"));

// Group districts into one MultiPolygon per state.
const byState = new Map();
for (const f of raw.features) {
  const name = f.properties?.st_nm;
  if (!name) continue;
  const g = f.geometry;
  const polys =
    g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : [];
  if (!byState.has(name)) byState.set(name, []);
  byState.get(name).push(...polys);
}

const stateGeoms = [...byState].map(([name, coordinates]) => ({
  name,
  geometry: { type: "MultiPolygon", coordinates },
}));

const all = {
  type: "GeometryCollection",
  geometries: stateGeoms.map((s) => s.geometry),
};

const projection = geoMercator().fitExtent(
  [
    [PAD, PAD],
    [WIDTH - PAD, HEIGHT - PAD],
  ],
  all
);

const statePaths = stateGeoms.map((s) => ({
  name: s.name,
  d: toPath(s.geometry, projection),
}));

const landmass = statePaths.map((s) => s.d).join("");
const coastal = statePaths.filter((s) => COASTAL.has(s.name));

const points = STATIONS.map((s) => {
  const xy = projection([s.lon, s.lat]);
  if (!xy) throw new Error(`Could not project ${s.id}`);
  return {
    id: s.id,
    x: Number(xy[0].toFixed(2)),
    y: Number(xy[1].toFixed(2)),
    lat: s.lat,
    lon: s.lon,
  };
});

const b = geoBounds(all);

const out = `// GENERATED by scripts/build-map.mjs — do not edit by hand.
//
// Official Indian depiction: Jammu & Kashmir in full, Ladakh included,
// northern extent ${b[1][1].toFixed(2)}°N, eastern extent ${b[1][0].toFixed(2)}°E.
// Fill INDIA_LANDMASS with the nonzero rule to get the country silhouette.

export const INDIA_LANDMASS =
  ${JSON.stringify(landmass)};

/** Coastal states and union territories, for hover, filtering and highlight. */
export const STATE_PATHS: Record<string, string> = {
${coastal.map((s) => `  ${JSON.stringify(s.name)}:\n    ${JSON.stringify(s.d)},`).join("\n")}
};
`;

/*
 * The frame and the station positions go in a module of their own. Station
 * data is read all over the site; the geometry above is only needed by the
 * coast map, which loads it when it nears the screen.
 */
const pointsOut = `// GENERATED by scripts/build-map.mjs — do not edit by hand.
//
// The map frame and where each station falls in it. Kept apart from the
// geometry in india-map.generated.ts, which is most of a hundred kilobytes
// and only the coast map needs, and only once it is near the screen.

export const MAP_WIDTH = ${WIDTH};
export const MAP_HEIGHT = ${HEIGHT};

export const MAP_BOUNDS = {
  west: ${b[0][0].toFixed(2)},
  south: ${b[0][1].toFixed(2)},
  east: ${b[1][0].toFixed(2)},
  north: ${b[1][1].toFixed(2)},
};

export type MapPoint = { x: number; y: number; lat: number; lon: number };

/** Station id -> position in the ${WIDTH}x${HEIGHT} map space, plus its real fix. */
export const MAP_POINTS: Record<string, MapPoint> = {
${points
  .map(
    (p) => `  "${p.id}": { x: ${p.x}, y: ${p.y}, lat: ${p.lat}, lon: ${p.lon} },`
  )
  .join("\n")}
};
`;

mkdirSync("src/lib", { recursive: true });
writeFileSync("src/lib/india-map.generated.ts", out, "utf8");
writeFileSync("src/lib/india-points.generated.ts", pointsOut, "utf8");

console.log(`bounds   lon ${b[0][0].toFixed(2)} -> ${b[1][0].toFixed(2)}`);
console.log(`         lat ${b[0][1].toFixed(2)} -> ${b[1][1].toFixed(2)}`);
console.log(`states   ${statePaths.length}, coastal ${coastal.length}`);
console.log(`landmass ${(landmass.length / 1024).toFixed(1)} KB`);
console.log(`coastal  ${(coastal.reduce((t, s) => t + s.d.length, 0) / 1024).toFixed(1)} KB`);
for (const p of points) console.log(`  ${p.id.padEnd(16)} ${p.x}, ${p.y}`);
