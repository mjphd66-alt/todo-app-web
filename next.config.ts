import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Enable Turbopack with empty config (next-pwa doesn't work with Turbopack yet)
  turbopack: {},
};

export default nextConfig;