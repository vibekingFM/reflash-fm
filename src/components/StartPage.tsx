"use client";

/* eslint-disable @next/next/no-img-element -- screenshots are hotlinked from the makers' repositories */
import { ArrowUp, Star } from "@phosphor-icons/react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import type { FirmwareCard } from "@/lib/catalog";
import type { CuratedFeature } from "@/lib/curation";
import { imageClass } from "@/lib/imageClass";
import { useMyDevices } from "@/lib/myDevices";
import { SynthPicker, type DeviceOption } from "./SynthPicker";

export type { DeviceOption } from "./SynthPicker";

/** A firmware the owner picked on /admin. On the start page it leads "Best" with a badge. */
export type Pick = { feature: CuratedFeature; card: FirmwareCard };

/** The start page's claim: what this site is about, in one breath. */
const CLAIM = ["The biggest custom firmware inventory", "for your music gear."];

/** Cards per list: one row on wide screens. */
const ROW = 6;
/** At most this many cards from one device per list, so the FM-1 doesn't fill everything. */
const PER_DEVICE = 2;
/** The device Best and Newest show until the visitor picks synths of their own. */
const DEFAULT_DEVICE = "m-vave/fm-1";

const DAY = 86_400_000;
const deviceOf = (c: FirmwareCard) => c.id.split("/").slice(0, 2).join("/");
const time = (c: FirmwareCard) => (c.pushedAt ? Date.parse(c.pushedAt) : 0);
const byStars = (a: FirmwareCard, b: FirmwareCard) => (b.stars ?? 0) - (a.stars ?? 0);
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

/** Up to n cards in the given order, skipping a project already shown and more than PER_DEVICE per device. */
function take(list: FirmwareCard[], n: number, skip: Set<string>, perDevice = PER_DEVICE) {
  const out: FirmwareCard[] = [];
  const count = new Map<string, number>();
  for (const c of list) {
    if (out.length >= n) break;
    const d = deviceOf(c);
    if (skip.has(stem(c)) || (count.get(d) ?? 0) >= perDevice) continue;
    out.push(c);
    skip.add(stem(c));
    count.set(d, (count.get(d) ?? 0) + 1);
  }
  return out;
}

function Picture({ c }: { c: FirmwareCard }) {
  // A screenshot that has moved in its repository shows the name instead of a broken image.
  const [broken, setBroken] = useState(false);
  if (!c.image || broken) {
    return (
      <span className="flex aspect-[4/3] w-full items-center justify-center bg-[#0b0b0a] p-3 text-center font-mono text-xs leading-tight text-fg-3">
        {c.name}
      </span>
    );
  }
  return (
    <img
      src={c.image}
      alt={`${c.logo ? "Logo" : "Screenshot"} of ${c.name}`}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setBroken(true)}
      className={`aspect-[4/3] w-full bg-black ${imageClass(c)}`}
    />
  );
}

/**
 * The start page: first the visitor picks a synth, which leads straight to that device's full list
 * (and can be added to "My synths"). Below, the best and newest firmwares: for the visitor's synths once
 * they picked one, otherwise for the FM-1.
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
  /** The guides block (rendered on the server), shown between the synth picker and the firmware lists. */
  editorial?: ReactNode;
}) {
  const { devices: mine, ready } = useMyDevices();

  const now = Date.parse(generatedAt);
  const byKey = new Map(devices.map((d) => [d.key, d]));
  const saved = ready ? mine.filter((k) => byKey.get(k)?.choice) : [];
  const short = (c: FirmwareCard) => byKey.get(deviceOf(c))?.short ?? c.deviceLabel;

  const pickIds = new Set(picks.map((p) => p.card.id));
  const seen = new Set<string>();
  // Best and Newest show the FM-1 by default (owner's wish 2026-12-07, docs/KONZEPT.md); once the visitor
  // has picked synths, only firmwares for those.
  const scoped = saved.length > 0;
  const keys = scoped ? saved : [DEFAULT_DEVICE];
  const scope = cards.filter((c) => keys.includes(deviceOf(c)));
  const names = keys.map((k) => byKey.get(k)?.short ?? k);
  const what = keys.length === 1 ? `${names[0]} firmwares` : "firmwares for My synths";
  const scopeNote = keys.length === 1 ? "" : ` · ${names.join(", ")}`;
  const perDevice = ROW;
  // Only finished work makes the start page (tiers from scripts/quality.mjs), good pictures first;
  // the owner's picks always do. "Recommended" first, then the editor's stars, then the GitHub stars of the last
  // 14 days (owner, 2026-12-07: the oldest projects have the most stars only because they came first).
  const finished = scope.filter((c) => c.tier === "top" || c.tier === "normal");
  const presentable = scoped ? finished : finished.filter((c) => c.picture === "good");
  const byPicture = (a: FirmwareCard, b: FirmwareCard) => Number(b.picture === "good") - Number(a.picture === "good");
  const byTier = (a: FirmwareCard, b: FirmwareCard) => Number(b.tier === "top") - Number(a.tier === "top");
  const best = take(
    [
      // The owner's picks first, in the order set on /admin.
      ...picks.map((p) => p.card).filter((c) => keys.includes(deviceOf(c))),
      ...[...presentable].sort((a, b) => byTier(a, b) || (b.editor ?? 0) - (a.editor ?? 0) || (b.recentStars ?? 0) - (a.recentStars ?? 0) || byStars(a, b) || byPicture(a, b)),
    ],
    ROW,
    seen,
    perDevice,
  );
  const newest = take([...presentable].sort((a, b) => time(b) - time(a)), ROW, seen, perDevice);

  const card = (c: FirmwareCard, meta: ReactNode) => (
    <li key={c.id} className="min-w-0 max-sm:w-[44%] max-sm:shrink-0 max-sm:snap-start">
      <Link href={`/${c.id}`} className="group block overflow-hidden rounded-[10px] border border-line bg-surface text-fg no-underline hover:border-fg-3">
        <span className="relative block">
          <Picture c={c} />
          {pickIds.has(c.id) && (
            <span className="absolute top-2 left-2 rounded-[6px] bg-accent px-1.5 py-0.5 font-mono text-[11px] font-bold tracking-[0.04em] text-on-accent uppercase">
              Editor&apos;s pick
            </span>
          )}
        </span>
        <span className="block px-3 py-2.5">
          <span className="block truncate font-bold tracking-tight group-hover:text-accent-ink">{c.name}</span>
          <span className="mt-0.5 flex justify-between gap-2 text-[13px] text-fg-3">
            <span className="truncate">
              <span className="text-fg-2">{short(c)}</span>
              {c.owner ? ` · by ${c.owner}` : ""}
            </span>
            <span className="shrink-0 font-mono text-xs">{meta}</span>
          </span>
        </span>
      </Link>
    </li>
  );

  const toPicker = (
    <a href="#synth-h" className="inline-flex items-center gap-1.5 text-[15px] text-fg-2 no-underline hover:text-fg">
      Pick your synth for its full list
      <ArrowUp size={15} className="text-accent" aria-hidden="true" />
    </a>
  );

  const list = (id: string, title: string, note: string, items: FirmwareCard[], meta: (c: FirmwareCard) => ReactNode) =>
    items.length > 0 && (
      <section aria-labelledby={id} className="mt-14">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-line-strong pb-2">
          <h2 id={id} className="m-0 text-[26px] leading-tight font-bold tracking-[-0.03em]">
            {title}
            <span className="ml-3 font-mono text-[13px] font-normal tracking-normal text-fg-3">{note}</span>
          </h2>
          {toPicker}
        </div>
        <ul className="relative m-0 mt-4 grid list-none grid-cols-2 gap-3.5 p-0 max-sm:flex max-sm:snap-x max-sm:overflow-x-auto max-sm:pb-1 max-sm:[scrollbar-width:none] sm:grid-cols-3 xl:grid-cols-6">{items.map((c) => card(c, meta(c)))}</ul>
      </section>
    );

  return (
    <>
      {/* ------------------------------------------------------------ claim */}
      <section aria-labelledby="claim-h" className="pt-10">
        <h1 id="claim-h" className="m-0 text-[30px] leading-[1.05] font-extrabold tracking-[-0.035em] md:text-[40px]">
          {CLAIM[0]}
          <br />
          <span className="text-accent-ink">{CLAIM[1]}</span>
        </h1>
      </section>

      {/* ------------------------------------------------------------ pick your synth: maker first, then device */}
      <section aria-labelledby="synth-h" className="mt-8 scroll-mt-6">
        <p className="m-0 font-mono text-[13px] font-semibold tracking-[0.08em] text-accent-ink uppercase">Start here</p>
        <h2 id="synth-h" className="m-0 mt-1.5 text-[30px] leading-[1.1] font-bold tracking-[-0.03em] md:text-[34px]">
          Which synth do you have?
        </h2>
        <SynthPicker devices={devices} />

      </section>

      {editorial}

      {/* ------------------------------------------------------------ best and newest: FM-1, or the visitor's synths */}
      {list(
        "best-h",
        `Best ${what}`,
        `editor's picks, then most new GitHub stars in 14 days${scopeNote}`,
        best,
        // Entries without GitHub (own entries such as SHRUB) have no stars to show.
        (c) => c.recentStars != null && (
          <span className="inline-flex items-center gap-1" title="New GitHub stars in the last 14 days">
            <Star size={12} weight="fill" aria-hidden="true" />+{c.recentStars ?? 0}
            <span className="sr-only"> GitHub stars in the last 14 days</span>
          </span>
        ),
      )}
      {list("new-h", `Newest ${what}`, `latest updates${scopeNote}`, newest, (c) => relative(now, c.pushedAt))}
    </>
  );
}
