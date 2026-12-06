// Server only: visitors' likes (the heart in the lists), in the same Neon database as the star
// ratings (src/lib/ratings.ts). One like per browser and firmware, marked by the "sc_voter" cookie;
// at most MAX_PER_IP browsers behind one internet connection count per firmware.
import { neon } from "@neondatabase/serverless";

const URL = process.env.DATABASE_URL ?? process.env.POSTGRES_URL ?? "";
const MAX_PER_IP = 3;

export const likesSet = () => Boolean(URL);

const sql = URL ? neon(URL) : null;
let ready: Promise<unknown> | null = null;

/** Creates the table on first use, so connecting the database is all the setup there is. */
function db() {
  if (!sql) throw new Error("DATABASE_URL is not set");
  ready ??= sql`
    CREATE TABLE IF NOT EXISTS likes (
      firmware_id text NOT NULL,
      voter text NOT NULL,
      ip_hash text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now(),
      PRIMARY KEY (firmware_id, voter)
    )`.catch((err) => {
    ready = null;
    throw err;
  });
  return ready.then(() => sql);
}

/** Likes per firmware, only those with at least one. */
export async function allLikes(): Promise<Record<string, number>> {
  const q = await db();
  const rows = (await q`SELECT firmware_id, count(*)::int AS n FROM likes GROUP BY firmware_id`) as { firmware_id: string; n: number }[];
  return Object.fromEntries(rows.map((r) => [r.firmware_id, r.n]));
}

/** The firmwares this browser likes. */
export async function myLikes(voter: string) {
  const q = await db();
  const rows = (await q`SELECT firmware_id FROM likes WHERE voter = ${voter}`) as { firmware_id: string }[];
  return rows.map((r) => r.firmware_id);
}

export async function likeCount(id: string) {
  const q = await db();
  const rows = (await q`SELECT count(*)::int AS n FROM likes WHERE firmware_id = ${id}`) as { n: number }[];
  return rows[0]?.n ?? 0;
}

/** Likes or unlikes. False when the connection already liked this firmware too often. */
export async function setLike(id: string, voter: string, ipHash: string, on: boolean) {
  const q = await db();
  if (!on) {
    await q`DELETE FROM likes WHERE firmware_id = ${id} AND voter = ${voter}`;
    return true;
  }
  const others = (await q`
    SELECT count(*)::int AS n FROM likes WHERE firmware_id = ${id} AND ip_hash = ${ipHash} AND voter <> ${voter}`) as { n: number }[];
  if ((others[0]?.n ?? 0) >= MAX_PER_IP) return false;
  await q`INSERT INTO likes (firmware_id, voter, ip_hash) VALUES (${id}, ${voter}, ${ipHash}) ON CONFLICT DO NOTHING`;
  return true;
}
