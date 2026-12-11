import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PGlite (banco local de desenvolvimento) traz arquivos WASM que não podem ser empacotados.
  serverExternalPackages: ["@electric-sql/pglite"],
  images: {
    formats: ["image/avif", "image/webp"],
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
