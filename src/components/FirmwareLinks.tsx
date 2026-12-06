"use client";

import {
  BookOpenText,
  ChatCircleText,
  FilmStrip,
  Globe,
  Keyboard,
  PlayCircle,
  SlidersHorizontal,
  Sparkle,
  type Icon as PhosphorIcon,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import type { FirmwareLinks as Links } from "@/lib/catalog";
import { PlayDialog } from "./PlayDialog";

type Kind = "player" | "play" | "manual" | "cheatsheet" | "editor" | "video" | "notes" | "feedback";

const LABEL: Record<Kind, string> = {
  player: "Play in your browser",
  play: "Developer's demo",
  manual: "Manual",
  cheatsheet: "Cheat sheet",
  editor: "Web editor",
  video: "Video",
  notes: "What's new",
  feedback: "Feedback and bugs",
};

const ORDER: Kind[] = ["player", "play", "manual", "cheatsheet", "editor", "video", "notes", "feedback"];

const ICONS: Record<Kind, PhosphorIcon> = {
  player: PlayCircle,
  play: Globe,
  manual: BookOpenText,
  cheatsheet: Keyboard,
  editor: SlidersHorizontal,
  video: FilmStrip,
  notes: Sparkle,
  feedback: ChatCircleText,
};

export function Icon({ kind, size = 16 }: { kind: Kind; size?: number }) {
  const Glyph = ICONS[kind];
  return <Glyph size={size} weight={kind === "player" ? "fill" : "regular"} aria-hidden="true" />;
}

/** `player` is our own web player page; `links.play` is the developer's own demo. */
export type LinkSet = { links?: Links; notes?: string | null; feedback?: string | null; player?: string | null };

function entries({ links, notes, feedback, player }: LinkSet, variant: "icons" | "labels"): [Kind, string][] {
  const all: Partial<Record<Kind, string | null | undefined>> = { ...links, notes, feedback, player };
  // On cards one play button is enough: ours, when the firmware runs in it.
  if (variant === "icons" && player) delete all.play;
  return ORDER.filter((k) => all[k]).map((k) => [k, all[k] as string]);
}

export function hasLinks(set: LinkSet) {
  return entries(set, "icons").length > 0;
}

/**
 * The firmware's own resources as icons (cards) or labelled buttons (detail page).
 * "Play" goes to our web player; the developer's own demo opens in a dialog on our page; the rest
 * open in a new tab.
 */
export function FirmwareLinks({
  name,
  set,
  variant = "icons",
  onPlay,
}: {
  name: string;
  set: LinkSet;
  variant?: "icons" | "labels";
  onPlay?: (url: string) => void;
}) {
  const [playing, setPlaying] = useState<string | null>(null);
  const play = onPlay ?? setPlaying;
  const list = entries(set, variant);
  if (!list.length) return null;

  return (
    <span className={variant === "icons" ? "fw-links" : "fw-links fw-links-labels"}>
      {list.map(([kind, url]) => {
        const label = kind === "play" && variant === "icons" ? LABEL.player : LABEL[kind];
        const title = `${label}: ${name}`;
        const content = (
          <>
            <Icon kind={kind} size={variant === "labels" ? 20 : 16} />
            {variant === "labels" && <span>{label}</span>}
          </>
        );
        if (kind === "player")
          return (
            <Link key={kind} className="link-icon link-play" href={url} title={title} aria-label={title}>
              {content}
            </Link>
          );
        return kind === "play" ? (
          <button key={kind} type="button" className={`link-icon link-${kind}`} title={title} aria-label={title} onClick={() => play(url)}>
            {content}
          </button>
        ) : (
          <a key={kind} className={`link-icon link-${kind}`} href={url} target="_blank" rel="noopener" title={title} aria-label={title}>
            {content}
          </a>
        );
      })}
      {!onPlay && <PlayDialog url={playing} name={name} onClose={() => setPlaying(null)} />}
    </span>
  );
}
