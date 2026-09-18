import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { Archivo, IBM_Plex_Mono, Instrument_Serif } from "next/font/google";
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

/**
 * Resolved at build time: in production this folds to a component that renders
 * nothing, and the import behind it becomes unreachable and is dropped.
 */
const DevTools =
  process.env.NODE_ENV === "development"
    ? dynamic(() => import("@/components/dev-tools"))
    : () => null;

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
        <DevTools />
      </body>
    </html>
  );
}
