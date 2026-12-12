import type { Metadata } from "next";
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
  // Pages without words of ours get one line from the catalog, so every device page says what it offers.
  const summaryLine = [
    `${fwCount} custom ${fwCount === 1 ? "firmware" : "firmwares"}${toolCount ? ` and ${toolCount} ${toolCount === 1 ? "tool" : "tools"}` : ""} for the ${title}`,
    installCount ? `${installCount} install from the browser` : "",
    playCount ? `${playCount} can be played in the [browser emulator](/play) first` : "",
  ].filter(Boolean);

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
      <p className="crumbs">
        <Link href="/">synthcoders.com</Link> / <Link href="/devices">Devices</Link> / <Link href={`/${brand.slug}`}>{brand.name}</Link> /{" "}
        {device.name}
      </p>
      <section className="device-head">
        <DeviceArt form={device.form} device={`${b}/${d}`} height={96} label={layoutFor(`${b}/${d}`) ? `Drawing of the ${title}` : `Drawing of a ${title}-style device`} />
        <div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <h1 className="m-0">{title} custom firmware</h1>
            <OwnToggle deviceKey={`${b}/${d}`} label={title} />
          </div>
          <div className="device-intro">
            {guide ? (
              guide.intro.map((t, i) => (
                <p key={i}>
                  <RichText text={t} />
                </p>
              ))
            ) : (
              <p>
                <RichText text={`${summaryLine.join(", ").replace(/, ([^,]*)$/, summaryLine.length > 2 ? ", and $1" : " and $1")}. Back up your device before you install anything.`} />
              </p>
            )}
          </div>
        </div>
      </section>
      <FirmwareBrowser cards={list.map(toCard)} installDevice={installDevice} updatedAt={generatedAt} />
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
