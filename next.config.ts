import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Hide the idle dev indicator. Compile errors, runtime errors and Insights still appear.
  devIndicators: false,
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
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
