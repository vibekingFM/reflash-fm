"use client";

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

/** Small line icons, drawn in currentColor. */
export function Icon({ kind }: { kind: Kind }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      {(kind === "play" || kind === "player") && (
        <>
          <circle cx="8" cy="8" r="6.5" {...p} />
          <path d="M6.5 5.3v5.4L11 8z" fill="currentColor" stroke="none" />
        </>
      )}
      {kind === "manual" && <path d="M2 3.2c2-.8 4-.8 6 .6 2-1.4 4-1.4 6-.6v9.6c-2-.8-4-.8-6 .6-2-1.4-4-1.4-6-.6zM8 3.8v9.6" {...p} />}
      {kind === "cheatsheet" && <path d="M3.5 1.8h6l3 3v9.4h-9zM9.5 1.8v3h3M5.5 8h5M5.5 10.5h5M5.5 13h3" {...p} />}
      {kind === "editor" && <path d="M2 4h7M12 4h2M2 8h2M7 8h7M2 12h8M13 12h1M10.5 2.5v3M5.5 6.5v3M11.5 10.5v3" {...p} />}
      {kind === "video" && <path d="M1.8 4.2h8.7v7.6H1.8zM10.5 7l3.7-2.2v6.4L10.5 9" {...p} />}
      {kind === "notes" && <path d="M8 1.8l1.6 3.9 4.2.3-3.2 2.7 1 4.1L8 10.6l-3.6 2.2 1-4.1-3.2-2.7 4.2-.3z" {...p} />}
      {kind === "feedback" && <path d="M2 3h12v8H7.5L4.5 13.8V11H2z" {...p} />}
    </svg>
  );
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
            <Icon kind={kind} />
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
