import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ControlsMap } from "@/components/ControlsMap";
import { FirmwareView } from "@/components/FirmwareView";
import { controlsFor } from "@/data/controls";
import { layoutFor } from "@/lib/layouts";
import {
  EMULATOR,
  INSTALL_DEVICES,
  SITE_URL,
  deviceHref,
  deviceTitle,
  fallbackHref,
  firmwareHref,
  firmwareLink,
  websiteOf,
  getDevice,
  getFirmware,
  playable,
  playerHref,
} from "@/lib/catalog";

// Pages are built ahead. An address that is no longer one (a firmware hidden or dropped from the catalog, a device
// with too few firmwares) is answered on request with a permanent redirect to what is left (its firmware page, or fallbackHref), so
// links and search results keep working; anything else is a 404.
export const dynamicParams = true;

type Params = Promise<{ brand: string; device: string; slug: string }>;

export function generateStaticParams() {
  return playable().map((f) => ({ brand: f.brand, device: f.device, slug: f.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { brand, device, slug } = await params;
  const f = getFirmware(brand, device, slug);
  const hit = getDevice(brand, device);
  if (!f || !hit || !playerHref(f)) return {};
  const title = deviceTitle(hit.brand, hit.device);
  return {
    title: `Play ${f.name} in your browser (${title} emulator)`,
    description: `Play ${f.name} online in a ${title} emulator before you flash it: the real firmware running in your browser, with your computer keyboard or a MIDI keyboard. Free, nothing to install.`,
    alternates: { canonical: playerHref(f)! },
    ...(f.image ? { openGraph: { images: [f.image.src] } } : {}),
  };
}

export default async function PlayerPage({ params }: { params: Params }) {
  const { brand: b, device: d, slug } = await params;
  const f = getFirmware(b, d, slug);
  const hit = getDevice(b, d);
  const base = EMULATOR.pages[`${b}/${d}`];
  const installDevice = INSTALL_DEVICES[`${b}/${d}`];
  if (!f || !hit || !f.install || !base || !installDevice) {
    const to = f && hit ? firmwareHref(f) : fallbackHref(b, d);
    if (to) permanentRedirect(to);
    notFound();
  }
  const title = deviceTitle(hit.brand, hit.device);

  return (
    <>
      <FirmwareView key={f.id} f={f} brand={hit.brand} device={hit.device} running />

      {controlsFor(f.id) && layoutFor(`${b}/${d}`) && (
        <ControlsMap layout={layoutFor(`${b}/${d}`)!} sheet={controlsFor(f.id)!} name={f.name} device={title} />
      )}

      <p className="mt-16 mb-0 max-w-[90ch] text-[14px] leading-relaxed text-fg-3">
        This is the real {f.install.version ? `${f.install.version} ` : ""}firmware on an emulated {title}, and nothing gets installed.{" "}
        Emulation by{" "}
        <a href={EMULATOR.repo} rel="noopener">
          {EMULATOR.name}
        </a>{" "}
        by {EMULATOR.author} ({EMULATOR.license}), run from our own copy of it. It runs the device&apos;s own chip code, so what you hear is the
        firmware itself; timing and sound can still differ a little from the hardware. Firmware by its developer:{" "}
        <a href={firmwareLink(f)} rel="noopener">
          {websiteOf(f) ? "website" : "source"}
        </a>
        . <Link href={deviceHref(b, d)}>All {title} firmware</Link>.
      </p>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: `Play ${f.name} in your browser`,
            url: `${SITE_URL}${playerHref(f)}`,
            about: { "@type": "SoftwareApplication", name: f.name, url: `${SITE_URL}${firmwareHref(f)}` },
          }),
        }}
      />
    </>
  );
}
