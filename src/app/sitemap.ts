import type { MetadataRoute } from "next";
import { articleHref, articles } from "@/lib/articles";
import { SITE_URL, allDevices, brands, deviceHref, firmwareHref, firmwares, generatedAt, playable, playerHref } from "@/lib/catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const at = generatedAt;
  return [
    { url: SITE_URL, lastModified: at, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/devices`, lastModified: at, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/new`, lastModified: at, changeFrequency: "daily", priority: 0.7 },
    { url: `${SITE_URL}/play`, lastModified: at, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/guides`, lastModified: articles[0]?.date ?? at, changeFrequency: "weekly", priority: 0.8 },
    ...articles.map((a) => ({ url: `${SITE_URL}${articleHref(a)}`, lastModified: a.updated ?? a.date, priority: 0.7 })),
    { url: `${SITE_URL}/submit`, priority: 0.4 },
    { url: `${SITE_URL}/build`, priority: 0.6 },
    { url: `${SITE_URL}/build/bases`, priority: 0.4 },
    { url: `${SITE_URL}/play/open`, priority: 0.3 },
    { url: `${SITE_URL}/about`, priority: 0.3 },
    { url: `${SITE_URL}/imprint`, priority: 0.1 },
    { url: `${SITE_URL}/privacy`, priority: 0.1 },
    ...brands.map((b) => ({ url: `${SITE_URL}/${b.slug}`, lastModified: at, priority: 0.7 })),
    ...allDevices().map(({ brand, device }) => ({
      url: `${SITE_URL}${deviceHref(brand.slug, device.slug)}`,
      lastModified: at,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
    ...firmwares.map((f) => ({
      url: `${SITE_URL}${firmwareHref(f)}`,
      lastModified: f.github?.pushedAt ?? at,
      priority: f.kind === "firmware" ? 0.6 : 0.4,
    })),
    ...playable().map((f) => ({ url: `${SITE_URL}${playerHref(f)}`, lastModified: f.github?.pushedAt ?? at, priority: 0.5 })),
  ];
}
