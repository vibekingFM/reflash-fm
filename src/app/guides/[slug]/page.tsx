import { GithubLogo } from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleTile, FirmwareFeature, RichText } from "@/components/Articles";
import { KIND_LABEL, articleHref, articles, cardOf, formatDate, getArticle } from "@/lib/articles";
import { SITE_NAME, SITE_URL } from "@/lib/catalog";
import { snippet } from "@/lib/seo";

type Params = Promise<{ slug: string }>;


export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const a = getArticle((await params).slug);
  if (!a) return {};
  const cover = cardOf(a.cover)?.image;
  return {
    title: a.seoTitle ?? a.title,
    description: snippet(a.summary),
    alternates: { canonical: articleHref(a) },
    openGraph: { type: "article", title: a.title, description: snippet(a.summary, 200), publishedTime: a.date, ...(cover ? { images: [cover] } : {}) },
  };
}

export default async function ArticlePage({ params }: { params: Params }) {
  const a = getArticle((await params).slug);
  if (!a) notFound();

  // In a guide the firmwares are numbered; a portrait or a pick just shows them.
  let n = 0;
  const numbered = a.kind === "guide";
  const more = articles.filter((x) => x.slug !== a.slug).slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: a.title,
        description: a.summary,
        datePublished: a.date,
        dateModified: a.updated ?? a.date,
        url: `${SITE_URL}${articleHref(a)}`,
        author: { "@type": "Organization", name: `${SITE_NAME} editors`, url: SITE_URL },
        publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        ...(a.maker ? { about: { "@type": "Person", name: a.maker.name, url: `https://github.com/${a.maker.github}` } } : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Guides", item: `${SITE_URL}/guides` },
          { "@type": "ListItem", position: 2, name: a.title, item: `${SITE_URL}${articleHref(a)}` },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <article className="prose">
        <p className="crumbs">
          <Link href="/">synthcoders.com</Link> / <Link href="/guides">Guides</Link>
        </p>
        <p className="m-0 mt-6 font-mono text-[13px] font-semibold tracking-[0.08em] text-accent-ink uppercase">{KIND_LABEL[a.kind]}</p>
        <h1 className="m-0 mt-1.5 text-[30px] leading-[1.08] font-extrabold tracking-[-0.035em] md:text-[40px]">{a.title}</h1>
        <p className="m-0 mt-4 text-lg leading-relaxed text-fg-2">{a.summary}</p>
        <p className="m-0 mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-fg-3">
          <span>
            By the {SITE_NAME} editors · <time dateTime={a.date}>{formatDate(a.date)}</time>
            {a.updated && a.updated !== a.date && (
              <>
                {" "}· updated <time dateTime={a.updated}>{formatDate(a.updated)}</time>
              </>
            )}
          </span>
          {a.maker && (
            <a href={`https://github.com/${a.maker.github}`} rel="noopener" className="inline-flex items-center gap-1.5 text-fg-2">
              <GithubLogo size={16} aria-hidden="true" />
              {a.maker.github} on GitHub
            </a>
          )}
        </p>

        <div className="mt-8">
          {a.body.map((b, i) =>
            b.type === "p" ? (
              <p key={i} className="leading-relaxed">
                <RichText text={b.text} />
              </p>
            ) : b.type === "h" ? (
              <h2 key={i} className="mt-10 text-[24px] leading-tight font-bold tracking-[-0.025em]">
                {b.text}
              </h2>
            ) : (
              <FirmwareFeature key={i} id={b.id} text={b.text} index={numbered && cardOf(b.id) ? ++n : undefined} />
            ),
          )}
        </div>

        {a.sources && a.sources.length > 0 && (
          <section aria-labelledby="sources-h" className="mt-12 border-t border-line-strong pt-5">
            <h2 id="sources-h" className="m-0 text-lg font-bold tracking-[-0.015em]">
              Sources
            </h2>
            <ul className="mt-3 text-sm text-fg-2">
              {a.sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url} rel="noopener">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="note mt-10">
          Every firmware here is the work of its maker, not of {SITE_NAME}. Before you install anything, read the
          project&apos;s own notes, back up your device and know the way back to the stock firmware.{" "}
          <Link href="/about#safety">How to flash safely</Link>.
        </p>
      </article>

      {more.length > 0 && (
        <section aria-labelledby="more-h" className="mt-16">
          <h2 id="more-h" className="m-0 border-b border-line-strong pb-2 text-[26px] leading-tight font-bold tracking-[-0.03em]">
            More guides and stories
          </h2>
          <ul className="m-0 mt-4 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((x) => (
              <li key={x.slug}>
                <ArticleTile a={x} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
