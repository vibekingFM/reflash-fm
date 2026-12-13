import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { EmulatorFrame } from "@/components/EmulatorFrame";
import { PlayAnother } from "@/components/PlayAnother";
import { ControlsMap } from "@/components/ControlsMap";
import { FirmwareLinks } from "@/components/FirmwareLinks";
import { controlsFor } from "@/data/controls";
import emulatorClocks from "@/data/emulator-clocks.json";
import { layoutFor } from "@/lib/layouts";
import { PlayerInstall } from "@/components/PlayerInstall";
import { Thumb } from "@/components/Thumb";
import {
  EMULATOR,
  INSTALL_DEVICES,
  SITE_URL,
  deviceHref,
  deviceTitle,
  fallbackHref,
  feedbackUrl,
  firmwareHref,
  firmwareLink,
  websiteOf,
  getDevice,
  getFirmware,
  notesUrl,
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
  const others = playable()
    .filter((x) => x.brand === b && x.device === d && x.id !== f.id)
    .sort((x, y) => (y.github?.stars ?? 0) - (x.github?.stars ?? 0));

  return (
    <>
      <p className="crumbs">
        <Link href="/">synthcoders.com</Link> / <Link href="/play">Play</Link> / <Link href={`/play#${b}-${d}`}>{hit.device.name}</Link>{" "}
        / {f.name}
      </p>
      <h1 style={{ marginBottom: 4 }}>Play {f.name}</h1>
      <p className="muted play-lead" style={{ marginTop: 0 }}>
        The real {f.install.version ? `${f.install.version} ` : ""}package, running on an emulated {title}. Nothing is
        installed; try it, then flash it if you like it.
      </p>

      <div className="player">
        <EmulatorFrame base={EMULATOR.local[`${b}/${d}`] ?? base} full={base} packagePath={`/api/package/${f.id}`} name={f.name} mhz={(emulatorClocks as Record<string, number>)[f.id]} />

        <PlayAnother device={hit.device.name} options={others.map((o) => ({ href: playerHref(o)!, name: o.name, category: o.category }))} />

        <aside className="player-side" aria-label={`About ${f.name}`}>
          <div className="player-thumb">
            <Thumb name={f.name} category={f.category} src={f.image?.src} alt={f.image?.alt} display={f.image?.display} logo={f.image?.logo} height={150} fit="contain" />
          </div>
          <p className="small muted" style={{ margin: "10px 0 2px" }}>
            {title} · {f.category}
          </p>
          <p style={{ margin: 0 }}>{f.description}</p>
          <div className="player-actions">
            <PlayerInstall id={f.id} name={f.name} pkg={f.install} sourceHref={f.url} device={installDevice} installPage={f.installPage} installHere={f.installHere} />
            <Link className="button" href={firmwareHref(f)}>
              Details and screens
            </Link>
          </div>
          <FirmwareLinks name={f.name} variant="labels" set={{ links: f.links, notes: notesUrl(f), feedback: feedbackUrl(f) }} />

          {others.length > 0 && (
            <>
              <h2 className="player-h player-others">Play another {hit.device.name} firmware</h2>
              <ul className="player-list player-others">
                {others.map((o) => (
                  <li key={o.id}>
                    <Link href={playerHref(o)!}>
                      <span>{o.name}</span>
                      <span className="small muted">{o.category}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </aside>
      </div>

      {controlsFor(f.id) && layoutFor(`${b}/${d}`) && (
        <ControlsMap layout={layoutFor(`${b}/${d}`)!} sheet={controlsFor(f.id)!} name={f.name} device={title} />
      )}

      <p className="small muted" style={{ marginTop: 18 }}>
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
