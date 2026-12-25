import Link from "next/link";
import type { FirmwareCard } from "@/lib/catalog";
import { groupColour, groupName, groupNote } from "@/lib/categories";
import { FirmwarePicture } from "./FirmwarePicture";

export type KindTile = { category: string; total: number; cover?: FirmwareCard };

/** The kinds of firmware for a synth as coloured tiles, each with a screen of one of them leaning in the corner. */
export function KindTiles({ kinds, device }: { kinds: KindTile[]; device: string }) {
  return (
    <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
      {kinds.map((k) => (
        <li key={k.category}>
          <Link
            href={`/${device}?type=${encodeURIComponent(k.category)}`}
            style={{ background: groupColour(k.category) }}
            className="group relative flex h-[132px] flex-col overflow-hidden rounded-xl p-4 text-white no-underline shadow-card transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-lift motion-reduce:transform-none max-sm:h-[124px] max-sm:p-3.5"
          >
            <span className="text-[19px] leading-tight font-bold tracking-[-0.02em] max-sm:text-[16px]">{groupName(k.category)}</span>
            <span className="mt-1 max-w-[62%] text-[14px] leading-snug text-white/90 max-sm:hidden">{groupNote(k.category)}</span>
            <span className="mt-auto text-[14px] font-semibold tabular-nums">{k.total}</span>
            {k.cover && (
              <FirmwarePicture
                c={k.cover}
                className="absolute! -right-3.5 -bottom-4 size-[104px] rotate-[18deg] rounded-lg shadow-[0_8px_22px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:rotate-[13deg] motion-reduce:transition-none max-sm:size-[88px]"
              />
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
