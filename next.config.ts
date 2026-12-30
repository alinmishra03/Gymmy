import type { NextConfig } from "next";

const ADMIN_PORTAL_URL = process.env.NEXT_PUBLIC_ADMIN_URL || "https://gymmy-backend.vercel.app/admin";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  async redirects() {
    return [
      {
        source: "/admin",
        destination: ADMIN_PORTAL_URL,
        permanent: false,
      },
      {
        source: "/admin/:path*",
        destination: `${ADMIN_PORTAL_URL}/:path*`,
        permanent: false,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
