"use client";

import { ArrowSquareOut, DownloadSimple, GithubLogo, Heart, Play } from "@phosphor-icons/react";
import Link from "next/link";
import type { ReactNode } from "react";
import type { FirmwareCard } from "@/lib/catalog";
import { kindName } from "@/lib/categories";
import { toggleHeart } from "@/lib/hearts";
import { FirmwarePicture } from "./FirmwarePicture";

const STATUS_CLASS: Record<string, string> = {
  Beta: "badge-warn",
  "In development": "badge-danger",
  Archived: "badge-muted",
};
const BTN =
  "inline-flex h-11 w-full items-center justify-center gap-2 rounded-[10px]! px-4! text-[15px]! font-semibold whitespace-nowrap no-underline active:scale-[0.98]";
const MAIN = "border border-accent! bg-accent! text-on-accent! hover:brightness-110";
const SECOND = "border border-line-strong! bg-transparent! text-fg! hover:border-fg-3!";

/** The heart on a row's picture: marks the firmware for this visitor alone, to find it again (src/lib/hearts.ts). */
function HeartButton({ id, name, on }: { id: string; name: string; on: boolean }) {
  return (
    <button
      type="button"
      onClick={() => toggleHeart(id)}
      aria-pressed={on}
      aria-label={`Keep ${name} in My hearts`}
      title={on ? "In My hearts. Click to remove" : "Keep in My hearts, to find it again"}
      className={`absolute top-2 right-2 z-10 inline-flex size-9 items-center justify-center rounded-full! p-0! active:scale-95 sm:top-[22px] sm:right-auto sm:left-[106px] sm:border! ${
        on
          ? "border-0! bg-accent-bg! text-accent-ink! sm:border-[#7fb3b0]! sm:bg-[rgba(12,21,20,0.88)]! sm:text-[#c3e3e0]!"
          : "border-0! bg-transparent! text-fg-3! sm:border-white/15! sm:bg-[rgba(10,13,14,0.72)]! sm:text-white! sm:hover:border-[#7fb3b0]!"
      }`}
    >
      <Heart size={16} weight={on ? "fill" : "bold"} aria-hidden="true" />
    </button>
  );
}

/**
 * One firmware in a list. The whole row opens its page (the name's link stretches over it); heart, rating, Play and
 * Install sit above that. Manual, video, editor and the rest wait on the page, where they have names. On a phone, which cannot
 * install, only Play stays, on the picture.
 */
export function FirmwareRow({
  c,
  hearted,
  rating,
  when,
  showDevice,
  experiment,
  installLabel,
  onInstall,
  onDemo,
}: {
  c: FirmwareCard;
  hearted: boolean;
  rating?: ReactNode;
  /** "updated 3 days ago" */
  when: string | null;
  /** Name the device, in lists across several. */
  showDevice?: boolean;
  experiment: boolean;
  /** Set where the browser installer works: the device's name for the button. */
  installLabel?: string;
  onInstall: () => void;
  onDemo: (url: string) => void;
}) {
  const demo = c.player ? null : c.links?.play;
  const second = c.player || demo ? SECOND : MAIN;
  return (
    <li className="group relative grid grid-cols-[104px_minmax(0,1fr)] items-start gap-x-4 gap-y-3 rounded-xl bg-raised p-3 shadow-card transition-shadow duration-200 hover:shadow-lift sm:grid-cols-[132px_minmax(0,1fr)] sm:p-4 md:grid-cols-[132px_minmax(0,1fr)_148px] md:gap-x-5">
      <div className="relative">
        <FirmwarePicture c={c} className="aspect-square w-full rounded-lg" />
        {c.player && (
          <Link
            href={c.player}
            prefetch={false}
            aria-label={`Play ${c.name} in your browser`}
            className="absolute right-1.5 bottom-1.5 z-10 inline-flex size-11 items-center justify-center rounded-full bg-accent text-on-accent shadow-[0_2px_10px_rgba(0,0,0,0.5)] active:scale-95 sm:hidden"
          >
            <Play size={19} weight="fill" aria-hidden="true" />
          </Link>
        )}
      </div>
      <HeartButton id={c.id} name={c.name} on={hearted} />
      <div className="flex min-h-full min-w-0 flex-col">
        <p className="m-0 leading-tight max-sm:pr-8">
          <Link
            href={`/${c.id}`}
            className="text-[17px] font-bold tracking-[-0.02em] text-fg no-underline group-hover:text-accent-ink after:absolute after:inset-0 after:content-[''] sm:text-[21px]"
          >
            {c.name}
          </Link>
          {c.owner && <span className="ml-2 text-[14px] text-fg-3 max-sm:mt-0.5 max-sm:ml-0 max-sm:block max-sm:truncate max-sm:text-[13px]">by {c.owner}</span>}
        </p>
        <p className="m-0 mt-1.5 line-clamp-2 max-w-[72ch] text-[14px] leading-snug text-fg-2 sm:text-[16px]">{c.description}</p>
        <p className="m-0 mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-2 text-[14px] text-fg-3">
          <span className="font-medium text-fg-2">{kindName(c.category)}</span>
          {showDevice && c.deviceLabel && <span>{c.deviceLabel}</span>}
          {rating}
          {c.editor && (
            <span className="max-sm:hidden" title="The synthcoders team's own rating">
              Editor {c.editor}/5
            </span>
          )}
          {c.stars != null && (
            <span className="inline-flex items-center gap-1.5 max-sm:hidden" title={`${c.stars} stars on GitHub, ${c.recentStars ?? 0} of them in the last 14 days`}>
              <GithubLogo size={15} aria-hidden="true" />
              {c.stars.toLocaleString("en-US")}
              {(c.recentStars ?? 0) > 0 && <span className="text-accent-ink">+{c.recentStars}</span>}
            </span>
          )}
          {when && <span className="max-sm:hidden">{when}</span>}
          {c.installable && !installLabel && <span className="badge badge-accent">Installs in browser</span>}
          {STATUS_CLASS[c.status] && <span className={`badge ${STATUS_CLASS[c.status]}`}>{c.status}</span>}
          {experiment && <span className="badge badge-muted">Experiment</span>}
          {c.tier === "outdated" && <span className="badge badge-muted">Outdated</span>}
          {c.paid && <span className="badge badge-muted">Paid</span>}
          {c.external && <span className="badge badge-muted">External</span>}
        </p>
      </div>
      <div className={`relative z-10 col-span-full flex gap-2 empty:hidden ${demo ? "" : "max-sm:hidden"} md:col-span-1 md:flex-col md:self-center`}>
        {/* Playing first (owner, 2026-12-12): our web player, or else the developer's own demo. */}
        {c.player && (
          <Link href={c.player} prefetch={false} className={`${BTN} ${MAIN}`} aria-label={`Play ${c.name} in your browser`} title="Play it here in your browser">
            <Play size={17} weight="fill" aria-hidden="true" />
            Play
          </Link>
        )}
        {demo && (
          <button type="button" className={`${BTN} ${MAIN}`} onClick={() => onDemo(demo)} aria-label={`Play ${c.name}'s demo in your browser`} title="Opens the maker's own demo">
            <Play size={17} weight="fill" aria-hidden="true" />
            Play demo
          </button>
        )}
        {installLabel && c.installPage && (
          <a
            href={c.installPage}
            target="_blank"
            rel="noopener"
            className={`${BTN} ${second}`}
            aria-label={`Install ${c.name} with its maker's own installer (opens a new tab)`}
            title="Opens the maker's own installer"
          >
            <DownloadSimple size={17} weight="bold" aria-hidden="true" />
            Install
            <ArrowSquareOut size={15} aria-hidden="true" />
          </a>
        )}
        {installLabel && c.install && c.installHere && !c.installPage && (
          <button type="button" className={`${BTN} ${second}`} onClick={onInstall} aria-label={`Install ${c.name} on your ${installLabel}`}>
            <DownloadSimple size={17} weight="bold" aria-hidden="true" />
            Install
          </button>
        )}
      </div>
    </li>
  );
}
