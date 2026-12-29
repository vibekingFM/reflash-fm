import { firmwares, toCard, type FirmwareCard } from "@/lib/catalog";

// The header search's list (HeaderSearch), fetched when someone starts typing instead of riding along in every page.
// Built once per deploy, like the pages.
export const dynamic = "force-static";

export type SearchEntry = Pick<FirmwareCard, "id" | "name" | "description" | "category" | "deviceLabel" | "owner" | "stars" | "image" | "display" | "logo" | "kind">;

export function GET() {
  const list: SearchEntry[] = firmwares.map((f) => {
    const { id, name, description, category, deviceLabel, owner, stars, image, display, logo, kind } = toCard(f);
    return { id, name, description, category, deviceLabel, owner, stars, image, display, logo, kind };
  });
  return Response.json(list, { headers: { "Cache-Control": "public, max-age=3600" } });
}
