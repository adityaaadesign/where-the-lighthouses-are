import type { Metadata } from "next";
import { Separator } from "@/components/ui/separator";
import { LightKeyframes } from "@/components/light-keyframes";
import { HeroGallery } from "@/components/heroes/gallery";
import { HEROES } from "@/components/heroes/registry";

export const metadata: Metadata = {
  title: "Five Openings — Where the Lighthouses Are",
  description:
    "Five treatments of the same hero section, reviewable side by side. Everything below the fold is identical.",
};

export default function Heroes() {
  return (
    <>
      <LightKeyframes />

      <main className="flex-1 px-5 py-14 md:px-10 md:py-20">
        <div className="mx-auto max-w-[110rem]">
          <header className="flex flex-wrap items-end justify-between gap-8">
            <div>
              <span className="eyebrow">Review</span>
              <h1 className="mt-4 max-w-[16ch] text-[clamp(2rem,5vw,3.6rem)] leading-[1.02] font-extralight tracking-[-0.035em]">
                {HEROES.length} ways to{" "}
                <em className="beacon-glow font-serif italic">open</em>
              </h1>
            </div>
            <p className="max-w-[52ch] text-[length:var(--text-fine)] leading-relaxed text-muted-foreground">
              Only the first screen changes. The voyage, the notation section and
              the colophon are identical in all five, so what you are comparing
              is the argument each opening makes — not the page around it. Each
              panel below is the live route rendered at a real viewport size and
              scaled to fit, so the composition is the one you would actually
              ship. Switch the frame to check it on a phone.
            </p>
          </header>

          <Separator className="my-10 bg-white/[0.07]" />

          <HeroGallery />

          <p className="mt-14 max-w-[68ch] text-[length:var(--text-fine)] leading-relaxed text-muted-foreground/70">
            {
              "// Built with shadcn/ui for the furniture, React Bits for the motion, and interior.dev for the interaction detail. Sound is off by default and synthesised, not sampled."
            }
          </p>
        </div>
      </main>
    </>
  );
}
