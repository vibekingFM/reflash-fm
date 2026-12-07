/* eslint-disable @next/next/no-img-element -- screenshots are hotlinked from the makers' repositories */
import { ArrowRight, PlayCircle } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import type { ReactNode } from "react";
import { KIND_LABEL, articleHref, cardOf, formatDate, type Article } from "@/lib/articles";
import type { FirmwareCard } from "@/lib/catalog";
import { imageClass } from "@/lib/imageClass";
import { Thumb } from "./Thumb";

/** Article text with links written as [label](/path); site links stay in the app, others open as usual. */
export function RichText({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const [, label, href] = m;
    parts.push(
      href.startsWith("/") ? (
        <Link key={m.index} href={href}>
          {label}
        </Link>
      ) : (
        <a key={m.index} href={href} rel="noopener">
          {label}
        </a>
      ),
    );
    last = m.index + m[0].length;
  }
  parts.push(text.slice(last));
  return <>{parts}</>;
}

/** A firmware's picture, or its drawn card when it has none. */
export function CardPicture({ c, className = "", whole = false }: { c: FirmwareCard; className?: string; whole?: boolean }) {
  if (!c.image) {
    return (
      <span className={`block overflow-hidden [&_.thumb]:mb-0 [&_.thumb]:rounded-none ${className}`}>
        <Thumb name={c.name} category={c.category} owner={c.owner} form={c.form} height="100%" />
      </span>
    );
  }
  return (
    <img
      src={c.image}
      alt={`${c.logo ? "Logo" : "Screenshot"} of ${c.name}`}
      loading="lazy"
      referrerPolicy="no-referrer"
      className={`block bg-black ${imageClass(c, !whole)} ${className}`}
    />
  );
}

/** A firmware inside an article: picture, name, device and maker, the editors' note, and where to go next. */
export function FirmwareFeature({ id, text, index }: { id: string; text: string; index?: number }) {
  const c = cardOf(id);
  if (!c) return null;
  return (
    <section className="not-prose my-8 grid gap-5 border-t border-line-strong pt-6 sm:grid-cols-[220px_minmax(0,1fr)]">
      <Link href={`/${c.id}`} className="block overflow-hidden rounded-[10px] border border-line" aria-hidden="true" tabIndex={-1}>
        <CardPicture c={c} className="aspect-[4/3] w-full" whole />
      </Link>
      <div className="min-w-0">
        <h3 className="m-0 text-[22px] leading-tight font-bold tracking-[-0.02em]">
          {index !== undefined && <span className="mr-2 font-mono text-base font-normal text-fg-3">{String(index).padStart(2, "0")}</span>}
          <Link href={`/${c.id}`} className="text-fg no-underline hover:text-accent-ink">
            {c.name}
          </Link>
        </h3>
        <p className="m-0 mt-1 text-sm text-fg-3">
          <span className="text-fg-2">{c.deviceLabel}</span>
          {c.owner ? ` · by ${c.owner}` : ""} · {c.category}
          {c.stars ? ` · ${c.stars} stars` : ""}
        </p>
        <p className="m-0 mt-3 leading-relaxed text-fg-2">
          <RichText text={text} />
        </p>
        <p className="m-0 mt-4 flex flex-wrap gap-2">
          <Link href={`/${c.id}`} className="button">
            Details and install
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
          {c.player && (
            <Link href={c.player} className="button">
              <PlayCircle size={16} aria-hidden="true" />
              Try it in the browser
            </Link>
          )}
        </p>
      </div>
    </section>
  );
}

/** An article as a compact row: small picture, kind and title. For the start page. */
export function ArticleRow({ a }: { a: Article }) {
  const c = cardOf(a.cover);
  return (
    <Link href={articleHref(a)} className="group grid grid-cols-[88px_minmax(0,1fr)] items-center gap-4 py-3 text-fg no-underline">
      <span className="block overflow-hidden rounded-[8px] border border-line">{c && <CardPicture c={c} className="aspect-square w-full" />}</span>
      <span className="min-w-0">
        <span className="font-mono text-[12px] font-semibold tracking-[0.08em] text-accent-ink uppercase">{KIND_LABEL[a.kind]}</span>
        <span className="mt-0.5 block text-[16px] leading-snug font-bold tracking-[-0.015em] group-hover:text-accent-ink">{a.title}</span>
      </span>
    </Link>
  );
}

/**
 * The start page's editorial block: two large entries stacked on the left, four small ones beside them
 * (owner: "2 größere untereinander und 4 rechts daneben"). Pictures stay small and sharp, the screen captures
 * are only 240 pixels.
 */
export function EditorialSection({ big, small }: { big: Article[]; small: Article[] }) {
  if (!big.length && !small.length) return null;
  return (
    <section aria-labelledby="guides-h" className="mt-14">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-line-strong pb-2">
        <h2 id="guides-h" className="m-0 text-[26px] leading-tight font-bold tracking-[-0.03em]">
          Guides and stories
          <span className="ml-3 font-mono text-[13px] font-normal tracking-normal text-fg-3">from the editors</span>
        </h2>
        <Link href="/guides" className="inline-flex items-center gap-1.5 text-[15px] text-fg-2 no-underline hover:text-fg">
          All guides
          <ArrowRight size={15} className="text-accent" aria-hidden="true" />
        </Link>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <ul className="m-0 flex list-none flex-col gap-4 p-0">
          {big.map((a) => (
            <li key={a.slug} className="flex flex-1">
              <PickCard a={a} className="flex-1" />
            </li>
          ))}
        </ul>
        <ul className="m-0 flex list-none flex-col gap-4 p-0 max-lg:grid max-lg:sm:grid-cols-2">
          {small.map((a) => (
            <li key={a.slug} className="flex flex-1 items-center rounded-[10px] border border-line bg-surface px-3 hover:border-fg-3">
              <ArticleRow a={a} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The pick of the week: a small picture beside the text, so a 240-pixel screen capture stays sharp. */
export function PickCard({ a, className = "self-start" }: { a: Article; className?: string }) {
  const c = cardOf(a.cover);
  return (
    <Link
      href={articleHref(a)}
      className={`group grid gap-4 ${className} rounded-[10px] border border-line bg-surface p-4 text-fg no-underline hover:border-fg-3 sm:grid-cols-[180px_minmax(0,1fr)] sm:items-center`}
    >
      {c && (
        <span className="block w-full max-w-[180px] overflow-hidden rounded-[8px] border border-line">
          <CardPicture c={c} className="aspect-square w-full" whole />
        </span>
      )}
      <span className="flex min-w-0 flex-col">
        <span className="font-mono text-[12px] font-semibold tracking-[0.08em] text-accent-ink uppercase">{KIND_LABEL[a.kind]}</span>
        <span className="mt-1 block text-[22px] leading-tight font-bold tracking-[-0.02em] group-hover:text-accent-ink">{a.title}</span>
        <span className="mt-2 block text-[15px] leading-relaxed text-fg-2">{a.summary}</span>
        <span className="mt-3 font-mono text-xs text-fg-3">{formatDate(a.date)}</span>
      </span>
    </Link>
  );
}

/** An article in a list: picture of its cover firmware, kind, title and summary. */
export function ArticleTile({ a, large = false }: { a: Article; large?: boolean }) {
  const c = cardOf(a.cover);
  return (
    <Link href={articleHref(a)} className="group flex h-full flex-col overflow-hidden rounded-[10px] border border-line bg-surface text-fg no-underline hover:border-fg-3">
      {c && <CardPicture c={c} className={`w-full ${large ? "aspect-[16/10]" : "aspect-[16/9]"}`} />}
      <span className="flex flex-1 flex-col px-4 py-3.5">
        <span className="font-mono text-[12px] font-semibold tracking-[0.08em] text-accent-ink uppercase">{KIND_LABEL[a.kind]}</span>
        <span className={`mt-1 block font-bold tracking-[-0.02em] group-hover:text-accent-ink ${large ? "text-[24px] leading-tight" : "text-lg leading-snug"}`}>{a.title}</span>
        <span className="mt-1.5 block text-[15px] leading-relaxed text-fg-2">{a.summary}</span>
        <span className="mt-auto pt-3 font-mono text-xs text-fg-3">{formatDate(a.date)}</span>
      </span>
    </Link>
  );
}
