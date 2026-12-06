import { firmwares } from "@/lib/catalog";
import { allLikes, likeCount, likesSet, myLikes, setLike } from "@/lib/likes";
import { hashIp } from "@/lib/ratings";
import { clientIp, ensureVoter, readVoter } from "@/lib/voter";

/**
 * Likes (the heart in the lists) without an account.
 *
 *   GET  /api/like?all=1            { [id]: count } for lists, cached a minute
 *   GET  /api/like                  { mine: [id, ...] } the firmwares this browser likes
 *   POST /api/like { id, liked }    likes or unlikes, answers { count, liked }
 *
 * The browser is known by the same "sc_voter" cookie as the star ratings (src/lib/voter.ts).
 */
const known = new Set(firmwares.map((f) => f.id));
const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function GET(req: Request) {
  if (!likesSet()) return json({ error: "Likes are not set up yet." }, 503);
  try {
    if (new URL(req.url).searchParams.has("all")) {
      // The same for everyone: the CDN answers at once and refreshes it in the background after a minute.
      return Response.json(await allLikes(), { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=86400" } });
    }
    const voter = await readVoter();
    return json({ mine: voter ? await myLikes(voter) : [] });
  } catch {
    return json({ error: "Likes are unavailable right now." }, 503);
  }
}

export async function POST(req: Request) {
  if (!likesSet()) return json({ error: "Likes are not set up yet." }, 503);
  const body = (await req.json().catch(() => null)) as { id?: unknown; liked?: unknown } | null;
  const id = typeof body?.id === "string" ? body.id : "";
  if (!known.has(id)) return json({ error: "Unknown firmware." }, 404);
  if (typeof body?.liked !== "boolean") return json({ error: "liked must be true or false." }, 400);
  const voter = await ensureVoter();
  try {
    const ok = await setLike(id, voter, hashIp(clientIp(req)), body.liked);
    if (!ok) return json({ error: "Too many likes for this firmware from your connection." }, 429);
    return json({ count: await likeCount(id), liked: body.liked });
  } catch {
    return json({ error: "Your like could not be saved. Try again in a minute." }, 503);
  }
}
