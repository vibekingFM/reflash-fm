import type { Metadata } from "next";
import Link from "next/link";
import { FirmwareBrowser } from "@/components/FirmwareBrowser";
import { firmwareOnly, generatedAt, toCard } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "New and recently updated custom firmware",
  description: "Custom synth and music gear firmwares with the newest code changes on GitHub, across all devices.",
  alternates: { canonical: "/new" },
};

/** The full list, as on a device page, across all devices and newest changes first (owner's wish, docs/KONZEPT.md). */
export default function NewPage() {
  return (
    <>
      <p className="crumbs">
        <Link href="/">synthcoders.com</Link> / New
      </p>
      <section className="pt-4 pb-2">
        <h1 className="m-0 text-4xl font-semibold tracking-tight">New and updated</h1>
        <p className="mt-3 max-w-[65ch] text-lg text-fg-2">
          Firmwares with the newest code changes, across all devices. Sort by newly added, stars or likes to see them another way.
        </p>
      </section>
      <FirmwareBrowser cards={firmwareOnly.map(toCard)} showDevice initialSort="updated" updatedAt={generatedAt} />
    </>
  );
}
