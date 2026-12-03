import Link from "next/link";
import { DeviceTile } from "@/components/DeviceTile";
import { GlobalSearch } from "@/components/GlobalSearch";
import {
  CLAIM_A,
  SITE_NAME,
  SITE_URL,
  deviceTotal,
  firmwareHref,
  firmwareOnly,
  firmwares,
  getDevice,
  deviceTitle,
  mostStarred,
  playable,
  recentlyUpdated,
  relativeDays,
  toCard,
  topDevices,
} from "@/lib/catalog";

export default function Home() {
  const devices = topDevices(11);
  const recent = recentlyUpdated(8);
  const starred = mostStarred(8);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    description: `Directory of custom, open source and vibe-coded firmware for ${deviceTotal} music devices.`,
  };

  const label = (id: string) => {
    const f = firmwares.find((x) => x.id === id)!;
    const d = getDevice(f.brand, f.device);
    return d ? deviceTitle(d.brand, d.device) : "";
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="hero">
        <h1>
          {CLAIM_A} The community made <span className="accent">{firmwareOnly.length} more</span>.
        </h1>
        <p className="lead">
          Custom and vibe-coded firmware for {deviceTotal} synths, samplers and grooveboxes. Pick your device, compare
          what the community built, and go straight to the source.
        </p>
        <GlobalSearch cards={firmwares.map(toCard)} placeholder={`Search ${firmwares.length} firmwares and tools`} />
      </section>

      <section aria-labelledby="devices-h">
        <h2 id="devices-h">Pick your device</h2>
        <ul className="device-grid">
          {devices.map(({ brand, device }) => (
            <li key={`${brand.slug}/${device.slug}`}>
              <DeviceTile brand={brand} device={device} />
            </li>
          ))}
          <li>
            <Link href="/devices" className="device-tile" style={{ display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", minHeight: 120 }}>
              <span className="name">All {deviceTotal} devices</span>
              <span className="count">by brand →</span>
            </Link>
          </li>
        </ul>
      </section>

      <section className="play-teaser" aria-labelledby="play-h">
        <div>
          <h2 id="play-h">Play before you flash</h2>
          <p>
            {playable().length} FM-1 and SMK-37 firmwares run right in your browser: the real package on an emulated
            device, played with your computer keyboard or a MIDI keyboard.
          </p>
        </div>
        <Link href="/play" className="button button-primary">
          ▶ Open the player
        </Link>
      </section>

      <div className="detail" style={{ marginTop: 8 }}>
        <section aria-labelledby="recent-h">
          <h2 id="recent-h">Recently updated</h2>
          <ul className="row-list">
            {recent.map((f) => (
              <li key={f.id}>
                <Link href={firmwareHref(f)}>
                  <span className="fw-name">{f.name}</span>
                  <span className="small muted">{label(f.id)}</span>
                  <span className="fw-meta">{relativeDays(f.github?.pushedAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="small" style={{ marginTop: 10 }}>
            <Link href="/new">All recent updates →</Link>
          </p>
        </section>
        <section aria-labelledby="starred-h">
          <h2 id="starred-h">Most starred on GitHub</h2>
          <ul className="row-list">
            {starred.map((f) => (
              <li key={f.id}>
                <Link href={firmwareHref(f)}>
                  <span className="fw-name">{f.name}</span>
                  <span className="small muted">{label(f.id)}</span>
                  <span className="fw-meta">★ {f.github?.stars}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
