"use client";

/* eslint-disable @next/next/no-img-element -- screenshots are hotlinked from the makers' repositories */
import { ArrowRight, BookOpen, CaretDown, CaretUp, CheckCircle, DownloadSimple, GithubLogo, MagnifyingGlass, Play } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import type { FirmwareCard } from "@/lib/catalog";
import type { CuratedFeature } from "@/lib/curation";
import { imageClass } from "@/lib/imageClass";
import { useMyDevices } from "@/lib/myDevices";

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
const deviceOf = (c: FirmwareCard) => c.id.split("/").slice(0, 2).join("/");
const hasPicture = (c: FirmwareCard) => Boolean(c.image) && !c.logo;
const time = (c: FirmwareCard) => (c.pushedAt ? Date.parse(c.pushedAt) : 0);
const byOwner = (c: FirmwareCard) => c.owner ?? c.id;
const byStars = (a: FirmwareCard, b: FirmwareCard) => (b.stars ?? 0) - (a.stars ?? 0);

/** Descriptions come from READMEs: markdown links become their text, leftover URLs go. */
const clean = (s: string) =>
  s
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\(?https?:\/\/\S+\)?/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();

function relative(now: number, iso: string | null) {
  if (!iso) return "";
  const days = Math.max(0, Math.round((now - Date.parse(iso)) / DAY));
  return days === 0 ? "today" : days === 1 ? "yesterday" : `${days} days ago`;
}

/** ISO week number, for the issue. */
function isoWeek(d: Date) {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  return Math.ceil(((t.getTime() - Date.UTC(t.getUTCFullYear(), 0, 1)) / DAY + 1) / 7);
}

/**
 * Up to n cards, one per group while possible (per device when several devices are shown, else per
 * maker), so the biggest device or a prolific maker doesn't fill the list.
 */
function spread(list: FirmwareCard[], n: number, group: (c: FirmwareCard) => string) {
  const out: FirmwareCard[] = [];
  const seen = new Set<string>();
  for (const c of list) {
    if (out.length < n && !seen.has(group(c))) {
      out.push(c);
      seen.add(group(c));
    }
  }
  for (const c of list) if (out.length < n && !out.includes(c)) out.push(c);
  return out;
}

/** Pictures first, the rest after, keeping the order within each. */
const picturesFirst = (list: FirmwareCard[]) => [...list.filter(hasPicture), ...list.filter((c) => !hasPicture(c))];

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

  const now = Date.parse(generatedAt);
  const byKey = new Map(devices.map((d) => [d.key, d]));
  const myOptions = ready ? mine.map((k) => byKey.get(k)).filter((d): d is DeviceOption => Boolean(d)) : [];
  const short = (c: FirmwareCard) => byKey.get(deviceOf(c))?.short ?? "";

  // One issue for all devices; the device bar leads to each device's full list.
  const scope = cards;
  const inWeek = (c: FirmwareCard) => now - time(c) <= 7 * DAY;
  const inMonth = (c: FirmwareCard) => now - time(c) <= 30 * DAY;
  const allWeek = cards.filter(inWeek);
  const week = scope.filter(inWeek).sort((a, b) => time(b) - time(a));
  const group = deviceOf;

  const coverPool = [week, scope.filter(inMonth), scope].find((l) => l.some(hasPicture)) ?? scope;
  // The owner's picks, all alike, one below the other (up to four); without picks the week decides.
  const auto = coverPool.filter(hasPicture).sort((a, b) => Number(b.display) - Number(a.display) || byStars(a, b))[0];
  const features: { card: FirmwareCard; kicker: string; article: string[] }[] = picks.length
    ? picks.slice(0, 4).map((p) => ({ card: p.card, kicker: p.feature.kicker || p.card.deviceLabel, article: p.feature.article }))
    : auto
      ? [{ card: auto, kicker: `Cover story · ${auto.deviceLabel}`, article: [] }]
      : [];
  const picked = new Set(features.map((f) => f.card.id));
  const list = spread(picturesFirst(week.filter((c) => !picked.has(c.id))), 6, group);
  const shown = new Set([...list.map((c) => c.id), ...picked]);

  // Desks: the devices with the most updates this week.
  const fill = (pool: FirmwareCard[]) => {
    const fresh = pool.filter((c) => inWeek(c) && !shown.has(c.id)).sort((a, b) => time(b) - time(a));
    const rest = pool.filter((c) => !inWeek(c) && !shown.has(c.id)).sort(byStars);
    return spread(picturesFirst([...fresh, ...rest]), 3, byOwner);
  };
  const counts = new Map<string, number>();
  for (const c of allWeek) counts.set(deviceOf(c), (counts.get(deviceOf(c)) ?? 0) + 1);
  const desks = [...counts]
    .filter(([k]) => byKey.get(k)?.choice)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([k, n]) => ({ key: k, device: byKey.get(k)!, note: `${n} this week`, items: fill(cards.filter((c) => deviceOf(c) === k)) }));

  const maker = (() => {
    const score = new Map<string, { n: number; recent: number; stars: number }>();
    for (const c of scope) {
      if (!c.owner) continue;
      const s = score.get(c.owner) ?? { n: 0, recent: 0, stars: 0 };
      s.n++;
      if (inMonth(c)) s.recent++;
      s.stars += c.stars ?? 0;
      score.set(c.owner, s);
    }
    const best = [...score].sort((a, b) => b[1].recent - a[1].recent || b[1].n - a[1].n || b[1].stars - a[1].stars)[0];
    if (!best || best[1].recent === 0) return null;
    const theirs = scope.filter((c) => c.owner === best[0]).sort(byStars);
    const where = [...new Set(theirs.map(short))].filter(Boolean);
    return { owner: best[0], ...best[1], where, names: theirs.slice(0, 3).map((c) => c.name) };
  })();

  const date = new Date(now);
  const issue = `No. ${isoWeek(date)} · ${date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}`;
  const choices = devices.filter((d) => d.choice);
  const tabs = choices.filter((d) => d.short.length <= 14 && !myOptions.some((m) => m.key === d.key)).slice(0, myOptions.length ? 5 : 7);
  const restCount = choices.length - tabs.length - myOptions.length;

  const tab =
    "inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-3.5 text-[15px] whitespace-nowrap text-fg-2 no-underline transition-colors hover:bg-surface hover:text-fg";
  const count = (d: DeviceOption) => <span className="font-mono text-xs text-fg-3">{d.firmwareCount}</span>;
  const button = "inline-flex h-11 items-center gap-2 rounded-[10px] px-4 font-semibold no-underline active:scale-[0.98]";

  return (
    <>
      {/* ------------------------------------------------------------ claim */}
      <section aria-labelledby="claim-h" className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4 border-b-[3px] border-fg pt-10 pb-5">
        <h1 id="claim-h" className="m-0 text-[40px] leading-[0.95] font-black tracking-[-0.05em] md:text-[56px]">
          {CLAIM[0]}
          <br />
          <span className="text-accent">{CLAIM[1]}</span>
        </h1>
        <div className="max-w-[44ch] md:text-right">
          <p className="m-0 text-lg leading-snug text-fg-2">
            {cards.length} community firmwares turn {choices.length} synths, samplers and grooveboxes into something their makers never
            sold.
          </p>
          <p className="m-0 mt-3 font-mono text-[13px] tracking-[0.04em] text-fg-3 uppercase">
            {issue} · {allWeek.length} updates on {new Set(allWeek.map(deviceOf)).size} devices this week
          </p>
        </div>
      </section>

      {/* ------------------------------------------------------------ device sections */}
      <nav aria-label="Firmware by device" className="-mx-2 flex items-center gap-1 overflow-x-auto border-b border-line px-2 py-3">
        {myOptions.map((d) => (
          <Link key={d.key} href={`/${d.key}`} className={`${tab} font-semibold text-fg ring-1 ring-accent ring-inset`}>
            <CheckCircle size={16} weight="fill" className="text-accent" aria-hidden="true" />
            {d.short} {count(d)}
          </Link>
        ))}
        {tabs.map((d) => (
          <Link key={d.key} href={`/${d.key}`} className={tab}>
            {d.short} {count(d)}
          </Link>
        ))}
        <Link
          href="/devices"
          className="ml-auto inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-dashed border-line-strong px-3.5 text-sm whitespace-nowrap text-fg-2 no-underline hover:text-fg"
        >
          <MagnifyingGlass size={15} aria-hidden="true" />
          {restCount} more devices
        </Link>
      </nav>

      {/* ------------------------------------------------------------ features and this week */}
      <div className="mt-8 grid gap-12 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        {features.length > 0 && (
          <section aria-labelledby="feat-h">
            <h2 id="feat-h" className="m-0 border-b border-fg pb-2 font-mono text-[13px] font-semibold tracking-[0.08em] uppercase">
              {picks.length ? "Featured" : "Cover story"}
            </h2>
            {features.map(({ card: c, kicker, article: text }) => {
              const isOpen = open.includes(c.id);
              // The short description is always visible; "Read more" only for text beyond it.
              const article = text.filter((t) => clean(t) !== clean(c.description));
              return (
                <article key={c.id} className="grid gap-5 border-b border-line py-6 sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
                  <Link href={`/${c.id}`} className="block self-start overflow-hidden rounded bg-black">
                    <Picture c={c} className={`aspect-[16/10] w-full ${c.display || c.logo ? "" : "object-contain!"}`} />
                  </Link>
                  <div className="min-w-0">
                    <p className="m-0 font-mono text-xs font-semibold tracking-[0.08em] text-accent uppercase">{kicker}</p>
                    <h3 className="m-0 mt-1.5 text-3xl leading-[1.05] font-bold tracking-[-0.035em]">
                      <Link href={`/${c.id}`} className="text-fg no-underline hover:text-accent">
                        {c.name}
                      </Link>
                    </h3>
                    <p className="m-0 mt-2 leading-relaxed text-fg-2">
                      {clean(c.description)}
                      {!picks.length && c.owner && ` Made by ${c.owner}, updated ${relative(now, c.pushedAt)}.`}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {article.length > 0 && (
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setOpen((o) => (isOpen ? o.filter((x) => x !== c.id) : [...o, c.id]))}
                          className={`${button} h-10 border-0 bg-line text-fg`}
                        >
                          {isOpen ? <CaretUp size={16} aria-hidden="true" /> : <CaretDown size={16} aria-hidden="true" />}
                          {isOpen ? "Show less" : "Read more"}
                        </button>
                      )}
                      {c.installable ? (
                        <Link href={`/${c.id}#install`} className={`${button} h-10 bg-accent text-on-accent`}>
                          <DownloadSimple size={16} weight="bold" aria-hidden="true" />
                          Install
                        </Link>
                      ) : (
                        <Link href={`/${c.id}`} className={`${button} h-10 bg-accent text-on-accent`}>
                          <BookOpen size={16} aria-hidden="true" />
                          Details
                        </Link>
                      )}
                      {c.player && (
                        <Link href={c.player} className={`${button} h-10 bg-line text-fg`}>
                          <Play size={16} aria-hidden="true" />
                          Try it
                        </Link>
                      )}
                    </div>
                  </div>
                  {isOpen && (
                    <div className="max-w-[70ch] leading-relaxed text-fg-2 sm:col-span-2 [&>p+p]:mt-3">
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
          </section>
        )}

        <section aria-labelledby="week-h">
          <h2 id="week-h" className="m-0 flex justify-between border-b border-fg pb-2 font-mono text-[13px] font-semibold tracking-[0.08em] uppercase">
            This week, all devices
            <Link href="/new" className="font-medium text-fg-3 no-underline hover:text-fg">
              all {week.length} →
            </Link>
          </h2>
          {list.length === 0 && <p className="mt-4 text-fg-2">Nothing new this week. The desks below have the best of it.</p>}
          <ol className="m-0 list-none p-0">
            {list.map((c, i) => (
              <li key={c.id}>
                <Link href={`/${c.id}`} className="group grid grid-cols-[40px_76px_minmax(0,1fr)] items-center gap-3.5 border-b border-line py-3 text-fg no-underline">
                  <span className="text-[26px] font-extrabold tracking-tight text-accent">{String(i + 1).padStart(2, "0")}</span>
                  <Picture c={c} className="size-[76px] rounded" />
                  <span>
                    <span className="text-lg font-bold tracking-tight group-hover:text-accent">{c.name}</span>{" "}
                    <span className="ml-1 inline-block rounded-md border border-accent/40 px-1.5 py-px align-[2px] font-mono text-[11px] text-accent uppercase">
                      {short(c)}
                    </span>
                    <span className="mt-1 line-clamp-2 text-sm leading-snug text-fg-2">{clean(c.description)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* ------------------------------------------------------------ desks */}
      {desks.length > 0 && (
        <section aria-labelledby="desks-h" className="mt-14">
          <h2 id="desks-h" className="m-0 text-3xl font-bold tracking-tight">
            From the device desks
          </h2>
          <p className="m-0 mt-1.5 text-fg-2">
            The busiest devices this week. Every device has its full list, one click away in the bar above.
          </p>
          <div className="mt-5 grid gap-7 sm:grid-cols-2 xl:grid-cols-4">
            {desks.map((d) => (
              <div key={d.key}>
                <h3 className="m-0 flex justify-between border-t-[3px] border-accent pt-2.5 font-mono text-[13px] font-semibold tracking-[0.06em] uppercase">
                  {d.device.label}
                  <span className="font-medium text-fg-3">{d.note}</span>
                </h3>
                <ul className="m-0 list-none p-0">
                  {d.items.map((c) => (
                    <li key={c.id}>
                      <Link href={`/${c.id}`} className="group grid grid-cols-[64px_minmax(0,1fr)] items-center gap-3 border-b border-line py-3 text-fg no-underline">
                        <Picture c={c} className="size-16 rounded" />
                        <span>
                          <span className="font-semibold group-hover:text-accent">{c.name}</span>
                          <span className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-fg-2">{clean(c.description)}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href={`/${d.key}`} className="mt-2.5 inline-flex items-center gap-1 text-sm font-semibold text-accent no-underline">
                  All {d.device.firmwareCount} for the {d.device.short} <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ------------------------------------------------------------ maker */}
      {maker && (
        <a
          href={`https://github.com/${maker.owner}`}
          rel="noopener"
          className="mt-12 grid items-center gap-6 rounded-lg bg-accent px-7 py-6 text-on-accent no-underline sm:grid-cols-[104px_minmax(0,1fr)_auto]"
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
