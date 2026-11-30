import type { NextConfig } from "next";

const config: NextConfig = {
  experimental: { cpus: 1 },
  async rewrites() {
    return [{ source: "/api/:path*", destination: "http://127.0.0.1:8765/api/:path*" }];
  },
};

export default config;
