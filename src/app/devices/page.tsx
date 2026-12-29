import { CaretRight } from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/PageHead";
import { Section } from "@/components/Section";
import { SYNTH_ROW, SynthGroups, SynthRow } from "@/components/SynthGroups";
import { deviceTotal } from "@/lib/catalog";
import { deviceOptions, otherMakers } from "@/lib/deviceOptions";

export const metadata: Metadata = {
  title: "All devices with custom firmware",
  description: `${deviceTotal} synths, samplers, grooveboxes and controllers with custom or open firmware. Pick your device to see what runs on it.`,
  alternates: { canonical: "/devices" },
};

/** All synths on one page, under their makers (owner, 2026-12-25: no going through makers one by one). */
export default function DevicesPage() {
  const devices = deviceOptions();
  return (
    <>
      <PageHead title="Which synth do you have?" here="Synths" />
      <SynthGroups
        devices={devices}
        className="-mx-2.5 mt-9 gap-x-10 max-sm:mt-6 sm:columns-2 lg:columns-3"
        heading="px-2.5 pb-2"
        row={(d) => (
          <Link href={`/${d.key}`} className={`${SYNTH_ROW} min-h-17 hover:bg-fill`}>
            <SynthRow d={d} end={<CaretRight size={14} weight="bold" aria-hidden="true" className="shrink-0 text-fg-3" />} />
          </Link>
        )}
      />
      <Section id="more" title="More makers" note="Not here? A synth joins once there are three firmwares for it." className="scroll-mt-24">
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
          {otherMakers().map((m) => (
            <li key={m.href}>
              <Link href={m.href} className="btn">
                {m.name}
              </Link>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
