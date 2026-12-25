import type { Metadata } from "next";
import { MagicWand, Play } from "@phosphor-icons/react/dist/ssr";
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
import { OwnToggle } from "@/components/MyDevices";
import { PageHead } from "@/components/PageHead";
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

  const way = "inline-flex h-11 shrink-0 items-center gap-2 rounded-[10px] border px-4.5 font-semibold no-underline active:scale-[0.98]";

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
          <span className="block w-[190px] shrink-0 text-fg-2 max-sm:w-[84px] [&_svg]:h-auto [&_svg]:w-full">
            <DeviceArt form={device.form} device={`${b}/${d}`} height={96} label={layoutFor(`${b}/${d}`) ? `Drawing of the ${title}` : `Drawing of a ${title}-style device`} />
          </span>
        }
        aside={<OwnToggle deviceKey={`${b}/${d}`} label={title} />}
      >
        <nav aria-label={`More for the ${device.name}`} className="relative mt-6 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-[15px] max-sm:mt-5 max-sm:-mx-4 max-sm:flex-nowrap max-sm:gap-x-2.5 max-sm:overflow-x-auto max-sm:px-4 max-sm:whitespace-nowrap max-sm:[scrollbar-width:none]">
          {playCount > 0 && (
            <Link href={`/play#${b}-${d}`} className={`${way} border-accent bg-accent text-on-accent hover:brightness-110`}>
              <Play size={17} weight="fill" aria-hidden="true" />
              Play in your browser
            </Link>
          )}
          <Link href={`/build?synth=${b}/${d}`} className={`${way} border-line-strong text-fg hover:border-accent sm:-ml-3`}>
            <MagicWand size={18} aria-hidden="true" />
            Make your own
          </Link>
          {quick.map(([label, href]) => (
            <Link key={href} href={href} className="py-1 text-fg-2 underline decoration-1 underline-offset-4 hover:text-fg max-sm:px-1.5">
              {label}
            </Link>
          ))}
        </nav>
      </PageHead>
      <FirmwareBrowser cards={list.map(toCard)} installDevice={installDevice} updatedAt={generatedAt} />
      {guide && (
        <section aria-labelledby="about-h" className="mt-14">
          <h2 id="about-h">Custom firmware on the {device.name}</h2>
          <div className="device-intro">
            {guide.intro.map((t, i) => (
              <p key={i}>
                <RichText text={t} />
              </p>
            ))}
          </div>
        </section>
      )}
      {installDevice && official && (
        <section id="official" aria-labelledby="official-h">
          <h2 id="official-h">Back to the official firmware</h2>
          <p className="prose">
            Changed your mind, or a firmware misbehaves? This puts M-VAVE&apos;s own firmware {official.version} back, the
            file M-VAVE publishes, checked against its known checksum.
          </p>
          <Installer
            pkg={official}
            pkgPath={`/api/package/official/${b}/${d}`}
            firmwareName={`the official firmware ${official.version}`}
            device={installDevice}
          />
        </section>
      )}
      {guide && (
        <section className="device-faq" aria-labelledby="faq-h">
          <h2 id="faq-h">{title} custom firmware: questions and answers</h2>
          {guide.faq.map((x) => (
            <details key={x.q}>
              <summary>{x.q}</summary>
              <p>
                <RichText text={x.a} />
              </p>
            </details>
          ))}
        </section>
      )}
      {reading.length > 0 && (
        <section aria-labelledby="reading-h" className="mt-12">
          <h2 id="reading-h">Guides for the {device.name}</h2>
          <ul className="grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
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
