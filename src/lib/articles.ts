// Guides, maker portraits and the pick of the week (owner, 2026-12-07: "Redaktion statt nur Verzeichnis").
// The texts live in src/content/articles/, one file per article; this file holds the types and lookups.
// Firmwares are named by catalog id, so the cards show the current picture, name and links. An id that is no
// longer in the catalog (hidden, removed) is left out of the page instead of failing the daily build.

import { articles as all } from "@/content/articles";
import { firmwares, toCard, type FirmwareCard } from "@/lib/catalog";

/** One piece of an article. Text may hold links written as [label](/path). */
export type Block =
  | { type: "p"; text: string }
  | { type: "h"; text: string }
  /** A firmware card with the editors' note on it. */
  | { type: "firmware"; id: string; text: string };

export type ArticleKind = "guide" | "report" | "maker" | "pick";

export type Article = {
  slug: string;
  kind: ArticleKind;
  title: string;
  /** The title in search results, when it should say what people search for more plainly than the headline. */
  seoTitle?: string;
  /** Day of the last real revision, YYYY-MM-DD, shown and given to search engines. */
  updated?: string;
  /** One or two sentences: under the title, in lists and as the meta description. */
  summary: string;
  /** Publication day, YYYY-MM-DD. */
  date: string;
  /** Firmware whose picture stands for the article in lists. */
  cover: string;
  /** For a maker portrait: the GitHub account. */
  maker?: { github: string; name: string };
  body: Block[];
  /** Where the facts come from, listed under the article (reports). */
  sources?: { label: string; url: string }[];
};

export const KIND_LABEL: Record<ArticleKind, string> = {
  guide: "Guide",
  report: "Report",
  maker: "Maker portrait",
  pick: "Pick of the week",
};

const byId = new Map(firmwares.map((f) => [f.id, f]));

/** The catalog card for a firmware id, or null when it is no longer listed. */
export function cardOf(id: string): FirmwareCard | null {
  const f = byId.get(id);
  return f ? toCard(f) : null;
}

/** Newest first; on the same day, in the order of src/content/articles/index.ts. */
export const articles: Article[] = [...all].sort((a, b) => b.date.localeCompare(a.date));

export function getArticle(slug: string) {
  return articles.find((a) => a.slug === slug) ?? null;
}

export function articleHref(a: Pick<Article, "slug">) {
  return `/guides/${a.slug}`;
}

/** The current pick of the week: the newest one. */
export function currentPick() {
  return articles.find((a) => a.kind === "pick") ?? null;
}

export function formatDate(day: string) {
  return new Date(`${day}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/** The firmware ids an article is about: its cover and every firmware it presents. */
function idsOf(a: Article) {
  return [a.cover, ...a.body.flatMap((b) => (b.type === "firmware" ? [b.id] : []))];
}

/** Articles about a device (brand/device), most about it first, for links from its page. */
export function articlesForDevice(key: string, max = 4) {
  return articles
    .map((a) => ({ a, n: idsOf(a).filter((id) => id.startsWith(`${key}/`)).length }))
    .filter((x) => x.n > 0)
    .sort((x, y) => y.n - x.n)
    .slice(0, max)
    .map((x) => x.a);
}

/** Articles that present a firmware, for links from its page. */
export function articlesForFirmware(id: string, max = 3) {
  return articles.filter((a) => idsOf(a).includes(id)).slice(0, max);
}
