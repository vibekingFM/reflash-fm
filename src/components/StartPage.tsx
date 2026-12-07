"use client";

/* eslint-disable @next/next/no-img-element -- screenshots are hotlinked from the makers' repositories */
import { ArrowRight, ArrowUp, Star } from "@phosphor-icons/react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { DeviceArt } from "@/components/DeviceArt";
import type { FirmwareCard, Form } from "@/lib/catalog";
import type { CuratedFeature } from "@/lib/curation";
import { imageClass } from "@/lib/imageClass";
import { setMyDevices, useMyDevices } from "@/lib/myDevices";

export type DeviceOption = {
  key: string; // "brand/device"
  label: string; // "M-VAVE FM-1"
  short: string; // "FM-1"
  brand: string; // "M-VAVE"
  form: Form;
  firmwareCount: number;
  /** Offered as a choice; catch-all entries such as "Various Polyend devices" only label cards. */
  choice: boolean;
};

/** A firmware the owner picked on /admin. On the start page it leads "Best" with a badge. */
export type Pick = { feature: CuratedFeature; card: FirmwareCard };

/** The start page's claim: what this site is about, in one breath. */
const CLAIM = ["The biggest custom firmware inventory", "for your music gear."];

/** Cards per list: one row on wide screens. */
const ROW = 6;
/** At most this many cards from one device per list, so the FM-1 doesn't fill everything. */
const PER_DEVICE = 2;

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
 * (and is remembered for "My gear"). Below, the best and newest firmwares: for the visitor's synths once
 * they picked one, otherwise across all devices.
 */
export function StartPage({
  cards,
  devices,
  picks,
  generatedAt,
}: {
  cards: FirmwareCard[];
  devices: DeviceOption[];
  picks: Pick[];
  generatedAt: string;
}) {
  const { devices: mine, ready } = useMyDevices();

  const now = Date.parse(generatedAt);
  const byKey = new Map(devices.map((d) => [d.key, d]));
  const saved = ready ? mine.filter((k) => byKey.get(k)?.choice) : [];
  // The visitor's own synths first, then by number of firmwares.
  const choices = [...devices.filter((d) => d.choice)].sort((a, b) => Number(saved.includes(b.key)) - Number(saved.includes(a.key)));
  const short = (c: FirmwareCard) => byKey.get(deviceOf(c))?.short ?? c.deviceLabel;
  const remember = (key: string) => setMyDevices([key, ...mine.filter((k) => k !== key)]);

  // Makers, the one with the most firmwares first. A returning visitor finds their own maker open; everyone
  // else finds M-VAVE open, the most searched maker (owner's wish, docs/KONZEPT.md).
  const makers: { name: string; devices: DeviceOption[]; total: number }[] = [];
  for (const d of choices) {
    let m = makers.find((x) => x.name === d.brand);
    if (!m) makers.push((m = { name: d.brand, devices: [], total: 0 }));
    m.devices.push(d);
    m.total += d.firmwareCount;
  }
  makers.sort((x, y) => y.total - x.total);
  const [picked, setPicked] = useState<string | null>(null);
  const maker = picked ?? (saved.length ? (byKey.get(saved[0])?.brand ?? "") : (makers.find((m) => m.name === "M-VAVE") ?? makers[0])?.name ?? "");
  const current = makers.find((m) => m.name === maker);

  const pickIds = new Set(picks.map((p) => p.card.id));
  const seen = new Set<string>();
  // Once the visitor has picked a synth, Best and Newest show only firmwares for it (owner's wish, docs/KONZEPT.md).
  const scoped = saved.length > 0;
  const scope = scoped ? cards.filter((c) => saved.includes(deviceOf(c))) : cards;
  const scopeLabel = scoped ? saved.map((k) => byKey.get(k)?.short ?? k).join(", ") : "all devices";
  const perDevice = scoped ? ROW : PER_DEVICE;
  // Only finished work makes the start page (tiers from scripts/quality.mjs), good pictures first;
  // the owner's picks always do. "Recommended" first, then the editor's stars, then GitHub stars.
  const finished = scope.filter((c) => c.tier === "top" || c.tier === "normal");
  const presentable = scoped ? finished : finished.filter((c) => c.picture === "good");
  const byPicture = (a: FirmwareCard, b: FirmwareCard) => Number(b.picture === "good") - Number(a.picture === "good");
  const byTier = (a: FirmwareCard, b: FirmwareCard) => Number(b.tier === "top") - Number(a.tier === "top");
  const best = take(
    [
      ...scope.filter((c) => pickIds.has(c.id)),
      ...[...presentable].sort((a, b) => byTier(a, b) || (b.editor ?? 0) - (a.editor ?? 0) || byStars(a, b) || byPicture(a, b)),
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
        <ul className="m-0 mt-4 grid list-none grid-cols-2 gap-3.5 p-0 max-sm:flex max-sm:snap-x max-sm:overflow-x-auto max-sm:pb-1 max-sm:[scrollbar-width:none] sm:grid-cols-3 xl:grid-cols-6">{items.map((c) => card(c, meta(c)))}</ul>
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

        <div role="group" aria-label="Maker" className="mt-5 flex flex-wrap gap-2">
          {makers.map((m) => {
            const on = m.name === maker;
            return (
              <button
                key={m.name}
                type="button"
                aria-pressed={on}
                aria-controls="synth-devices"
                onClick={() => setPicked(on ? "" : m.name)}
                className={`inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-[15px] whitespace-nowrap transition-colors active:scale-[0.98] ${
                  on ? "border-accent bg-accent font-semibold text-on-accent" : "border-line bg-surface text-fg hover:border-fg-3"
                }`}
              >
                {m.name}
                <span className={`font-mono text-xs ${on ? "text-on-accent/75" : "text-fg-3"}`}>{m.devices.length}</span>
              </button>
            );
          })}
        </div>

        <div id="synth-devices" aria-live="polite">
          {current ? (
            <div className="mt-3 rounded-[10px] border border-line bg-surface p-4">
              <p className="m-0 mb-3 text-sm text-fg-3">{current.name} devices</p>
              <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
                {current.devices.map((d) => {
                  const yours = saved.includes(d.key);
                  return (
                    <li key={d.key} className="min-w-0">
                      <Link
                        href={`/${d.key}`}
                        onClick={() => remember(d.key)}
                        className={`group flex h-full flex-col gap-3 rounded-[10px] border bg-bg p-4 text-fg no-underline transition-colors hover:border-accent active:scale-[0.99] ${
                          yours ? "border-accent" : "border-line"
                        }`}
                      >
                        <span className="flex items-start justify-between gap-2">
                          <span className="flex h-12 items-center text-fg-2 group-hover:text-accent-ink [&_svg]:max-w-full">
                            <DeviceArt form={d.form} device={d.key} height={44} />
                          </span>
                          {yours && (
                            <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-[11px] font-bold tracking-[0.04em] text-on-accent uppercase">
                              Yours
                            </span>
                          )}
                        </span>
                        <span className="mt-auto">
                          <span className="block text-base leading-tight font-bold">{d.short}</span>
                          <span className="mt-1 flex items-center gap-1 font-mono text-xs text-fg-2">
                            {d.firmwareCount} firmware{d.firmwareCount === 1 ? "" : "s"}
                            <ArrowRight size={12} className="text-accent-ink transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : (
            <p className="m-0 mt-3 text-sm text-fg-3">Pick a maker to see its devices. Your choice is remembered in this browser.</p>
          )}
        </div>
      </section>

      {/* ------------------------------------------------------------ best and newest, all devices */}
      {list(
        "best-h",
        "Best firmwares",
        `editor's picks and most stars · ${scopeLabel}`,
        best,
        (c) => (
          <span className="inline-flex items-center gap-1">
            <Star size={12} weight="fill" aria-hidden="true" />
            {c.stars ?? 0}
          </span>
        ),
      )}
      {list("new-h", "Newest firmwares", `latest updates · ${scopeLabel}`, newest, (c) => relative(now, c.pushedAt))}
    </>
  );
}
