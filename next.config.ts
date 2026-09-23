import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /** A WASM WOFF2 decoder, used only while the link-preview image is built. */
  serverExternalPackages: ["wawoff2"],
  /**
   * The site used to live at /optic while it was one direction among several.
   * It is the site now, so it sits at the root — and the old path keeps
   * working, because links that have been shared should not stop resolving
   * just because the thing they point at was promoted.
   */
  async redirects() {
    return [{ source: "/optic", destination: "/", permanent: true }];
  },
};

export default nextConfig;
