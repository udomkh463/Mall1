import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  devIndicators: false,
  allowedDevOrigins: [
    "**.run.app",
    "**.a.run.app",
    "**.googleusercontent.com",
    "**.usercontent.goog",
    "**.web.app",
    "localhost",
    "127.0.0.1",
    "0.0.0.0",
  ],
  images: {
    unoptimized: true,
  },
  serverExternalPackages: ["node:sqlite"],
};

export default nextConfig;
