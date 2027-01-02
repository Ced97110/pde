import type { NextConfig } from "next";

// A returning visitor keeps the pictures for a month instead of asking for them again. The price: a file changed under
// the same name would stay old that long on their screen. To change a picture, give the new one a new name.
const MONTH = 60 * 60 * 24 * 30;

const nextConfig: NextConfig = {
  // AVIF halves the first photograph of the home page, which sets its loading time.
  images: { formats: ["image/avif", "image/webp"], qualities: [60, 75], minimumCacheTTL: MONTH },
  headers: async () => [
    {
      source: "/:folder(map|images|brand)/:path*",
      headers: [{ key: "Cache-Control", value: `public, max-age=${MONTH}` }],
    },
  ],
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
