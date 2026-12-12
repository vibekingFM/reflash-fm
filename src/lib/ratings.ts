// Server only: visitors' star ratings, kept in Postgres at Neon (the owner sets DATABASE_URL as a secret
// with the host, Cloudflare; see docs/CLOUDFLARE.md). No account: a random id in a cookie marks the browser, so one
// browser has one rating per firmware and can change it. Against mass voting, at most MAX_PER_IP
// browsers behind one internet connection count per firmware; the address is stored only as a
// salted hash that can't be turned back into it.
import { neon } from "@neondatabase/serverless";
import { createHash } from "node:crypto";

const URL = process.env.DATABASE_URL ?? process.env.POSTGRES_URL ?? "";
const MAX_PER_IP = 3;

export const ratingsSet = () => Boolean(URL);

const sql = URL ? neon(URL) : null;
let ready: Promise<unknown> | null = null;

/** Creates the table on first use, so connecting the database is all the setup there is. */
function db() {
  if (!sql) throw new Error("DATABASE_URL is not set");
  ready ??= sql`
    CREATE TABLE IF NOT EXISTS ratings (
      firmware_id text NOT NULL,
      voter text NOT NULL,
      ip_hash text NOT NULL,
      stars smallint NOT NULL CHECK (stars BETWEEN 1 AND 5),
      updated_at timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (firmware_id, voter)
    )`.catch((err) => {
    ready = null;
    throw err;
  });
  return ready.then(() => sql);
}

export function hashIp(ip: string) {
  const salt = process.env.RATING_SALT ?? URL;
  return createHash("sha256").update(`${salt}|${ip}`).digest("hex").slice(0, 32);
}

export type Summary = { average: number; count: number };

export async function summary(id: string): Promise<Summary> {
  const q = await db();
  const rows = (await q`SELECT avg(stars)::float AS average, count(*)::int AS count FROM ratings WHERE firmware_id = ${id}`) as {
    average: number | null;
    count: number;
  }[];
  return { average: rows[0]?.average ?? 0, count: rows[0]?.count ?? 0 };
}

/** All firmwares with at least one rating, for lists and ranking. */
export async function allSummaries(): Promise<Record<string, Summary>> {
  const q = await db();
  const rows = (await q`SELECT firmware_id, avg(stars)::float AS average, count(*)::int AS count FROM ratings GROUP BY firmware_id`) as {
    firmware_id: string;
    average: number;
    count: number;
  }[];
  return Object.fromEntries(rows.map((r) => [r.firmware_id, { average: r.average, count: r.count }]));
}

export async function myRating(id: string, voter: string) {
  const q = await db();
  const rows = (await q`SELECT stars FROM ratings WHERE firmware_id = ${id} AND voter = ${voter}`) as { stars: number }[];
  return rows[0]?.stars ?? null;
}

/** Saves or changes this browser's rating. False when the connection already rated it too often. */
export async function rate(id: string, voter: string, ipHash: string, stars: number) {
  const q = await db();
  const others = (await q`
    SELECT count(*)::int AS n FROM ratings WHERE firmware_id = ${id} AND ip_hash = ${ipHash} AND voter <> ${voter}`) as { n: number }[];
  if ((others[0]?.n ?? 0) >= MAX_PER_IP) return false;
  await q`
    INSERT INTO ratings (firmware_id, voter, ip_hash, stars) VALUES (${id}, ${voter}, ${ipHash}, ${stars})
    ON CONFLICT (firmware_id, voter) DO UPDATE SET stars = EXCLUDED.stars, ip_hash = EXCLUDED.ip_hash, updated_at = now()`;
  return true;
}

/**
 * For ranking: a weighted average that starts from the site-wide average and only moves away from
 * it as ratings come in, so a single 5-star rating doesn't top the list.
 */
export function weighted(s: Summary, siteAverage = 3.5, weight = 5) {
  return (s.average * s.count + siteAverage * weight) / (s.count + weight);
}
