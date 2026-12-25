import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DeviceGrid } from "@/components/MyDevices";
import { brands, getBrand, popularDevices } from "@/lib/catalog";

// Only the pages built ahead exist, so unknown slugs return a real 404.
export const dynamicParams = false;

type Params = Promise<{ brand: string }>;

export function generateStaticParams() {
  return brands.map((b) => ({ brand: b.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const brand = getBrand((await params).brand);
  if (!brand) return {};
  const n = brand.devices.reduce((s, d) => s + d.firmwareCount, 0);
  return {
    title: `${brand.name} custom firmware`,
    description: `${n} custom and open source firmwares for ${brand.devices.length} ${brand.name} devices, with tools and installers.`,
    alternates: { canonical: `/${brand.slug}` },
  };
}

export default async function BrandPage({ params }: { params: Params }) {
  const brand = getBrand((await params).brand);
  if (!brand) notFound();
  return (
    <>
      <p className="crumbs">
        <Link href="/">synthcoders.com</Link> / <Link href="/devices">Synths</Link> / {brand.name}
      </p>
      <section className="pt-4">
        <h1 className="m-0 text-[34px] leading-[1.1] font-extrabold tracking-[-0.035em] max-sm:text-[26px]">{brand.name} custom firmware</h1>
        <p className="mt-2.5 max-w-[68ch] text-[17px] text-pretty text-fg-2 max-sm:text-[15px]">Pick a {brand.name} device to see its firmwares, mods and tools.</p>
      </section>
      <DeviceGrid
        choices={popularDevices()
          .filter((x) => x.brand.slug === brand.slug)
          .map(({ device }) => ({
            key: `${brand.slug}/${device.slug}`,
            brand: brand.name,
            name: device.name.startsWith("Various") ? "Other devices" : device.name,
            form: device.form,
            firmwareCount: device.firmwareCount,
            toolCount: device.count - device.firmwareCount,
          }))}
      />
    </>
  );
}
