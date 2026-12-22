import type { NextConfig } from "next";

/**
 * The site is exported as plain HTML files (`out/`) and hosted for free on
 * Cloudflare (Workers static assets, see wrangler.jsonc). Car data is read from Firestore at build time; the admin app
 * triggers a rebuild (≈1–2 min) after every change. See docs/SETUP_GUIDE.md.
 */
const nextConfig: NextConfig = {
  output: "export",
  poweredByHeader: false,
  experimental: {
    // One styled 404 page for the whole site (needed because each language has its own root layout).
    globalNotFound: true,
  },
};

export default nextConfig;
