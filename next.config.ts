import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Auth (Supabase cookies + JWT time checks) fights Cache Components prerender.
  // Keep classic dynamic rendering for the MVP app shell.
  cacheComponents: false,
  partialPrefetching: false,
  reactCompiler: true,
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
