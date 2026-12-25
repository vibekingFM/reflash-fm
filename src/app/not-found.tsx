import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-[620px] py-28 text-center max-sm:py-16">
      <h1 className="m-0 text-[clamp(32px,4.4vw,52px)] leading-[1.05] font-bold tracking-[-0.04em] text-balance">This page isn&apos;t in the catalog</h1>
      <p className="mt-4 mb-0 text-[19px] leading-[1.45] text-pretty text-fg-2 max-sm:text-[17px]">The device or firmware may have moved or been renamed. Search for it by name at the top, or pick your synth.</p>
      <p className="mt-8 mb-0">
        <Link className="btn btn-main btn-lg" href="/devices">
          All synths
        </Link>
      </p>
    </section>
  );
}
