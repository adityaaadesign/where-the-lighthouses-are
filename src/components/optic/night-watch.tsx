"use client";

import { useId, useState } from "react";
import { LightPip } from "@/components/light-pip";
import { TimingStrip } from "@/components/timing-strip";
import { emit } from "@/lib/audio/engine";
import { describeCharacteristic, LIGHTHOUSES } from "@/lib/lighthouses";
import { cn } from "@/lib/utils";

const ROUND = 5;

/** The distinct characteristics on this coast — eleven of them. */
const POOL = LIGHTHOUSES.filter(
  (l, i, all) =>
    all.findIndex((x) => x.characteristic === l.characteristic) === i
);

/** Three options, one of them the answer. Deterministic, so it hydrates. */
function question(n: number) {
  const answer = POOL[(n * 7 + 3) % POOL.length];
  const rest = POOL.filter((l) => l.characteristic !== answer.characteristic);
  const a = rest[(n * 5 + 1) % rest.length];
  const b = rest.filter((l) => l.id !== a.id)[(n * 11 + 4) % (rest.length - 1)];
  const options = [answer, a, b]
    .map((l, i) => ({ l, sort: (n * 31 + i * 17) % 97 }))
    .sort((x, y) => x.sort - y.sort)
    .map((x) => x.l);
  return { answer, options };
}

export function NightWatch() {
  const [n, setN] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [marks, setMarks] = useState<boolean[]>([]);
  const hint = useId();

  const { answer, options } = question(n);
  const answered = picked !== null;
  const finished = marks.length >= ROUND;
  const right = marks.filter(Boolean).length;
  const wrong = marks.length - right;
  const verdict =
    right === ROUND
      ? "Five from five. You could stand a watch."
      : right >= 3
        ? `${right} from ${ROUND}. You would find the coast.`
        : `${right} from ${ROUND}. Stay out at sea a while longer.`;

  function choose(characteristic: string) {
    if (answered || finished) return;
    // The answer is the sound. A press cue underneath it would only smear the
    // front of the confirmation, which is the part that carries the verdict.
    emit(characteristic === answer.characteristic ? "success" : "error");
    setPicked(characteristic);
    setMarks((m) => [...m, characteristic === answer.characteristic]);
  }

  function next() {
    if (picked === null) return;
    setN((v) => v + 1);
    setPicked(null);
  }

  function reset() {
    setMarks([]);
    setPicked(null);
    setN((v) => v + 1);
  }

  return (
    <div
      className="relative px-1 py-2"
      style={{
        background:
          "radial-gradient(65% 90% at 50% 0%, rgba(20,58,84,0.34) 0%, transparent 68%)",
      }}
    >
      <div className="flex flex-col items-center gap-4 text-center">
        <h2 className="text-[length:var(--text-title)] tracking-[-0.03em]">
          It is dark. Something is{" "}
          <em className="beacon-glow not-italic">blinking</em>
          . What is it?
        </h2>

        <p className="text-[length:var(--text-fine)] text-muted-foreground" style={{ maxWidth: "64ch" }}>
          Three characteristics below. One of them is the light you are watching
          — the other two belong to somewhere else on this coast. Call it five
          times.
        </p>

        {/* Five slots, filling in as you answer. */}
        <div className="flex items-center gap-1.5">
          {Array.from({ length: ROUND }).map((_, i) => (
            <span
              key={i}
              aria-hidden
              className={cn(
                "h-2 w-6 rounded-full transition-colors",
                i >= marks.length
                  ? "bg-white/12"
                  : marks[i]
                    ? "bg-sector-green"
                    : "bg-sector-red"
              )}
            />
          ))}
        </div>
      </div>

      {/* The light itself is the question, so it is the largest thing here.
          The strip below is the same rhythm measured out — the answer sheet,
          not the puzzle — so it reads quieter and narrower than the lamp. */}
      <div className="flex flex-col items-center gap-5 py-10">
        <LightPip notation={answer.characteristic} size={58} />
        {/* The light is the question, and a blink cannot be read aloud. What
            you would see from a boat, in words, is the same puzzle: match it
            to its notation. */}
        <p className="sr-only">
          The light you are watching: {describeCharacteristic(answer.characteristic)}
        </p>
        <div className="w-full" style={{ maxWidth: 420 }}>
          <TimingStrip notation={answer.characteristic} quiet className="h-9 w-full" />
        </div>
      </div>

      {finished ? (
        <div className="text-center">
          <p className="text-[clamp(22px,3vw,30px)] leading-tight font-light">
            {verdict}
          </p>
          <p className="mt-2 font-mono text-[length:var(--text-fine)] text-muted-foreground">
            {right} right · {wrong} wrong
          </p>
        </div>
      ) : (
        <div className="flex flex-wrap justify-center gap-2.5">
          {options.map((o) => {
            const isAnswer = o.characteristic === answer.characteristic;
            const isPicked = o.characteristic === picked;
            return (
              <button
                key={o.id}
                type="button"
                disabled={answered}
                data-sfx-press="off"
                onClick={() => choose(o.characteristic)}
                className={cn(
                  "pill hit border border-border px-4 py-2.5 font-mono text-[length:var(--text-fine)] transition-colors",
                  !answered && "hover:border-lamp/50 hover:bg-lamp/[0.08]",
                  answered &&
                    isAnswer &&
                    "border-sector-green bg-sector-green/15 text-sector-green",
                  answered &&
                    isPicked &&
                    !isAnswer &&
                    "border-sector-red bg-sector-red/15 text-sector-red"
                )}
              >
                {o.characteristic}
              </button>
            );
          })}
        </div>
      )}

      {/* One live region, mounted from the first render and never swapped
          out, so a screen reader is already listening when the verdict lands
          in it. A region mounted together with its first message is usually
          not announced at all. At the end of a round it carries the score. */}
      <p
        id={hint}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className={cn(
          "mt-4 min-h-[3rem] text-center text-[length:var(--text-fine)] text-muted-foreground",
          finished && "sr-only"
        )}
      >
        {finished ? (
          `${verdict} ${right} right, ${wrong} wrong.`
        ) : answered ? (
          <>
            {picked === answer.characteristic ? "Right. " : "Not this one. "}
            <span className="text-lamp">{answer.characteristic}</span> —{" "}
            {describeCharacteristic(answer.characteristic)}
          </>
        ) : (
          "Watch the rhythm, then call it."
        )}
      </p>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
        {!finished && (
          /* Waiting, not broken: aria-disabled rather than disabled, so it
             keeps its place in the tab order and says why (the line above,
             "Watch the rhythm, then call it.") instead of vanishing from it.
             Drawn as an outline at full muted strength, not a faded fill. */
          <button
            type="button"
            aria-disabled={!answered}
            aria-describedby={answered ? undefined : hint}
            /* The last press of a run reveals a score, which is worth more
               than the one before it. */
            data-sfx-press={marks.length === ROUND - 1 ? "cta" : "click"}
            onClick={next}
            className={cn(
              "pill hit px-5 py-2.5 text-[length:var(--text-fine)] font-medium transition-colors",
              answered
                ? "bg-lamp text-ink-950 hover:bg-lamp-soft"
                : "cursor-not-allowed border border-dashed border-muted-foreground/60 text-muted-foreground"
            )}
          >
            {marks.length === ROUND - 1 ? "See the result" : "Next light"}
          </button>
        )}
        <button
          type="button"
          data-sfx-press="close"
          onClick={reset}
          className="pill hit border border-border px-5 py-2.5 text-[length:var(--text-fine)] text-muted-foreground transition-colors hover:border-lamp/45 hover:bg-lamp/[0.07] hover:text-foreground"
        >
          {finished ? "Go again" : "Reset score"}
        </button>
        <span className="pill border border-white/[0.06] bg-black/20 px-4 py-2.5 font-mono text-[length:var(--text-fine)] text-muted-foreground tabular-nums">
          {right} / {marks.length}
        </span>
      </div>
    </div>
  );
}
