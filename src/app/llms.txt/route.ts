import { articleHref, articles } from "@/lib/articles";
import { SITE_NAME, SITE_URL, brands, deviceHref, deviceTitle, deviceTotal, firmwareOnly, generatedAt, playable, source } from "@/lib/catalog";

export function GET() {
  const lines = [
    `# ${SITE_NAME}`,
    "",
    `> Directory of custom, open source and vibe-coded firmware for synthesizers, samplers, grooveboxes and other music gear. ${firmwareOnly.length} firmwares for ${deviceTotal} devices from ${brands.length} brands. Updated ${generatedAt.slice(0, 10)}.`,
    "",
    "Each device page lists its firmwares with category, status, license, GitHub stars and last update. Each firmware page links to its source. synthcoders.com links to firmware and does not host it.",
    "",
    `${playable().length} M-VAVE FM-1 and SMK-37 firmwares can be played in the browser before flashing: ${SITE_URL}/play (the real package running in an emulator), and installed from the browser over USB-MIDI, with the maker's own installer where there is one.`,
    "",
    "## Data",
    "",
    `- [Full catalog as JSON](${SITE_URL}/api/catalog): every device and firmware with structured fields`,
    `- [Sitemap](${SITE_URL}/sitemap.xml)`,
    `- [Catalog source: ${source.name}](${source.url}) (${source.license})`,
    "",
    "## Guides",
    "",
    ...articles.map((a) => `- [${a.title}](${SITE_URL}${articleHref(a)}): ${a.summary}`),
    "",
    "## Devices",
    "",
    ...brands.flatMap((b) =>
      b.devices.map((d) => `- [${deviceTitle(b, d)} custom firmware](${SITE_URL}${deviceHref(b.slug, d.slug)}): ${d.firmwareCount} firmwares, ${d.count - d.firmwareCount} tools`),
    ),
    "",
    "## Optional",
    "",
    `- [How to submit firmware](${SITE_URL}/submit)`,
    `- [Safety and takedown](${SITE_URL}/about)`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
