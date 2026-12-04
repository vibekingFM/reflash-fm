import { OFFICIAL_PACKAGES, firmwares } from "@/lib/catalog";

const MAX_SIZE = 4_000_000;

/**
 * Hands the browser installer a firmware package. GitHub release downloads cannot be fetched
 * from a web page (no CORS), so we pass them through. Only URLs from the catalog are served,
 * never one from the request, and the browser checks the SHA-256 before it writes anything.
 *
 *   /api/package/<brand>/<device>/<slug>     a firmware's package
 *   /api/package/official/<brand>/<device>   the vendor's firmware
 */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string[] }> }) {
  const { id } = await ctx.params;
  const pkg =
    id[0] === "official" ? OFFICIAL_PACKAGES[id.slice(1).join("/")] : firmwares.find((f) => f.id === id.join("/"))?.install;
  if (!pkg) return new Response("No package for this firmware.", { status: 404 });

  const upstream = await fetch(pkg.url, {
    headers: { "User-Agent": "synthcoders-installer/0.1 (prototype)" },
    redirect: "follow",
  }).catch(() => null);
  if (!upstream?.ok) return new Response("The package could not be fetched from its source.", { status: 502 });
  const body = new Uint8Array(await upstream.arrayBuffer());
  if (body.length > MAX_SIZE) return new Response("Package too large.", { status: 502 });

  return new Response(body, {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename="${pkg.file.replace(/[^\w.-]/g, "_")}"`,
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
      "X-Package-SHA256": pkg.sha256,
      // The web player's emulator runs on another origin and fetches the package from here.
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Expose-Headers": "X-Package-SHA256",
    },
  });
}
