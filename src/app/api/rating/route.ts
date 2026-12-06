import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { firmwares } from "@/lib/catalog";
import { allSummaries, hashIp, myRating, rate, ratingsSet, summary } from "@/lib/ratings";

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
const COOKIE = "sc_voter";
const YEAR = 60 * 60 * 24 * 365;
const known = new Set(firmwares.map((f) => f.id));
const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function GET(req: Request) {
  if (!ratingsSet()) return json({ error: "Ratings are not set up yet." }, 503);
  const params = new URL(req.url).searchParams;
  if (params.has("all")) {
    try {
      // The same for everyone, so the CDN may keep it for a minute.
      return Response.json(await allSummaries(), { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
    } catch {
      return json({ error: "Ratings are unavailable right now." }, 503);
    }
  }
  const id = params.get("id") ?? "";
  if (!known.has(id)) return json({ error: "Unknown firmware." }, 404);
  const voter = (await cookies()).get(COOKIE)?.value;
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

  const jar = await cookies();
  let voter = jar.get(COOKIE)?.value ?? "";
  if (!/^[0-9a-f-]{36}$/.test(voter)) {
    voter = randomUUID();
    jar.set(COOKIE, voter, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: YEAR });
  }
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
  try {
    const ok = await rate(id, voter, hashIp(ip), stars);
    if (!ok) return json({ error: "Too many ratings for this firmware from your connection." }, 429);
    return json({ ...(await summary(id)), mine: stars });
  } catch {
    return json({ error: "Your rating could not be saved. Try again in a minute." }, 503);
  }
}
