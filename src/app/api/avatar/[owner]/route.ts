// A maker's GitHub picture, passed through our server so that opening a page does not send the visitor's IP
// address to GitHub (see /privacy). Only plain GitHub user names, cached for a week on the CDN.
import { edgeCached } from "@/lib/edgeCache";

const NAME = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;

export function GET(req: Request, ctx: { params: Promise<{ owner: string }> }) {
  return edgeCached(req, () => fetchAvatar(ctx));
}

async function fetchAvatar(ctx: { params: Promise<{ owner: string }> }) {
  const { owner } = await ctx.params;
  if (!NAME.test(owner)) return new Response("Not found", { status: 404 });
  const upstream = await fetch(`https://github.com/${owner}.png?size=64`, {
    headers: { "User-Agent": "synthcoders-avatar/1.0" },
    redirect: "follow",
  }).catch(() => null);
  const type = upstream?.headers.get("content-type") ?? "";
  if (!upstream?.ok || !type.startsWith("image/")) return new Response("Not found", { status: 404 });
  return new Response(await upstream.arrayBuffer(), {
    headers: {
      "Content-Type": type,
      "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000",
    },
  });
}
