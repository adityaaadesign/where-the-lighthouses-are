"use client";

import { useState } from "react";
import { LightPip } from "@/components/light-pip";
import { TimingStrip } from "@/components/timing-strip";
import { describeCharacteristic, LIGHTHOUSES } from "@/lib/lighthouses";
import { cn } from "@/lib/utils";

/** Three distinct characteristics, one of them the answer. */
function round(seed: number) {
  const seen = new Set<string>();
  const pool = LIGHTHOUSES.filter((l) => {
    if (seen.has(l.characteristic)) return false;
    seen.add(l.characteristic);
    return true;
  });
  const answer = pool[seed % pool.length];
  const others = pool.filter((l) => l.id !== answer.id);
  const a = others[(seed * 7 + 1) % others.length];
  const b = others.filter((l) => l.id !== a.id)[(seed * 13 + 5) % (others.length - 1)];
  const options = [answer, a, b]
    .map((l, i) => ({ l, k: (seed * 31 + i * 17) % 97 }))
    .sort((x, y) => x.k - y.k)
    .map((x) => x.l);
  return { answer, options };
}

/**
 * The actual job, as a game: a rhythm arrives out of the dark and you name it.
 * The first round is fixed so the server and the browser agree; every round
 * after it is drawn when you ask for one.
 */
export function NightWatch() {
  const [seed, setSeed] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState({ right: 0, asked: 0 });

  const { answer, options } = round(seed);
  const done = picked !== null;

  function choose(characteristic: string) {
    if (done) return;
    setPicked(characteristic);
    setScore((s) => ({
      right: s.right + (characteristic === answer.characteristic ? 1 : 0),
      asked: s.asked + 1,
    }));
  }

  return (
    <div className="rounded-2xl border border-border bg-[radial-gradient(70%_120%_at_50%_0%,#0f2a3c_0%,var(--ink-900)_70%)] p-6">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="eyebrow">Night watch</p>
          <h2 className="mt-2 text-[length:var(--text-title)] leading-none font-extralight tracking-[-0.03em]">
            What is that light?
          </h2>
        </div>
        <p className="text-[length:var(--text-fine)] text-muted-foreground">
          One rhythm, three answers.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-5 py-6">
        <LightPip notation={answer.characteristic} size={26} />
        <TimingStrip
          notation={answer.characteristic}
          className="h-14 max-w-[520px] flex-[1_1_300px]"
        />
      </div>

      <div className="flex flex-wrap justify-center gap-2.5">
        {options.map((o) => {
          const isAnswer = o.characteristic === answer.characteristic;
          const isPicked = o.characteristic === picked;
          return (
            <button
              key={o.id}
              type="button"
              disabled={done}
              onClick={() => choose(o.characteristic)}
              className={cn(
                "pill border border-border px-4 py-2.5 font-mono text-[length:var(--text-fine)] transition-colors",
                !done && "hover:border-lamp/50 hover:bg-lamp/[0.08]",
                done && isAnswer && "border-sector-green bg-sector-green/15 text-sector-green",
                done && isPicked && !isAnswer && "border-sector-red bg-sector-red/15 text-sector-red"
              )}
            >
              {o.characteristic}
            </button>
          );
        })}
      </div>

      <p className="mt-4 min-h-[3rem] text-center text-[length:var(--text-fine)] text-muted-foreground">
        {done ? (
          <>
            {picked === answer.characteristic ? "Right. " : "Not this one. "}
            <span className="text-lamp">{answer.characteristic}</span> —{" "}
            {describeCharacteristic(answer.characteristic)}
          </>
        ) : (
          "Watch the rhythm, then choose."
        )}
      </p>

      <div className="mt-3 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => {
            setSeed((n) => n + 1);
            setPicked(null);
          }}
          className="pill bg-lamp px-5 py-2.5 text-[length:var(--text-fine)] font-medium text-ink-950 transition-colors hover:bg-lamp-soft"
        >
          New light
        </button>
        <span className="pill border border-border px-4 py-2.5 font-mono text-[length:var(--text-fine)] text-muted-foreground tabular-nums">
          {score.right} / {score.asked}
        </span>
      </div>
    </div>
  );
}
