/* eslint-disable @next/next/no-img-element -- the maker's GitHub avatar */
import type { Form } from "@/lib/catalog";
import { DeviceArt } from "./DeviceArt";

/**
 * Title card for a firmware without any picture of its own: its name, the device and the maker,
 * set like a record sleeve. Makers replace it with real screenshots through a synthcoders.json file.
 */
export function Cover({ name, category, owner, form }: { name: string; category: string; owner?: string | null; form?: Form }) {
  // Fit the longest word on one line: about 0.6 em per character across 86% of the card.
  const longest = Math.max(...name.split(/\s+/).map((w) => w.length), 1);
  const fontSize = `${Math.max(6, Math.min(16, 86 / (longest * 0.6), 200 / name.length)).toFixed(1)}cqw`;
  return (
    <span className="@container block h-full w-full self-stretch">
    <span className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#141413] p-[7cqw] text-[#ECEAE4]">
      {form && (
        <span className="pointer-events-none absolute right-[-12cqw] bottom-[18cqw] w-[80cqw] text-[#ECEAE4] opacity-[0.07]" aria-hidden="true">
          <DeviceArt form={form} height={200} />
        </span>
      )}
      <span className="relative text-[4.5cqw] font-medium tracking-wide text-[#a9d1ce] uppercase">{category}</span>
      <span className="relative font-semibold leading-[1.05] tracking-tight [overflow-wrap:anywhere]" style={{ fontSize }}>
        {name}
      </span>
      <span className="relative flex items-center gap-[2.5cqw] text-[4.5cqw] text-[#B4B2A9]">
        {owner ? (
          <>
            <img src={`https://github.com/${owner}.png?size=64`} alt="" loading="lazy" referrerPolicy="no-referrer" className="size-[7cqw] rounded-full" />
            <span className="truncate">by {owner}</span>
          </>
        ) : (
          <span>&nbsp;</span>
        )}
      </span>
    </span>
    </span>
  );
}
