import type { Metadata } from "next";
import { LightKeyframes } from "@/components/light-keyframes";
import { VersionNav } from "@/components/version-nav";
import { Ledger } from "@/components/versions/ledger";

export const metadata: Metadata = { title: "The Ledger — Where the Lighthouses Are" };

export default function Page() {
  return (
    <>
      <LightKeyframes />
      <VersionNav current={6} />
      <Ledger />
    </>
  );
}
