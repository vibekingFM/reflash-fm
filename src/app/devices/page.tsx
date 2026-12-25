import type { Metadata } from "next";
import Link from "next/link";
import { SynthPicker } from "@/components/SynthPicker";
import { deviceTotal } from "@/lib/catalog";
import { deviceOptions } from "@/lib/deviceOptions";

export const metadata: Metadata = {
  title: "All devices with custom firmware",
  description: `${deviceTotal} synths, samplers, grooveboxes and controllers with custom or open firmware. Pick the maker, then your device.`,
  alternates: { canonical: "/devices" },
};

/** The same picker as on the start page: maker first, then the device (owner's wish, docs/KONZEPT.md). */
export default function DevicesPage() {
  const devices = deviceOptions();
  const choices = devices.filter((d) => d.choice);
  const makers = new Set(choices.map((d) => d.brand)).size;
  return (
    <>
      <p className="crumbs">
        <Link href="/">synthcoders.com</Link> / Synths
      </p>
      <section aria-labelledby="devices-h" className="pt-4">
        <h1 id="devices-h" className="m-0 text-[34px] leading-[1.1] font-extrabold tracking-[-0.035em] max-sm:text-[26px]">
          Which synth do you have?
        </h1>
        <p className="mt-2.5 max-w-[68ch] text-[17px] text-pretty text-fg-2 max-sm:text-[15px]">
          {choices.length} synths, samplers and grooveboxes from {makers} makers. Pick the maker first.
        </p>
        <SynthPicker devices={devices} />
      </section>
    </>
  );
}
