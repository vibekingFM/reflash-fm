import { Play } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import type { ReactNode } from "react";
import type { FirmwareCard } from "@/lib/catalog";
import { FirmwarePicture } from "./FirmwarePicture";

/** The classes of a list of tiles: a row to swipe on a phone, a grid of up to five from there on. */
export const TILE_ROW =
  "relative m-0 grid list-none grid-cols-2 gap-4 p-0 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 max-sm:-mx-4 max-sm:flex max-sm:snap-x max-sm:scroll-px-4 max-sm:gap-3 max-sm:overflow-x-auto max-sm:px-4 max-sm:pb-1 max-sm:[scrollbar-width:none] max-sm:[&>li]:w-[46%] max-sm:[&>li]:shrink-0 max-sm:[&>li]:snap-start";
export const TILE_GRID = "relative m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5";

/**
 * One firmware as a tile. The tile opens its page and the round button plays it in the browser right away; with
 * `plays` the whole tile does.
 */
export function FirmwareTile({ c, meta, badge, plays = false }: { c: FirmwareCard; meta?: ReactNode; badge?: string; plays?: boolean }) {
  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-xl bg-raised shadow-card transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-lift motion-reduce:transform-none">
      <div className="relative">
        <FirmwarePicture c={c} className="aspect-[4/3] w-full" />
        {badge && <span className="absolute top-2 left-2 rounded-[6px] bg-accent px-2 py-0.5 text-[12px] font-semibold text-on-accent">{badge}</span>}
        {c.player && (
          <Link
            href={c.player}
            prefetch={false}
            title={`Play ${c.name} in your browser`}
            aria-label={`Play ${c.name} in your browser`}
            {...(plays ? { tabIndex: -1, "aria-hidden": true } : {})}
            className="absolute right-2 bottom-2 z-10 inline-flex size-11 items-center justify-center rounded-full bg-accent text-on-accent no-underline shadow-[0_2px_10px_rgba(0,0,0,0.5)] transition-transform hover:scale-108 active:scale-95"
          >
            <Play size={20} weight="fill" aria-hidden="true" />
          </Link>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col px-3.5 pt-3 pb-3.5 max-sm:px-3">
        <Link href={plays && c.player ? c.player : `/${c.id}`} className="truncate text-[17px] leading-tight font-bold tracking-[-0.015em] text-fg no-underline group-hover:text-accent-ink after:absolute after:inset-0 after:content-['']">
          {c.name}
        </Link>
        <span className="mt-1 line-clamp-2 text-[14px] leading-snug text-fg-2">{c.description}</span>
        <span className="mt-auto flex justify-between gap-2 pt-2.5 text-[13px] text-fg-3">
          <span className="truncate">{c.owner ? `by ${c.owner}` : c.deviceLabel}</span>
          {meta && <span className="shrink-0">{meta}</span>}
        </span>
      </div>
    </div>
  );
}
