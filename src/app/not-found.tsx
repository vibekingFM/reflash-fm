import Link from "next/link";
import { GlobalSearch } from "@/components/GlobalSearch";
import { firmwares, toCard } from "@/lib/catalog";

export default function NotFound() {
  return (
    <section className="hero">
      <h1>This page isn&apos;t in the catalog</h1>
      <p className="lead">The device or firmware may have moved or been renamed. Search for it by name, or start from the device list.</p>
      <div className="max-w-[640px]">
        <GlobalSearch cards={firmwares.map(toCard)} placeholder={`Search ${firmwares.length} firmwares and tools`} />
      </div>
      <p className="mt-6">
        <Link className="button" href="/devices">
          Browse all devices
        </Link>
      </p>
    </section>
  );
}
