import { SITE_URL, brands, firmwares, generatedAt, source } from "@/lib/catalog";

/** Open data endpoint: the whole catalog for tools, agents and AI assistants. */
export function GET() {
  const body = {
    generatedAt,
    source,
    license: "Catalog data CC0-1.0. Firmware licenses vary; see each entry.",
    brands: brands.map((b) => ({
      slug: b.slug,
      name: b.name,
      devices: b.devices.map((d) => ({ slug: d.slug, name: d.name, url: `${SITE_URL}/${b.slug}/${d.slug}`, firmwareCount: d.firmwareCount, toolCount: d.count - d.firmwareCount })),
    })),
    firmwares: firmwares.map((f) => ({ ...f, page: `${SITE_URL}/${f.id}` })),
  };
  return Response.json(body, { headers: { "Access-Control-Allow-Origin": "*" } });
}
