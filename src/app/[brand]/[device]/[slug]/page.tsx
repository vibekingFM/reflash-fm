import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import {
  ArrowSquareOut,
  CaretRight,
  ClockCounterClockwise,
  DownloadSimple,
  GitFork,
  GithubLogo,
  Globe,
  PlayCircle,
  Scales,
  ShieldCheck,
  Star,
  Tag,
} from "@phosphor-icons/react/dist/ssr";
import { AdminBar } from "@/components/AdminBar";
import { ArticleTile } from "@/components/Articles";
import { CopyBlock } from "@/components/CopyBlock";
import { articleHref, articlesForFirmware } from "@/lib/articles";
import { RemixButton } from "@/components/RemixButton";
import { RatingStars } from "@/components/RatingStars";
import { editorRatings } from "@/lib/curation";
import visitorRatings from "@/data/ratings.json";
import { ControlsMap } from "@/components/ControlsMap";
import { FirmwareFacts } from "@/components/FirmwareFacts";
import { FirmwareLinks } from "@/components/FirmwareLinks";
import { controlsFor } from "@/data/controls";
import { imageClass } from "@/lib/imageClass";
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
    .slice(0, 4);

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
  const stats: { icon: React.ReactNode; label: string; value: string }[] = !g && f.maker ? [
    { icon: <Tag size={15} />, label: "Latest version", value: f.version ? `${f.version.tag}, ${relativeDays(f.version.date)}` : "See project page" },
    { icon: <Scales size={15} />, label: "License", value: f.licenseNote ?? "See project page" },
  ] : [
    { icon: <Star size={15} />, label: "GitHub stars", value: g?.stars != null ? g.stars.toLocaleString("en-US") : "Not fetched" },
    { icon: <Tag size={15} />, label: "Latest release", value: g?.release ? `${g.release.tag}, ${relativeDays(g.release.date)}` : "None yet" },
    { icon: <ClockCounterClockwise size={15} />, label: "Last code change", value: relativeDays(g?.pushedAt) ?? "Not fetched" },
    { icon: <Scales size={15} />, label: "License", value: g?.license ?? (isGitHub ? "Not stated" : "See project page") },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <AdminBar id={f.id} />
      <nav aria-label="Breadcrumb" className="mt-6 flex flex-wrap items-center gap-1.5 text-sm text-fg-3">
        <Link href={`/${brand.slug}`} className="text-fg-2 no-underline hover:text-fg">
          {brand.name}
        </Link>
        <CaretRight size={12} aria-hidden="true" />
        <Link href={deviceHref(b, d)} className="text-fg-2 no-underline hover:text-fg">
          {device.name}
        </Link>
        <CaretRight size={12} aria-hidden="true" />
        <span aria-current="page">{f.name}</span>
      </nav>

      <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,480px)_minmax(0,1fr)] lg:gap-12">
        <div className="mx-auto w-full max-w-[480px]">
          {images.length ? (
            <Gallery name={f.name} images={images} pixel={pixel} logo={screens.length ? null : (f.image?.logo ?? null)} />
          ) : (
            <div className="overflow-hidden rounded-2xl border border-line [&_.thumb]:mb-0 [&_.thumb]:rounded-none">
              <Thumb name={f.name} category={f.category} owner={g?.owner} form={device.form} height={480} />
            </div>
          )}
          <p className="mt-3 text-sm text-fg-3">
            {images.length && images.every((src) => src.startsWith("/screens/")) ? (
              // Taken by scripts/capture-screens.mjs: this firmware running in the browser emulator.
              <>
                Screen capture of this firmware running in the{" "}
                {player ? (
                  <Link href={player} className="text-fg-2">
                    browser emulator
                  </Link>
                ) : (
                  "browser emulator"
                )}
                .
              </>
            ) : images.length ? (
              <>
                {pixel ? "Screen captures" :!screens.length && f.image?.logo ? "Logo" : "Image"} from{" "}
                <a href={f.url} rel="noopener" className="text-fg-2">
                  {isGitHub ? "the project's repository" : "the project's website"}
                </a>
                .
              </>
            ) : (
              "Illustration. A screenshot in the project's README replaces it with the next daily update."
            )}
          </p>
        </div>

        <div className="flex max-w-[640px] flex-col gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <Link href={deviceHref(b, d)} className="rounded-full bg-accent-bg px-3 py-1 font-medium text-accent-ink no-underline">
                {title}
              </Link>
              <span className="rounded-full border border-line px-3 py-1 text-fg-2">{f.category}</span>
              {f.kind === "tool" && f.category !== "Tool" && <span className="rounded-full border border-line px-3 py-1 text-fg-2">Tool</span>}
              {f.paid && <span className="rounded-full border border-line px-3 py-1 text-fg-2">Paid</span>}
            </div>
            <h1 className="mt-4 mb-0 flex flex-wrap items-baseline gap-x-3 text-4xl font-semibold tracking-tight md:text-5xl">
              {f.name}
              {version && <span className="font-mono text-lg font-normal text-fg-3">{version}</span>}
            </h1>
            {!g && f.maker && (
              <p className="mt-3 mb-0 text-fg-2">
                by <span className="font-medium text-fg">{f.maker.name}</span>
                {f.maker.org && <span>, {f.maker.org}</span>}
              </p>
            )}
            {g && (
              <a href={`https://github.com/${g.owner}`} rel="noopener" className="mt-3 inline-flex items-center gap-2 text-fg-2 no-underline hover:text-fg">
                {/* eslint-disable-next-line @next/next/no-img-element -- the maker's GitHub avatar */}
                <img src={`/api/avatar/${g.owner}`} alt="" width={24} height={24} className="rounded-full" referrerPolicy="no-referrer" />
                <span>
                  by <span className="font-medium text-fg">{g.owner}</span>
                </span>
              </a>
            )}
            {f.lead && f.facts ? (
              <FirmwareFacts lead={f.lead} facts={f.facts} />
            ) : (
              <p className="mt-4 mb-0 max-w-[60ch] text-lg leading-relaxed text-fg-2">{f.about ?? f.description}</p>
            )}
            {editorRatings.has(f.id) && <EditorRating stars={editorRatings.get(f.id)!} />}
            <RatingStars id={f.id} name={f.name} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {installDevice && (makerInstall || installHere) && (
              <a
                href={makerInstall ?? "#install"}
                {...(makerInstall ? { target: "_blank", rel: "noopener" } : {})}
                className="col-span-2 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-accent px-6 text-base font-semibold text-on-accent no-underline transition-transform hover:brightness-110 active:scale-[0.98]"
              >
                <DownloadSimple size={20} weight="bold" aria-hidden="true" />
                Install on your {installDevice.label}
                {makerInstall && <ArrowSquareOut size={18} aria-hidden="true" />}
              </a>
            )}
            {player && (
              <Link href={player} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-5 text-base font-medium no-underline transition-transform hover:border-fg-3 active:scale-[0.98]">
                <PlayCircle size={20} weight="fill" className="text-accent" aria-hidden="true" />
                <span className="sm:hidden">Try it</span>
                <span className="hidden sm:inline">Try it in the browser</span>
              </Link>
            )}
            {g && f.kind === "firmware" && (
              <RemixButton
                repo={`https://github.com/${g.owner}/${g.repo}`}
                name={f.name}
                className={`inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface px-5 text-base font-medium transition-transform hover:border-fg-3 active:scale-[0.98] ${player ? "" : "col-span-2"}`}
                noteClassName="col-span-2"
              />
            )}
            <a href={firmwareLink(f)} rel="noopener" className={`inline-flex h-12 items-center justify-center gap-2 rounded-xl px-5 ${player && !(g && f.kind === "firmware") ? "" : "col-span-2"} text-base font-medium no-underline transition-transform active:scale-[0.98] ${installDevice ? "border border-line-strong bg-surface hover:border-fg-3" : "bg-accent font-semibold text-on-accent"}`}>
              {website ? <Globe size={20} aria-hidden="true" /> : isGitHub ? <GithubLogo size={20} aria-hidden="true" /> : <ArrowSquareOut size={20} aria-hidden="true" />}
              {website ? "Website" : isGitHub ? "Source on GitHub" : "Project page"}
            </a>
          </div>

          <FirmwareLinks name={f.name} variant="labels" set={{ links: f.links, notes: notesUrl(f), feedback: feedbackUrl(f) }} />

          <dl className="m-0 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-fg-3">
            {stats.map((s) => (
              <div key={s.label} className="flex items-center gap-1.5">
                <dt className="flex items-center gap-1.5">
                  <span aria-hidden="true">{s.icon}</span>
                  {s.label}
                </dt>
                <dd className="m-0 text-fg-2">{s.value}</dd>
              </div>
            ))}
          </dl>

          <p className="m-0 flex items-start gap-2 text-sm text-fg-2">
            <ShieldCheck size={18} className="mt-0.5 shrink-0 text-fg-3" aria-hidden="true" />
            <span>
              Custom firmware can erase your projects. <Link href="/about#safety">Back up first</Link>, and you can always{" "}
              <Link href={`${deviceHref(b, d)}#official`}>go back to the official firmware</Link>.
            </span>
          </p>
        </div>
      </div>

      <div className="mt-16 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        {installDevice && (makerInstall || installHere) ? (
          <section id="install" aria-label={`Install ${f.name}`} className="scroll-mt-6 lg:col-span-7">
            {makerInstall && (
              <div className="mb-6 rounded-2xl border border-line bg-surface p-6">
                <h2 className="m-0 mb-4 text-xl">Install {f.name}</h2>
                {installDevice.model === "FM-1" && <FlashWarning />}
                <p className="mt-2 mb-4 text-fg-2">
                  {f.name} has its own installer, made by {g?.owner ?? f.maker?.name ?? "its maker"}. It can set up more than the firmware file,
                  such as sounds and settings, and its maker knows it best. So the install happens there.
                </p>
                <a
                  href={makerInstall}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex h-12 items-center gap-2 rounded-xl bg-accent px-6 font-semibold text-on-accent no-underline hover:brightness-110 active:scale-[0.98]"
                >
                  <DownloadSimple size={20} weight="bold" aria-hidden="true" />
                  Open the installer
                  <ArrowSquareOut size={18} aria-hidden="true" />
                </a>
                <p className="mt-3 mb-0 text-sm text-fg-3">{new URL(makerInstall).host}</p>
              </div>
            )}
            {installHere && makerInstall && <h3 className="mt-0 mb-3 text-lg">Or install it from here</h3>}
            {installHere && !makerInstall && (
              <p className="mt-0 mb-3 text-sm text-fg-2">
                {f.name} has no installer of its own, so it installs from here. If installing goes wrong, tell us, not its
                maker: <a href={`mailto:${OWNER.email}`}>{OWNER.email}</a>.
              </p>
            )}
            {installHere && f.install && (
              <Installer pkg={f.install} pkgPath={`/api/package/${f.id}`} firmwareName={f.name} device={installDevice} sourceHref={f.url} />
            )}
            {b === "m-vave" && d === "smk-37" && (
              <p className="mt-2 text-sm text-fg-3">Going back to the official firmware works on the FM-1 only for now. For the SMK-37 use M-VAVE&apos;s update tool.</p>
            )}
          </section>
        ) : (
          <div className="lg:col-span-7" />
        )}

        <aside className="flex flex-col gap-6 lg:col-span-5">
          {!g && f.maker && (
            <section aria-labelledby="maker-h" className="rounded-2xl border border-line bg-surface p-6">
              <h2 id="maker-h" className="m-0 text-lg">
                Made by {f.maker.name}
              </h2>
              <p className="mt-2 mb-4 text-fg-2">
                {f.name} is {f.maker.name}&apos;s work{f.maker.org ? ` at ${f.maker.org}` : ""}. It is not on GitHub; synthcoders.com only
                links to its own website, where you get it, its updates and its support.
              </p>
              <div className="flex flex-wrap gap-2">
                <a href={firmwareLink(f)} rel="noopener" className="inline-flex h-10 items-center gap-2 rounded-lg border border-line-strong px-4 text-sm font-medium no-underline hover:border-fg-3">
                  <Globe size={16} aria-hidden="true" />
                  {new URL(firmwareLink(f)).host}
                </a>
                {f.maker.url && (
                  <a href={f.maker.url} rel="noopener" className="inline-flex h-10 items-center gap-2 rounded-lg border border-line-strong px-4 text-sm font-medium no-underline hover:border-fg-3">
                    <ArrowSquareOut size={16} aria-hidden="true" />
                    {f.maker.org ?? new URL(f.maker.url).host}
                  </a>
                )}
              </div>
            </section>
          )}
          {g && (
            <section aria-labelledby="maker-h" className="rounded-2xl border border-line bg-surface p-6">
              <h2 id="maker-h" className="m-0 text-lg">
                Made by {g.owner}
              </h2>
              <p className="mt-2 mb-4 text-fg-2">
                {f.name} is {g.owner}&apos;s work. synthcoders.com only links to it. Star it on GitHub, report bugs there, or start your own
                version from their code.
              </p>
              <div className="flex flex-wrap gap-2">
                <a href={f.url} rel="noopener" className="inline-flex h-10 items-center gap-2 rounded-lg border border-line-strong px-4 text-sm font-medium no-underline hover:border-fg-3">
                  <Star size={16} aria-hidden="true" />
                  Star on GitHub
                </a>
                <a href={`https://github.com/${g.owner}/${g.repo}/fork`} rel="noopener" className="inline-flex h-10 items-center gap-2 rounded-lg border border-line-strong px-4 text-sm font-medium no-underline hover:border-fg-3">
                  <GitFork size={16} aria-hidden="true" />
                  Fork on GitHub
                </a>
              </div>
            </section>
          )}

          <section aria-labelledby="reports-h" className="rounded-2xl border border-line p-6">
            <h2 id="reports-h" className="m-0 text-lg">
              Does it work on your unit?
            </h2>
            <p className="mt-2 mb-0 text-fg-2">
              Owners report problems and fixes in the{" "}
              {isGitHub ? (
                <a href={`${f.url}/issues`} rel="noopener">
                  project&apos;s issues on GitHub
                </a>
              ) : (
                "project page"
              )}
              . Read the newest ones before you flash.
            </p>
          </section>
        </aside>
      </div>

      {controlsFor(f.id) && layoutFor(`${b}/${d}`) && (
        <ControlsMap layout={layoutFor(`${b}/${d}`)!} sourced={controlsFor(f.id)!} name={f.name} device={title} />
      )}

      {related.length > 0 && (
        <section aria-labelledby="rel-h" className="mt-20">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="rel-h" className="m-0 text-2xl">
              More for the {title}
            </h2>
            <Link href={deviceHref(b, d)} className="text-sm text-fg-2">
              All {firmwaresFor(b, d).length} for this device
            </Link>
          </div>
          <ul className="mt-6 grid list-none grid-cols-1 gap-6 p-0 sm:grid-cols-2 xl:grid-cols-4">
            {related.map((r) => (
              <li key={r.id}>
                <Link href={firmwareHref(r)} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface no-underline transition-colors hover:border-accent">
                  <span className="block aspect-[4/3] w-full overflow-hidden bg-[#0b0b0a] [&_.thumb]:mb-0 [&_.thumb]:rounded-none">
                    {r.image?.src ? (
                      // eslint-disable-next-line @next/next/no-img-element -- hotlinked from the project's repo
                      <img src={r.image.src} alt="" loading="lazy" referrerPolicy="no-referrer" className={`h-full w-full ${imageClass(r.image)}`} />
                    ) : (
                      <Thumb name={r.name} category={r.category} owner={r.github?.owner} form={device.form} height="100%" />
                    )}
                  </span>
                  <span className="flex flex-1 flex-col gap-1 p-5">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="text-lg font-semibold">{r.name}</span>
                      {r.github?.stars != null && (
                        <span className="flex items-center gap-1 text-sm text-fg-3">
                          <Star size={14} aria-hidden="true" />
                          {r.github.stars}
                        </span>
                      )}
                    </span>
                    <span className="line-clamp-2 text-fg-2">{r.description}</span>
                  </span>
                </Link>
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

/** The owner's own verdict, labelled as such so it is never mistaken for visitors' votes. */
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

function EditorRating({ stars }: { stars: number }) {
  return (
    <p className="mt-5 mb-0 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-fg-2">
      <span className="font-mono text-[12px] font-semibold tracking-[0.08em] text-fg uppercase">Editor&apos;s rating</span>
      <span className="flex text-accent" role="img" aria-label={`${stars} of 5 stars`}>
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
