import Link from "next/link";

export default function NotFound() {
  return (
    <section className="hero">
      <h1>This page isn&apos;t in the catalog</h1>
      <p className="lead">The device or firmware may have moved or been renamed. Search for it by name at the top, or pick your synth.</p>
      <p className="mt-6">
        <Link className="button" href="/devices">
          All synths
        </Link>
      </p>
    </section>
  );
}
