"use client";

import { useState } from "react";
import CountUp from "@/components/reactbits/CountUp";
import { SoundToggle, useSound } from "@/components/sound-provider";
import { TimingStrip } from "@/components/timing-strip";
import {
  INDIA_LANDMASS,
  MAP_HEIGHT,
  MAP_POINTS,
  MAP_WIDTH,
} from "@/lib/india-map.generated";
import { animationName, parseCharacteristic, phaseOf } from "@/lib/lights";
import { LIGHTHOUSES, describeCharacteristic } from "@/lib/lighthouses";

/**
 * Version 4 — The Keeper's Desk.
 * A switchboard, not a website. Fifteen throws, one per station; the map is a
 * repeater panel that only shows what you have actually switched on. Turning
 * the coast on light by light is the whole interaction.
 */
export function KeepersDesk() {
  const [on, setOn] = useState<Set<string>>(new Set());
  const [focus, setFocus] = useState<string | null>(null);
  const { cue } = useSound();

  const focused = LIGHTHOUSES.find((l) => l.id === focus) ?? null;
  const focusIndex = focused ? LIGHTHOUSES.findIndex((l) => l.id === focus) : 0;

  function throwSwitch(id: string) {
    setOn((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        cue("switchOff");
      } else {
        next.add(id);
        cue("switchOn");
      }
      return next;
    });
    setFocus(id);
  }

  function all(state: boolean) {
    setOn(state ? new Set(LIGHTHOUSES.map((l) => l.id)) : new Set());
    cue(state ? "switchOn" : "switchOff");
  }

  return (
    <div className="flex h-svh min-h-[700px] flex-col overflow-hidden">
      <header className="flex shrink-0 items-center justify-between border-b border-white/[0.07] px-5 py-4 md:px-8">
        <div className="flex items-baseline gap-5">
          <h1 className="text-[15px] font-extralight tracking-[0.18em] uppercase">
            Keeper&apos;s desk
          </h1>
          <span className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
            {"// Throw a switch to light a station"}
          </span>
        </div>
        <div className="flex items-center gap-5">
          <span className="font-mono text-[11px] tabular-nums text-foreground/80">
            <CountUp to={on.size} duration={0.5} />
            <span className="text-muted-foreground"> / {LIGHTHOUSES.length} lit</span>
          </span>
          <button
            onClick={() => all(on.size < LIGHTHOUSES.length)}
            className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase transition-colors hover:text-foreground"
          >
            {on.size < LIGHTHOUSES.length ? "All on" : "All off"}
          </button>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_24rem]">
        {/* Switchboard */}
        <section className="min-h-0 overflow-y-auto p-5 md:p-8">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {LIGHTHOUSES.map((l, i) => {
              const isOn = on.has(l.id);
              const c = parseCharacteristic(l.characteristic);
              return (
                <button
                  key={l.id}
                  onClick={() => throwSwitch(l.id)}
                  onMouseEnter={() => cue("tick")}
                  aria-pressed={isOn}
                  className={`group flex items-center gap-4 rounded-xl border p-4 text-left transition-colors ${
                    isOn
                      ? "border-white/20 bg-white/[0.06]"
                      : "border-white/[0.08] bg-white/[0.015] hover:bg-white/[0.04]"
                  }`}
                >
                  {/* The throw */}
                  <span
                    className={`relative flex h-11 w-7 shrink-0 items-start rounded-md border p-1 transition-colors ${
                      isOn
                        ? "border-white/25 bg-black/50"
                        : "border-white/10 bg-black/30"
                    }`}
                  >
                    <span
                      className={`block w-full rounded-[3px] transition-all duration-200 ${
                        isOn
                          ? "h-5 translate-y-0 bg-[#FFE7B0]"
                          : "h-5 translate-y-4 bg-white/25"
                      }`}
                    />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span
                        data-light-anim=""
                        className="size-1.5 rounded-full"
                        style={{
                          background: isOn ? "#FFE7B0" : "rgba(255,255,255,0.18)",
                          boxShadow: isOn ? "0 0 10px #FFE7B0" : "none",
                          animation: isOn
                            ? `${animationName(l.characteristic)} ${c.period}s linear infinite`
                            : undefined,
                          animationDelay: `-${phaseOf(i, c.period)}s`,
                        }}
                      />
                      <span className="truncate text-[14px]">{l.name}</span>
                    </span>
                    <span className="mt-1 block truncate font-mono text-[9px] tracking-[0.16em] text-muted-foreground uppercase">
                      {l.state}
                    </span>
                  </span>

                  <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Repeater panel */}
        <aside className="flex min-h-0 flex-col border-t border-white/[0.07] lg:border-t-0 lg:border-l">
          <div className="border-b border-white/[0.07] p-4">
            <svg
              viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
              className="block h-[38vh] w-full"
              aria-label="Repeater panel"
            >
              <path d={INDIA_LANDMASS} fillRule="nonzero" fill="#0A1119" />
              <path
                d={INDIA_LANDMASS}
                fillRule="nonzero"
                fill="none"
                stroke="rgba(120,196,210,0.22)"
                strokeWidth="1"
              />
              {LIGHTHOUSES.map((l, i) => {
                const p = MAP_POINTS[l.id];
                const isOn = on.has(l.id);
                const c = parseCharacteristic(l.characteristic);
                return (
                  <g key={l.id}>
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={4}
                      fill="none"
                      stroke={
                        isOn ? "rgba(255,231,176,0.7)" : "rgba(255,255,255,0.14)"
                      }
                      strokeWidth="1"
                    />
                    {isOn && (
                      <circle
                        data-light-anim=""
                        cx={p.x}
                        cy={p.y}
                        r={2.4}
                        fill="#FFE7B0"
                        style={{
                          animation: `${animationName(l.characteristic)} ${c.period}s linear infinite`,
                          animationDelay: `-${phaseOf(i, c.period)}s`,
                          filter: "drop-shadow(0 0 6px #FFE7B0)",
                        }}
                      />
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-5">
            {focused ? (
              <>
                <span className="eyebrow">
                  {on.has(focused.id) ? "Lit" : "Dark"}
                </span>
                <h2 className="mt-2 text-[24px] leading-tight font-extralight tracking-[-0.02em]">
                  {focused.name}
                </h2>
                <p className="mt-1 font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
                  {focused.place} · {focused.state}
                </p>
                <TimingStrip
                  notation={focused.characteristic}
                  phase={phaseOf(
                    focusIndex,
                    parseCharacteristic(focused.characteristic).period
                  )}
                  className="mt-5 h-10"
                />
                <p className="mt-4 text-[13px] leading-relaxed text-foreground/85">
                  {describeCharacteristic(focused.characteristic)}
                </p>
                <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground">
                  {focused.note}
                </p>
              </>
            ) : (
              <p className="font-mono text-[11px] leading-relaxed text-muted-foreground">
                Board is cold. Throw any switch to bring a station up.
              </p>
            )}
          </div>

          <div className="border-t border-white/[0.07] px-5 py-3">
            <SoundToggle />
          </div>
        </aside>
      </div>
    </div>
  );
}
