import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Settings for running the site on Cloudflare Workers (docs/CLOUDFLARE.md). Every page is built ahead and the whole
// site is rebuilt with each push (the daily catalog import included), so pages are served straight from the built
// files and never re-rendered per request: less work for the Worker, and no paid storage needed.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
