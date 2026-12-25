"use client";

import { Play } from "@phosphor-icons/react";
import Link from "next/link";
import { ViewTransition, type ReactNode } from "react";
import type { FirmwareCard } from "@/lib/catalog";
import { useCarry } from "@/lib/useCarry";
import { FirmwarePicture } from "./FirmwarePicture";
import { PlayLink } from "./PlayLink";

/** The firmware on top of a list, on a small dark stage: its screen, what it is, and Play. */
function Leader({ c, note }: { c: FirmwareCard; note: ReactNode }) {
  const { name, carry } = useCarry(c.id);
  return (
    <article className="on-stage group relative grid grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] items-center gap-x-7 rounded-3xl p-5 max-sm:grid-cols-[124px_minmax(0,1fr)] max-sm:gap-x-4 max-sm:p-3.5">
      <ViewTransition name={name} share="pic" default="none">
        <div className="zoom overflow-hidden rounded-2xl max-sm:rounded-xl">
          <FirmwarePicture c={c} className="aspect-square w-full" />
        </div>
      </ViewTransition>
      <div className="min-w-0">
        <p className="m-0 text-[14px] font-medium text-accent-ink max-sm:text-[13px]">{note}</p>
        <h3 className="mt-1 mb-0 line-clamp-2 text-[30px] leading-[1.06] font-bold tracking-[-0.038em] [overflow-wrap:anywhere] max-sm:text-[21px]">
          <Link href={`/${c.id}`} onClick={carry} className="text-fg no-underline after:absolute after:inset-0 after:content-['']">
            {c.name}
          </Link>
        </h3>
        <p className="mt-2 mb-0 line-clamp-3 text-[16px] leading-[1.42] text-pretty text-fg-2 max-sm:mt-1 max-sm:line-clamp-2 max-sm:text-[14px]">{c.description}</p>
        {c.player && (
          <PlayLink href={c.player} carry={carry} className="btn btn-main relative z-10 mt-5 max-sm:mt-3 max-sm:h-10 max-sm:px-4 max-sm:text-[15px]" aria-label={`Play ${c.name} in your browser`}>
            <Play size={15} weight="fill" aria-hidden="true" />
            Play
          </PlayLink>
        )}
      </div>
    </article>
  );
}

function Row({ c, place, note }: { c: FirmwareCard; place?: number; note?: ReactNode }) {
  const { name, carry } = useCarry(c.id);
  return (
    <li className={`group relative grid items-center gap-x-3.5 border-t border-line py-3 first:border-t-0 ${place ? "grid-cols-[18px_56px_minmax(0,1fr)_auto]" : "grid-cols-[56px_minmax(0,1fr)_auto]"}`}>
      {place && <span className="text-center text-[16px] leading-none font-semibold text-fg-3 tabular-nums">{place}</span>}
      <ViewTransition name={name} share="pic" default="none">
        <div className="zoom overflow-hidden rounded-xl">
          <FirmwarePicture c={c} className="aspect-square w-full" />
        </div>
      </ViewTransition>
      <span className="min-w-0">
        <Link href={`/${c.id}`} onClick={carry} className="block truncate text-[16px] leading-tight font-semibold tracking-[-0.015em] text-fg no-underline after:absolute after:inset-0 after:content-['']">
          {c.name}
        </Link>
        <span className="mt-1 block truncate text-[14px] leading-tight text-fg-3">{c.description}</span>
        {note && <span className="mt-1 block text-[13px] leading-tight text-fg-3">{note}</span>}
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

/** A short list of firmwares: the first one large, the others in rows under it (or beside it, where the list stands alone). */
export function Ranking({ list, note, rowNote, numbered = false, wide = false }: { list: FirmwareCard[]; note: ReactNode; rowNote?: (c: FirmwareCard) => ReactNode; numbered?: boolean; wide?: boolean }) {
  const [lead, ...rest] = list;
  const List = numbered ? "ol" : "ul";
  return (
    <div className={wide ? "grid items-center gap-x-10 gap-y-2 lg:grid-cols-2" : ""}>
      <Leader c={lead} note={note} />
      <List className={`m-0 list-none p-0 ${wide ? "" : "mt-2"}`}>
        {rest.map((c, i) => (
          <Row key={c.id} c={c} place={numbered ? i + 2 : undefined} note={rowNote?.(c)} />
        ))}
      </List>
    </div>
  );
}
