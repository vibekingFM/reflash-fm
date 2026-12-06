"use client";

/* eslint-disable @next/next/no-img-element -- screenshots are hotlinked from the makers' repositories */
import { ArrowRight, ArrowUp, CaretDown, CaretUp, CheckCircle, Plus, Star, X } from "@phosphor-icons/react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import type { FirmwareCard } from "@/lib/catalog";
import type { CuratedFeature } from "@/lib/curation";
import { imageClass } from "@/lib/imageClass";
import { toggleMyDevice, useMyDevices } from "@/lib/myDevices";

export type DeviceOption = {
  key: string; // "brand/device"
  label: string; // "M-VAVE FM-1"
  short: string; // "FM-1"
  firmwareCount: number;
  /** Offered as a choice; catch-all entries such as "Various Polyend devices" only label cards. */
  choice: boolean;
};

/** A firmware the owner picked on /admin. On the start page it leads "Best" with a badge. */
export type Pick = { feature: CuratedFeature; card: FirmwareCard };

/** The start page's claim: what this site is about, in one breath. */
const CLAIM = ["The biggest firmware inventory", "for your music gear."];

/** Cards per list: one row on wide screens. */
const ROW = 6;
/** Devices offered right away in the picker; the rest are one click away. */
const QUICK = 11;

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

/**
 * Up to n cards in the given order, skipping a project already shown and, when several devices
 * share the list, more than `perDevice` from one device, so the FM-1 doesn't fill everything.
 */
function take(list: FirmwareCard[], n: number, perDevice: number, skip: Set<string>) {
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
  const [choosing, setChoosing] = useState(false);
  const [allDevices, setAllDevices] = useState(false);

  const now = Date.parse(generatedAt);
  const byKey = new Map(devices.map((d) => [d.key, d]));
  const choices = devices.filter((d) => d.choice);
  const chosen = ready ? mine.map((k) => byKey.get(k)).filter((d): d is DeviceOption => Boolean(d)) : [];
  const chosenKeys = new Set(chosen.map((d) => d.key));
  const short = (c: FirmwareCard) => byKey.get(deviceOf(c))?.short ?? c.deviceLabel;

  // Everything below follows the chosen synths; without one, all devices, mixed.
  const scope = chosen.length ? cards.filter((c) => chosenKeys.has(deviceOf(c))) : cards;
  const perDevice = chosen.length === 1 ? ROW : 2;
  const pickIds = new Set(picks.map((p) => p.card.id));
  const seen = new Set<string>();
  // Only finished work with a good picture makes the start page (tiers from scripts/quality.mjs);
  // the owner's picks always do. "Recommended" first, then the best of the rest.
  const presentable = scope.filter((c) => c.picture === "good" && (c.tier === "top" || c.tier === "normal"));
  const byTier = (a: FirmwareCard, b: FirmwareCard) => Number(b.tier === "top") - Number(a.tier === "top");
  const best = take(
    [...scope.filter((c) => pickIds.has(c.id)), ...[...presentable].sort((a, b) => byTier(a, b) || (b.editor ?? 0) - (a.editor ?? 0) || byStars(a, b))],
    ROW,
    perDevice,
    seen,
  );
  const newest = take([...presentable].sort((a, b) => time(b) - time(a)), ROW, perDevice, seen);

  const showDevice = chosen.length !== 1;
  const pill =
    "inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-[15px] whitespace-nowrap no-underline transition-colors active:scale-[0.98]";
  const offered = allDevices ? choices : choices.slice(0, QUICK);

  const chips = (
    <div className="mt-5 flex flex-wrap gap-2">
      {offered.map((d) => {
        const on = chosenKeys.has(d.key);
        return (
          <button
            key={d.key}
            type="button"
            aria-pressed={on}
            onClick={() => {
              toggleMyDevice(d.key);
              if (!on) setChoosing(false);
            }}
            className={`${pill} cursor-pointer ${on ? "border-accent bg-accent font-semibold text-on-accent" : "border-line bg-transparent text-fg hover:border-fg-3"}`}
          >
            {on && <CheckCircle size={17} weight="fill" aria-hidden="true" />}
            {d.short}
            <span className={`font-mono text-xs ${on ? "text-on-accent/70" : "text-fg-3"}`}>{d.firmwareCount}</span>
          </button>
        );
      })}
      {choices.length > QUICK && (
        <button
          type="button"
          aria-expanded={allDevices}
          onClick={() => setAllDevices(!allDevices)}
          className={`${pill} cursor-pointer border-line bg-transparent font-semibold text-accent hover:border-fg-3`}
        >
          {allDevices ? "Fewer devices" : `All ${choices.length} devices`}
          {allDevices ? <CaretUp size={15} aria-hidden="true" /> : <CaretDown size={15} aria-hidden="true" />}
        </button>
      )}
    </div>
  );

  /** "More" leads to the device's full list, already sorted; without a synth, back to the picker. */
  const more = (sort: "stars" | "updated", text: string) =>
    chosen.length === 0 ? (
      <a href="#synth-h" className="inline-flex items-center gap-1.5 text-[15px] text-fg-2 no-underline hover:text-fg">
        Choose your synth to see the full list
        <ArrowUp size={15} className="text-accent" aria-hidden="true" />
      </a>
    ) : (
      <span className="flex flex-wrap justify-end gap-x-5 gap-y-1">
        {chosen.map((d) => (
          <Link key={d.key} href={`/${d.key}?sort=${sort}`} className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-accent no-underline">
            All {d.firmwareCount} {d.short} firmwares{chosen.length === 1 ? `, ${text}` : ""}
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        ))}
      </span>
    );

  const card = (c: FirmwareCard, meta: ReactNode) => (
    <li key={c.id} className="min-w-0">
      <Link href={`/${c.id}`} className="group block overflow-hidden rounded-[16px] border border-line bg-surface text-fg no-underline hover:border-fg-3">
        <span className="relative block">
          <Picture c={c} />
          {pickIds.has(c.id) && (
            <span className="absolute top-2 left-2 rounded-[5px] bg-accent px-1.5 py-0.5 font-mono text-[11px] font-bold tracking-[0.04em] text-on-accent uppercase">
              Editor&apos;s pick
            </span>
          )}
        </span>
        <span className="block px-3 py-2.5">
          <span className="block truncate font-bold tracking-tight group-hover:text-accent">{c.name}</span>
          <span className="mt-0.5 flex justify-between gap-2 text-[13px] text-fg-3">
            <span className="truncate">
              {showDevice && <span className="text-fg-2">{short(c)} · </span>}
              {c.owner ? `by ${c.owner}` : ""}
            </span>
            <span className="shrink-0 font-mono text-xs">{meta}</span>
          </span>
        </span>
      </Link>
    </li>
  );

  const list = (id: string, title: string, note: string, items: FirmwareCard[], link: ReactNode, meta: (c: FirmwareCard) => ReactNode) =>
    items.length > 0 && (
      <section aria-labelledby={id} className="mt-12">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-fg pb-2">
          <h2 id={id} className="m-0 text-[26px] leading-tight font-bold tracking-[-0.035em]">
            {title}
            <span className="ml-3 font-mono text-[13px] font-normal tracking-normal text-fg-3">{note}</span>
          </h2>
          {link}
        </div>
        <ul className="m-0 mt-4 grid list-none grid-cols-2 gap-3.5 p-0 sm:grid-cols-3 xl:grid-cols-6">{items.map((c) => card(c, meta(c)))}</ul>
      </section>
    );

  const forWhom = chosen.length === 1 ? ` for the ${chosen[0].short}` : chosen.length ? " for your synths" : " firmwares";
  const where = chosen.length ? "" : " · all devices";

  return (
    <>
      {/* ------------------------------------------------------------ claim */}
      <section aria-labelledby="claim-h" className="pt-10">
        <h1 id="claim-h" className="m-0 text-[30px] leading-[1] font-black tracking-[-0.045em] md:text-[38px]">
          {CLAIM[0]}
          <br />
          <span className="text-accent">{CLAIM[1]}</span>
        </h1>
      </section>

      {/* ------------------------------------------------------------ your synth */}
      {chosen.length === 0 ? (
        <section aria-labelledby="synth-h" className="mt-6 scroll-mt-6 rounded-[18px] border-2 border-accent bg-surface px-6 py-6">
          <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
            <div>
              <p className="m-0 font-mono text-[13px] font-semibold tracking-[0.08em] text-accent uppercase">Start here</p>
              <h2 id="synth-h" className="m-0 mt-1.5 text-[30px] leading-[1.05] font-bold tracking-[-0.04em]">
                Which synth do you have?
              </h2>
              <p className="m-0 mt-2 max-w-[62ch] text-fg-2">
                Pick it and you only see firmware that runs on it. Right now you see all {choices.length} devices.
              </p>
            </div>
            <p className="m-0 font-mono text-xs text-fg-3">Remembered in this browser</p>
          </div>
          {chips}
        </section>
      ) : (
        <section aria-labelledby="synth-h" className="mt-6 scroll-mt-6 rounded-2xl border border-line bg-surface px-4 py-3">
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="synth-h" className="m-0 font-mono text-[13px] font-semibold tracking-[0.08em] text-fg-3 uppercase">
              {chosen.length === 1 ? "Your synth" : "Your synths"}
            </h2>
            {chosen.map((d) => (
              <span key={d.key} className={`${pill} border-accent bg-accent pr-2 font-semibold text-on-accent`}>
                {d.label}
                <span className="font-mono text-xs text-on-accent/70">{d.firmwareCount}</span>
                <button
                  type="button"
                  onClick={() => toggleMyDevice(d.key)}
                  aria-label={`Remove ${d.label}`}
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-on-accent hover:bg-on-accent/15"
                >
                  <X size={15} weight="bold" aria-hidden="true" />
                </button>
              </span>
            ))}
            <button
              type="button"
              aria-expanded={choosing}
              onClick={() => setChoosing(!choosing)}
              className={`${pill} cursor-pointer border-line bg-transparent text-fg-2 hover:text-fg`}
            >
              <Plus size={15} aria-hidden="true" />
              Add another synth
            </button>
            <span className="ml-auto text-sm text-fg-2">
              Showing only firmware for {chosen.length === 1 ? "your synth" : "your synths"}
            </span>
          </div>
          {choosing && chips}
        </section>
      )}

      {/* ------------------------------------------------------------ best and newest */}
      {list(
        "best-h",
        `Best${forWhom}`,
        `editor's picks and most stars${where}`,
        best,
        more("stars", "by stars"),
        (c) => (
          <span className="inline-flex items-center gap-1">
            <Star size={12} weight="fill" aria-hidden="true" />
            {c.stars ?? 0}
          </span>
        ),
      )}
      {list("new-h", `Newest${forWhom}`, `latest updates${where}`, newest, more("updated", "newest first"), (c) => relative(now, c.pushedAt))}
    </>
  );
}
