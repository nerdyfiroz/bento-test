import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Static export: this app is fully static (one client page, no API routes,
  // no ISR, no next/image). Exporting to out/ lets Cloudflare Pages serve it
  // as plain static files — no OpenNext / workerd / wrangler worker needed.
  // That avoids the OpenNext build failure seen on 2026-11-30:
  // workerd SQLite SQLITE_BUSY / Miniflare ERR_RUNTIME_FAILURE.
  output: "export",
};

export default nextConfig;
