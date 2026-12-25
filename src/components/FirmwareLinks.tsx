"use client";

import {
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

/** The firmware's own pages, each a small named link. The demo opens in a dialog on our page, the rest in a new tab. */
export function FirmwareLinks({ name, set: { links, ...own } }: { name: string; set: LinkSet }) {
  const [playing, setPlaying] = useState<string | null>(null);
  const urls: Partial<Record<Kind, string | null | undefined>> = { ...links, ...own };
  const list = KINDS.filter(([kind]) => urls[kind]);
  if (!list.length) return null;
  const link = "inline-flex min-h-9 items-center gap-2 rounded-md bg-transparent p-0 text-[15px] font-medium text-fg-2 no-underline transition-colors hover:text-fg";
  return (
    <>
      <ul className="m-0 mt-5 flex list-none flex-wrap gap-x-6 gap-y-1 p-0">
        {list.map(([kind, label, Glyph]) => {
          const content = (
            <>
              <Glyph size={18} aria-hidden="true" />
              {label}
            </>
          );
          return (
            <li key={kind}>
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
