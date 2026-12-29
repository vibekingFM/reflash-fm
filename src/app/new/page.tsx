import type { Metadata } from "next";
import { FirmwareBrowser } from "@/components/FirmwareBrowser";
import { PageHead } from "@/components/PageHead";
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
      <PageHead title="New and updated" here="New" text="The latest changes across all synths." />
      <FirmwareBrowser cards={firmwareOnly.map(toCard)} showDevice initialSort="updated" updatedAt={generatedAt} />
    </>
  );
}
