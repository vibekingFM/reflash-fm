import { firmwares } from "@/lib/catalog";
import { allSummaries, hashIp, myRating, rate, ratingsSet, summary } from "@/lib/ratings";
import { clientIp, ensureVoter, readVoter } from "@/lib/voter";

/**
 * Star ratings without an account.
 *
 *   GET  /api/rating?id=<brand/device/slug>   { average, count, mine }
 *   GET  /api/rating?all=1                     { [id]: { average, count } } for lists, cached a minute
 *   POST /api/rating  { id, stars: 1..5 }       saves or changes this browser's rating
 *
 * "sc_voter" is a random id that only says "this browser rated before"; nothing else is stored
 * about the visitor except a salted hash of the internet connection (see src/lib/ratings.ts).
 */
const known = new Set(firmwares.map((f) => f.id));
const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function GET(req: Request) {
  if (!ratingsSet()) return json({ error: "Ratings are not set up yet." }, 503);
  const params = new URL(req.url).searchParams;
  if (params.has("all")) {
    try {
      // The same for everyone: the CDN answers at once and refreshes it in the background after a minute.
      return Response.json(await allSummaries(), { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=86400" } });
    } catch {
      return json({ error: "Ratings are unavailable right now." }, 503);
    }
  }
  const id = params.get("id") ?? "";
  if (!known.has(id)) return json({ error: "Unknown firmware." }, 404);
  const voter = await readVoter();
  try {
    const [s, mine] = await Promise.all([summary(id), voter ? myRating(id, voter) : null]);
    return json({ ...s, mine });
  } catch {
    return json({ error: "Ratings are unavailable right now." }, 503);
  }
}

export async function POST(req: Request) {
  if (!ratingsSet()) return json({ error: "Ratings are not set up yet." }, 503);
  const body = (await req.json().catch(() => null)) as { id?: unknown; stars?: unknown } | null;
  const id = typeof body?.id === "string" ? body.id : "";
  const stars = Number(body?.stars);
  if (!known.has(id)) return json({ error: "Unknown firmware." }, 404);
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) return json({ error: "Stars must be 1 to 5." }, 400);

  const voter = await ensureVoter();
  try {
    const ok = await rate(id, voter, await hashIp(clientIp(req)), stars);
    if (!ok) return json({ error: "Too many ratings for this firmware from your connection." }, 429);
    return json({ ...(await summary(id)), mine: stars });
  } catch {
    return json({ error: "Your rating could not be saved. Try again in a minute." }, 503);
  }
}
