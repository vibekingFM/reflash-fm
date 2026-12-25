import type { Remix } from "@/lib/buildPrompt";
import { deviceTitle, firmwares, getDevice, playerHref } from "@/lib/catalog";

export const dynamic = "force-static";

/** Every firmware with a repository, for the build flow's "start from a firmware": fetched only when someone needs it. */
export function GET() {
  const list: Remix[] = firmwares
    .filter((f) => f.kind === "firmware" && f.github)
    // what can be played first comes first, then the most starred
    .sort((a, b) => Number(!!playerHref(b)) - Number(!!playerHref(a)) || (b.github!.stars ?? 0) - (a.github!.stars ?? 0))
    .map((f) => {
      const d = getDevice(f.brand, f.device);
      return {
        id: f.id,
        name: f.name,
        owner: f.github!.owner,
        repo: `https://github.com/${f.github!.owner}/${f.github!.repo}`,
        licence: f.github!.license && f.github!.license !== "NOASSERTION" ? f.github!.license : null,
        device: d ? deviceTitle(d.brand, d.device) : "synth",
        stars: f.github!.stars ?? 0,
        image: f.image?.src ?? null,
        player: playerHref(f),
      };
    });
  return Response.json(list);
}
