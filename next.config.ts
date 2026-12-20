import type { NextConfig } from "next";

const allowedOrigin = process.env.ALLOWED_ORIGIN || "http://localhost:3000";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: "/api/:path*",
        headers: [
          { key: "Access-Control-Allow-Credentials", value: "true" },
          { key: "Access-Control-Allow-Origin", value: allowedOrigin },
          { key: "Access-Control-Allow-Methods", value: "GET,OPTIONS,POST" },
          {
            key: "Access-Control-Allow-Headers",
            value:
              "Authorization, X-API-Key, X-CSRF-Token, X-Requested-With, Accept, Content-Type",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
