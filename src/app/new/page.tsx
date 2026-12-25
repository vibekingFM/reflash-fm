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
      <section className="pt-4">
        <h1 className="m-0 text-[34px] leading-[1.1] font-extrabold tracking-[-0.035em] max-sm:text-[26px]">New and updated</h1>
        <p className="mt-2.5 max-w-[68ch] text-[17px] text-pretty text-fg-2 max-sm:text-[15px] mb-0">
          The latest changes across all synths.
        </p>
      </section>
      <FirmwareBrowser cards={firmwareOnly.map(toCard)} showDevice initialSort="updated" updatedAt={generatedAt} />
    </>
  );
}
