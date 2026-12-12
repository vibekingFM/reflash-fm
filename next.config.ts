import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  /* config options here */
  // cacheComponents and partialPrefetching are off: OpenNext on Cloudflare does not support them yet (requests hung).
  // The site uses no "use cache" or other parts of them. See docs/CLOUDFLARE.md.
  env: {
    // The git branch this build comes from, so /admin saves to it (src/lib/admin.ts). Cloudflare Workers Builds
    // sets WORKERS_CI_BRANCH, Vercel VERCEL_GIT_COMMIT_REF.
    GIT_BRANCH: process.env.WORKERS_CI_BRANCH || process.env.VERCEL_GIT_COMMIT_REF || "",
  },
};

export default nextConfig;

// In `next dev`, gives the app Cloudflare's bindings (the ratings database DB, as a local copy in .wrangler).
if (process.env.NODE_ENV === "development") void initOpenNextCloudflareForDev();
