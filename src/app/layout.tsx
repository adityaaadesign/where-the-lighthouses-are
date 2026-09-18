import type { Metadata } from "next";
import { Archivo, IBM_Plex_Mono, Instrument_Serif } from "next/font/google";
import { Agentation } from "agentation";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { LampCursor } from "@/components/motion/lamp-cursor";
import { Ground } from "@/components/motion/ground";
import { UiSounds } from "@/components/audio/audio-provider";
import { ScrollSounds } from "@/components/audio/scroll-sounds";
import { RouteSounds } from "@/components/audio/route-sounds";
import "./globals.css";

const sans = Archivo({
  variable: "--font-sans",
  subsets: ["latin"],
});

const serif = Instrument_Serif({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const mono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

export const metadata: Metadata = {
  title: "Coastlight — Where India’s Lighthouses Are",
  description:
    "Fifteen working lighthouses of the Indian coast, each blinking the exact character that tells it apart in the dark — in real time.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`dark ${sans.variable} ${serif.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Ground />
        <SmoothScroll />
        <LampCursor />
        {/* One audio system, wired once: presses and hovers, the scroll, and
            arriving on a new page. Nothing is heard until it is asked for. */}
        <UiSounds />
        <ScrollSounds />
        <RouteSounds />
        <TooltipProvider delay={120}>{children}</TooltipProvider>
        {/* Dev-only annotation toolbar; tree-shaken out of production. */}
        {process.env.NODE_ENV === "development" && <Agentation />}
      </body>
    </html>
  );
}
