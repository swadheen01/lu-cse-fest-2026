import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Cloudflare Workers: serve images as-is (no paid image-resizing binding needed)
  images: { unoptimized: true },
  async redirects() {
    return [
      // "Outdoor Games" was renamed to "Festival Arena"
      { source: "/events/outdoor-games", destination: "/events/festival-arena", permanent: false },
      // Removed pages (volunteer hub, team-ID dashboard) — send old links home
      { source: "/volunteer", destination: "/", permanent: false },
      { source: "/dashboard", destination: "/", permanent: false },
    ];
  },
};

export default nextConfig;
