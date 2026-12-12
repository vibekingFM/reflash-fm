import { remotePictures } from "@/lib/catalog";
import { edgeCached } from "@/lib/edgeCache";

const MAX_SIZE = 8_000_000;

/**
 * A catalog picture from another site (mostly the makers' GitHub repositories), passed through our server so that
 * opening a page does not send the visitor's IP address there (see /privacy). Only URLs that are in the catalog are
 * served, never an arbitrary one, and the CDN keeps each picture for a week.
 */
export function GET(req: Request) {
  return edgeCached(req, () => fetchPicture(req));
}

async function fetchPicture(req: Request) {
  const url = new URL(req.url).searchParams.get("u") ?? "";
  if (!remotePictures.has(url)) return new Response("Not found", { status: 404 });
  const upstream = await fetch(url, { headers: { "User-Agent": "synthcoders-images/1.0" }, redirect: "follow" }).catch(() => null);
  const type = upstream?.headers.get("content-type") ?? "";
  if (!upstream?.ok || !type.startsWith("image/")) return new Response("Not found", { status: 404 });
  const body = await upstream.arrayBuffer();
  if (body.byteLength > MAX_SIZE) return new Response("Too large", { status: 502 });
  return new Response(body, {
    headers: {
      "Content-Type": type,
      "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000",
    },
  });
}
