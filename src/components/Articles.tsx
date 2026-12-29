import { Play } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import type { ReactNode } from "react";
import { KIND_LABEL, articleHref, cardOf, formatDate, type Article } from "@/lib/articles";
import type { FirmwareCard } from "@/lib/catalog";
import { imageClass } from "@/lib/imageClass";
import { Unbroken } from "./PageHead";
import { SafeImage } from "./SafeImage";
import { Section } from "./Section";
import { Thumb } from "./Thumb";
import { PlayLink } from "./PlayLink";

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
  const drawn = (
    <span className={`block overflow-hidden [&_.thumb]:mb-0 [&_.thumb]:rounded-none ${className}`}>
      <Thumb name={c.name} category={c.category} owner={c.owner} form={c.form} height="100%" />
    </span>
  );
  if (!c.image) return drawn;
  return (
    <SafeImage
      fallback={drawn}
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
    <section className="not-prose my-10 grid gap-x-7 gap-y-5 border-t border-line pt-8 sm:grid-cols-[220px_minmax(0,1fr)]">
      <Link href={`/${c.id}`} className="block self-start overflow-hidden rounded-2xl" aria-hidden="true" tabIndex={-1}>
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
          {c.player && (
            <PlayLink href={c.player} className="btn btn-sm">
              <Play size={13} weight="fill" aria-hidden="true" />
              Play it here
            </PlayLink>
          )}
          <Link href={`/${c.id}`} className="btn btn-sm">
            Details and install
          </Link>
        </p>
      </div>
    </section>
  );
}

/** An article as a compact row: small picture, kind and title. For the start page. */
export function ArticleRow({ a }: { a: Article }) {
  const c = cardOf(a.cover);
  return (
    <Link href={articleHref(a)} className="group grid grid-cols-[76px_minmax(0,1fr)] items-center gap-5 border-t border-line py-4 text-fg no-underline">
      {c && (
        <span className="zoom block overflow-hidden rounded-xl">
          <CardPicture c={c} className="aspect-square w-full" />
        </span>
      )}
      <span className="min-w-0">
        <span className="text-[14px] text-fg-3">{KIND_LABEL[a.kind]}</span>
        <span className="mt-0.5 block text-[17px] leading-snug font-semibold tracking-[-0.015em]"><Unbroken text={a.title} /></span>
      </span>
    </Link>
  );
}

/**
 * The start page's editorial block: two large entries, four small ones beside them (owner: "2 größere untereinander
 * und 4 rechts daneben"). Pictures stay small and sharp, the screen captures are only 240 pixels.
 */
export function EditorialSection({ big, small }: { big: Article[]; small: Article[] }) {
  if (!big.length && !small.length) return null;
  return (
    <Section id="guides" title="Guides and stories" href="/guides" link="All guides">
      <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <ul className="m-0 grid list-none gap-4 p-0">
          {big.map((a) => (
            <li key={a.slug}>
              <PickCard a={a} />
            </li>
          ))}
        </ul>
        <ul className="m-0 flex list-none flex-col justify-between border-b border-line p-0">
          {small.map((a) => (
            <li key={a.slug}>
              <ArticleRow a={a} />
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

/** A large entry: a small picture beside the text, so a 240-pixel screen capture stays sharp. */
export function PickCard({ a }: { a: Article }) {
  const c = cardOf(a.cover);
  return (
    <Link href={articleHref(a)} className="tile group grid h-full items-center gap-x-7 p-6 text-fg no-underline max-sm:grid-cols-[84px_minmax(0,1fr)] max-sm:items-start max-sm:gap-x-4 max-sm:p-4 sm:grid-cols-[190px_minmax(0,1fr)]">
      {c && (
        <span className="zoom block w-full max-w-[190px] overflow-hidden rounded-xl">
          <CardPicture c={c} className="aspect-square w-full" whole />
        </span>
      )}
      <span className="min-w-0">
        <span className="text-[14px] text-fg-3">
          {KIND_LABEL[a.kind]} · {formatDate(a.date)}
        </span>
        <span className="mt-1.5 block text-[23px] leading-[1.18] font-bold tracking-[-0.028em] text-pretty max-sm:mt-0.5 max-sm:text-[18px] max-sm:tracking-[-0.02em]"><Unbroken text={a.title} /></span>
        <span className="mt-2.5 block text-[16px] leading-normal text-pretty text-fg-2 max-sm:mt-1.5 max-sm:line-clamp-3 max-sm:text-[15px]">{a.summary}</span>
      </span>
    </Link>
  );
}

/** An article in a list: picture of its cover firmware, kind, title and summary. */
export function ArticleTile({ a }: { a: Article }) {
  const c = cardOf(a.cover);
  return (
    <Link href={articleHref(a)} className="group block text-fg no-underline">
      {c && (
        <span className="zoom block overflow-hidden rounded-2xl">
          {c.display && c.image ? (
            // A square screen stands whole on a dark ground.
            <span className="on-stage flex aspect-[16/10] items-center justify-center bg-[#1b1d1f]">
              <CardPicture c={c} className="aspect-square h-[82%] rounded-lg" whole />
            </span>
          ) : (
            <CardPicture c={c} className="aspect-[16/10] w-full" />
          )}
        </span>
      )}
      <span className="mt-4 block text-[14px] text-fg-3">
        {KIND_LABEL[a.kind]} · {formatDate(a.date)}
      </span>
      <span className="mt-1 block text-[20px] leading-[1.22] font-semibold tracking-[-0.024em] text-pretty"><Unbroken text={a.title} /></span>
      <span className="mt-2 line-clamp-3 text-[15px] leading-normal text-fg-2">{a.summary}</span>
    </Link>
  );
}
