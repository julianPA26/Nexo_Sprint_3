import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve(process.cwd(), "../.."),
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "frontend-ucaldas-yanethm.fly.dev",
        pathname: "/imagenes/nexo/**",
        search: "",
      },
    ],
  },
};

export default nextConfig;
