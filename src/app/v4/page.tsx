import type { Metadata } from "next";
import { LightKeyframes } from "@/components/light-keyframes";
import { VersionNav } from "@/components/version-nav";
import { KeepersDesk } from "@/components/versions/keepers-desk";

export const metadata: Metadata = { title: "The Keeper's Desk — Where the Lighthouses Are" };

export default function Page() {
  return (
    <>
      <LightKeyframes />
      <VersionNav current={4} />
      <KeepersDesk />
    </>
  );
}
