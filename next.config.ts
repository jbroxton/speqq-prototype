import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    // Force Next.js to treat this project directory as the workspace root.
    root: process.cwd(),
  },
};

export default nextConfig;
