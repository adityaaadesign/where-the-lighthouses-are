import type { Metadata } from "next";
import { LightKeyframes } from "@/components/light-keyframes";
import { VersionNav } from "@/components/version-nav";
import { ChartTable } from "@/components/versions/chart-table";

export const metadata: Metadata = { title: "The Chart Table — Where the Lighthouses Are" };

export default function Page() {
  return (
    <>
      <LightKeyframes />
      <VersionNav current={2} />
      <ChartTable />
    </>
  );
}
