import type { Metadata } from "next";
import Link from "next/link";
import { deviceTitle, firmwareHref, getDevice, recentlyUpdated, relativeDays } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Recently updated custom firmware",
  description: "Custom synth and music gear firmwares with the newest code changes on GitHub.",
  alternates: { canonical: "/new" },
};

export default function NewPage() {
  const list = recentlyUpdated(60);
  return (
    <>
      <p className="crumbs">
        <Link href="/">synthcoders.com</Link> / New
      </p>
      <section className="hero" style={{ paddingTop: 16 }}>
        <h1>Recently updated</h1>
        <p className="lead">Firmwares with the newest code changes, across all devices.</p>
      </section>
      <ul className="row-list">
        {list.map((f) => {
          const d = getDevice(f.brand, f.device);
          return (
            <li key={f.id}>
              <Link href={firmwareHref(f)}>
                <span className="fw-name">{f.name}</span>
                <span className="small muted">{d ? deviceTitle(d.brand, d.device) : ""}</span>
                <span className="fw-meta">{relativeDays(f.github?.pushedAt)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
