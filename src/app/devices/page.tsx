import type { Metadata } from "next";
import Link from "next/link";
import { DeviceGrid, type DeviceChoice } from "@/components/MyDevices";
import { brands, deviceTotal, popularDevices } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "All devices with custom firmware",
  description: `${deviceTotal} synths, samplers, grooveboxes and controllers with custom or open firmware, sorted by maker.`,
  alternates: { canonical: "/devices" },
};

export default function DevicesPage() {
  const ranked: DeviceChoice[] = popularDevices().map(({ brand, device }) => ({
    key: `${brand.slug}/${device.slug}`,
    brand: brand.name,
    name: device.name.startsWith("Various") ? "Other devices" : device.name,
    form: device.form,
    firmwareCount: device.firmwareCount,
    toolCount: device.count - device.firmwareCount,
  }));
  // Sorted by maker first (owner's wish, docs/KONZEPT.md), A to Z; within a maker the most active device first.
  const byMaker = [...brands]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((b) => ({ ...b, choices: ranked.filter((c) => c.key.startsWith(`${b.slug}/`)) }))
    .filter((b) => b.choices.length > 0);

  return (
    <>
      <p className="crumbs">
        <Link href="/">synthcoders.com</Link> / Devices
      </p>
      <section className="pt-4">
        <h1 className="m-0 text-4xl font-semibold tracking-tight">All devices</h1>
        <p className="mt-3 max-w-[65ch] text-lg text-fg-2">
          {deviceTotal} devices from {byMaker.length} makers, A to Z. Within each maker, the most active device comes first.
        </p>
        <nav aria-label="Makers" className="mt-5">
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {byMaker.map((b) => (
              <li key={b.slug}>
                <a
                  href={`#maker-${b.slug}`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 text-sm text-fg no-underline hover:border-accent"
                >
                  {b.name}
                  <span className="text-fg-3">{b.choices.length}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      {byMaker.map((b) => (
        <section key={b.slug} id={`maker-${b.slug}`} aria-labelledby={`maker-${b.slug}-h`} className="mt-10 scroll-mt-6">
          <h2 id={`maker-${b.slug}-h`} className="m-0 text-xl font-semibold">
            <Link href={`/${b.slug}`} className="text-fg no-underline hover:text-accent">
              {b.name}
            </Link>
          </h2>
          <DeviceGrid choices={b.choices} />
        </section>
      ))}
    </>
  );
}
