import type { Metadata } from "next";
import { LightKeyframes } from "@/components/light-keyframes";
import { VersionNav } from "@/components/version-nav";
import { Voyage } from "@/components/versions/voyage";

export const metadata: Metadata = { title: "The Voyage — Where the Lighthouses Are" };

export default function Page() {
  return (
    <>
      <LightKeyframes />
      <VersionNav current={5} />
      <Voyage />
    </>
  );
}
