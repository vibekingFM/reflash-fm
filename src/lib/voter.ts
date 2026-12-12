// Server only: the browser's anonymous id for ratings. "sc_voter" is a random id in a
// cookie that only says "this browser voted before"; no account, nothing else about the visitor.
import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "sc_voter";
const YEAR = 60 * 60 * 24 * 365;
const valid = (v: string | undefined): v is string => Boolean(v && /^[0-9a-f-]{36}$/.test(v));

/** This browser's id, or null before its first vote. */
export async function readVoter() {
  const v = (await cookies()).get(COOKIE)?.value;
  return valid(v) ? v : null;
}

/** This browser's id, set as a cookie for a year on its first vote. */
export async function ensureVoter() {
  const jar = await cookies();
  const v = jar.get(COOKIE)?.value;
  if (valid(v)) return v;
  const id = randomUUID();
  jar.set(COOKIE, id, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: YEAR });
  return id;
}

/** The visitor's internet address as the host reports it (only ever stored hashed). */
export function clientIp(req: Request) {
  return req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}
