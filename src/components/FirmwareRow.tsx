"use client";

import { ArrowSquareOut, GithubLogo, Heart, Play } from "@phosphor-icons/react";
import Link from "next/link";
import { ViewTransition, type ReactNode } from "react";
import type { FirmwareCard } from "@/lib/catalog";
import { kindName } from "@/lib/categories";
import { toggleHeart } from "@/lib/hearts";
import { useCarry } from "@/lib/useCarry";
import { FirmwarePicture } from "./FirmwarePicture";
import { PlayLink } from "./PlayLink";

const STATUS_CLASS: Record<string, string> = {
  Beta: "badge-warn",
  "In development": "badge-danger",
  Archived: "badge-muted",
};

/** Marks the firmware for this visitor alone, to find it again (src/lib/hearts.ts). */
function HeartButton({ id, name, on }: { id: string; name: string; on: boolean }) {
  return (
    <button
      type="button"
      onClick={() => toggleHeart(id)}
      aria-pressed={on}
      aria-label={`Keep ${name} in My hearts`}
      title={on ? "In My hearts. Click to remove" : "Keep in My hearts, to find it again"}
      className="btn btn-sm btn-icon btn-plain aria-pressed:text-accent-ink"
    >
      <Heart size={18} weight={on ? "fill" : "regular"} aria-hidden="true" />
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
  const { name, carry } = useCarry(c.id);
  const play = "btn btn-sm text-accent-ink";
  return (
    <li className="group relative grid grid-cols-[92px_minmax(0,1fr)] gap-x-4 gap-y-3 border-t border-line py-4 sm:grid-cols-[112px_minmax(0,1fr)] sm:gap-x-6 sm:py-5 xl:grid-cols-[112px_minmax(0,1fr)_auto]">
      <div className="relative self-start">
        <ViewTransition name={name} share="pic" default="none">
          <div className="zoom overflow-hidden rounded-2xl">
            <FirmwarePicture c={c} className="aspect-square w-full" />
          </div>
        </ViewTransition>
        {c.player && (
          <PlayLink
            href={c.player}
            carry={carry}
            aria-label={`Play ${c.name} in your browser`}
            className="absolute right-1.5 bottom-1.5 z-10 inline-flex size-10 items-center justify-center rounded-full bg-white text-[#10201e] active:scale-93 sm:hidden"
          >
            <Play size={16} weight="fill" aria-hidden="true" />
          </PlayLink>
        )}
      </div>
      <span className="absolute top-2.5 -right-2.5 z-10 sm:hidden">
        <HeartButton id={c.id} name={c.name} on={hearted} />
      </span>
      <div className="flex min-w-0 flex-col sm:pt-0.5">
        <p className="m-0 leading-tight max-sm:pr-7">
          <Link
            href={`/${c.id}`}
            onClick={carry}
            className="text-[17px] font-semibold tracking-[-0.022em] text-fg no-underline after:absolute after:inset-0 after:content-[''] sm:text-[20px]"
          >
            {c.name}
          </Link>
          {c.owner && <span className="ml-2 text-[14px] text-fg-3 max-sm:mt-0.5 max-sm:ml-0 max-sm:block max-sm:truncate max-sm:text-[13px]">by {c.owner}</span>}
        </p>
        <p className="m-0 mt-1.5 line-clamp-2 max-w-[68ch] text-[15px] leading-[1.42] text-fg-2 sm:text-[16px]">{c.description}</p>
        <p className="m-0 mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-2 text-[14px] text-fg-3 max-sm:gap-x-3 max-sm:text-[13px]">
          <span>{kindName(c.category)}</span>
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
      <div className={`relative z-10 flex items-center gap-2 sm:col-start-2 xl:col-start-3 xl:self-center ${demo ? "max-sm:col-span-full" : "max-sm:hidden"}`}>
        <span className="max-xl:order-last max-sm:hidden">
          <HeartButton id={c.id} name={c.name} on={hearted} />
        </span>
        {/* Playing first (owner, 2026-12-12): our web player, or else the developer's own demo. */}
        {c.player && (
          <PlayLink href={c.player} carry={carry} className={play} aria-label={`Play ${c.name} in your browser`} title="Play it here in your browser">
            <Play size={13} weight="fill" aria-hidden="true" />
            Play
          </PlayLink>
        )}
        {demo && (
          <button type="button" className={play} onClick={() => onDemo(demo)} aria-label={`Play ${c.name}'s demo in your browser`} title="Opens the maker's own demo">
            <Play size={13} weight="fill" aria-hidden="true" />
            Play demo
          </button>
        )}
        {installLabel && c.installPage && (
          <a href={c.installPage} target="_blank" rel="noopener" className="btn btn-sm w-[100px] px-0 max-sm:hidden" aria-label={`Install ${c.name} with its maker's own installer (opens a new tab)`} title="Opens the maker's own installer">
            Install
            <ArrowSquareOut size={14} aria-hidden="true" />
          </a>
        )}
        {installLabel && c.install && c.installHere && !c.installPage && (
          <button type="button" className="btn btn-sm w-[100px] px-0 max-sm:hidden" onClick={onInstall} aria-label={`Install ${c.name} on your ${installLabel}`}>
            Install
          </button>
        )}
      </div>
    </li>
  );
}
