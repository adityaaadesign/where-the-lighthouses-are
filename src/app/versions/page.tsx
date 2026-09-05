import type { Metadata } from "next";
import { Separator } from "@/components/ui/separator";
import { LightKeyframes } from "@/components/light-keyframes";
import { VersionGallery } from "@/components/versions/gallery";
import { LIGHTHOUSES } from "@/lib/lighthouses";

export const metadata: Metadata = {
  title: "Six Directions — Where the Lighthouses Are",
  description:
    "Six structurally different treatments of the same fifteen Indian lighthouses, reviewable side by side.",
};

export default function Versions() {
  return (
    <>
      <LightKeyframes />

      <main className="flex-1 px-5 py-14 md:px-10 md:py-20">
        <div className="mx-auto max-w-[110rem]">
          <header className="flex flex-wrap items-end justify-between gap-8">
            <div>
              <span className="eyebrow">Review</span>
              <h1 className="mt-4 max-w-[16ch] text-[clamp(2rem,5vw,3.6rem)] leading-[1.02] font-extralight tracking-[-0.035em]">
                Six directions,{" "}
                <em className="beacon-glow font-serif italic">one coast</em>
              </h1>
            </div>
            <p className="max-w-[46ch] text-[14px] leading-relaxed text-muted-foreground">
              Same {LIGHTHOUSES.length} stations, same data, same mood board.
              What changes in each is the structure — how the coast is reached,
              not how it is coloured. Each panel below is the real page, running
              live; open one full-screen to use it properly.
            </p>
          </header>

          <Separator className="my-10 bg-white/[0.07]" />

          <VersionGallery />

          <p className="mt-14 max-w-[62ch] text-[13px] leading-relaxed text-muted-foreground/70">
            Sound is off by default in every version and synthesised rather than
            sampled — there are no audio files in this project. Enable it inside
            a version, not here, since each has its own cues.
          </p>
        </div>
      </main>
    </>
  );
}
