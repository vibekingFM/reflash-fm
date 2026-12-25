"use client";

import {
  ArrowUpRight,
  BookOpenText,
  ChatCircleText,
  FilmStrip,
  GithubLogo,
  Globe,
  Keyboard,
  PlayCircle,
  SlidersHorizontal,
  Sparkle,
  type Icon as PhosphorIcon,
} from "@phosphor-icons/react";
import { useState } from "react";
import type { FirmwareLinks as Links } from "@/lib/catalog";
import { PlayDialog } from "./PlayDialog";

type Kind = "website" | "source" | "manual" | "cheatsheet" | "editor" | "video" | "play" | "notes" | "feedback";

/** In the order they are shown. */
const KINDS: [Kind, string, PhosphorIcon][] = [
  ["website", "Website", Globe],
  ["source", "Source on GitHub", GithubLogo],
  ["manual", "Manual", BookOpenText],
  ["cheatsheet", "Cheat sheet", Keyboard],
  ["editor", "Web editor", SlidersHorizontal],
  ["video", "Video", FilmStrip],
  ["play", "The maker's own demo", PlayCircle],
  ["notes", "What's new", Sparkle],
  ["feedback", "Problems and ideas", ChatCircleText],
];

/** `links.play` is the developer's own demo; our web player has its own button beside this list. */
export type LinkSet = { links?: Links; website?: string | null; source?: string | null; notes?: string | null; feedback?: string | null };

/** The firmware's own pages, one row each. The demo opens in a dialog on our page, the rest in a new tab. */
export function FirmwareLinks({ name, set: { links, ...own } }: { name: string; set: LinkSet }) {
  const [playing, setPlaying] = useState<string | null>(null);
  const urls: Partial<Record<Kind, string | null | undefined>> = { ...links, ...own };
  const list = KINDS.filter(([kind]) => urls[kind]);
  if (!list.length) return null;
  const link = "group flex min-h-12 w-full items-center gap-3 rounded-none bg-transparent p-0 text-left text-[16px] leading-tight font-medium text-fg no-underline max-sm:text-[15px] transition-colors hover:text-accent-ink";
  return (
    <>
      <ul className="m-0 list-none border-b border-line p-0 max-lg:grid max-lg:grid-cols-2 max-lg:gap-x-6">
        {list.map(([kind, label, Glyph]) => {
          const content = (
            <>
              <Glyph size={20} aria-hidden="true" className="shrink-0 text-accent" />
              <span className="flex-1">{label}</span>
              {kind !== "play" && <ArrowUpRight size={15} aria-hidden="true" className="shrink-0 text-fg-3 max-sm:hidden" />}
            </>
          );
          return (
            <li key={kind} className="border-t border-line">
              {kind === "play" ? (
                <button type="button" className={link} onClick={() => setPlaying(urls[kind]!)} aria-label={`${label}: ${name}`}>
                  {content}
                </button>
              ) : (
                <a href={urls[kind]!} target="_blank" rel="noopener" className={link} aria-label={`${label}: ${name}`}>
                  {content}
                </a>
              )}
            </li>
          );
        })}
      </ul>
      <PlayDialog url={playing} name={name} onClose={() => setPlaying(null)} />
    </>
  );
}
