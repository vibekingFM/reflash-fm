import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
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
      <PageHead title="Which synth do you have?" here="Synths" text={`${choices.length} synths, samplers and grooveboxes from ${makers} makers. Pick the maker first.`} />
      <section aria-label="Pick your synth" className="pt-2">
        <SynthPicker devices={devices} />
      </section>
    </>
  );
}
