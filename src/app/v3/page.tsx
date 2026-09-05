import type { Metadata } from "next";
import { LightKeyframes } from "@/components/light-keyframes";
import { VersionNav } from "@/components/version-nav";
import { Radar } from "@/components/versions/radar";

export const metadata: Metadata = { title: "The Radar — Where the Lighthouses Are" };

export default function Page() {
  return (
    <>
      <LightKeyframes />
      <VersionNav current={3} />
      <Radar />
    </>
  );
}
