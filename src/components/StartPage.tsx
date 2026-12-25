"use client";

import { ArrowRight, Star } from "@phosphor-icons/react";
import Link from "next/link";
import type { ReactNode } from "react";
import type { FirmwareCard } from "@/lib/catalog";
import { groupName, groupNote } from "@/lib/categories";
import type { CuratedFeature } from "@/lib/curation";
import { useMyDevices } from "@/lib/myDevices";
import { FirmwareTile, TILE_GRID, TILE_ROW } from "./FirmwareTile";
import type { DeviceOption } from "./SynthPicker";
import { SynthTiles } from "./SynthTiles";

/** A firmware the owner picked on /admin. On the start page it leads "Best" with a badge. */
export type Pick = { feature: CuratedFeature; card: FirmwareCard };

/** Tiles per row on a wide screen. */
const ROW = 5;
/** A synth with no more firmwares than this shows them all at once instead of rows by kind. */
const FEW = 20;
/** The device the page shows until the visitor picks one (owner's wish 2026-12-07, docs/KONZEPT.md). */
const DEFAULT_DEVICE = "m-vave/fm-1";

const DAY = 86_400_000;
const deviceOf = (c: FirmwareCard) => c.id.split("/").slice(0, 2).join("/");
const time = (c: FirmwareCard) => (c.pushedAt ? Date.parse(c.pushedAt) : 0);
/** "Tessera" and "Tessera (Melodee Tess)" are the same project twice: show it once. */
const stem = (c: FirmwareCard) => c.name.split(/[ (]/)[0].toLowerCase();

function relative(now: number, iso: string | null) {
  if (!iso) return "";
  const days = Math.max(0, Math.round((now - Date.parse(iso)) / DAY));
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 60) return `${days} days ago`;
  return `${Math.round(days / 30)} months ago`;
}

/** The first n cards in the given order, leaving out projects a row above already shows. */
function take(list: FirmwareCard[], n: number, skip: Set<string>) {
  const out: FirmwareCard[] = [];
  for (const c of list) {
    if (out.length >= n) break;
    if (skip.has(stem(c))) continue;
    out.push(c);
    skip.add(stem(c));
  }
  return out;
}

/**
 * The start page: which synth, then what there is for it. "Best" and "Newest" first, then a row for each kind of
 * firmware the synth has enough of; every row leads to the full list with that filter already set.
 */
export function StartPage({
  cards,
  devices,
  picks,
  generatedAt,
  editorial,
}: {
  cards: FirmwareCard[];
  devices: DeviceOption[];
  picks: Pick[];
  generatedAt: string;
  /** The guides block (rendered on the server), shown under the firmware rows. */
  editorial?: ReactNode;
}) {
  const { devices: mine, ready } = useMyDevices();
  const now = Date.parse(generatedAt);
  const byKey = new Map(devices.map((d) => [d.key, d]));
  const current = (ready && mine.find((k) => byKey.get(k)?.choice)) || DEFAULT_DEVICE;
  const synth = byKey.get(current);
  const name = synth?.short ?? "";

  const scope = cards.filter((c) => deviceOf(c) === current);
  // Only finished work makes the start page (tiers from scripts/quality.mjs). "Recommended" first, then the editor's
  // stars, then the GitHub stars of the last 14 days (owner, 2026-12-07: the oldest projects have the most stars only
  // because they came first), then all stars and the better picture.
  const byBest = (a: FirmwareCard, b: FirmwareCard) =>
    Number(b.tier === "top") - Number(a.tier === "top") ||
    (b.editor ?? 0) - (a.editor ?? 0) ||
    (b.recentStars ?? 0) - (a.recentStars ?? 0) ||
    (b.stars ?? 0) - (a.stars ?? 0) ||
    Number(b.picture === "good") - Number(a.picture === "good");
  const finished = scope.filter((c) => c.tier === "top" || c.tier === "normal").sort(byBest);
  const few = scope.length <= FEW;
  const presentable = finished.filter((c) => c.picture === "good");

  const pickIds = new Set(picks.map((p) => p.card.id));
  const seen = new Set<string>();
  // The owner's picks first, in the order set on /admin.
  const best = take([...picks.map((p) => p.card).filter((c) => deviceOf(c) === current), ...presentable], ROW, seen);
  const newest = take([...presentable].sort((a, b) => time(b) - time(a)), ROW, seen);
  const perKind = new Map<string, FirmwareCard[]>();
  for (const c of finished) perKind.set(c.category, [...(perKind.get(c.category) ?? []), c]);
  const kinds = [...perKind]
    .filter(([category, list]) => list.length >= ROW && category !== "Other" && category !== "Effects")
    .sort((a, b) => b[1].length - a[1].length)
    .map(([category, list]) => ({ category, total: scope.filter((c) => c.category === category).length, items: take([...list.filter((c) => c.picture === "good"), ...list], ROW, seen) }))
    .filter((k) => k.items.length >= ROW);

  const stars = (c: FirmwareCard) =>
    (c.recentStars ?? 0) > 0 && (
      <span className="inline-flex items-center gap-1" title={`${c.recentStars} new GitHub stars in the last 14 days`}>
        <Star size={12} weight="fill" aria-hidden="true" />+{c.recentStars}
      </span>
    );
  const row = (id: string, title: string, note: string, href: string, link: string, items: FirmwareCard[], meta: (c: FirmwareCard) => ReactNode, className = TILE_ROW) =>
    items.length > 0 && (
      <section key={id} aria-labelledby={id} className="mt-11 max-sm:mt-9">
        <div className="mb-3.5 flex items-baseline justify-between gap-x-5">
          <h2 id={id} className="m-0 text-[22px] leading-tight font-bold tracking-[-0.025em]">
            {title}
            {note && <span className="ml-2.5 text-[14px] font-normal tracking-normal text-fg-3 max-sm:hidden">{note}</span>}
          </h2>
          <Link href={href} className="inline-flex shrink-0 items-center gap-1.5 text-[15px] font-semibold text-accent-ink no-underline hover:underline">
            {link}
            <ArrowRight size={14} weight="bold" aria-hidden="true" />
          </Link>
        </div>
        <ul className={className}>
          {items.map((c) => (
            <li key={c.id} className="min-w-0">
              <FirmwareTile c={c} meta={meta(c)} badge={pickIds.has(c.id) ? "Editor's pick" : undefined} />
            </li>
          ))}
        </ul>
      </section>
    );

  return (
    <>
      <section aria-labelledby="claim-h" className="pt-9 max-sm:pt-6">
        <h1 id="claim-h" className="m-0 text-[34px] leading-[1.1] font-extrabold tracking-[-0.035em] text-balance max-sm:text-[26px]">
          The biggest custom firmware inventory for your music gear.
        </h1>
        <p className="mt-2.5 mb-0 text-[17px] text-pretty text-fg-2 max-sm:text-[15px]">Pick your synth and you only see what runs on it.</p>
        <SynthTiles devices={devices} current={current} />
      </section>

      {few ? (
        row("all-h", `${name} firmwares`, "", `/${current}`, `See all ${scope.length}`, [...scope].sort(byBest), stars, TILE_GRID)
      ) : (
        <>
          {row("best-h", `Best for the ${name}`, "", `/${current}`, `See all ${scope.length}`, best, stars)}
          {row("new-h", `New for the ${name}`, "", `/${current}?sort=updated`, "See the newest", newest, (c) => relative(now, c.pushedAt))}
          {kinds.map((k) =>
            row(`${k.category.replace(/\W+/g, "-").toLowerCase()}-h`, groupName(k.category), groupNote(k.category), `/${current}?type=${encodeURIComponent(k.category)}`, `See all ${k.total}`, k.items, stars),
          )}
        </>
      )}
      {editorial}
    </>
  );
}
