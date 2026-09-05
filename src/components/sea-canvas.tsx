"use client";

import { useEffect, useRef } from "react";
import {
  COLOURS,
  LIGHTS,
  buildSegments,
  intensityAt,
  parseCharacteristic,
  phaseOf,
} from "@/lib/lights";
import { cn } from "@/lib/utils";

type Prepared = {
  colour: string;
  period: number;
  segs: ReturnType<typeof buildSegments>;
  phase: number;
  pos: number;
  focal: number;
  range: number;
};

/** Deterministic noise, so the star field is the same on every load. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

export function SeaCanvas({
  className,
  lamps = true,
}: {
  className?: string;
  /** Off leaves only sky, stars and water — for layouts that draw their own lights. */
  lamps?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const lights: Prepared[] = LIGHTS.map((l, i) => {
      const c = parseCharacteristic(l.characteristic);
      return {
        colour: COLOURS[c.colours[0]],
        period: c.period,
        segs: buildSegments(c),
        phase: phaseOf(i, c.period),
        pos: l.pos,
        focal: l.focalHeight,
        range: l.range,
      };
    });

    const rnd = seeded(20250903);
    const stars = Array.from({ length: 180 }, () => ({
      x: rnd(),
      y: rnd(),
      r: 0.25 + rnd() * 0.9,
      a: 0.12 + rnd() * 0.55,
      sp: 0.3 + rnd() * 1.4,
      ph: rnd() * Math.PI * 2,
    }));
    const swell = Array.from({ length: 46 }, () => ({
      y: rnd(),
      x: rnd(),
      w: 0.05 + rnd() * 0.3,
      a: 0.02 + rnd() * 0.06,
      sp: 0.1 + rnd() * 0.35,
    }));

    let w = 0;
    let h = 0;
    let raf = 0;

    const dpr = () => Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      const d = dpr();
      canvas.width = Math.round(w * d);
      canvas.height = Math.round(h * d);
      ctx!.setTransform(d, 0, 0, d, 0, 0);
    }

    function rgba(hex: string, alpha: number) {
      const n = parseInt(hex.slice(1), 16);
      return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
    }

    function draw(t: number) {
      // The band of light sits low, so the headline has clear sky above it.
      const horizon = h * 0.78;
      const scale = Math.min(Math.max(Math.min(w, h) / 820, 0.55), 1.7);

      ctx!.globalCompositeOperation = "source-over";
      ctx!.clearRect(0, 0, w, h);

      // Sky
      const sky = ctx!.createLinearGradient(0, 0, 0, horizon);
      sky.addColorStop(0, "#020306");
      sky.addColorStop(0.6, "#04070c");
      sky.addColorStop(1, "#08141b");
      ctx!.fillStyle = sky;
      ctx!.fillRect(0, 0, w, horizon);

      // Stars
      for (const s of stars) {
        const y = s.y * horizon * 0.92;
        const tw = 0.65 + 0.35 * Math.sin(t * s.sp + s.ph);
        const fade = 1 - Math.min(1, y / (horizon * 0.95));
        ctx!.beginPath();
        ctx!.arc(s.x * w, y, s.r * scale, 0, Math.PI * 2);
        ctx!.fillStyle = `rgba(214,230,244,${s.a * tw * (0.25 + fade * 0.75)})`;
        ctx!.fill();
      }

      // Sea
      const sea = ctx!.createLinearGradient(0, horizon, 0, h);
      sea.addColorStop(0, "#0a1a20");
      sea.addColorStop(0.3, "#050b11");
      sea.addColorStop(1, "#020407");
      ctx!.fillStyle = sea;
      ctx!.fillRect(0, horizon, w, h - horizon);

      // Swell — faint horizontal breaks in the water
      for (const s of swell) {
        const y = horizon + s.y * (h - horizon);
        const drift = Math.sin(t * s.sp + s.y * 9) * w * 0.02;
        const depth = (y - horizon) / (h - horizon);
        ctx!.fillStyle = `rgba(150,200,220,${s.a * (1 - depth * 0.75)})`;
        ctx!.fillRect(s.x * w + drift, y, s.w * w, 1);
      }

      // Horizon haze
      ctx!.globalCompositeOperation = "lighter";
      const haze = ctx!.createRadialGradient(
        w * 0.5,
        horizon,
        0,
        w * 0.5,
        horizon,
        w * 0.68
      );
      haze.addColorStop(0, "rgba(26,102,110,0.30)");
      haze.addColorStop(0.5, "rgba(16,58,68,0.11)");
      haze.addColorStop(1, "rgba(0,0,0,0)");
      ctx!.fillStyle = haze;
      ctx!.fillRect(0, 0, w, h);

      // The coast reads as one band of light before it resolves into lamps
      const band = h * 0.16;
      const glow = ctx!.createLinearGradient(0, horizon - band, 0, horizon + band * 0.4);
      glow.addColorStop(0, "rgba(0,0,0,0)");
      glow.addColorStop(0.78, "rgba(30,96,104,0.16)");
      glow.addColorStop(1, "rgba(10,40,48,0)");
      ctx!.fillStyle = glow;
      ctx!.fillRect(0, horizon - band, w, band * 1.4);

      // Lamps: reflection, then bloom
      if (!lamps) {
        finish(horizon);
        return;
      }

      // On a narrow screen twelve blooms overlap into one smear, so show every other.
      const shown = w < 700 ? lights.filter((_, i) => i % 2 === 0) : lights;

      const placed = shown.map((l) => {
        const x = (0.055 + l.pos * 0.89) * w;
        // Focal height, to scale against the tallest tower on the coast.
        const rise = ((l.focal - 24) / 62) * h * 0.1;
        const y = horizon - Math.max(rise, 5);
        const i = intensityAt(l.segs, l.period, t + l.phase);
        return { ...l, x, y, i };
      });

      // Reflections break up on the swell rather than falling as a solid column.
      const depth = h - horizon;
      for (const l of placed) {
        if (l.i < 0.015) continue;
        for (let s = 0; s < 30; s++) {
          const f = s / 30;
          const y = horizon + f * depth * 0.96;
          const fade = Math.pow(1 - f, 1.8);
          const wobble =
            Math.sin(t * 0.9 + s * 0.8 + l.pos * 11) * (3 + f * 26) * scale;
          const jitter = 0.55 + 0.45 * Math.sin(s * 2.3 + l.pos * 7 + t * 1.7);
          const segW = (4 + f * 30) * scale;
          ctx!.fillStyle = rgba(l.colour, 0.5 * l.i * fade * jitter);
          ctx!.fillRect(
            l.x - segW / 2 + wobble,
            y,
            segW,
            Math.max(1, 1.3 * scale)
          );
        }
      }

      for (const l of placed) {
        if (l.i < 0.015) continue;
        // Nominal range, in miles, becomes reach in pixels.
        const r = (72 + l.range * 7.4) * scale;
        const g = ctx!.createRadialGradient(l.x, l.y, 0, l.x, l.y, r);
        g.addColorStop(0, rgba(l.colour, 0.62 * l.i));
        g.addColorStop(0.1, rgba(l.colour, 0.3 * l.i));
        g.addColorStop(0.36, rgba(l.colour, 0.08 * l.i));
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx!.fillStyle = g;
        ctx!.beginPath();
        ctx!.arc(l.x, l.y, r, 0, Math.PI * 2);
        ctx!.fill();
      }

      // Lamp cores and their flare
      for (const l of placed) {
        if (l.i < 0.015) continue;
        const flareW = (60 + l.range * 4.6) * scale;
        const flare = ctx!.createLinearGradient(
          l.x - flareW,
          l.y,
          l.x + flareW,
          l.y
        );
        flare.addColorStop(0, "rgba(0,0,0,0)");
        flare.addColorStop(0.5, rgba(l.colour, 0.46 * l.i));
        flare.addColorStop(1, "rgba(0,0,0,0)");
        ctx!.fillStyle = flare;
        ctx!.fillRect(l.x - flareW, l.y - 0.7 * scale, flareW * 2, 1.4 * scale);

        ctx!.beginPath();
        ctx!.arc(l.x, l.y, 2.2 * scale, 0, Math.PI * 2);
        ctx!.fillStyle = `rgba(255,252,244,${Math.min(1, l.i)})`;
        ctx!.fill();
      }

      finish(horizon);
    }

    function finish(horizon: number) {
      // Mist sitting on the water
      ctx!.globalCompositeOperation = "source-over";
      const mistH = h * 0.05;
      const mist = ctx!.createLinearGradient(0, horizon - mistH, 0, horizon + mistH);
      mist.addColorStop(0, "rgba(8,20,26,0)");
      mist.addColorStop(0.5, "rgba(8,22,28,0.55)");
      mist.addColorStop(1, "rgba(4,9,14,0)");
      ctx!.fillStyle = mist;
      ctx!.fillRect(0, horizon - mistH, w, mistH * 2);

      // Vignette
      const vig = ctx!.createRadialGradient(
        w * 0.5,
        h * 0.52,
        Math.min(w, h) * 0.24,
        w * 0.5,
        h * 0.52,
        Math.max(w, h) * 0.78
      );
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(0,0,0,0.6)");
      ctx!.fillStyle = vig;
      ctx!.fillRect(0, 0, w, h);
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    function frame() {
      draw(Date.now() / 1000);
      raf = window.requestAnimationFrame(frame);
    }

    function start() {
      window.cancelAnimationFrame(raf);
      resize();
      if (reduced.matches) draw(4.2);
      else frame();
    }

    const ro = new ResizeObserver(() => {
      resize();
      if (reduced.matches) draw(4.2);
    });
    ro.observe(canvas);
    reduced.addEventListener("change", start);
    start();

    return () => {
      window.cancelAnimationFrame(raf);
      ro.disconnect();
      reduced.removeEventListener("change", start);
    };
  }, [lamps]);

  return (
    <canvas
      ref={ref}
      className={cn("block h-full w-full", className)}
      aria-hidden="true"
    />
  );
}
