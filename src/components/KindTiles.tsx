import Link from "next/link";
import type { CSSProperties } from "react";
import type { FirmwareCard } from "@/lib/catalog";
import { groupColour, groupName, groupNote } from "@/lib/categories";
import { FirmwarePicture } from "./FirmwarePicture";

export type KindTile = { category: string; total: number; cover?: FirmwareCard };

/** The kinds of firmware for a synth, each a tile in its own colour with a screen of one of them. */
export function KindTiles({ kinds, device }: { kinds: KindTile[]; device: string }) {
  return (
    <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 lg:grid-cols-4 lg:gap-4">
      {kinds.map((k) => (
        <li key={k.category}>
          <Link
            href={`/${device}?type=${encodeURIComponent(k.category)}`}
            style={{ "--kind": groupColour(k.category) } as CSSProperties}
            className="kind group grid h-full min-h-[116px] grid-cols-[minmax(0,1fr)_auto] grid-rows-[auto_1fr] gap-x-3 rounded-2xl p-3.5 pl-5 no-underline max-sm:min-h-[112px] max-sm:p-3 max-sm:pl-3.5"
          >
            <span className="min-w-0 pt-1 max-sm:col-span-2 max-sm:pt-0.5">
              <span className="block text-[18px] leading-[1.15] font-semibold tracking-[-0.022em] text-balance max-sm:text-[16px]">{groupName(k.category)}</span>
              <span className="mt-1 block text-[14px] leading-snug opacity-85 max-sm:hidden">{groupNote(k.category)}</span>
            </span>
            {k.cover && (
              <span className="zoom row-span-2 block size-[88px] self-center overflow-hidden rounded-xl max-sm:col-start-2 max-sm:row-span-1 max-sm:row-start-2 max-sm:size-[58px] max-sm:self-end">
                <FirmwarePicture c={k.cover} className="size-full" />
              </span>
            )}
            <span className="col-start-1 row-start-2 self-end pb-1 text-[14px] font-medium tabular-nums opacity-85 max-sm:pb-0">{k.total}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
