import type { Metadata } from "next";
import { Archivo, IBM_Plex_Mono, Instrument_Serif } from "next/font/google";
import { Agentation } from "agentation";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SoundProvider } from "@/components/sound-provider";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { LampCursor } from "@/components/motion/lamp-cursor";
import { UiSounds } from "@/components/audio/audio-provider";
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
        <SmoothScroll />
        <LampCursor />
        <UiSounds />
        <SoundProvider>
          <TooltipProvider delay={120}>{children}</TooltipProvider>
        </SoundProvider>
        {/* Dev-only annotation toolbar; tree-shaken out of production. */}
        {process.env.NODE_ENV === "development" && <Agentation />}
      </body>
    </html>
  );
}
