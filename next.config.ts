import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // AVIF halves the first photograph of the home page, which sets its loading time.
  images: { formats: ["image/avif", "image/webp"], qualities: [60, 75] },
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
