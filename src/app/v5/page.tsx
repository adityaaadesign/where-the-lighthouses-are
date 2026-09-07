import type { Metadata } from "next";
import { LightKeyframes } from "@/components/light-keyframes";
import { Voyage } from "@/components/versions/voyage";

export const metadata: Metadata = { title: "The Voyage — Where the Lighthouses Are" };

export default function Page() {
  return (
    <>
      <LightKeyframes />
      <Voyage />
    </>
  );
}
