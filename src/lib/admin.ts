// Server only: the /admin password check and saving src/data/curation.json through GitHub.
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import bundled from "@/data/curation.json";
import { allFirmwares } from "@/lib/catalog";
import { TIERS, type Curation, type Tier } from "@/lib/curation";

/**
 * Two secrets, set by the owner with the host (Cloudflare: Worker, Settings, Variables and Secrets; see
 * docs/CLOUDFLARE.md): ADMIN_PASSWORD for /admin, ADMIN_GITHUB_TOKEN (fine-grained, Contents read and write on
 * this repository only) to save. Saving commits to the branch the deployment was built from (GIT_BRANCH, set at
 * build time in next.config.ts), so a preview saves to its branch and production to main; the host then builds
 * the site again.
 */
const COOKIE = "sc_admin";
export const HINT = "sc_admin_hint";
const FILE = "src/data/curation.json";
const REPO = "vibekingFM/reflash-fm";
const BRANCH = process.env.GIT_BRANCH || "main";

function token(password: string) {
  return createHmac("sha256", password).update("synthcoders-admin-v1").digest("hex");
}

function same(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export const passwordSet = () => Boolean(process.env.ADMIN_PASSWORD);
export const savingSet = () => Boolean(process.env.ADMIN_GITHUB_TOKEN);

export async function isAdmin() {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return false;
  const value = (await cookies()).get(COOKIE)?.value;
  return Boolean(value && same(value, token(password)));
}

/** Checks the password and sets the login cookie for 30 days. */
export async function logIn(password: string) {
  const real = process.env.ADMIN_PASSWORD;
  if (!real || !same(token(password), token(real))) {
    await new Promise((r) => setTimeout(r, 1200)); // slows down guessing
    return false;
  }
  const jar = await cookies();
  const month = 60 * 60 * 24 * 30;
  jar.set(COOKIE, token(real), { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: month });
  // Not a secret: only tells the browser to ask the server whether to show the admin bar.
  jar.set(HINT, "1", { secure: true, sameSite: "strict", path: "/", maxAge: month });
  return true;
}

/** Sets the harmless hint cookie again (for logins from before it existed). */
export async function markHint() {
  (await cookies()).set(HINT, "1", { secure: true, sameSite: "strict", path: "/", maxAge: 60 * 60 * 24 * 30 });
}

export async function logOut() {
  const jar = await cookies();
  jar.delete(COOKIE);
  jar.delete(HINT);
}

const api = (url: string, init?: RequestInit) =>
  fetch(`https://api.github.com/repos/${REPO}/${url}`, {
    ...init,
    cache: "no-store",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${process.env.ADMIN_GITHUB_TOKEN}`,
      "X-GitHub-Api-Version": "2022-11-28",
      // GitHub refuses requests without one (403). Node sent its own; Cloudflare Workers send none.
      "User-Agent": "synthcoders-admin",
      ...init?.headers,
    },
  });

/** The latest saved picks: from GitHub when saving is set up (it may be newer than this build), else the built-in copy. */
export async function readCuration(): Promise<{ curation: Curation; sha: string | null }> {
  if (savingSet()) {
    const res = await api(`contents/${FILE}?ref=${encodeURIComponent(BRANCH)}`);
    if (res.ok) {
      const body = (await res.json()) as { content: string; sha: string };
      return { curation: complete(JSON.parse(Buffer.from(body.content, "base64").toString("utf8"))), sha: body.sha };
    }
  }
  // No file system on Cloudflare Workers: the copy bundled with this build.
  return { curation: complete(bundled as Partial<Curation>), sha: null };
}

/** Files saved before a field existed get it empty. */
const complete = (c: Partial<Curation>): Curation => ({ features: c.features ?? [], hidden: c.hidden ?? [], tiers: c.tiers ?? [], ratings: c.ratings ?? [] });

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const ID = /^[a-z0-9-]+\/[a-z0-9-]+\/[a-z0-9-]+$/;
const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Accepts only well-formed picks for entries that exist; anything else is dropped. */
export function cleanCuration(input: unknown): Curation {
  const known = new Set(allFirmwares.map((f) => f.id));
  const raw = (input ?? {}) as Partial<Record<keyof Curation, unknown[]>>;
  const seen = new Set<string>();
  const once = (id: string) => known.has(id) && !seen.has(id) && Boolean(seen.add(id));
  const features = (Array.isArray(raw.features) ? raw.features : [])
    .map((f) => f as Record<string, unknown>)
    .filter((f) => typeof f.id === "string" && once(f.id))
    .slice(0, 12)
    .map((f) => ({
      id: f.id as string,
      kicker: text(f.kicker, 80),
      article: (Array.isArray(f.article) ? f.article : []).map((p) => text(p, 1500)).filter(Boolean).slice(0, 8),
      until: typeof f.until === "string" && DATE.test(f.until) ? f.until : "",
    }));
  seen.clear();
  const hidden = (Array.isArray(raw.hidden) ? raw.hidden : [])
    .map((h) => h as Record<string, unknown>)
    // Also entries that are not in the catalog right now (a duplicate that left an upstream list can come back).
    .filter((h) => typeof h.id === "string" && (known.has(h.id) || ID.test(h.id)) && !seen.has(h.id) && Boolean(seen.add(h.id)))
    .map((h) => ({ id: h.id as string, reason: text(h.reason, 200), at: typeof h.at === "string" && DATE.test(h.at) ? h.at : "" }));
  seen.clear();
  const tiers = (Array.isArray(raw.tiers) ? raw.tiers : [])
    .map((t) => t as Record<string, unknown>)
    .filter((t) => typeof t.id === "string" && TIERS.includes(t.tier as Tier) && once(t.id))
    .map((t) => ({ id: t.id as string, tier: t.tier as Tier, at: typeof t.at === "string" && DATE.test(t.at) ? t.at : "" }));
  seen.clear();
  const ratings = (Array.isArray(raw.ratings) ? raw.ratings : [])
    .map((r) => r as Record<string, unknown>)
    .filter((r) => typeof r.id === "string" && Number.isInteger(r.stars) && (r.stars as number) >= 1 && (r.stars as number) <= 5 && once(r.id))
    .map((r) => ({ id: r.id as string, stars: r.stars as number, at: typeof r.at === "string" && DATE.test(r.at) ? r.at : "" }));
  return { features, hidden, tiers, ratings };
}

/** Commits the picks to GitHub. Fails when someone saved in between (sha changed). */
export async function writeCuration(curation: Curation, sha: string | null, message: string) {
  const res = await api(`contents/${FILE}`, {
    method: "PUT",
    body: JSON.stringify({
      message,
      branch: BRANCH,
      content: Buffer.from(`${JSON.stringify(curation, null, 2)}\n`).toString("base64"),
      ...(sha ? { sha } : {}),
    }),
  });
  if (!res.ok) return { ok: false as const, status: res.status };
  const body = (await res.json()) as { content: { sha: string }; commit: { html_url: string } };
  return { ok: true as const, sha: body.content.sha, commit: body.commit.html_url, branch: BRANCH };
}
