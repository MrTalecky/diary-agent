import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["better-sqlite3"],
  distDir: ".next",
  output: "standalone",
};

export default nextConfig;
