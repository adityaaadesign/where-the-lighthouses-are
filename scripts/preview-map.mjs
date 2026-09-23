/** Renders the generated map to a standalone SVG so the shape can be eyeballed. */
import { writeFileSync } from "node:fs";
import { INDIA_LANDMASS } from "../src/lib/india-map.generated.ts";
import {
  MAP_POINTS,
  MAP_WIDTH,
  MAP_HEIGHT,
  MAP_BOUNDS,
} from "../src/lib/india-points.generated.ts";

const dots = Object.entries(MAP_POINTS)
  .map(
    ([id, p]) =>
      `<circle cx="${p.x}" cy="${p.y}" r="4.5" fill="#FFE7B0" stroke="#0b1118" stroke-width="1.2"/>` +
      `<text x="${p.x + 9}" y="${p.y + 3.5}" font-family="monospace" font-size="9.5" fill="#9fc3d4">${id}</text>`
  )
  .join("\n");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MAP_WIDTH} ${MAP_HEIGHT}" width="${MAP_WIDTH}" height="${MAP_HEIGHT}">
  <rect width="${MAP_WIDTH}" height="${MAP_HEIGHT}" fill="#050A10"/>
  <path d="${INDIA_LANDMASS}" fill="#16232E" fill-rule="nonzero"/>
  <path d="${INDIA_LANDMASS}" fill="none" stroke="#78C4D2" stroke-width="0.5" stroke-opacity="0.9"/>
${dots}
  <text x="16" y="22" font-family="monospace" font-size="11" fill="#7fa6bb">India, official depiction check</text>
  <text x="16" y="38" font-family="monospace" font-size="10" fill="#5b7d90">north ${MAP_BOUNDS.north}N  ·  east ${MAP_BOUNDS.east}E  ·  west ${MAP_BOUNDS.west}E  ·  south ${MAP_BOUNDS.south}N</text>
</svg>`;

writeFileSync("scripts/data/map-check.svg", svg, "utf8");
console.log(`written ${(svg.length / 1024).toFixed(1)} KB`);
