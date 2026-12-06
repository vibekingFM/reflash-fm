"use client";

/* eslint-disable @next/next/no-img-element -- screenshots are hotlinked from the makers' repositories */
import { ArrowRight, BookOpen, CaretDown, CaretUp, DownloadSimple, GithubLogo, Play, PushPin } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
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

/** The start page's claim: what this site is about, in one breath. */
const CLAIM = ["The biggest firmware inventory", "for your music gear."];

const DAY = 86_400_000;
/** How far back the timeline reaches. */
const DAYS = 7;
/** Cards per day before "more". */
const PER_DAY = 6;

const deviceOf = (c: FirmwareCard) => c.id.split("/").slice(0, 2).join("/");
const hasPicture = (c: FirmwareCard) => Boolean(c.image) && !c.logo;
const time = (c: FirmwareCard) => (c.pushedAt ? Date.parse(c.pushedAt) : 0);
const byStars = (a: FirmwareCard, b: FirmwareCard) => (b.stars ?? 0) - (a.stars ?? 0);

/** Descriptions come from READMEs: markdown links become their text, leftover URLs go. */
const clean = (s: string) =>
  s
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\(?https?:\/\/\S+\)?/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();

const dayLabel = (n: number) => (n === 0 ? "Today" : n === 1 ? "Yesterday" : `${n} days ago`);

function Picture({ c, className }: { c: FirmwareCard; className: string }) {
  if (!c.image) {
    return (
      <span className={`flex items-center justify-center bg-[#0b0b0a] p-2 text-center font-mono text-[11px] leading-tight text-fg-3 ${className}`}>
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
      className={`bg-black ${imageClass(c)} ${className}`}
    />
  );
}

/** A dot on the timeline's line, beside each section's heading. */
function Dot({ pinned = false }: { pinned?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute top-0.5 -left-[39px] flex size-4 items-center justify-center rounded-full shadow-[0_0_0_5px_var(--color-bg)] ${pinned ? "bg-fg" : "bg-accent"}`}
    />
  );
}

/** A firmware the owner picked on /admin, with its article. */
export type Pick = { feature: CuratedFeature; card: FirmwareCard };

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
  const [open, setOpen] = useState<string[]>([]);
  const [expanded, setExpanded] = useState<number[]>([]);
  const [onlyMine, setOnlyMine] = useState(true);

  const now = Date.parse(generatedAt);
  const byKey = new Map(devices.map((d) => [d.key, d]));
  const choices = devices.filter((d) => d.choice);
  const myKeys = ready ? mine.filter((k) => byKey.has(k)) : [];
  const filtering = onlyMine && myKeys.length > 0;
  const short = (c: FirmwareCard) => byKey.get(deviceOf(c))?.short ?? "";

  // Follow list: the visitor's devices first, then the biggest ones.
  const follow = [...choices.filter((d) => myKeys.includes(d.key)), ...choices.filter((d) => !myKeys.includes(d.key)).slice(0, 10)];

  const age = (c: FirmwareCard) => Math.max(0, Math.floor((now - time(c)) / DAY));
  const allWeek = cards.filter((c) => c.pushedAt && age(c) < DAYS);
  const inView = allWeek.filter((c) => !filtering || myKeys.includes(deviceOf(c)));
  const days = Array.from({ length: DAYS }, (_, n) => {
    const list = inView.filter((c) => age(c) === n).sort((a, b) => Number(hasPicture(b)) - Number(hasPicture(a)) || byStars(a, b));
    return { n, list };
  }).filter((d) => d.list.length > 0);

  const features = picks.slice(0, 4).map((p) => ({ card: p.card, kicker: p.feature.kicker || p.card.deviceLabel, article: p.feature.article }));

  const maker = (() => {
    const score = new Map<string, { n: number; recent: number; stars: number }>();
    for (const c of cards) {
      if (!c.owner) continue;
      const s = score.get(c.owner) ?? { n: 0, recent: 0, stars: 0 };
      s.n++;
      if (now - time(c) <= 30 * DAY) s.recent++;
      s.stars += c.stars ?? 0;
      score.set(c.owner, s);
    }
    const best = [...score].sort((a, b) => b[1].recent - a[1].recent || b[1].n - a[1].n || b[1].stars - a[1].stars)[0];
    if (!best || best[1].recent === 0) return null;
    const theirs = cards.filter((c) => c.owner === best[0]).sort(byStars);
    const where = [...new Set(theirs.map(short))].filter(Boolean);
    return { owner: best[0], ...best[1], where, names: theirs.slice(0, 3).map((c) => c.name) };
  })();

  const button = "inline-flex h-9 items-center gap-1.5 rounded-[9px] px-3 text-sm font-semibold no-underline active:scale-[0.98]";
  const label = "m-0 font-mono text-[13px] font-semibold tracking-[0.08em] uppercase";

  return (
    <>
      <div className="mt-10 grid gap-10 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-12">
        {/* ------------------------------------------------------------ claim and follow */}
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <h1 className="m-0 text-[30px] leading-[1.02] font-black tracking-[-0.045em] md:text-[34px]">
            {CLAIM[0]} <span className="text-accent">{CLAIM[1]}</span>
          </h1>
          <p className="m-0 mt-4 leading-relaxed text-fg-2">
            Every release from {cards.length} community firmwares for {choices.length} synths, samplers and grooveboxes, the day it
            lands. Follow your devices and never miss one.
          </p>
          <p className="m-0 mt-3 font-mono text-[13px] text-fg-3">
            <span className="text-accent">●</span> {allWeek.length} updates in {DAYS} days
          </p>

          <h2 className={`${label} mt-7 text-fg-3`}>Follow devices</h2>
          <ul className="m-0 mt-2 list-none p-0">
            {follow.map((d) => {
              const on = myKeys.includes(d.key);
              return (
                <li key={d.key} className="flex items-center justify-between gap-3 border-b border-line py-1.5">
                  <Link href={`/${d.key}`} className="min-w-0 truncate text-fg no-underline hover:text-accent">
                    {d.short} <span className="font-mono text-xs text-fg-3">{d.firmwareCount}</span>
                  </Link>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={on}
                    aria-label={`Follow ${d.label}`}
                    onClick={() => {
                      toggleMyDevice(d.key);
                      if (!on) setOnlyMine(true);
                    }}
                    className={`relative h-5 w-9 shrink-0 rounded-full border-0 p-0 transition-colors ${on ? "bg-accent" : "bg-line-strong"}`}
                  >
                    <span className={`absolute top-[3px] size-3.5 rounded-full transition-all ${on ? "left-[19px] bg-bg" : "left-[3px] bg-fg-3"}`} />
                  </button>
                </li>
              );
            })}
          </ul>
          <Link href="/devices" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent no-underline">
            All {choices.length} devices <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </aside>

        {/* ------------------------------------------------------------ timeline */}
        <div className="min-w-0">
          {myKeys.length > 0 && (
            <div className="segmented mb-6" role="group" aria-label="Show">
              <button type="button" className={filtering ? "on" : ""} aria-pressed={filtering} onClick={() => setOnlyMine(true)}>
                My devices ({myKeys.length})
              </button>
              <button type="button" className={filtering ? "" : "on"} aria-pressed={!filtering} onClick={() => setOnlyMine(false)}>
                All devices
              </button>
            </div>
          )}

          <div className="ml-2 border-l-2 border-line pl-[30px]">
            {features.length > 0 && (
              <section aria-labelledby="feat-h" className="relative mb-10">
                <Dot pinned />
                <h2 id="feat-h" className={`${label} flex items-center gap-1.5 text-fg`}>
                  <PushPin size={15} weight="fill" aria-hidden="true" />
                  Featured
                </h2>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {features.map(({ card: c, kicker, article: text }) => {
                  const isOpen = open.includes(c.id);
                  // The short description is always visible; "Read more" only for text beyond it.
                  const article = text.filter((t) => clean(t) !== clean(c.description));
                  return (
                    <article key={c.id} className={`overflow-hidden rounded-[14px] border border-fg/30 bg-surface ${isOpen ? "grid col-span-full sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]" : "flex flex-col"}`}>
                      <Link href={`/${c.id}`} className="block bg-black">
                        <Picture c={c} className={`aspect-video w-full ${c.display || c.logo ? "" : "object-contain!"}`} />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col px-3.5 py-3">
                        <p className="m-0 font-mono text-xs font-semibold tracking-[0.08em] text-accent uppercase">{kicker}</p>
                        <h3 className="m-0 mt-1 text-xl leading-[1.1] font-bold tracking-[-0.03em]">
                          <Link href={`/${c.id}`} className="text-fg no-underline hover:text-accent">
                            {c.name}
                          </Link>
                        </h3>
                        <p className={`m-0 mt-1.5 text-sm leading-relaxed text-fg-2 ${isOpen ? "" : "line-clamp-3"}`}>{clean(c.description)}</p>
                        <div className="mt-auto flex flex-wrap gap-2 pt-3">
                          {article.length > 0 && (
                            <button
                              type="button"
                              aria-expanded={isOpen}
                              onClick={() => setOpen((o) => (isOpen ? o.filter((x) => x !== c.id) : [...o, c.id]))}
                              className={`${button} border-0 bg-line text-fg`}
                            >
                              {isOpen ? <CaretUp size={16} aria-hidden="true" /> : <CaretDown size={16} aria-hidden="true" />}
                              {isOpen ? "Show less" : "Read more"}
                            </button>
                          )}
                          {c.installable ? (
                            <Link href={`/${c.id}#install`} className={`${button} bg-accent text-on-accent`}>
                              <DownloadSimple size={16} weight="bold" aria-hidden="true" />
                              Install
                            </Link>
                          ) : (
                            <Link href={`/${c.id}`} className={`${button} bg-accent text-on-accent`}>
                              <BookOpen size={16} aria-hidden="true" />
                              Details
                            </Link>
                          )}
                          {c.player && (
                            <Link href={c.player} className={`${button} bg-line text-fg`}>
                              <Play size={16} aria-hidden="true" />
                              Try it
                            </Link>
                          )}
                        </div>
                      </div>
                      {isOpen && (
                        <div className="max-w-[70ch] px-3.5 pb-4 leading-relaxed text-fg-2 sm:col-span-2 [&>p+p]:mt-3">
                          {article.map((t) => (
                            <p key={t} className="m-0">
                              {t}
                            </p>
                          ))}
                          <p className="m-0 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                            <a href={c.url} rel="noopener" className="inline-flex items-center gap-1 text-fg-2">
                              <GithubLogo size={15} aria-hidden="true" />
                              Source
                            </a>
                            {c.links?.manual && (
                              <a href={c.links.manual} rel="noopener" className="inline-flex items-center gap-1 text-fg-2">
                                <BookOpen size={15} aria-hidden="true" />
                                User guide
                              </a>
                            )}
                          </p>
                        </div>
                      )}
                    </article>
                  );
                })}
                </div>
              </section>
            )}

            {days.length === 0 && (
              <section className="relative mb-10">
                <Dot />
                <p className="m-0 text-fg-2">
                  No releases for your devices in the last {DAYS} days.{" "}
                  <button type="button" onClick={() => setOnlyMine(false)} className="border-0 bg-transparent p-0 font-semibold text-accent underline">
                    Show all devices
                  </button>
                </p>
              </section>
            )}

            {days.map(({ n, list }) => {
              const all = expanded.includes(n);
              const shown = all ? list : list.slice(0, PER_DAY);
              const date = new Date(now - n * DAY).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
              return (
                <section key={n} aria-labelledby={`day-${n}`} className="relative mb-10">
                  <Dot />
                  <h2 id={`day-${n}`} className={`${label} text-accent`}>
                    {dayLabel(n)} · {list.length} release{list.length === 1 ? "" : "s"}
                    <span className="ml-2 font-normal tracking-normal text-fg-3 normal-case">{date}</span>
                  </h2>
                  <ul className="m-0 mt-3 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 xl:grid-cols-3">
                    {shown.map((c) => (
                      <li key={c.id}>
                        <Link
                          href={`/${c.id}`}
                          className="group block h-full overflow-hidden rounded-[14px] border border-line bg-surface text-fg no-underline transition-colors hover:border-accent"
                        >
                          <Picture c={c} className="aspect-video w-full" />
                          <span className="block px-3.5 py-3">
                            <span className="flex items-baseline justify-between gap-3">
                              <span className="min-w-0 truncate font-bold group-hover:text-accent">{c.name}</span>
                              {c.release && <span className="shrink-0 font-mono text-xs text-fg-3">{c.release}</span>}
                            </span>
                            <span className="block text-[13px] text-fg-3">
                              {short(c) || c.deviceLabel}
                              {c.stars != null && ` · ★ ${c.stars}`}
                              {c.owner && ` · ${c.owner}`}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {list.length > PER_DAY && (
                    <button
                      type="button"
                      aria-expanded={all}
                      onClick={() => setExpanded((e) => (all ? e.filter((x) => x !== n) : [...e, n]))}
                      className="mt-3 inline-flex items-center gap-1.5 border-0 bg-transparent p-0 font-mono text-[13px] text-fg-2 hover:text-fg"
                    >
                      {all ? <CaretUp size={14} aria-hidden="true" /> : <CaretDown size={14} aria-hidden="true" />}
                      {all
                        ? "Show less"
                        : `${list.length - PER_DAY} more: ${list
                            .slice(PER_DAY, PER_DAY + 5)
                            .map((c) => c.name)
                            .join(", ")}${list.length > PER_DAY + 5 ? "…" : ""}`}
                    </button>
                  )}
                </section>
              );
            })}

            <section className="relative">
              <Dot pinned />
              <Link href="/new" className="inline-flex items-center gap-1 font-semibold text-accent no-underline">
                Everything new this month <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </section>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------ maker */}
      {maker && (
        <a
          href={`https://github.com/${maker.owner}`}
          rel="noopener"
          className="mt-14 grid items-center gap-6 rounded-lg bg-accent px-7 py-6 text-on-accent no-underline sm:grid-cols-[104px_minmax(0,1fr)_auto]"
        >
          <img src={`https://github.com/${maker.owner}.png?size=208`} alt="" width={104} height={104} className="size-[104px] rounded-full bg-on-accent" />
          <span>
            <span className="block font-mono text-[13px] font-semibold tracking-[0.08em]">MAKER OF THE MONTH</span>
            <span className="block text-[32px] leading-tight font-bold tracking-[-0.04em]">{maker.owner}</span>
            <span className="mt-1 block max-w-[70ch] text-on-accent/80">
              {maker.n} firmware{maker.n === 1 ? "" : "s"} for the {maker.where.join(" and ")}, {maker.recent} of them updated this month.
              {maker.names.length > 0 && ` Among them ${maker.names.join(", ").replace(/, ([^,]*)$/, " and $1")}.`}
            </span>
          </span>
          <span className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-on-accent px-4 font-semibold whitespace-nowrap text-accent">
            On GitHub <ArrowRight size={16} aria-hidden="true" />
          </span>
        </a>
      )}
    </>
  );
}
