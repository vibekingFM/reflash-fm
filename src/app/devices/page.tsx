import type { Metadata } from "next";
import Link from "next/link";
import { DeviceTile } from "@/components/DeviceTile";
import { brands, deviceTotal } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "All devices with custom firmware",
  description: `${deviceTotal} synths, samplers, grooveboxes and controllers with custom or open firmware, sorted by brand.`,
  alternates: { canonical: "/devices" },
};

export default function DevicesPage() {
  return (
    <>
      <p className="crumbs">
        <Link href="/">synthcoders</Link> / Devices
      </p>
      <section className="hero" style={{ paddingTop: 16 }}>
        <h1>All devices</h1>
        <p className="lead">
          {deviceTotal} devices from {brands.length} brands have custom firmware, mods or tools.
        </p>
      </section>
      {brands.map((b) => (
        <section key={b.slug} className="brand-block" aria-labelledby={`b-${b.slug}`}>
          <h2 id={`b-${b.slug}`}>
            <Link href={`/${b.slug}`}>{b.name}</Link>
          </h2>
          <ul className="device-grid">
            {b.devices.map((d) => (
              <li key={d.slug}>
                <DeviceTile brand={b} device={d} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
