"use client";

/* eslint-disable @next/next/no-img-element -- screens from the makers' repositories, shown pixel for pixel */
import { Play } from "@phosphor-icons/react";
import Link from "next/link";
import { useEffect, useState, ViewTransition } from "react";
import type { FirmwareCard } from "@/lib/catalog";
import { layoutFor } from "@/lib/layouts";
import type { Ratings } from "@/lib/rating";
import { useCarry } from "@/lib/useCarry";
import { DeviceDrawing } from "./DeviceDrawing";
import { FirmwarePicture } from "./FirmwarePicture";
import { PlayLink } from "./PlayLink";
import { RatingBadge } from "./RatingBadge";

/** How long each screen stays, in ms. */
const TURN = 3200;

/** The synth's drawing with a firmware's screens on its display, one after the other. */
function RunningSynth({ device, shots, carryName }: { device: string; shots: string[]; carryName?: string }) {
  const [at, setAt] = useState(0);
  useEffect(() => {
    if (shots.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const turn = setInterval(() => !document.hidden && setAt((i) => (i + 1) % shots.length), TURN);
    return () => clearInterval(turn);
  }, [shots.length]);
  const layout = layoutFor(device)!;
  const display = layout.parts.find((p) => p.kind === "screen")!;
  // (the drawing leaves 4 units of air around the panel)
  const x = (v: number) => `${((v + 4) / (layout.width + 8)) * 100}%`;
  const y = (v: number) => `${((v + 4) / (layout.height + 8)) * 100}%`;
  const box = { left: x(display.x), top: y(display.y), width: x(display.w - 4), height: y(display.h - 4) };
  return (
    <span className="relative block w-full" style={{ maxWidth: Math.round((330 * layout.width) / layout.height) }}>
      <span className="block text-white/45 [&_svg]:block [&_svg]:h-auto [&_svg]:w-full">
        <DeviceDrawing layout={layout} />
      </span>
      <ViewTransition name={carryName} share="pic" default="none">
        <span className="absolute block overflow-hidden rounded-[3px] bg-[#0b0b0a]" style={box}>
          {shots.map((src, i) => (
            <img key={src} src={src} alt="" referrerPolicy="no-referrer" className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-700 [image-rendering:pixelated] ${i === at ? "" : "opacity-0"}`} />
          ))}
        </span>
      </ViewTransition>
    </span>
  );
}

/** The firmware that leads a synth's page, on the one dark stage: its screens run on the drawn synth, Play starts it. */
export function Spotlight({ c, shots, badge, device, synth, ratings }: { c: FirmwareCard; shots: string[]; badge: string; device: string; synth: string; ratings: Ratings }) {
  const { name, carry } = useCarry(c.id);
  const screens = shots.length ? shots : c.display && c.image ? [c.image] : [];
  const onSynth = screens.length > 0 && layoutFor(device)?.parts.some((p) => p.kind === "screen");
  const art = "flex justify-center max-md:order-1 md:justify-end";
  const picture = onSynth ? <RunningSynth key={c.id} device={device} shots={screens} carryName={name} /> : <FirmwarePicture c={c} className="aspect-[4/3] w-full max-w-[460px] rounded-2xl" />;
  return (
    <article className="on-stage mt-5 grid items-center gap-x-12 gap-y-8 rounded-3xl px-14 py-12 max-lg:px-9 max-md:grid-cols-1 max-sm:mt-4 max-sm:px-5 max-sm:pt-7 max-sm:pb-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div className="min-w-0 max-md:order-2">
        <p className="m-0 text-[15px] font-medium text-accent-ink">{badge}</p>
        <h2 className="mt-2 mb-0 text-[52px] leading-[1.02] font-bold tracking-[-0.045em] [overflow-wrap:anywhere] max-lg:text-[42px] max-sm:text-[34px]">{c.name}</h2>
        <p className="mt-4 mb-0 max-w-[36ch] text-[19px] leading-[1.42] text-pretty text-fg-2 max-sm:mt-3 max-sm:text-[16px]">{c.description}</p>
        <p className="mt-4 mb-0 flex flex-wrap items-center gap-x-4 text-[14px] text-fg-3">
          {c.owner && <span>by {c.owner}</span>}
          <RatingBadge r={ratings[c.id]} />
        </p>
        <div className="mt-8 flex flex-wrap gap-2.5 max-sm:mt-6">
          {c.player ? (
            <PlayLink href={c.player} carry={carry} className="btn btn-main btn-lg max-sm:flex-1" aria-label={`Play ${c.name} in your browser`}>
              <Play size={17} weight="fill" aria-hidden="true" />
              Play it now
            </PlayLink>
          ) : (
            <Link href={`/${c.id}`} onClick={carry} className="btn btn-main btn-lg max-sm:flex-1">
              See {c.name}
            </Link>
          )}
          {c.player && (
            <Link href={`/${c.id}`} onClick={carry} className="btn btn-lg max-sm:flex-1" aria-label={`Details of ${c.name}`}>
              Details
            </Link>
          )}
        </div>
      </div>
      {c.player ? (
        <PlayLink href={c.player} carry={carry} tabIndex={-1} aria-hidden="true" title={`Play ${c.name} on the ${synth} in your browser`} className={art}>
          {picture}
        </PlayLink>
      ) : (
        <Link href={`/${c.id}`} onClick={carry} tabIndex={-1} aria-hidden="true" className={art}>
          {picture}
        </Link>
      )}
    </article>
  );
}
