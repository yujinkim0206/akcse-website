import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    qualities: [75, 100],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pub-6f3d439958f74fe7a0e786dc2783fb7e.r2.dev",
      },
    ],
  },
};

export default nextConfig;
