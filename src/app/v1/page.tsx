import type { Metadata } from "next";
import { LightKeyframes } from "@/components/light-keyframes";
import { VersionNav } from "@/components/version-nav";
import { Beacon } from "@/components/versions/beacon";

export const metadata: Metadata = { title: "The Beacon — Where the Lighthouses Are" };

export default function Page() {
  return (
    <>
      <LightKeyframes />
      <VersionNav current={1} />
      <Beacon />
    </>
  );
}
