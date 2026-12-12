// Server only: visitors' star ratings, kept in Cloudflare D1 (database "synthcoders", EU jurisdiction, bound as
// DB in wrangler.jsonc; see docs/CLOUDFLARE.md). No account: a random id in a cookie marks the browser, so one
// browser has one rating per firmware and can change it. Against mass voting, at most MAX_PER_IP browsers behind
// one internet connection count per firmware; the address is stored only as a salted hash that can't be turned
// back into it. The salt is made once at random and kept in the database, so there is no secret to set up.
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { createHash, randomUUID } from "node:crypto";

const MAX_PER_IP = 3;

/** The parts of Cloudflare's D1 interface used here. */
type D1Statement = {
  bind(...values: unknown[]): D1Statement;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
  run(): Promise<unknown>;
};
type D1 = { prepare(query: string): D1Statement; batch(statements: D1Statement[]): Promise<unknown> };

/** The database, or null where there is none (a plain `next build`, or a host without the binding). */
function binding(): D1 | null {
  try {
    return ((getCloudflareContext().env as Record<string, unknown>).DB as D1 | undefined) ?? null;
  } catch {
    return null;
  }
}

export const ratingsSet = () => binding() !== null;

let ready: Promise<string> | null = null;

/** Creates the tables and the salt on first use, so binding the database is all the setup there is. */
async function db(): Promise<{ q: D1; salt: string }> {
  const q = binding();
  if (!q) throw new Error("The ratings database (DB) is not bound");
  ready ??= (async () => {
    await q.batch([
      q.prepare(`CREATE TABLE IF NOT EXISTS ratings (
        firmware_id TEXT NOT NULL,
        voter TEXT NOT NULL,
        ip_hash TEXT NOT NULL,
        stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (firmware_id, voter)
      )`),
      q.prepare("CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)"),
      q.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES ('ip_salt', ?)").bind(randomUUID()),
    ]);
    const row = await q.prepare("SELECT value FROM settings WHERE key = 'ip_salt'").first<{ value: string }>();
    if (!row) throw new Error("No salt in the ratings database");
    return row.value;
  })().catch((err) => {
    ready = null;
    throw err;
  });
  return { q, salt: await ready };
}

export async function hashIp(ip: string) {
  const { salt } = await db();
  return createHash("sha256").update(`${salt}|${ip}`).digest("hex").slice(0, 32);
}

export type Summary = { average: number; count: number };

export async function summary(id: string): Promise<Summary> {
  const { q } = await db();
  const row = await q
    .prepare("SELECT avg(stars) AS average, count(*) AS count FROM ratings WHERE firmware_id = ?")
    .bind(id)
    .first<{ average: number | null; count: number }>();
  return { average: row?.average ?? 0, count: row?.count ?? 0 };
}

/** All firmwares with at least one rating, for lists and ranking. */
export async function allSummaries(): Promise<Record<string, Summary>> {
  const { q } = await db();
  const { results } = await q
    .prepare("SELECT firmware_id, avg(stars) AS average, count(*) AS count FROM ratings GROUP BY firmware_id")
    .all<{ firmware_id: string; average: number; count: number }>();
  return Object.fromEntries(results.map((r) => [r.firmware_id, { average: r.average, count: r.count }]));
}

export async function myRating(id: string, voter: string) {
  const { q } = await db();
  const row = await q.prepare("SELECT stars FROM ratings WHERE firmware_id = ? AND voter = ?").bind(id, voter).first<{ stars: number }>();
  return row?.stars ?? null;
}

/** Saves or changes this browser's rating. False when the connection already rated it too often. */
export async function rate(id: string, voter: string, ipHash: string, stars: number) {
  const { q } = await db();
  const others = await q
    .prepare("SELECT count(*) AS n FROM ratings WHERE firmware_id = ? AND ip_hash = ? AND voter <> ?")
    .bind(id, ipHash, voter)
    .first<{ n: number }>();
  if ((others?.n ?? 0) >= MAX_PER_IP) return false;
  await q
    .prepare(
      `INSERT INTO ratings (firmware_id, voter, ip_hash, stars) VALUES (?, ?, ?, ?)
       ON CONFLICT (firmware_id, voter) DO UPDATE SET stars = excluded.stars, ip_hash = excluded.ip_hash,
       updated_at = CURRENT_TIMESTAMP`,
    )
    .bind(id, voter, ipHash, stars)
    .run();
  return true;
}

/**
 * For ranking: a weighted average that starts from the site-wide average and only moves away from
 * it as ratings come in, so a single 5-star rating doesn't top the list.
 */
export function weighted(s: Summary, siteAverage = 3.5, weight = 5) {
  return (s.average * s.count + siteAverage * weight) / (s.count + weight);
}
