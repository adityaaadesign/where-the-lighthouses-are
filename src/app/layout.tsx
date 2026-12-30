import type { Metadata, Viewport } from "next";
import dynamic from "next/dynamic";
import { Archivo, Bricolage_Grotesque, Inter, Plus_Jakarta_Sans } from "next/font/google";
import localFont from "next/font/local";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { LampCursorWhenIdle } from "@/components/motion/lamp-cursor-loader";
import { Ground } from "@/components/motion/ground";
import { UiSounds } from "@/components/audio/audio-provider";
import { ScrollSounds } from "@/components/audio/scroll-sounds";
import { RouteSounds } from "@/components/audio/route-sounds";
import "./globals.css";

/**
 * Six faces, each with one job, chosen by eye in the development type lab
 * against the live page rather than from a list of names.
 *
 *   display   Bricolage Grotesque  h1–h3, at 350
 *   wordmark  Clash Display        "Coast", at 500
 *   light     Plus Jakarta Sans    "light", 300 italic
 *   sub       Gambetta             the hero line, 400 italic
 *   sans      Archivo              everything you read
 *   mono      Inter                labels and figures, at 400, never under 11px
 *
 * All self-hosted: the Google faces are downloaded at build time by next/font,
 * and the two Fontshare faces (Indian Type Foundry) are fetched as woff2 by
 * scripts/get-fonts.mjs, because their licence does not allow committing them.
 * Each is the single weight and style it is used at.
 *
 * Only what the first screen draws is preloaded: the wordmark's two faces,
 * the hero line, and Inter for the labels over it. Bricolage (headings) first
 * appears below the hero. Archivo is the body face, and the hero's nav and
 * button are set in it, so it is fetched as soon as they are laid out — just
 * not ahead of the four faces that make the first screen, and its fallback is
 * metric-matched by next/font so the swap does not move anything. Everything
 * is Latin only; the other subsets are declared but never fetched.
 */
const display = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const sans = Archivo({
  variable: "--font-sans",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
  preload: false,
});

/** One static cut: labels are 400 and nothing else is set in Inter. */
const mono = Inter({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const light = Plus_Jakarta_Sans({
  variable: "--font-light",
  subsets: ["latin"],
  weight: "300",
  style: "italic",
  display: "swap",
});

const wordmark = localFont({
  src: [{ path: "./fonts/clash-display-500.woff2", weight: "500", style: "normal" }],
  variable: "--font-wordmark",
  display: "swap",
});

const sub = localFont({
  src: [{ path: "./fonts/gambetta-400-italic.woff2", weight: "400", style: "italic" }],
  variable: "--font-sub",
  display: "swap",
});

export const metadata: Metadata = {
  // Where link previews resolve their image and page URLs against.
  metadataBase: new URL("https://where-the-lighthouses-are.vercel.app"),
  title: "Coastlight — Where India’s Lighthouses Are",
  description:
    "Fifteen working lighthouses of the Indian coast, each blinking the exact character that tells it apart in the dark — in real time.",
};

/**
 * The browser chrome takes the page's ground (--background, --ink-900) rather
 * than a white bar over a night sea, and native controls render dark.
 */
export const viewport: Viewport = {
  themeColor: "#070d16",
  colorScheme: "dark",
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
      className={`dark ${sans.variable} ${display.variable} ${mono.variable} ${light.variable} ${wordmark.variable} ${sub.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {/* First thing the keyboard meets: past the hero and its nav, straight
            to the coast. Off-screen until it has focus. */}
        <a
          href="#coast"
          className="skip-link glass pill font-mono text-[length:var(--text-fine)] tracking-[0.18em] uppercase"
        >
          Skip to content
        </a>
        <Ground />
        <SmoothScroll />
        <LampCursorWhenIdle />
        {/* One audio system, wired once: presses and hovers, the scroll, and
            arriving on a new page. Nothing is heard until it is asked for. */}
        <UiSounds />
        <ScrollSounds />
        <RouteSounds />
        {children}
        <DevTools />
      </body>
    </html>
  );
}
