import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ArrowSquareOut, DownloadSimple, GitFork, GithubLogo, Globe, MagicWand, Play, Star } from "@phosphor-icons/react/dist/ssr";
import { AdminBar } from "@/components/AdminBar";
import { ArticleTile } from "@/components/Articles";
import { CopyBlock } from "@/components/CopyBlock";
import { articleHref, articlesForFirmware } from "@/lib/articles";
import { RatingStars } from "@/components/RatingStars";
import { editorRatings } from "@/lib/curation";
import visitorRatings from "@/data/ratings.json";
import { ControlsMap } from "@/components/ControlsMap";
import { FirmwareFacts } from "@/components/FirmwareFacts";
import { FirmwareLinks } from "@/components/FirmwareLinks";
import { FirmwareTile, TILE_ROW } from "@/components/FirmwareTile";
import { HeartToggle } from "@/components/HeartToggle";
import { kindName } from "@/lib/categories";
import { controlsFor } from "@/data/controls";
import { layoutFor } from "@/lib/layouts";
import { Gallery } from "@/components/Gallery";
import { Installer } from "@/components/Installer";
import { FlashWarning } from "@/components/FlashWarning";
import { OWNER } from "@/lib/legal";
import { describe, fitTitle } from "@/lib/seo";
import { Thumb } from "@/components/Thumb";
import {
  INSTALL_DEVICES,
  SITE_URL,
  feedbackUrl,
  notesUrl,
  deviceHref,
  deviceTitle,
  firmwareHref,
  firmwareLink,
  websiteOf,
  firmwares,
  firmwaresFor,
  getDevice,
  getFirmware,
  fallbackHref,
  playerHref,
  relativeDays,
  toCard,
} from "@/lib/catalog";

// Visitors' ratings as of the last daily import (scripts/ratings-snapshot.mjs). Search engines get them as an
// AggregateRating only from this many ratings on, so one or two votes do not make a star rating in the results.
const MIN_RATINGS_FOR_SEARCH = 3;
const ratingsSnapshot = visitorRatings as Record<string, { average: number; count: number }>;

// Pages are built ahead. An address that is no longer one (a firmware hidden or dropped from the catalog, a device
// with too few firmwares) is answered on request with a permanent redirect to what is left (fallbackHref), so
// links and search results keep working; anything else is a 404.
export const dynamicParams = true;

type Params = Promise<{ brand: string; device: string; slug: string }>;

export function generateStaticParams() {
  return firmwares.map((f) => ({ brand: f.brand, device: f.device, slug: f.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { brand, device, slug } = await params;
  const f = getFirmware(brand, device, slug);
  const hit = getDevice(brand, device);
  if (!f || !hit) return {};
  const title = deviceTitle(hit.brand, hit.device);
  // What the developer's own repository does not offer is what makes people pick this result: playing it in the
  // browser and installing it from the browser.
  const play = Boolean(playerHref(f));
  const install = Boolean(f.install || f.installPage);
  const lead = `${f.name}, ${f.kind === "tool" ? "a tool" : "custom firmware"} for the ${title}${f.description ? `: ${lowerFirst(f.description)}` : "."}`;
  return {
    title: fitTitle(`${f.name} for ${title}`, play ? ": play it online" : install ? ": install it" : ""),
    description: describe(lead, [
      play && install ? "Play it in your browser, then install it over USB." : play ? "Play it in your browser first." : install ? "Installs from the browser over USB." : "",
    ]),
    alternates: { canonical: firmwareHref(f) },
    ...(f.image ? { openGraph: { images: [f.image.src] } } : {}),
  };
}

export default async function FirmwarePage({ params }: { params: Params }) {
  const { brand: b, device: d, slug } = await params;
  const f = getFirmware(b, d, slug);
  const hit = getDevice(b, d);
  if (!f || !hit) {
    const to = fallbackHref(b, d);
    if (to) permanentRedirect(to);
    notFound();
  }
  const { brand, device } = hit;
  const title = deviceTitle(brand, device);
  const g = f.github;
  const isGitHub = !!g;
  const website = websiteOf(f);
  const screens = f.screens ?? [];
  // A package of ours, or the maker's own browser installer (own entries such as SHRUB have only that).
  const installDevice = f.install || f.installPage ? INSTALL_DEVICES[`${b}/${d}`] : undefined;
  // Owner's decision ("Maker zuerst"): the maker's own installer first; ours only where there is none.
  const makerInstall = installDevice && f.installPage ? f.installPage : null;
  const installHere = Boolean(installDevice && f.installHere);
  const related = firmwaresFor(b, d)
    .filter((x) => x.id !== f.id && x.kind === f.kind)
    .sort((x, y) => Number(y.category === f.category) - Number(x.category === f.category) || (y.github?.stars ?? 0) - (x.github?.stars ?? 0))
    .slice(0, 5);

  const rated = ratingsSnapshot[f.id];
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: f.name,
        description: f.description,
        url: `${SITE_URL}${firmwareHref(f)}`,
        ...(screens.length ? { screenshot: screens.map((s) => new URL(s, SITE_URL).toString()) } : f.image ? { screenshot: new URL(f.image.src, SITE_URL).toString() } : {}),
        sameAs: website ? [website, f.url] : f.url,
        applicationCategory: "MultimediaApplication",
        applicationSubCategory: f.category,
        operatingSystem: title,
        ...(g?.license ? { license: `https://spdx.org/licenses/${g.license}.html` } : {}),
        ...(g?.release ? { softwareVersion: g.release.tag } : {}),
        ...(g?.pushedAt ? { dateModified: g.pushedAt } : {}),
        ...(f.paid ? {} : { offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } }),
        ...(rated && rated.count >= MIN_RATINGS_FOR_SEARCH
          ? { aggregateRating: { "@type": "AggregateRating", ratingValue: rated.average, ratingCount: rated.count, bestRating: 5, worstRating: 1 } }
          : {}),
        ...(editorRatings.has(f.id)
          ? {
              review: {
                "@type": "Review",
                reviewRating: { "@type": "Rating", ratingValue: editorRatings.get(f.id), bestRating: 5, worstRating: 1 },
                author: { "@type": "Organization", name: "synthcoders.com editors", url: SITE_URL },
              },
            }
          : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: brand.name, item: `${SITE_URL}/${brand.slug}` },
          { "@type": "ListItem", position: 2, name: device.name, item: `${SITE_URL}${deviceHref(b, d)}` },
          { "@type": "ListItem", position: 3, name: f.name, item: `${SITE_URL}${firmwareHref(f)}` },
        ],
      },
    ],
  };

  const images = screens.length ? screens : f.image ? [f.image.src] : [];
  const pixel = screens.length > 0 || !!f.image?.display;
  const player = playerHref(f);
  const reading = articlesForFirmware(f.id);
  const version = g?.release?.tag ?? f.install?.version ?? f.version?.tag;

  // Own entries (not on GitHub, src/data/own-entries.json) show the maker's version and license instead.
  const released = g ? (g.release ? relativeDays(g.release.date) : "No release yet") : f.version ? relativeDays(f.version.date) : null;
  const details = ([
    ["For", title],
    ["Version", version],
    ["Released", released],
    ["Last change", relativeDays(g?.pushedAt)],
    ["License", g ? (g.license ?? "Not stated") : f.licenseNote],
    ["GitHub stars", g?.stars?.toLocaleString("en-US")],
    ["Price", f.paid ? "Paid" : null],
  ] as [string, string | null | undefined][]).filter((x): x is [string, string] => Boolean(x[1]));
  const maker = g?.owner ?? f.maker?.name;
  const canInstall = Boolean(installDevice && (makerInstall || installHere));
  const main = "border-accent bg-accent text-on-accent hover:brightness-110";
  const second = "border-line-strong bg-transparent text-fg hover:border-fg-3";
  const button = "inline-flex h-12 items-center justify-center gap-2 rounded-[10px] border px-6 text-[16px] font-semibold whitespace-nowrap no-underline active:scale-[0.98] max-sm:flex-1 max-sm:px-4 max-[360px]:px-2.5";
  const panel = "rounded-xl bg-raised p-5 shadow-card";
  const panelTitle = "m-0 mb-1.5 text-[16px] font-bold";

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <AdminBar id={f.id} />
      <div className="stage on-stage pb-9 max-sm:pb-7">
        <p className="crumbs">
          <Link href="/">Home</Link> / <Link href="/devices">Synths</Link> / <Link href={`/${brand.slug}`}>{brand.name}</Link> /{" "}
          <Link href={deviceHref(b, d)}>{device.name}</Link> / {f.name}
        </p>

        <header className="mt-5 flex flex-wrap items-start justify-between gap-x-10 gap-y-5 max-sm:mt-3">
          <div className="max-w-[760px] min-w-0">
            <h1 className="m-0 text-[42px] leading-[1.05] font-extrabold tracking-[-0.035em] max-sm:text-[32px]">{f.name}</h1>
            <p className="mt-2.5 mb-0 flex flex-wrap items-center gap-x-2 text-[15px] text-fg-3">
              {g ? (
                <a href={`https://github.com/${g.owner}`} rel="noopener" className="inline-flex items-center gap-2 text-fg-2 no-underline hover:text-fg hover:underline">
                  {/* eslint-disable-next-line @next/next/no-img-element -- the maker's GitHub avatar */}
                  <img src={`/api/avatar/${g.owner}`} alt="" width={22} height={22} className="rounded-full" referrerPolicy="no-referrer" />
                  by {g.owner}
                </a>
              ) : (
                f.maker && <span className="text-fg-2">by {f.maker.name}{f.maker.org && `, ${f.maker.org}`}</span>
              )}
              <span aria-hidden="true">·</span>
              <Link href={`${deviceHref(b, d)}?type=${encodeURIComponent(f.category)}`} className="text-fg-2 no-underline hover:text-fg hover:underline">
                {kindName(f.category)}
              </Link>
              <span>for the</span>
              <Link href={deviceHref(b, d)} className="text-fg-2 no-underline hover:text-fg hover:underline">
                {title}
              </Link>
            </p>
            <p className="mt-3.5 mb-0 text-[19px] leading-normal text-pretty text-fg max-sm:text-[17px]">{f.lead ?? f.description}</p>
            <RatingStars id={f.id} name={f.name} />
          </div>
          <div className="flex flex-wrap gap-2.5 max-sm:w-full lg:pt-1">
            {player && (
              <Link href={player} className={`${button} ${main}`} title="Play it here in your browser">
                <Play size={18} weight="fill" aria-hidden="true" />
                Play
              </Link>
            )}
            {canInstall && (
              <a href={makerInstall ?? "#install"} {...(makerInstall ? { target: "_blank", rel: "noopener" } : {})} className={`${button} ${player ? second : main}`} title={makerInstall ? "Opens the maker's own installer" : undefined}>
                <DownloadSimple size={19} weight="bold" aria-hidden="true" />
                Install
                {makerInstall && <ArrowSquareOut size={16} aria-hidden="true" />}
              </a>
            )}
            {!canInstall && (
              <a href={firmwareLink(f)} rel="noopener" className={`${button} ${player ? second : main}`}>
                {website || !isGitHub ? <Globe size={19} aria-hidden="true" /> : <GithubLogo size={19} aria-hidden="true" />}
                {website ? "Open the website" : isGitHub ? "Open on GitHub" : "Open the project page"}
              </a>
            )}
            <HeartToggle id={f.id} name={f.name} />
          </div>
        </header>
      </div>

      <div className="mt-8 grid gap-x-10 gap-y-10 max-sm:mt-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-x-9 gap-y-6 sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <div>
              {images.length ? (
                <Gallery name={f.name} images={images} pixel={pixel} logo={screens.length ? null : (f.image?.logo ?? null)} />
              ) : (
                <div className="aspect-[4/3] overflow-hidden rounded-[10px] border border-line [&_.thumb]:mb-0 [&_.thumb]:rounded-none">
                  <Thumb name={f.name} category={f.category} owner={g?.owner} form={device.form} height="100%" />
                </div>
              )}
              <p className="mt-2.5 mb-0 text-[13px] text-fg-3">
                {images.length && images.every((src) => src.startsWith("/screens/")) ? (
                  // Taken by scripts/capture-screens.mjs: this firmware running in the browser emulator.
                  "Taken from this firmware running in the browser player."
                ) : images.length ? (
                  <>
                    {pixel ? "Screens" : !screens.length && f.image?.logo ? "Logo" : "Picture"} from{" "}
                    <a href={f.url} rel="noopener">
                      {isGitHub ? "the maker's repository" : "the maker's website"}
                    </a>
                    .
                  </>
                ) : (
                  "Drawn by us, until the maker shows a picture."
                )}
              </p>
            </div>
            <div>
              {f.facts?.length ? <FirmwareFacts facts={f.facts} /> : f.about && <p className="m-0 max-w-[64ch] text-[16px] leading-relaxed text-fg-2">{f.about}</p>}
              {editorRatings.has(f.id) && <EditorRating stars={editorRatings.get(f.id)!} />}
            </div>
          </div>

          {canInstall && (
            <section id="install" aria-labelledby="install-h" className="mt-12">
              <h2 id="install-h" className="m-0 mb-4 text-[24px] font-bold tracking-[-0.02em]">
                Install it on your {installDevice!.label}
              </h2>
              {makerInstall && (
                <div className={`${panel} max-w-[760px]`}>
                  {installDevice!.model === "FM-1" && <FlashWarning />}
                  <p className="m-0 text-fg-2">
                    {maker ?? "The maker"} has an installer just for {f.name}. It can also set up sounds and settings, so the install happens there. You need Chrome or Edge on a computer and a USB cable.
                  </p>
                  <a href={makerInstall} target="_blank" rel="noopener" className={`${button} ${main} mt-4`}>
                    <DownloadSimple size={19} weight="bold" aria-hidden="true" />
                    Open the installer
                    <ArrowSquareOut size={16} aria-hidden="true" />
                  </a>
                  <p className="mt-2.5 mb-0 text-[14px] text-fg-3">Opens {new URL(makerInstall).host}</p>
                </div>
              )}
              {installHere && makerInstall && <h3 className="mt-6 mb-3 text-lg">Or install it from here</h3>}
              {installHere && f.install && (
                <Installer pkg={f.install} pkgPath={`/api/package/${f.id}`} firmwareName={f.name} device={installDevice!} sourceHref={f.url} />
              )}
              <p className="mt-4 mb-0 max-w-[72ch] text-[15px] text-fg-2">
                Custom firmware can erase your projects, so <Link href="/about#safety">back up first</Link>.{" "}
                {b === "m-vave" && d === "fm-1" && (
                  <>
                    You can always <Link href={`${deviceHref(b, d)}#official`}>go back to the official firmware</Link>.{" "}
                  </>
                )}
                {b === "m-vave" && d === "smk-37" && "To go back to the official firmware, use M-VAVE's update tool. "}
                {isGitHub && (
                  <>
                    Other owners report problems in the <a href={`${f.url}/issues`} rel="noopener">project&apos;s issues on GitHub</a>.{" "}
                  </>
                )}
                {installHere && !makerInstall && (
                  <>
                    If installing from here goes wrong, tell us, not the maker: <a href={`mailto:${OWNER.email}`}>{OWNER.email}</a>.
                  </>
                )}
              </p>
            </section>
          )}

          {controlsFor(f.id) && layoutFor(`${b}/${d}`) && (
            <ControlsMap layout={layoutFor(`${b}/${d}`)!} sheet={controlsFor(f.id)!} name={f.name} device={title} />
          )}
        </div>

        <aside aria-label={`About ${f.name}`} className="grid content-start gap-4 sm:max-lg:grid-cols-2">
          {isGitHub && f.kind === "firmware" && (
            <Link href={`/build?from=${f.id}`} className="group flex items-center gap-3.5 rounded-xl bg-accent-bg p-5 text-accent-ink no-underline transition-shadow duration-200 hover:shadow-lift">
              <MagicWand size={28} weight="duotone" aria-hidden="true" className="shrink-0" />
              <span>
                <span className="block text-[16px] font-bold">Want it different?</span>
                <span className="mt-0.5 block text-[15px] leading-snug">Let an AI build your own version of {f.name}.</span>
              </span>
            </Link>
          )}
          <section aria-labelledby="details-h" className={panel}>
            <h2 id="details-h" className={panelTitle}>
              Details
            </h2>
            <dl className="m-0">
              {details.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 border-b border-line py-2 text-[15px] last:border-b-0 last:pb-0">
                  <dt className="text-fg-3">{label}</dt>
                  <dd className="m-0 min-w-0 text-right break-words text-fg">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section aria-labelledby="links-h" className={panel}>
            <h2 id="links-h" className={panelTitle}>
              Links
            </h2>
            <FirmwareLinks name={f.name} set={{ links: f.links, website: website ?? (isGitHub ? null : f.url), source: isGitHub ? f.url : null, notes: notesUrl(f), feedback: feedbackUrl(f) }} />
          </section>
          <section aria-labelledby="maker-h" className={panel}>
            <h2 id="maker-h" className={panelTitle}>
              Made by {maker}
            </h2>
            {g ? (
              <>
                <p className="m-0 text-[15px] text-fg-2">synthcoders.com only links to {f.name}. A star on GitHub helps its maker.</p>
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[15px]">
                  <a href={f.url} rel="noopener" className="inline-flex min-h-9 items-center gap-2">
                    <Star size={17} aria-hidden="true" />
                    Star it
                  </a>
                  <a href={`https://github.com/${g.owner}/${g.repo}/fork`} rel="noopener" className="inline-flex min-h-9 items-center gap-2">
                    <GitFork size={17} aria-hidden="true" />
                    Fork it
                  </a>
                </div>
              </>
            ) : (
              <p className="m-0 text-[15px] text-fg-2">
                {f.name} is {f.maker?.name}&apos;s work{f.maker?.org ? ` at ${f.maker.org}` : ""}. It is not on GitHub: you get it, its updates and its support on{" "}
                <a href={firmwareLink(f)} rel="noopener">
                  {new URL(firmwareLink(f)).host}
                </a>
                .
              </p>
            )}
          </section>
        </aside>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="rel-h" className="mt-16">
          <div className="mb-3.5 flex items-baseline justify-between gap-4">
            <h2 id="rel-h" className="m-0 text-[24px] font-bold tracking-[-0.02em]">
              More for the {device.name}
            </h2>
            <Link href={deviceHref(b, d)} className="shrink-0 text-[15px] font-semibold text-accent-ink no-underline hover:underline">
              See all {firmwaresFor(b, d).length}
            </Link>
          </div>
          <ul className={TILE_ROW}>
            {related.map((r) => (
              <li key={r.id} className="min-w-0">
                <FirmwareTile c={toCard(r)} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <details className="maker-badge mt-16">
        <summary>Made {f.name}? Add a badge to your README</summary>
        <p>
          A badge in your project&apos;s README sends people to this page{player ? ", where they can play it in the browser" : ""}. The
          picture comes from shields.io; paste the line into your README.md.
        </p>
        <CopyBlock label="Markdown for your README" text={badgeMarkdown(f.id, f.name, player)} />
      </details>

      {reading.length > 0 && (
        <section aria-labelledby="read-h" className="mt-16">
          <h2 id="read-h" className="m-0 text-2xl">
            Read about {f.name}
          </h2>
          <ul className="mt-6 grid list-none grid-cols-1 gap-6 p-0 sm:grid-cols-2 xl:grid-cols-3">
            {reading.map((a) => (
              <li key={articleHref(a)}>
                <ArticleTile a={a} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/** "A groovebox" reads on after a colon as "a groovebox"; a sentence that starts with a name keeps its capital. */
function lowerFirst(s: string) {
  return /^(A|An|The|One|Two|Three|Four|Six|Eight|Sixteen)\s/.test(s) ? s[0].toLowerCase() + s.slice(1) : s;
}

/** A README badge for makers: links from their repositories are what search engines weigh most. */
function badgeMarkdown(id: string, name: string, player: string | null) {
  const shield = (label: string) => `https://img.shields.io/badge/${label}-synthcoders.com-2f6f6b`;
  const listed = `[![${name} on synthcoders.com](${shield("listed_on")})](${SITE_URL}/${id})`;
  return player ? `[![Play ${name} in your browser](${shield("play_in_browser")})](${SITE_URL}${player})\n${listed}` : listed;
}

/** The owner's own verdict, labelled as such so it is never mistaken for visitors' votes. */
function EditorRating({ stars }: { stars: number }) {
  return (
    <p className="mt-5 mb-0 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-fg-2">
      <span className="font-semibold text-fg">Editor&apos;s rating</span>
      <span className="flex text-star" role="img" aria-label={`${stars} of 5 stars`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Star key={n} size={18} weight={n <= stars ? "fill" : "regular"} className={n <= stars ? "" : "text-fg-3"} aria-hidden="true" />
        ))}
      </span>
      <span>
        <span className="font-semibold text-fg">{stars}/5</span> from the synthcoders team
      </span>
    </p>
  );
}
