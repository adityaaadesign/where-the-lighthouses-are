import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { IBM_Plex_Mono } from "next/font/google";
import localFont from "next/font/local";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { LampCursor } from "@/components/motion/lamp-cursor";
import { Ground } from "@/components/motion/ground";
import { UiSounds } from "@/components/audio/audio-provider";
import { ScrollSounds } from "@/components/audio/scroll-sounds";
import { RouteSounds } from "@/components/audio/route-sounds";
import "./globals.css";

/**
 * Cabinet Grotesk and Switzer, both from the Indian Type Foundry.
 *
 * A site about the Indian coast set in Indian type is an argument rather than a
 * decoration, which is more than could be said for what was here before:
 * Archivo and Instrument Serif are the faces every generated site arrives
 * wearing. Self-hosted as variable woff2 — 116 KB for all three — so nothing is
 * fetched from a third party and there is no flash of the wrong face.
 *
 * Cabinet Grotesk ships no italic. That is why the wordmark's second half is
 * Switzer: the roman-into-italic break is the shape of the mark, and keeping it
 * mattered more than setting both halves in one family.
 */
const display = localFont({
  src: [{ path: "./fonts/cabinet-grotesk.woff2", weight: "100 900", style: "normal" }],
  variable: "--font-display",
  display: "swap",
});

const sans = localFont({
  src: [
    { path: "./fonts/switzer.woff2", weight: "100 900", style: "normal" },
    { path: "./fonts/switzer-italic.woff2", weight: "100 900", style: "italic" },
  ],
  variable: "--font-sans",
  display: "swap",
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
      className={`dark ${sans.variable} ${display.variable} ${mono.variable} h-full antialiased`}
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
