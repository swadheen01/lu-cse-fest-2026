import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Cloudflare Workers: serve images as-is (no paid image-resizing binding needed)
  images: { unoptimized: true },
  async redirects() {
    return [
      // Segments removed in Dec 2026 (not in the official segment list) — send old links to the catalog
      ...["pubg-mobile", "fifa-open-challenge", "festival-arena", "outdoor-games"].flatMap((slug) => [
        { source: `/events/${slug}`, destination: "/events", permanent: false },
        { source: `/register/${slug}`, destination: "/register", permanent: false },
      ]),
      // Removed pages (volunteer hub, team-ID dashboard) — send old links home
      { source: "/volunteer", destination: "/", permanent: false },
      { source: "/dashboard", destination: "/", permanent: false },
    ];
  },
};

export default nextConfig;
