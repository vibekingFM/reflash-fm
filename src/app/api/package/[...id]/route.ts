import { OFFICIAL_PACKAGES, firmwares } from "@/lib/catalog";

const MAX_SIZE = 4_000_000;
// The web player's emulator runs on another origin: errors need these too, or it sees only "Failed to fetch".
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Expose-Headers": "X-Package-SHA256" };
const fail = (text: string, status: number) => new Response(text, { status, headers: CORS });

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
  if (!pkg) return fail("No package for this firmware.", 404);

  // One retry: GitHub sometimes drops a request.
  const get = () =>
    fetch(pkg.url, { headers: { "User-Agent": "synthcoders-installer/0.1 (prototype)" }, redirect: "follow" }).catch(() => null);
  let upstream = await get();
  if (!upstream?.ok) upstream = await get();
  if (!upstream?.ok) return fail("The package could not be fetched from its source.", 502);
  const body = new Uint8Array(await upstream.arrayBuffer());
  if (body.length > MAX_SIZE) return fail("Package too large.", 502);

  return new Response(body, {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename="${pkg.file.replace(/[^\w.-]/g, "_")}"`,
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
      "X-Package-SHA256": pkg.sha256,
      ...CORS,
    },
  });
}
