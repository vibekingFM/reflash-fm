"use server";

import { cleanCuration, isAdmin, logIn, logOut, markHint, passwordSet, readCuration, savingSet, writeCuration } from "@/lib/admin";
import { allFirmwares, toCard } from "@/lib/catalog";
import type { Curation } from "@/lib/curation";

export type LoadResult =
  | { state: "no-password" }
  | { state: "login" }
  | { state: "ok"; curation: Curation; sha: string | null; canSave: boolean };

export async function load(): Promise<LoadResult> {
  if (!passwordSet()) return { state: "no-password" };
  if (!(await isAdmin())) return { state: "login" };
  await markHint();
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
  if (!savingSet()) return { ok: false, error: "Speichern ist noch nicht eingerichtet: ADMIN_GITHUB_TOKEN fehlt bei Cloudflare." };
  const curation = cleanCuration(input);
  const message = `Redaktion: ${String(summary ?? "").slice(0, 120) || "Features und Ausblendungen"}`;
  const res = await writeCuration(curation, sha, message);
  if (res.ok) return res;
  if (res.status === 409 || res.status === 422)
    return { ok: false, error: "Inzwischen wurde woanders gespeichert (vielleicht in einem anderen Tab). Seite neu laden und die Änderung noch einmal machen." };
  if (res.status === 401 || res.status === 403 || res.status === 404)
    return { ok: false, error: "GitHub lehnt den Schlüssel ab. ADMIN_GITHUB_TOKEN bei Cloudflare prüfen (Contents: Read and write für reflash-fm)." };
  return { ok: false, error: `GitHub antwortet mit Fehler ${res.status}. In einer Minute noch einmal versuchen.` };
}

// ------------------------------------------------------------------ quick actions on firmware pages

export type EntryStatus = { admin: false } | { admin: true; featured: number | null; hidden: boolean; canSave: boolean };

/** Whether the admin bar shows on a firmware page, and the entry's current state. */
export async function entryStatus(id: string): Promise<EntryStatus> {
  if (!passwordSet() || !(await isAdmin())) return { admin: false };
  const { curation } = await readCuration();
  const i = curation.features.findIndex((f) => f.id === id);
  return { admin: true, featured: i < 0 ? null : i + 1, hidden: curation.hidden.some((h) => h.id === id), canSave: savingSet() };
}

const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);

/** Feature, unfeature or hide one entry straight from its page, then save. */
export async function quickChange(id: string, change: "feature" | "unfeature" | "hide", reason = ""): Promise<SaveResult> {
  if (!(await isAdmin())) return { ok: false, error: "Du bist abgemeldet. Melde dich auf /admin neu an." };
  if (!savingSet()) return { ok: false, error: "Speichern ist noch nicht eingerichtet: ADMIN_GITHUB_TOKEN fehlt bei Cloudflare." };
  const f = allFirmwares.find((x) => x.id === id);
  if (!f) return { ok: false, error: "Diesen Eintrag gibt es nicht." };
  const { curation, sha } = await readCuration();
  const next: Curation = { features: curation.features.filter((x) => x.id !== id), hidden: curation.hidden, tiers: curation.tiers, ratings: curation.ratings };
  let summary = "";
  if (change === "feature") {
    next.features.push({ id, kicker: toCard(f).deviceLabel, article: [f.description], until: day(14) });
    summary = `Feature: ${f.name}`;
  } else if (change === "unfeature") {
    summary = `Feature entfernt: ${f.name}`;
  } else {
    next.hidden = [...curation.hidden.filter((h) => h.id !== id), { id, reason: String(reason ?? ""), at: day(0) }];
    summary = `Ausgeblendet: ${f.name}`;
  }
  return save(next, sha, summary);
}
