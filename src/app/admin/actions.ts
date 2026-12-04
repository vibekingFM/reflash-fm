"use server";

import { cleanCuration, isAdmin, logIn, logOut, passwordSet, readCuration, savingSet, writeCuration } from "@/lib/admin";
import type { Curation } from "@/lib/curation";

export type LoadResult =
  | { state: "no-password" }
  | { state: "login" }
  | { state: "ok"; curation: Curation; sha: string | null; canSave: boolean };

export async function load(): Promise<LoadResult> {
  if (!passwordSet()) return { state: "no-password" };
  if (!(await isAdmin())) return { state: "login" };
  const { curation, sha } = await readCuration();
  return { state: "ok", curation, sha, canSave: savingSet() };
}

export async function login(password: string): Promise<boolean> {
  return logIn(String(password ?? ""));
}

export async function logout() {
  await logOut();
}

export type SaveResult = { ok: true; sha: string; commit: string; branch: string } | { ok: false; error: string };

export async function save(input: unknown, sha: string | null, summary: string): Promise<SaveResult> {
  if (!(await isAdmin())) return { ok: false, error: "Du bist abgemeldet. Melde dich neu an, deine Änderungen bleiben auf der Seite." };
  if (!savingSet()) return { ok: false, error: "Speichern ist noch nicht eingerichtet: ADMIN_GITHUB_TOKEN fehlt in Vercel." };
  const curation = cleanCuration(input);
  const message = `Redaktion: ${String(summary ?? "").slice(0, 120) || "Features und Ausblendungen"}`;
  const res = await writeCuration(curation, sha, message);
  if (res.ok) return res;
  if (res.status === 409 || res.status === 422)
    return { ok: false, error: "Inzwischen wurde woanders gespeichert (vielleicht in einem anderen Tab). Seite neu laden und die Änderung noch einmal machen." };
  if (res.status === 401 || res.status === 403 || res.status === 404)
    return { ok: false, error: "GitHub lehnt den Schlüssel ab. ADMIN_GITHUB_TOKEN in Vercel prüfen (Contents: Read and write für reflash-fm)." };
  return { ok: false, error: `GitHub antwortet mit Fehler ${res.status}. In einer Minute noch einmal versuchen.` };
}
