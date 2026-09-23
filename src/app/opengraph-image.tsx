import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { decompress } from "wawoff2";

/**
 * The link preview: the wordmark on the hero's night sky, rendered at build
 * time and served as a static PNG.
 *
 * Satori reads TTF/OTF/WOFF but not WOFF2. The two Indian Type Foundry faces
 * are decoded from the site's own files at build time, untouched — their
 * licence is the foundry's, so no altered copy of them is kept here. The two
 * Google faces (OFL) are committed under fonts/og as TTF cut to exactly the
 * glyphs drawn below; change the copy and re-cut them, or the new glyphs will
 * not draw.
 */
export const alt =
  "Coastlight — the wordmark on a night sky, above the line “Ever wondered where India’s lighthouses are?”";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const font = (file: string) =>
  readFile(join(process.cwd(), "src/app/fonts/og", file));
const woff2 = async (file: string) =>
  Buffer.from(await decompress(await readFile(join(process.cwd(), "src/app/fonts", file))));

/** A seeded scatter of stars, so the image is the same on every build. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = seeded(1892);
const STARS = Array.from({ length: 110 }, () => {
  const r = rand();
  return {
    x: rand() * 1200,
    // Thinning toward the horizon, as they do over a lit coast.
    y: Math.pow(rand(), 1.6) * 400,
    r: r > 0.92 ? 1.6 : r > 0.6 ? 1.1 : 0.8,
    o: 0.2 + rand() * 0.55,
  };
  // None behind the type, where a dot reads as punctuation.
}).filter((s) => !(s.y > 140 && s.x > 170 && s.x < 1030));

export default async function Image() {
  const [coast, light, sub, label] = await Promise.all([
    woff2("clash-display-500.woff2"),
    font("plus-jakarta-sans-300-italic.ttf"),
    woff2("gambetta-400-italic.woff2"),
    font("inter-400.ttf"),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          // The hero's sky, stop for stop.
          background:
            "linear-gradient(to bottom, #02060d 0%, #061321 36%, #0a2236 60%, #071825 84%, #02070d 100%)",
        }}
      >
        {STARS.map((s, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: s.x,
              top: s.y,
              width: s.r * 2,
              height: s.r * 2,
              borderRadius: 999,
              background: "#e6eef5",
              opacity: s.o,
            }}
          />
        ))}

        {/* The lamp's warmth, sitting behind "light". Full-bleed, so the
            gradient fades out inside the frame instead of against a box edge. */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(38% 34% at 70% 47%, rgba(255,214,138,0.16) 0%, rgba(255,214,138,0.05) 50%, rgba(255,214,138,0) 100%)",
          }}
        />

        {/* The sea: a band of cold light along the bottom edge. */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 140,
            background:
              "linear-gradient(to bottom, rgba(111,211,232,0) 0%, rgba(111,211,232,0.07) 70%, rgba(111,211,232,0.12) 100%)",
          }}
        />

        <div
          style={{
            fontFamily: "Inter",
            fontSize: 20,
            letterSpacing: "0.24em",
            color: "#8298ac",
          }}
        >
          FIFTEEN WORKING LIGHTS · GUJARAT TO BENGAL
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            marginTop: 26,
            fontSize: 176,
            lineHeight: 1,
          }}
        >
          <span
            style={{
              fontFamily: "Clash Display",
              letterSpacing: "-0.04em",
              color: "#e6eef5",
            }}
          >
            Coast
          </span>
          <span
            style={{
              fontFamily: "Plus Jakarta Sans",
              fontStyle: "italic",
              fontWeight: 300,
              letterSpacing: "-0.02em",
              marginLeft: "0.12em",
              color: "#fff8ea",
              textShadow:
                "0 0 20px rgba(255,214,138,0.55), 0 0 60px rgba(255,200,110,0.3)",
            }}
          >
            light
          </span>
        </div>

        <div
          style={{
            marginTop: 34,
            fontFamily: "Gambetta",
            fontStyle: "italic",
            fontSize: 44,
            color: "rgba(230,238,245,0.9)",
          }}
        >
          Ever wondered where India’s lighthouses are?
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Clash Display", data: coast, weight: 500, style: "normal" },
        { name: "Plus Jakarta Sans", data: light, weight: 300, style: "italic" },
        { name: "Gambetta", data: sub, weight: 400, style: "italic" },
        { name: "Inter", data: label, weight: 400, style: "normal" },
      ],
    }
  );
}
