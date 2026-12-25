"use client";

import { Play } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import type { FirmwareCard } from "@/lib/catalog";
import { kindName } from "@/lib/categories";
import type { Ratings } from "@/lib/rating";
import { FirmwarePicture } from "./FirmwarePicture";
import { RatingBadge } from "./RatingBadge";

/** The first one large, with its screens to look through. */
function Lead({ c, shots, badge, ratings }: { c: FirmwareCard; shots: string[]; badge?: string; ratings: Ratings }) {
  const [shot, setShot] = useState(0);
  const big = shots[shot] ? { ...c, image: shots[shot] } : c;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl bg-raised shadow-card transition-shadow duration-200 hover:shadow-lift">
      <div className="relative flex min-h-[250px] flex-1 items-stretch gap-2 bg-[#0b0b0a] p-3.5 max-sm:min-h-[220px]">
        <FirmwarePicture c={big} className="absolute! inset-y-3.5 right-3.5 left-3.5 [&_img]:object-contain!" />
        {shots.length > 1 && (
          <div className="relative z-10 mt-auto ml-auto flex flex-col gap-1.5">
            {shots.map((src, i) => (
              <button
                key={src}
                type="button"
                aria-label={`Show screen ${i + 1} of ${c.name}`}
                aria-pressed={i === shot}
                onMouseEnter={() => setShot(i)}
                onClick={() => setShot(i)}
                className={`block size-12 overflow-hidden rounded-md! border-2! bg-black! p-0! ${i === shot ? "border-[#8ed1c8]!" : "border-white/20! hover:border-white/60!"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- a screen from the maker's repository */}
                <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover [image-rendering:pixelated]" />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="flex items-end justify-between gap-5 p-5 max-sm:p-4">
        <div className="min-w-0">
          {badge && <p className="m-0 mb-1 text-[14px] font-semibold text-accent-ink">{badge}</p>}
          <h3 className="m-0 text-[26px] leading-tight font-extrabold tracking-[-0.03em]">
            <Link href={`/${c.id}`} className="text-fg no-underline group-hover:text-accent-ink after:absolute after:inset-0 after:content-['']">
              {c.name}
            </Link>
          </h3>
          <p className="m-0 mt-1 line-clamp-2 text-[15px] leading-snug text-fg-2">{c.description}</p>
          <p className="m-0 mt-2 flex flex-wrap gap-x-3 text-[14px] text-fg-3">
            {c.owner && <span>by {c.owner}</span>}
            <RatingBadge r={ratings[c.id]} />
          </p>
        </div>
        {c.player && (
          <Link href={c.player} prefetch={false} aria-label={`Play ${c.name} in your browser`} className="relative z-10 inline-flex h-12 shrink-0 items-center gap-2 rounded-[10px] bg-accent px-6 text-[16px] font-semibold text-on-accent no-underline hover:brightness-110 active:scale-[0.98] max-sm:px-4.5">
            <Play size={18} weight="fill" aria-hidden="true" />
            Play
          </Link>
        )}
      </div>
    </article>
  );
}

/** What is popular for a synth right now: the first large, the next ones as a numbered list. */
export function PopularBlock({ list, shots, badges, ratings }: { list: FirmwareCard[]; shots: Record<string, string[]>; badges: Record<string, string>; ratings: Ratings }) {
  const [lead, ...rest] = list;
  if (!lead) return null;
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <Lead key={lead.id} c={lead} shots={shots[lead.id] ?? []} badge={badges[lead.id]} ratings={ratings} />
      {rest.length > 0 && (
        <ol start={2} className="m-0 flex list-none flex-col rounded-xl bg-raised p-2 shadow-card">
          {rest.map((c, i) => (
            <li key={c.id} className="group relative grid flex-1 grid-cols-[26px_56px_minmax(0,1fr)_auto] items-center gap-3.5 rounded-lg px-3 py-2.5 hover:bg-accent-bg max-sm:grid-cols-[20px_52px_minmax(0,1fr)_auto] max-sm:gap-3 max-sm:px-1.5">
              <span className="text-center text-[17px] font-bold text-fg-3 tabular-nums">{i + 2}</span>
              <FirmwarePicture c={c} className="aspect-square w-full rounded-lg" />
              <span className="min-w-0">
                <Link href={`/${c.id}`} className="block truncate text-[16px] leading-tight font-bold tracking-[-0.01em] text-fg no-underline group-hover:text-accent-ink after:absolute after:inset-0 after:content-['']">
                  {c.name}
                </Link>
                <span className="mt-0.5 block truncate text-[14px] text-fg-2">{c.description}</span>
                <span className="mt-0.5 flex gap-x-3 text-[13px] text-fg-3">
                  {kindName(c.category)}
                  <RatingBadge r={ratings[c.id]} />
                </span>
              </span>
              {c.player && (
                <Link href={c.player} prefetch={false} title={`Play ${c.name} in your browser`} aria-label={`Play ${c.name} in your browser`} className="relative z-10 inline-flex size-11 items-center justify-center rounded-full bg-accent-bg text-accent-ink no-underline hover:bg-accent hover:text-on-accent active:scale-95 group-hover:bg-accent group-hover:text-on-accent">
                  <Play size={18} weight="fill" aria-hidden="true" />
                </Link>
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
