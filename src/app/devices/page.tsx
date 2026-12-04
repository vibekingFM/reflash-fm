import type { Metadata } from "next";
import Link from "next/link";
import { DeviceGrid, type DeviceChoice } from "@/components/MyDevices";
import { brands, deviceTotal, popularDevices } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "All devices with custom firmware",
  description: `${deviceTotal} synths, samplers, grooveboxes and controllers with custom or open firmware, the most active first.`,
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

  return (
    <>
      <p className="crumbs">
        <Link href="/">synthcoders.com</Link> / Devices
      </p>
      <section className="pt-4">
        <h1 className="m-0 text-4xl font-semibold tracking-tight">All devices</h1>
        <p className="mt-3 max-w-[65ch] text-lg text-fg-2">
          {deviceTotal} devices from {brands.length} brands, the most active first: most firmware, most GitHub stars.
        </p>
      </section>

      <DeviceGrid choices={ranked} />

      <section aria-labelledby="brands-h" className="mt-14">
        <h2 id="brands-h" className="m-0 text-xl font-semibold">
          By brand
        </h2>
        <ul className="mt-4 grid list-none grid-cols-2 gap-x-6 gap-y-2 p-0 sm:grid-cols-3 lg:grid-cols-5">
          {brands.map((b) => (
            <li key={b.slug}>
              <Link href={`/${b.slug}`} className="text-fg no-underline hover:text-accent">
                {b.name}
              </Link>{" "}
              <span className="text-sm text-fg-3">{b.devices.length}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
