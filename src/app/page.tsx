import type { Metadata } from "next";
import { LightKeyframes } from "@/components/light-keyframes";
import { OpticView } from "@/components/optic/optic-view";

const title = "Coastlight — Where India’s Lighthouses Are";
const description =
  "Ever wondered where India’s lighthouses are? Fifteen working lights from Gujarat to Bengal, each blinking a rhythm that is its name at sea.";

/** The preview image itself comes from opengraph-image.tsx beside the layout. */
export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Coastlight",
    locale: "en_IN",
    title,
    description,
  },
  twitter: { card: "summary_large_image", title, description },
};

export default function Page() {
  return (
    <>
      <LightKeyframes />
      <OpticView />
    </>
  );
}
