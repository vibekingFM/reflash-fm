import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { GitFork, MagicWand, Plus, Star } from "@phosphor-icons/react/dist/ssr";
import { AdminBar } from "@/components/AdminBar";
import { ArticleTile } from "@/components/Articles";
import { CopyBlock } from "@/components/CopyBlock";
import { articleHref, articlesForFirmware } from "@/lib/articles";
import { editorRatings } from "@/lib/curation";
import visitorRatings from "@/data/ratings.json";
import { ControlsMap } from "@/components/ControlsMap";
import { FirmwareTile, TILE_ROW } from "@/components/FirmwareTile";
import { FirmwareView, MakerInstallLink } from "@/components/FirmwareView";
import { Section } from "@/components/Section";
import { controlsFor } from "@/data/controls";
import { layoutFor } from "@/lib/layouts";
import { Installer } from "@/components/Installer";
import { FlashWarning } from "@/components/FlashWarning";
import { OWNER } from "@/lib/legal";
import { describe, fitTitle } from "@/lib/seo";
import {
  INSTALL_DEVICES,
  SITE_URL,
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

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <AdminBar id={f.id} />
      <FirmwareView f={f} brand={brand} device={device} />

      {controlsFor(f.id) && layoutFor(`${b}/${d}`) && (
        <ControlsMap layout={layoutFor(`${b}/${d}`)!} sheet={controlsFor(f.id)!} name={f.name} device={title} />
      )}

      {canInstall && (
        <Section id="install" title={`Install it on your ${installDevice!.label}`}>
          <div className="grid items-start gap-x-14 gap-y-6 lg:grid-cols-[minmax(0,720px)_minmax(0,1fr)]">
            <div>
              {makerInstall && (
                <div className="tile p-7 max-sm:p-5">
                  {installDevice!.model === "FM-1" && <FlashWarning />}
                  <p className="m-0 mt-5 text-fg-2">
                    {maker ?? "The maker"} has an installer just for {f.name}. It can also set up sounds and settings, so the install happens there. You need Chrome or Edge on a computer and a USB cable.
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                    <MakerInstallLink href={makerInstall}>Open the installer</MakerInstallLink>
                    <span className="text-[14px] text-fg-3">Opens {new URL(makerInstall).host}</span>
                  </div>
                </div>
              )}
              {installHere && makerInstall && <h3 className="mt-8 mb-4 text-[19px]">Or install it from here</h3>}
              {installHere && f.install && (
                <Installer pkg={f.install} pkgPath={`/api/package/${f.id}`} firmwareName={f.name} device={installDevice!} sourceHref={f.url} />
              )}
            </div>
            <p className="m-0 max-w-[48ch] text-[16px] leading-relaxed text-fg-2">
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
          </div>
        </Section>
      )}

      <Section id="details" title="Details">
        <dl className="m-0 grid grid-cols-2 gap-x-8 gap-y-6 border-t border-line pt-6 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {details.map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-[14px] text-fg-3">{label}</dt>
              <dd className="m-0 mt-1 text-[17px] font-semibold tracking-[-0.01em] break-words">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {isGitHub && f.kind === "firmware" && (
            <div className="tile flex flex-col items-start p-7 max-sm:p-5">
              <h3 className="m-0 text-[21px] tracking-[-0.025em]">Want it different?</h3>
              <p className="mt-1.5 mb-6 max-w-[44ch] text-[16px] leading-normal text-fg-2">Let an AI build your own version of {f.name}. You say what to change and play the result here.</p>
              <Link href={`/build?from=${f.id}`} className="btn mt-auto">
                <MagicWand size={18} aria-hidden="true" />
                Make your own version
              </Link>
            </div>
          )}
          <div className="tile flex flex-col items-start p-7 max-sm:p-5">
            <h3 className="m-0 text-[21px] tracking-[-0.025em]">Made by {maker}</h3>
            {g ? (
              <>
                <p className="mt-1.5 mb-6 max-w-[44ch] text-[16px] leading-normal text-fg-2">synthcoders.com only links to {f.name}. A star on GitHub helps its maker.</p>
                <div className="mt-auto flex flex-wrap gap-2.5">
                  <a href={f.url} rel="noopener" className="btn">
                    <Star size={18} aria-hidden="true" />
                    Star it
                  </a>
                  <a href={`https://github.com/${g.owner}/${g.repo}/fork`} rel="noopener" className="btn">
                    <GitFork size={18} aria-hidden="true" />
                    Fork it
                  </a>
                </div>
              </>
            ) : (
              <p className="mt-1.5 mb-0 max-w-[52ch] text-[16px] leading-normal text-fg-2">
                {f.name} is {f.maker?.name}&apos;s work{f.maker?.org ? ` at ${f.maker.org}` : ""}. It is not on GitHub: you get it, its updates and its support on{" "}
                <a href={firmwareLink(f)} rel="noopener">
                  {new URL(firmwareLink(f)).host}
                </a>
                .
              </p>
            )}
          </div>
        </div>
      </Section>

      {related.length > 0 && (
        <Section id="related" title={`More for the ${device.name}`} href={deviceHref(b, d)} link={`See all ${firmwaresFor(b, d).length}`}>
          <ul className={TILE_ROW}>
            {related.map((r) => (
              <li key={r.id} className="min-w-0">
                <FirmwareTile c={toCard(r)} />
              </li>
            ))}
          </ul>
        </Section>
      )}

      {reading.length > 0 && (
        <Section id="reading" title={`Read about ${f.name}`}>
          <ul className="m-0 grid list-none grid-cols-1 gap-x-6 gap-y-9 p-0 sm:grid-cols-2 xl:grid-cols-3">
            {reading.map((a) => (
              <li key={articleHref(a)}>
                <ArticleTile a={a} />
              </li>
            ))}
          </ul>
        </Section>
      )}

      <div className="faq mt-18 max-sm:mt-13">
      <details>
        <summary>
          Made {f.name}? Add a badge to your README
          <Plus size={16} weight="bold" aria-hidden="true" />
        </summary>
        <p>
          A badge in your project&apos;s README sends people to this page{player ? ", where they can play it in the browser" : ""}. The
          picture comes from shields.io; paste the line into your README.md.
        </p>
        <CopyBlock label="Markdown for your README" text={badgeMarkdown(f.id, f.name, player)} />
      </details>
      </div>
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
