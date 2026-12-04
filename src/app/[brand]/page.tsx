import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DeviceTile } from "@/components/DeviceTile";
import { brands, getBrand } from "@/lib/catalog";

// Fully static, so unknown slugs return a real 404 instead of a streamed one.
export const ensureStatic = "navigation";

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
        <Link href="/">synthcoders</Link> / <Link href="/devices">Devices</Link> / {brand.name}
      </p>
      <section className="hero" style={{ paddingTop: 16 }}>
        <h1>{brand.name} custom firmware</h1>
        <p className="lead">Pick a {brand.name} device to see its firmwares, mods and tools.</p>
      </section>
      <ul className="device-grid">
        {brand.devices.map((d) => (
          <li key={d.slug}>
            <DeviceTile brand={brand} device={d} />
          </li>
        ))}
      </ul>
    </>
  );
}
