import Link from "next/link";

export default function NotFound() {
  return (
    <section className="hero">
      <h1>This page isn&apos;t in the catalog</h1>
      <p className="lead">The device or firmware may have moved. Start from the device list.</p>
      <p>
        <Link className="button" href="/devices">
          Browse all devices
        </Link>
      </p>
    </section>
  );
}
