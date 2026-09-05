import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { LightKeyframes } from "@/components/light-keyframes";
import { VariantNav } from "@/components/variant-nav";
import { LightPip } from "@/components/light-pip";
import { SeaCanvas } from "@/components/sea-canvas";
import { TimingStrip } from "@/components/timing-strip";
import { UtcClock } from "@/components/utc-clock";
import {
  GLOSSARY,
  LIGHTS,
  SPECIMENS,
  parseCharacteristic,
  phaseOf,
} from "@/lib/lights";

const NAV = [
  { href: "#characteristic", label: "Characteristic" },
  { href: "#coast", label: "The coast" },
  { href: "#colophon", label: "Colophon" },
];

export default function Home() {
  return (
    <>
      <LightKeyframes />
      <VariantNav current={0} />

      <main className="flex-1">
        {/* ---------------------------------------------------------------- */}
        {/* Hero                                                             */}
        {/* ---------------------------------------------------------------- */}
        <section className="relative h-svh min-h-[660px] w-full overflow-hidden">
          <SeaCanvas className="absolute inset-0" />

          <div className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-black/75 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background via-background/45 to-transparent" />

          <nav className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 py-6 md:px-10">
            <span className="font-mono text-[10px] tracking-[0.24em] text-muted-foreground uppercase">
              Iroise Sea
            </span>

            <div className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/[0.035] p-1.5 backdrop-blur-xl md:flex">
              {NAV.map((n, i) => (
                <span key={n.href} className="flex items-center">
                  {i > 0 && (
                    <span className="mx-0.5 size-[3px] rounded-full bg-white/25" />
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 rounded-full px-3.5 text-[12px] font-normal text-foreground/70 hover:bg-white/[0.06] hover:text-foreground"
                    nativeButton={false}
                    render={<a href={n.href} />}
                  >
                    {n.label}
                  </Button>
                </span>
              ))}
            </div>

            <UtcClock className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground" />
          </nav>

          <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
            <p
              className="lh-in font-mono text-[10px] tracking-[0.3em] text-muted-foreground uppercase"
              style={{ animationDelay: "80ms" }}
            >
              Twelve lights · running in real time
            </p>

            <h1
              className="lh-in mt-7 text-[clamp(2.5rem,7.4vw,5.5rem)] leading-[1.02] font-extralight tracking-[-0.03em]"
              style={{ animationDelay: "180ms" }}
            >
              <span className="block">Where the</span>
              <span className="block">
                <em className="beacon-glow font-serif text-[1.12em] italic">
                  lighthouses
                </em>{" "}
                are
              </span>
            </h1>

            <p
              className="lh-in mt-8 max-w-[50ch] text-[15px] leading-relaxed text-muted-foreground"
              style={{ animationDelay: "300ms" }}
            >
              A lighthouse is told apart from every other lighthouse by the exact
              rhythm of its flashes. That rhythm is written down as one line of
              notation and almost never seen. Here it is, at true speed.
            </p>

            <div className="lh-in mt-10" style={{ animationDelay: "420ms" }}>
              <Button
                className="h-11 rounded-full px-7 text-[13px] font-normal tracking-wide shadow-[0_0_45px_rgba(255,231,176,0.22)] hover:bg-primary/90"
                nativeButton={false}
                render={<a href="#coast" />}
              >
                See the coast
              </Button>
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-between px-5 pb-6 font-mono text-[9px] tracking-[0.2em] text-muted-foreground/70 uppercase md:px-10">
            <span>48°27′N · 5°05′W</span>
            <span className="hidden sm:block">True periods · no simulation</span>
            <span>List of lights · France</span>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* 01 — The characteristic                                          */}
        {/* ---------------------------------------------------------------- */}
        <section
          id="characteristic"
          className="scroll-mt-16 border-t border-white/5 px-5 py-24 md:px-10 md:py-36"
        >
          <div className="mx-auto max-w-6xl">
            <span className="eyebrow">01 — The characteristic</span>
            <h2 className="mt-5 max-w-[16ch] text-[clamp(1.9rem,4.4vw,3.1rem)] leading-[1.06] font-extralight tracking-[-0.025em] text-balance">
              A rhythm, written down.
            </h2>

            <div className="mt-8 grid gap-6 text-[15px] leading-relaxed text-muted-foreground md:max-w-[64ch] md:grid-cols-2 md:gap-10">
              <p>
                At night a coast is only a set of points in the dark, and every
                point looks the same. What separates them is timing. Créac&apos;h
                gives two flashes every ten seconds. Ar-Men gives three, then
                stays dark for seventeen. Read it wrong and you are somewhere
                other than where you believe you are.
              </p>
              <p>
                The pattern is recorded as a single line of notation in a list of
                lights, in shorthand that has barely changed in a century. It is a
                rhythm that has only ever existed as text.
              </p>
            </div>

            <div className="mt-16 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {SPECIMENS.map((s, i) => {
                const c = parseCharacteristic(s.notation);
                return (
                  <Card
                    key={s.notation}
                    className="bg-card/50 ring-white/[0.07] [--card-spacing:--spacing(5)]"
                  >
                    <CardHeader>
                      <div className="flex items-center gap-2.5">
                        <LightPip
                          notation={s.notation}
                          phase={phaseOf(i, c.period)}
                          size={9}
                        />
                        <CardTitle className="text-[15px] font-normal tracking-tight">
                          {s.name}
                        </CardTitle>
                      </div>
                      <CardDescription className="mt-2 font-mono text-[11px] tracking-[0.1em] text-foreground/80">
                        {s.notation}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-4">
                      <TimingStrip
                        notation={s.notation}
                        phase={phaseOf(i, c.period)}
                      />
                      <p className="text-[13px] leading-relaxed text-muted-foreground">
                        {s.gloss}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <Separator className="mt-16 bg-white/[0.06]" />

            <div className="mt-8 flex flex-col gap-5 md:flex-row md:items-baseline md:gap-10">
              <span className="eyebrow shrink-0">Reading the line</span>
              <div className="flex flex-wrap gap-2">
                {GLOSSARY.map((g) => (
                  <Tooltip key={g.term}>
                    <TooltipTrigger className="cursor-help rounded-4xl outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      <Badge
                        variant="outline"
                        className="border-white/12 bg-white/[0.02] px-2.5 font-mono text-[11px] font-normal tracking-[0.06em] text-foreground/75"
                      >
                        {g.term}
                      </Badge>
                    </TooltipTrigger>
                    <TooltipContent className="max-w-[26ch] leading-relaxed">
                      {g.meaning}
                    </TooltipContent>
                  </Tooltip>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* 02 — The coast                                                   */}
        {/* ---------------------------------------------------------------- */}
        <section
          id="coast"
          className="scroll-mt-16 border-t border-white/5 px-5 py-24 md:px-10 md:py-36"
        >
          <div className="mx-auto max-w-6xl">
            <span className="eyebrow">02 — The coast</span>
            <h2 className="mt-5 max-w-[18ch] text-[clamp(1.9rem,4.4vw,3.1rem)] leading-[1.06] font-extralight tracking-[-0.025em] text-balance">
              Twelve lights, blinking now.
            </h2>
            <p className="mt-8 max-w-[62ch] text-[15px] leading-relaxed text-muted-foreground">
              West to east, the order a pilot book would use — from Ar-Men on the
              Chaussée de Sein to Petit Minou at the mouth of Brest. Each strip is
              one full period drawn to scale, with the playhead crossing it in the
              time the real light takes to repeat.
            </p>

            <div className="mt-16 grid gap-4 lg:grid-cols-2">
              {LIGHTS.map((l, i) => {
                const c = parseCharacteristic(l.characteristic);
                const phase = phaseOf(i, c.period);
                return (
                  <Card
                    key={l.id}
                    className="bg-card/50 ring-white/[0.07] transition-colors duration-500 hover:bg-card/80 hover:ring-white/[0.14] [--card-spacing:--spacing(5)]"
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <LightPip
                            notation={l.characteristic}
                            phase={phase}
                            size={11}
                          />
                          <div>
                            <CardTitle className="text-[16px] font-normal tracking-tight">
                              {l.name}
                            </CardTitle>
                            <CardDescription className="mt-1 font-mono text-[10px] tracking-[0.18em] uppercase">
                              {l.place}
                            </CardDescription>
                          </div>
                        </div>
                        <Badge
                          variant="outline"
                          className="border-white/12 bg-white/[0.02] px-2.5 font-mono text-[11px] font-normal tracking-[0.04em] text-foreground/80"
                        >
                          {l.characteristic}
                        </Badge>
                      </div>
                    </CardHeader>

                    <CardContent className="flex flex-col gap-5">
                      <TimingStrip notation={l.characteristic} phase={phase} />

                      <dl className="grid grid-cols-3 gap-3">
                        <div>
                          <dt className="eyebrow">Focal</dt>
                          <dd className="mt-1.5 font-mono text-[15px] font-light tabular-nums">
                            {l.focalHeight}
                            <span className="ml-1 text-[11px] text-muted-foreground">
                              m
                            </span>
                          </dd>
                        </div>
                        <div>
                          <dt className="eyebrow">Range</dt>
                          <dd className="mt-1.5 font-mono text-[15px] font-light tabular-nums">
                            {l.range}
                            <span className="ml-1 text-[11px] text-muted-foreground">
                              nm
                            </span>
                          </dd>
                        </div>
                        <div>
                          <dt className="eyebrow">First lit</dt>
                          <dd className="mt-1.5 font-mono text-[15px] font-light tabular-nums">
                            {l.firstLit}
                          </dd>
                        </div>
                      </dl>

                      <Separator className="bg-white/[0.06]" />

                      <p className="text-[13px] leading-relaxed text-muted-foreground">
                        {l.note}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* Colophon                                                         */}
        {/* ---------------------------------------------------------------- */}
        <footer
          id="colophon"
          className="scroll-mt-16 border-t border-white/5 px-5 py-20 md:px-10 md:py-28"
        >
          <div className="mx-auto max-w-6xl">
            <span className="eyebrow">Colophon</span>
            <p className="mt-6 max-w-[58ch] text-[15px] leading-relaxed text-muted-foreground">
              Every light on this page is animated from its own notation rather
              than a hand-drawn loop — the string{" "}
              <span className="font-mono text-[13px] text-foreground/80">
                Fl(3) W 20s
              </span>{" "}
              is parsed into segments of light and dark, and those segments become
              the animation. Change the string and the rhythm changes with it.
            </p>
            <p className="mt-5 max-w-[58ch] text-[13px] leading-relaxed text-muted-foreground/70">
              Characteristics, focal heights and ranges follow published lists of
              lights. Flash and eclipse durations are set to conventional values,
              since a list gives the period but not the shape inside it. Not for
              navigation — check a current edition before you trust any of this at
              sea.
            </p>

            <Separator className="mt-12 bg-white/[0.06]" />

            <div className="mt-6 flex flex-col gap-3 font-mono text-[9px] tracking-[0.2em] text-muted-foreground/70 uppercase sm:flex-row sm:items-center sm:justify-between">
              <span>Where the lighthouses are</span>
              <span>Iroise Sea · Finistère</span>
              <UtcClock />
            </div>
          </div>
        </footer>
      </main>
    </>
  );
}
