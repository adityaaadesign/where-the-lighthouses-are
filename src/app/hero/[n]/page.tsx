import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Colophon } from "@/components/home/colophon";
import { Notation } from "@/components/home/notation";
import { LightKeyframes } from "@/components/light-keyframes";
import { Voyage } from "@/components/versions/voyage";
import { HEROES, heroBy } from "@/components/heroes/registry";

type Params = { params: Promise<{ n: string }> };

export function generateStaticParams() {
  return HEROES.map((h) => ({ n: String(h.n) }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { n } = await params;
  const hero = heroBy(Number(n));
  return {
    title: hero
      ? `${hero.n} · ${hero.name} — Where the Lighthouses Are`
      : "Where the Lighthouses Are",
  };
}

export default async function Page({ params }: Params) {
  const { n } = await params;
  const hero = heroBy(Number(n));
  if (!hero) notFound();
  const Hero = hero.Component;

  return (
    <>
      <LightKeyframes />
      <main className="flex-1">
        <Hero />

        {/* Everything below the hero is the real page, unchanged. */}
        <section id="coast">
          <Voyage chrome={false} />
        </section>
        <Notation />
        <Colophon />
      </main>
    </>
  );
}
