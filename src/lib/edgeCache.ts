// Keeps a response in Cloudflare's cache for the URL it answers (docs/CLOUDFLARE.md). A Worker's answers are not
// cached on their own the way Vercel cached them, so the picture proxies use this to fetch each picture from the
// maker only once a week. Where there is no Cloudflare cache (next dev, the workers.dev address), it just answers.

type EdgeCaches = { default: Cache };

export async function edgeCached(req: Request, make: () => Promise<Response>): Promise<Response> {
  const cache = typeof caches === "undefined" ? undefined : (caches as unknown as Partial<EdgeCaches>).default;
  if (!cache || req.method !== "GET") return make();
  const hit = await cache.match(req).catch(() => undefined);
  if (hit) return hit;
  const res = await make();
  if (res.ok) await cache.put(req, res.clone()).catch(() => undefined);
  return res;
}
