import type { Metadata } from "next";
import { MagicWand, Play, Plus } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ArticleTile, RichText } from "@/components/Articles";
import { DeviceArt } from "@/components/DeviceArt";
import { deviceGuides } from "@/content/devices";
import { articleHref, articlesForDevice } from "@/lib/articles";
import { layoutFor } from "@/lib/layouts";
import { describe } from "@/lib/seo";
import { FirmwareBrowser } from "@/components/FirmwareBrowser";
import { Installer } from "@/components/Installer";
import { OwnToggle } from "@/components/DeviceTile";
import { PageHead } from "@/components/PageHead";
import { Section } from "@/components/Section";
import {
  EMULATOR,
  INSTALL_DEVICES,
  OFFICIAL_PACKAGES,
  SITE_URL,
  allDevices,
  deviceHref,
  deviceTitle,
  fallbackHref,
  firmwaresFor,
  generatedAt,
  getDevice,
  toCard,
} from "@/lib/catalog";

// Pages are built ahead. An address that is no longer one (a firmware hidden or dropped from the catalog, a device
// with too few firmwares) is answered on request with a permanent redirect to what is left (fallbackHref), so
// links and search results keep working; anything else is a 404.
export const dynamicParams = true;

type Params = Promise<{ brand: string; device: string }>;

export function generateStaticParams() {
  return allDevices().map(({ brand, device }) => ({ brand: brand.slug, device: device.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { brand, device } = await params;
  const hit = getDevice(brand, device);
  if (!hit) return {};
  const title = deviceTitle(hit.brand, hit.device);
  const list = firmwaresFor(brand, device).filter((f) => f.kind === "firmware");
  const names = list.slice(0, 3).map((f) => f.name).join(", ");
  const key = `${brand}/${device}`;
  return {
    title: `${title} custom firmware and mods`,
    description: describe(`${hit.device.firmwareCount} custom firmwares and mods for the ${title}${names ? `, including ${names}` : ""}.`, [
      EMULATOR.pages[key] ? "Play them in the browser emulator, then install in one click." : INSTALL_DEVICES[key] ? "Install from the browser." : "Compare them and find the installers.",
    ]),
    alternates: { canonical: deviceHref(brand, device) },
  };
}

export default async function DevicePage({ params }: { params: Params }) {
  const { brand: b, device: d } = await params;
  const hit = getDevice(b, d);
  if (!hit) {
    const to = fallbackHref(b);
    if (to) permanentRedirect(to);
    notFound();
  }
  const { brand, device } = hit;
  const title = deviceTitle(brand, device);
  const list = firmwaresFor(b, d);
  const installDevice = INSTALL_DEVICES[`${b}/${d}`];
  const official = OFFICIAL_PACKAGES[`${b}/${d}`];
  const guide = deviceGuides[`${b}/${d}`];
  const reading = articlesForDevice(`${b}/${d}`);
  const fwCount = list.filter((f) => f.kind === "firmware").length;
  const toolCount = list.length - fwCount;
  const playCount = list.filter((f) => f.install && EMULATOR.pages[`${b}/${d}`]).length;
  const installCount = installDevice ? list.filter((f) => f.install || f.installPage).length : 0;
  const s = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;
  const offer = [playCount ? `${playCount} play here in your browser` : "", installCount ? `${installCount} install over USB` : ""].filter(Boolean).join(", ");
  const summary = `${s(fwCount, "firmware")}${toolCount ? ` and ${s(toolCount, "tool")}` : ""}.`;
  const quick: [string, string][] = [
    ...(guide?.start ?? []),
    ...(installDevice && official ? ([["Back to the official firmware", "#official"]] as [string, string][]) : []),
    ...(guide ? ([["Questions", "#faq-h"]] as [string, string][]) : []),
    ...(reading.length ? ([["Guides", "#reading-h"]] as [string, string][]) : []),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Devices", item: `${SITE_URL}/devices` },
          { "@type": "ListItem", position: 2, name: brand.name, item: `${SITE_URL}/${brand.slug}` },
          { "@type": "ListItem", position: 3, name: device.name, item: `${SITE_URL}${deviceHref(b, d)}` },
        ],
      },
      ...(guide
        ? [
            {
              "@type": "FAQPage",
              mainEntity: guide.faq.map((x) => ({
                "@type": "Question",
                name: x.q,
                acceptedAnswer: { "@type": "Answer", text: x.a.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, "$1") },
              })),
            },
          ]
        : []),
      {
        "@type": "ItemList",
        name: `${title} custom firmware`,
        numberOfItems: list.length,
        itemListElement: list.map((f, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}/${f.id}`, name: f.name })),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHead
        crumbs={[["/devices", "Synths"], [`/${brand.slug}`, brand.name]]}
        title={`${title} custom firmware`}
        here={device.name}
        text={
          <>
            {summary}
            {offer && <span className="max-sm:hidden"> {offer}.</span>}
          </>
        }
        art={
          <span className="block w-[290px] shrink-0 text-fg-3 max-lg:hidden [&_svg]:h-auto [&_svg]:max-h-[200px] [&_svg]:w-full">
            <DeviceArt form={device.form} device={`${b}/${d}`} height={96} label={layoutFor(`${b}/${d}`) ? `Drawing of the ${title}` : `Drawing of a ${title}-style device`} />
          </span>
        }
      >
        <div className="mt-6 flex flex-wrap items-center gap-2.5 max-sm:mt-5 max-sm:[&_.btn]:flex-1 max-sm:[&_.btn]:px-3">
          {playCount > 0 && (
            <Link href={`/play#${b}-${d}`} className="btn btn-main max-sm:basis-full">
              <Play size={15} weight="fill" aria-hidden="true" />
              Play in your browser
            </Link>
          )}
          <Link href={`/build?synth=${b}/${d}`} className="btn">
            <MagicWand size={18} aria-hidden="true" />
            Make your own
          </Link>
          <OwnToggle deviceKey={`${b}/${d}`} label={title} />
        </div>
        {quick.length > 0 && (
          <nav aria-label={`More for the ${device.name}`} className="relative mt-6 flex flex-wrap gap-x-7 gap-y-2 text-[15px] max-sm:-mx-4 max-sm:flex-nowrap max-sm:gap-x-6 max-sm:overflow-x-auto max-sm:px-4 max-sm:whitespace-nowrap max-sm:[scrollbar-width:none]">
            {quick.map(([label, href]) => (
              <Link key={href} href={href} className="more shrink-0">
                {label}
              </Link>
            ))}
          </nav>
        )}
      </PageHead>
      <FirmwareBrowser cards={list.map(toCard)} installDevice={installDevice} updatedAt={generatedAt} />
      {guide && (
        <Section id="about-h" title={`Custom firmware on the ${device.name}`}>
          <div className="max-w-[68ch] text-[17px] leading-[1.55] text-fg-2 [&_p]:m-0 [&_p+p]:mt-3.5">
            {guide.intro.map((t, i) => (
              <p key={i}>
                <RichText text={t} />
              </p>
            ))}
          </div>
        </Section>
      )}
      {installDevice && official && (
        <Section
          id="official"
          title="Back to the official firmware"
          note={`Changed your mind, or a firmware misbehaves? This puts M-VAVE's own firmware ${official.version} back: the file M-VAVE publishes, checked against its known checksum.`}
        >
          <Installer pkg={official} pkgPath={`/api/package/official/${b}/${d}`} firmwareName={`the official firmware ${official.version}`} device={installDevice} />
        </Section>
      )}
      {guide && (
        <Section id="faq-h" title="Questions and answers">
          <div className="faq">
            {guide.faq.map((x) => (
              <details key={x.q}>
                <summary>
                  {x.q}
                  <Plus size={16} weight="bold" aria-hidden="true" />
                </summary>
                <p>
                  <RichText text={x.a} />
                </p>
              </details>
            ))}
          </div>
        </Section>
      )}
      {reading.length > 0 && (
        <Section id="reading-h" title={`Guides for the ${device.name}`} href="/guides" link="All guides">
          <ul className="m-0 grid list-none grid-cols-1 gap-x-6 gap-y-10 p-0 sm:grid-cols-2 xl:grid-cols-4">
            {reading.map((a) => (
              <li key={articleHref(a)}>
                <ArticleTile a={a} />
              </li>
            ))}
          </ul>
        </Section>
      )}
    </>
  );
}
