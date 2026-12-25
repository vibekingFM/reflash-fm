import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeviceGrid } from "@/components/DeviceTile";
import { PageHead } from "@/components/PageHead";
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
      <PageHead crumbs={[["/devices", "Synths"]]} title={`${brand.name} custom firmware`} here={brand.name} text={"Pick your synth to see its firmwares, mods and tools."} />
      <div className="mt-10 max-sm:mt-7">
      <DeviceGrid
        choices={popularDevices()
          .filter((x) => x.brand.slug === brand.slug)
          .map(({ device }) => ({
            key: `${brand.slug}/${device.slug}`,
            label: `${brand.name} ${device.name}`,
            name: device.name.startsWith("Various") ? "Other devices" : device.name,
            form: device.form,
            firmwareCount: device.firmwareCount,
            toolCount: device.count - device.firmwareCount,
          }))}
      />
      </div>
    </>
  );
}
