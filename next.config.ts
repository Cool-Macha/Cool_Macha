import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PGlite (local dev database) ships WebAssembly; keep it out of the bundle.
  serverExternalPackages: ["@electric-sql/pglite"],
  images: { unoptimized: true },
};

export default nextConfig;
