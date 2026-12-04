import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DeviceArt } from "@/components/DeviceArt";
import { layoutFor } from "@/lib/layouts";
import { FirmwareBrowser } from "@/components/FirmwareBrowser";
import { Installer } from "@/components/Installer";
import { OwnToggle } from "@/components/MyDevices";
import {
  INSTALL_DEVICES,
  OFFICIAL_PACKAGES,
  SITE_URL,
  allDevices,
  deviceHref,
  deviceTitle,
  firmwaresFor,
  generatedAt,
  getDevice,
  toCard,
} from "@/lib/catalog";

// Fully static, so unknown slugs return a real 404 instead of a streamed one.
export const ensureStatic = "navigation";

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
  const names = list.slice(0, 4).map((f) => f.name).join(", ");
  return {
    title: `${title} custom firmware`,
    description: `${hit.device.firmwareCount} custom firmwares for the ${title}${names ? `, including ${names}` : ""}. Compare, filter and find installers.`,
    alternates: { canonical: deviceHref(brand, device) },
  };
}

export default async function DevicePage({ params }: { params: Params }) {
  const { brand: b, device: d } = await params;
  const hit = getDevice(b, d);
  if (!hit) notFound();
  const { brand, device } = hit;
  const title = deviceTitle(brand, device);
  const list = firmwaresFor(b, d);
  const fwCount = list.filter((f) => f.kind === "firmware").length;
  const installCount = list.filter((f) => f.install).length;
  const installDevice = INSTALL_DEVICES[`${b}/${d}`];
  const official = OFFICIAL_PACKAGES[`${b}/${d}`];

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
          <p className="lead" style={{ color: "var(--text-2)", margin: 0 }}>
            {fwCount} firmware{fwCount === 1 ? "" : "s"} and {list.length - fwCount} tools for the {title}. Back up your device
            before you flash anything.
            {installCount > 0 && (
              <>
                {" "}
                <strong>{installCount} install straight from this page</strong>: connect your {installDevice?.label ?? "device"} by
                USB and press Install (Chrome or Edge).
              </>
            )}
          </p>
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
    </>
  );
}
