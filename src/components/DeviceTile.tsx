import Link from "next/link";
import type { Form } from "@/lib/catalog";
import { DeviceArt } from "./DeviceArt";

export type DeviceChoice = { key: string; name: string; form: Form; firmwareCount: number; toolCount?: number };

/** A maker's synths as tiles that open their lists. */
export function DeviceGrid({ choices }: { choices: DeviceChoice[] }) {
  return (
    <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
      {choices.map((d) => (
        <li key={d.key} className="min-w-0">
          <Link href={`/${d.key}`} className="tile flex h-full flex-col p-5 text-fg no-underline max-sm:p-4">
            <span className="flex h-[126px] items-center justify-center text-fg-2 max-sm:h-[92px] [&_svg]:h-auto [&_svg]:max-h-[84px] [&_svg]:w-auto [&_svg]:max-w-full max-sm:[&_svg]:max-h-[56px]">
              <DeviceArt form={d.form} device={d.key} height={84} />
            </span>
            <span className="mt-auto pt-5 text-[18px] leading-tight font-semibold tracking-[-0.02em] max-sm:pt-3 max-sm:text-[16px]">{d.name}</span>
            <span className="mt-1 text-[14px] text-fg-3 max-sm:text-[13px]">
              {d.firmwareCount} firmware{d.firmwareCount === 1 ? "" : "s"}
              {d.toolCount ? `, ${d.toolCount} tool${d.toolCount === 1 ? "" : "s"}` : ""}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
