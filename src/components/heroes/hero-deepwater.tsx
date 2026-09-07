"use client";

import Threads from "@/components/reactbits/Threads";
import { ReadingProgress } from "@/components/interior/reading-progress";
import { Arrival } from "@/components/home/arrival";

/**
 * 5 · Deep Water — the direction we already have, set in moving water.
 *
 * The ribbon-into-map sequence is unchanged. This asks one question: should the
 * coast arrive out of a live current field rather than a flat gradient? A hair
 * of progress along the top edge says how much of the landfall is left, since
 * the sequence is long enough that you can otherwise lose your place.
 *
 * The lead paragraph is deliberately left as plain text. Animating it was tried
 * and reverted — a reveal that stalls takes the copy with it.
 */
export function HeroDeepWater() {
  return (
    <Arrival
      field={
        <>
          <div className="absolute inset-0 opacity-[0.42]">
            <Threads
              color={[0.44, 0.83, 0.91]}
              amplitude={1.1}
              distance={0.35}
              enableMouseInteraction={false}
            />
          </div>
          <div className="absolute inset-x-0 top-0 z-40 px-5 pt-2 md:px-10">
            <ReadingProgress steps={40} label="Landfall progress" />
          </div>
        </>
      }
    />
  );
}
