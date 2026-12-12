import { firmwares, toCard } from "@/lib/catalog";

// The search box's list (GlobalSearch), fetched when someone starts typing instead of riding along in every page.
// Built once per deploy, like the pages.
export const dynamic = "force-static";

export type SearchEntry = { id: string; name: string; description: string; category: string; deviceLabel: string; stars: number | null };

export function GET() {
  const list: SearchEntry[] = firmwares.map((f) => {
    const c = toCard(f);
    return { id: c.id, name: c.name, description: c.description, category: c.category, deviceLabel: c.deviceLabel, stars: c.stars ?? null };
  });
  return Response.json(list, { headers: { "Cache-Control": "public, max-age=3600" } });
}
