import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FirmwareLinks } from "@/components/FirmwareLinks";
import { Installer } from "@/components/Installer";
import { Thumb } from "@/components/Thumb";
import {
  INSTALL_DEVICES,
  SITE_URL,
  feedbackUrl,
  notesUrl,
  deviceHref,
  deviceTitle,
  firmwareHref,
  firmwares,
  firmwaresFor,
  getDevice,
  getFirmware,
  playerHref,
  relativeDays,
} from "@/lib/catalog";

// Fully static, so unknown slugs return a real 404 instead of a streamed one.
export const ensureStatic = "navigation";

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
  return {
    title: `${f.name} for ${title}`,
    description: `${f.name}: ${f.description} ${f.kind === "tool" ? "Tool" : "Custom firmware"} for the ${title}.`.slice(0, 300),
    alternates: { canonical: firmwareHref(f) },
    ...(f.image ? { openGraph: { images: [f.image.src] } } : {}),
  };
}

export default async function FirmwarePage({ params }: { params: Params }) {
  const { brand: b, device: d, slug } = await params;
  const f = getFirmware(b, d, slug);
  const hit = getDevice(b, d);
  if (!f || !hit) notFound();
  const { brand, device } = hit;
  const title = deviceTitle(brand, device);
  const g = f.github;
  const isGitHub = !!g;
  const screens = f.screens ?? [];
  const installDevice = f.install ? INSTALL_DEVICES[`${b}/${d}`] : undefined;
  const related = firmwaresFor(b, d)
    .filter((x) => x.id !== f.id && x.kind === f.kind)
    .sort((x, y) => Number(y.category === f.category) - Number(x.category === f.category) || (y.github?.stars ?? 0) - (x.github?.stars ?? 0))
    .slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: f.name,
        description: f.description,
        url: `${SITE_URL}${firmwareHref(f)}`,
        ...(screens.length ? { screenshot: screens } : f.image ? { screenshot: f.image.src } : {}),
        sameAs: f.url,
        applicationCategory: "MultimediaApplication",
        applicationSubCategory: f.category,
        operatingSystem: title,
        ...(g?.license ? { license: `https://spdx.org/licenses/${g.license}.html` } : {}),
        ...(g?.release ? { softwareVersion: g.release.tag } : {}),
        ...(g?.pushedAt ? { dateModified: g.pushedAt } : {}),
        ...(f.paid ? {} : { offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } }),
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

  const facts: [string, React.ReactNode][] = [
    ["Device", <Link key="d" href={deviceHref(b, d)}>{title}</Link>],
    ["Category", f.category],
    ["Type", f.kind === "tool" ? "Tool" : "Firmware"],
    ["Status", f.status === "Listed" ? "Not stated" : f.status],
    ["License", g?.license ?? (isGitHub ? "Not stated" : "See project page")],
    ["GitHub stars", g?.stars != null ? `★ ${g.stars}` : "Not fetched yet"],
    ["Last code update", relativeDays(g?.pushedAt) ?? "Not fetched yet"],
    ["Latest release", g?.release ? `${g.release.tag} (${relativeDays(g.release.date)})` : "Not fetched yet"],
    ["Price", f.paid ? "Paid" : "Free"],
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <p className="crumbs">
        <Link href="/">reflash.fm</Link> / <Link href={`/${brand.slug}`}>{brand.name}</Link> /{" "}
        <Link href={deviceHref(b, d)}>{device.name}</Link> / {f.name}
      </p>

      <div className="detail">
        <div>
          <Thumb
            name={f.name}
            category={f.category}
            src={f.image?.src}
            alt={f.image?.alt}
            display={f.image?.display}
            height={300}
            fit="contain"
          />
          {screens.length > 1 && (
            <ul className="screens" aria-label={`More screens of ${f.name}`}>
              {screens.slice(1).map((src, i) => (
                <li key={src}>
                  <a href={src} rel="noopener">
                    {/* eslint-disable-next-line @next/next/no-img-element -- hotlinked from the project's repo */}
                    <img src={src} alt={`${f.name} screen ${i + 2}`} loading="lazy" referrerPolicy="no-referrer" />
                  </a>
                </li>
              ))}
            </ul>
          )}
          <p className="muted small" style={{ marginTop: 6 }}>
            {f.image?.display ? (
              <>
                Screen captures from the project&apos;s{" "}
                <a href={f.url} rel="noopener">
                  repository
                </a>
                .
              </>
            ) : f.image ? (
              <>
                Image from the project&apos;s{" "}
                <a href={f.url} rel="noopener">
                  README
                </a>
                .
              </>
            ) : (
              "Illustration. The developer can add a real screenshot with a reflash.json file."
            )}
          </p>
          <div className="actions">
            {installDevice && (
              <a className="button button-primary" href="#install">
                Install on your {installDevice.label}
              </a>
            )}
            {playerHref(f) && (
              <Link className="button" href={playerHref(f)!}>
                ▶ Play in your browser
              </Link>
            )}
            <a className={`button ${installDevice ? "" : "button-primary"}`} href={f.url} rel="noopener">
              {isGitHub ? "View source on GitHub" : "Open project page"} ↗
            </a>
            <Link className="button" href="/about#safety">
              How to back up first
            </Link>
          </div>
          <FirmwareLinks
            name={f.name}
            variant="labels"
            set={{ links: f.links, notes: notesUrl(f), feedback: feedbackUrl(f) }}
          />
        </div>

        <div>
          <p className="small muted" style={{ margin: "0 0 4px" }}>
            {title} · {f.category}
          </p>
          <h1>{f.name}</h1>
          <p style={{ fontSize: 17 }}>
            {f.name} is {f.kind === "tool" ? "a tool" : "a custom firmware"} for the {title}. {f.description}
          </p>
          <table className="facts">
            <tbody>
              {facts.map(([k, v]) => (
                <tr key={k}>
                  <th scope="row">{k}</th>
                  <td>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {f.install && installDevice && (
        <section id="install" aria-label={`Install ${f.name}`} style={{ marginTop: 28 }}>
          <Installer
            pkg={f.install}
            pkgPath={`/api/package/${f.id}`}
            firmwareName={f.name}
            device={installDevice}
            sourceHref={f.url}
          />
          <p className="small muted" style={{ marginTop: 8 }}>
            Want the stock firmware back later? <Link href={`${deviceHref(b, d)}#official`}>Back to the official firmware</Link>
            {b === "m-vave" && d === "smk-37" ? " (FM-1 only for now; for the SMK-37 use M-VAVE's update tool)." : "."}
          </p>
        </section>
      )}

      <section aria-labelledby="reports-h">
        <h2 id="reports-h">Ratings and &quot;works on my unit&quot; reports</h2>
        <p className="note">
          No reports yet. Ratings and hardware reports open with user accounts. Until then, check the project&apos;s issues
          on {isGitHub ? <a href={`${f.url}/issues`} rel="noopener">GitHub</a> : "its project page"} before you flash.
        </p>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="rel-h">
          <h2 id="rel-h">More for the {title}</h2>
          <ul className="card-grid">
            {related.map((r) => (
              <li key={r.id}>
                <Link href={firmwareHref(r)} className="fw-card">
                  <Thumb name={r.name} category={r.category} src={r.image?.src} display={r.image?.display} height={118} />
                  <span className="fw-name">{r.name}</span>
                  <span className="fw-meta">{r.category}</span>
                  <span className="fw-desc">{r.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
