"use client";

import { Play } from "@phosphor-icons/react";
import Link from "next/link";
import { ViewTransition } from "react";
import type { FirmwareCard } from "@/lib/catalog";
import { kindName } from "@/lib/categories";
import type { Ratings } from "@/lib/rating";
import { useCarry } from "@/lib/useCarry";
import { FirmwarePicture } from "./FirmwarePicture";
import { PlayLink } from "./PlayLink";
import { RatingBadge } from "./RatingBadge";

function Place({ c, place, ratings }: { c: FirmwareCard; place: number; ratings: Ratings }) {
  const { name, carry } = useCarry(c.id);
  return (
    <li className="group relative grid grid-cols-[68px_20px_minmax(0,1fr)_auto] items-center gap-x-3.5 border-t border-line py-3.5 max-sm:grid-cols-[60px_16px_minmax(0,1fr)_auto] max-sm:gap-x-3">
      <ViewTransition name={name} share="pic" default="none">
        <div className="zoom overflow-hidden rounded-xl">
          <FirmwarePicture c={c} className="aspect-square w-full" />
        </div>
      </ViewTransition>
      <span className="self-start pt-1.5 text-[17px] leading-tight font-semibold tabular-nums">{place}</span>
      <span className="min-w-0">
        <Link href={`/${c.id}`} onClick={carry} className="block truncate text-[17px] leading-tight font-semibold tracking-[-0.015em] text-fg no-underline after:absolute after:inset-0 after:content-['']">
          {c.name}
        </Link>
        <span className="mt-1 block truncate text-[14px] text-fg-3">{c.description}</span>
        <span className="mt-0.5 flex gap-x-3 text-[13px] text-fg-3">
          <span className="truncate">{kindName(c.category)}</span>
          <RatingBadge r={ratings[c.id]} />
        </span>
      </span>
      {c.player && (
        <PlayLink href={c.player} carry={carry} title={`Play ${c.name} in your browser`} aria-label={`Play ${c.name} in your browser`} className="btn btn-sm relative z-10 text-accent-ink">
          <Play size={13} weight="fill" aria-hidden="true" />
          Play
        </PlayLink>
      )}
    </li>
  );
}

/** Places two and on of a synth's chart, in columns to read downwards. */
export function Ranking({ list, ratings }: { list: FirmwareCard[]; ratings: Ratings }) {
  return (
    <ol start={2} className="m-0 grid list-none gap-x-10 border-b border-line p-0 md:grid-flow-col md:grid-cols-2 md:grid-rows-3 xl:grid-cols-3 xl:grid-rows-2">
      {list.map((c, i) => (
        <Place key={c.id} c={c} place={i + 2} ratings={ratings} />
      ))}
    </ol>
  );
}
