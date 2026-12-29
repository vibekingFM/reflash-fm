"use client";

import { Play } from "@phosphor-icons/react";
import Link from "next/link";
import { ViewTransition, type ReactNode } from "react";
import type { FirmwareCard } from "@/lib/catalog";
import { useCarry } from "@/lib/useCarry";
import { FirmwarePicture } from "./FirmwarePicture";
import { PlayLink } from "./PlayLink";

/** The classes of a list of tiles: a row to swipe on a phone, a grid of up to five from there on. */
export const TILE_ROW =
  "relative m-0 grid list-none grid-cols-2 gap-x-5 gap-y-8 p-0 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-6 max-sm:-mx-4 max-sm:flex max-sm:snap-x max-sm:scroll-px-4 max-sm:gap-3.5 max-sm:overflow-x-auto max-sm:px-4 max-sm:pb-1 max-sm:[scrollbar-width:none] max-sm:[&>li]:w-[44%] max-sm:[&>li]:shrink-0 max-sm:[&>li]:snap-start";
export const TILE_GRID = "relative m-0 grid list-none grid-cols-2 gap-x-3.5 gap-y-7 p-0 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-9 lg:grid-cols-5 lg:gap-x-6";

/**
 * One firmware: its screen with the name under it. A click opens its page, the round button plays it in the browser right
 * away; with `plays` the whole tile does. With a mouse the button comes when the tile is under it.
 */
export function FirmwareTile({ c, meta, plays = false }: { c: FirmwareCard; meta?: ReactNode; plays?: boolean }) {
  const { name, carry } = useCarry(c.id);
  const title = "truncate text-[16px] leading-tight font-semibold tracking-[-0.012em] text-fg no-underline after:absolute after:inset-0 after:rounded-2xl after:content-['']";
  return (
    <div className="group relative flex h-full flex-col">
      <div className="relative">
        <ViewTransition name={name} share="pic" default="none">
          <div className="zoom overflow-hidden rounded-2xl">
            <FirmwarePicture c={c} className="aspect-square w-full" />
          </div>
        </ViewTransition>
        {c.player && (
          <PlayLink
            href={c.player}
            carry={carry}
            title={`Play ${c.name} in your browser`}
            aria-label={`Play ${c.name} in your browser`}
            {...(plays ? { tabIndex: -1, "aria-hidden": true } : {})}
            className="absolute right-3 bottom-3 z-10 inline-flex size-11 items-center justify-center rounded-full bg-white text-[#10201e] no-underline transition-[opacity,scale] duration-200 ease-out active:scale-93 max-sm:right-2.5 max-sm:bottom-2.5 max-sm:size-10 pointer-fine:scale-90 pointer-fine:opacity-0 pointer-fine:group-focus-within:scale-100 pointer-fine:group-focus-within:opacity-100 pointer-fine:group-hover:scale-100 pointer-fine:group-hover:opacity-100"
          >
            <Play size={18} weight="fill" aria-hidden="true" />
          </PlayLink>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col pt-3">
        {plays && c.player ? (
          <PlayLink href={c.player} carry={carry} className={title}>
            {c.name}
          </PlayLink>
        ) : (
          <Link href={`/${c.id}`} onClick={carry} className={title}>
            {c.name}
          </Link>
        )}
        <span className="mt-1 line-clamp-2 text-[14px] leading-[1.4] text-fg-3">{c.description}</span>
        {meta && <span className="mt-1.5 text-[13px] text-fg-3">{meta}</span>}
      </div>
    </div>
  );
}
