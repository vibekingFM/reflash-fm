"use client";

/* eslint-disable @next/next/no-img-element -- screenshots are hotlinked from the makers' repositories */
import {
  ArrowRight,
  BookOpen,
  CheckCircle,
  Cloud,
  Cpu,
  DownloadSimple,
  GameController,
  GithubLogo,
  GlobeHemisphereWest,
  MagnifyingGlass,
  MusicNotes,
  PianoKeys,
  Play,
  Plus,
  Scissors,
  SlidersHorizontal,
  Waveform,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import type { FirmwareCard } from "@/lib/catalog";
import { GOALS, type GoalId } from "@/lib/goals";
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

const ICONS: Record<GoalId, ReactNode> = {
  beats: <Waveform size={30} aria-hidden="true" />,
  synth: <PianoKeys size={30} aria-hidden="true" />,
  os: <Cpu size={30} aria-hidden="true" />,
  sample: <Scissors size={30} aria-hidden="true" />,
  ambient: <Cloud size={30} aria-hidden="true" />,
  songs: <MusicNotes size={30} aria-hidden="true" />,
  effects: <SlidersHorizontal size={30} aria-hidden="true" />,
  games: <GameController size={30} aria-hidden="true" />,
};

type Mode = "new" | "know" | "surprise";
const DAY = 86_400_000;
const deviceOf = (c: FirmwareCard) => c.id.split("/").slice(0, 2).join("/");
const hasPicture = (c: FirmwareCard) => Boolean(c.image) && !c.logo;
const time = (c: FirmwareCard) => (c.pushedAt ? Date.parse(c.pushedAt) : 0);
const byOwner = (c: FirmwareCard) => c.owner ?? c.id;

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

/** ISO week number, for the magazine's issue. */
function isoWeek(d: Date) {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  return Math.ceil(((t.getTime() - Date.UTC(t.getUTCFullYear(), 0, 1)) / DAY + 1) / 7);
}

/**
 * Up to n cards, one per group while possible (per device when several devices are shown, else per
 * maker), so the biggest device or a prolific maker doesn't fill the row.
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

function Picture({ c, className }: { c: FirmwareCard; className: string }) {
  if (!c.image) {
    return (
      <span className={`flex items-center justify-center bg-[#0b0b0a] p-3 text-center font-mono text-xs text-fg-3 ${className}`}>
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

export function StartPage({ cards, devices, generatedAt }: { cards: FirmwareCard[]; devices: DeviceOption[]; generatedAt: string }) {
  const { devices: mine, ready } = useMyDevices();
  const [picked, setPicked] = useState<string | null>(null);
  const [goalPick, setGoalPick] = useState<GoalId>("beats");
  const [mode, setMode] = useState<Mode>("new");
  const [seed, setSeed] = useState(1);

  const now = Date.parse(generatedAt);
  const byKey = new Map(devices.map((d) => [d.key, d]));
  const myOptions = ready ? mine.map((k) => byKey.get(k)).filter((d): d is DeviceOption => Boolean(d)) : [];
  const sel = picked ?? (myOptions[0]?.key ?? "all");
  const selDevice = byKey.get(sel);
  const isMine = myOptions.some((d) => d.key === sel);

  // ---- finder
  const inSel = sel === "all" ? cards : cards.filter((c) => deviceOf(c) === sel);
  const goals = GOALS.map((g) => {
    const list = inSel.filter((c) => g.categories.includes(c.category));
    return { ...g, list, devices: new Set(list.map(deviceOf)).size };
  }).filter((g) => g.list.length > 0);
  const goal = goals.find((g) => g.id === goalPick) ?? goals[0];

  const picks = (() => {
    if (!goal) return [];
    const list = [...goal.list];
    if (mode === "new")
      list.sort((a, b) => Number(b.installable) - Number(a.installable) || Number(hasPicture(b)) - Number(hasPicture(a)) || (b.stars ?? 0) - (a.stars ?? 0));
    else if (mode === "know") list.sort((a, b) => Number(hasPicture(b)) - Number(hasPicture(a)) || time(b) - time(a));
    else {
      // A cheap seeded shuffle: the same picks until "Surprise me" is pressed again.
      const rank = (c: FirmwareCard) => Math.sin(seed * 9301 + c.id.length * 49297 + c.name.charCodeAt(0) * 233) % 1;
      list.sort((a, b) => Number(hasPicture(b)) - Number(hasPicture(a)) || rank(a) - rank(b));
    }
    return spread(list, 3, sel === "all" ? deviceOf : byOwner);
  })();

  const kicker = (c: FirmwareCard) =>
    mode === "new" ? (c.installable ? "One-click install" : c.stars ? `${c.stars} stars on GitHub` : c.category) : mode === "know" ? `Updated ${relative(now, c.pushedAt)}` : c.category;

  // ---- magazine: the visitor's own devices, the one picked, or everything
  const edition = sel === "all" ? null : isMine ? myOptions.map((d) => d.key) : [sel];
  const editionCards = edition ? cards.filter((c) => edition.includes(deviceOf(c))) : cards;
  const week = (c: FirmwareCard) => now - time(c) <= 7 * DAY;
  const month = (c: FirmwareCard) => now - time(c) <= 30 * DAY;
  const updated = editionCards.filter(week).sort((a, b) => time(b) - time(a));
  const coverPool = [updated, editionCards.filter(month), editionCards].find((l) => l.some(hasPicture)) ?? editionCards;
  const cover = [...coverPool]
    .filter(hasPicture)
    .sort((a, b) => Number(b.display) - Number(a.display) || (b.stars ?? 0) - (a.stars ?? 0))[0];
  const rest = updated.filter((c) => c !== cover);
  const list = spread([...rest.filter(hasPicture), ...rest.filter((c) => !hasPicture(c))], 5, !edition || edition.length > 1 ? deviceOf : byOwner);
  const elsewhere = edition ? cards.filter((c) => week(c) && !edition.includes(deviceOf(c))) : [];
  const elsewhereTop = [...elsewhere].sort((a, b) => (b.stars ?? 0) - (a.stars ?? 0))[0];

  const maker = (() => {
    const score = new Map<string, { n: number; recent: number; stars: number }>();
    for (const c of editionCards) {
      if (!c.owner) continue;
      const s = score.get(c.owner) ?? { n: 0, recent: 0, stars: 0 };
      s.n++;
      if (month(c)) s.recent++;
      s.stars += c.stars ?? 0;
      score.set(c.owner, s);
    }
    const best = [...score].sort((a, b) => b[1].recent - a[1].recent || b[1].n - a[1].n || b[1].stars - a[1].stars)[0];
    if (!best || best[1].recent === 0) return null;
    const theirs = editionCards.filter((c) => c.owner === best[0]).sort((a, b) => (b.stars ?? 0) - (a.stars ?? 0));
    const where = [...new Set(theirs.map((c) => byKey.get(deviceOf(c))?.short ?? ""))].filter(Boolean);
    return { owner: best[0], ...best[1], where, names: theirs.slice(0, 2).map((c) => c.name) };
  })();

  const date = new Date(now);
  const issue = `No. ${isoWeek(date)} · ${date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}`;
  const editionName = edition ? `Your edition: ${edition.map((k) => byKey.get(k)?.short).join(" and ")}` : "All devices";
  const choices = devices.filter((d) => d.choice);
  const top = choices.filter((d) => !myOptions.some((m) => m.key === d.key)).slice(0, myOptions.length ? 3 : 5);
  const restCount = choices.length - top.length - myOptions.length;

  const chip = "inline-flex h-10 items-center gap-2 rounded-full border-[1.5px] px-4 text-sm transition-colors active:scale-[0.98]";
  const chipOff = "border-line bg-transparent text-fg hover:border-fg-3";
  const chipOn = "border-fg bg-fg text-bg";

  return (
    <>
      {/* ------------------------------------------------------------ finder */}
      <section aria-labelledby="make-h" className="pt-10 lg:pt-12">
        <p className="m-0 font-mono text-[13px] font-medium tracking-[0.06em] text-accent uppercase">
          {sel === "all"
            ? `Custom firmware · ${cards.length} firmwares for ${choices.length} devices`
            : `For your ${selDevice?.label} · ${inSel.length} firmwares`}
        </p>
        <h1 id="make-h" className="m-0 mt-3 text-5xl leading-none font-bold tracking-[-0.045em] md:text-6xl">
          What do you want to make?
        </h1>

        <div className="mt-6 flex flex-wrap items-center gap-2" role="group" aria-label="Device">
          <span className="mr-1 font-mono text-[13px] tracking-[0.06em] text-fg-3">ON</span>
          {myOptions.map((d) => (
            <button key={d.key} type="button" aria-pressed={sel === d.key} onClick={() => setPicked(d.key)} className={`${chip} ${sel === d.key ? chipOn : "border-accent bg-transparent text-fg"}`}>
              {sel === d.key && <CheckCircle size={16} weight="fill" aria-hidden="true" />}
              {d.label} <span className={`font-mono text-xs ${sel === d.key ? "text-bg/70" : "text-fg-3"}`}>{d.firmwareCount}</span>
            </button>
          ))}
          <button type="button" aria-pressed={sel === "all"} onClick={() => setPicked("all")} className={`${chip} ${sel === "all" ? chipOn : chipOff}`}>
            Any device <span className={`font-mono text-xs ${sel === "all" ? "text-bg/70" : "text-fg-3"}`}>{cards.length}</span>
          </button>
          {top.map((d) => (
            <button key={d.key} type="button" aria-pressed={sel === d.key} onClick={() => setPicked(d.key)} className={`${chip} ${sel === d.key ? chipOn : chipOff}`}>
              {d.label} <span className={`font-mono text-xs ${sel === d.key ? "text-bg/70" : "text-fg-3"}`}>{d.firmwareCount}</span>
            </button>
          ))}
          <Link href="/devices" className={`${chip} border-dashed border-line-strong text-fg-2 no-underline hover:text-fg`}>
            <MagnifyingGlass size={16} aria-hidden="true" />
            {restCount} more devices
          </Link>
          {ready && selDevice && !isMine && (
            <button type="button" onClick={() => toggleMyDevice(sel)} className={`${chip} border-accent bg-transparent text-accent`}>
              <Plus size={16} weight="bold" aria-hidden="true" />
              I own the {selDevice.short}
            </button>
          )}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8" role="group" aria-label="What you want to make">
          {goals.map((g) => {
            const on = g.id === goal?.id;
            return (
              <button
                key={g.id}
                type="button"
                aria-pressed={on}
                onClick={() => setGoalPick(g.id)}
                className={`flex h-[168px] flex-col items-start rounded-[18px] border-[1.5px] p-4 text-left transition-colors active:scale-[0.98] ${
                  on ? "border-accent bg-accent text-on-accent" : "border-line bg-transparent text-fg hover:border-fg-3"
                }`}
              >
                <span className={on ? "text-on-accent" : "text-accent"}>{ICONS[g.id]}</span>
                <span className="mt-auto text-[17px] leading-tight font-semibold tracking-tight">{g.title}</span>
                <span className={`mt-1 text-[13px] leading-snug ${on ? "text-on-accent/75" : "text-fg-2"}`}>{g.sub}</span>
                <span className={`mt-2 font-mono text-xs ${on ? "text-on-accent/75" : "text-fg-3"}`}>
                  {g.list.length}
                  {sel === "all" ? ` · ${g.devices} device${g.devices === 1 ? "" : "s"}` : ` firmware${g.list.length === 1 ? "" : "s"}`}
                </span>
              </button>
            );
          })}
        </div>

        {goal && (
          <>
            <div className="mt-11 mb-4 flex flex-wrap items-baseline gap-4">
              <h2 className="m-0 text-3xl font-bold tracking-tight">Three to start with</h2>
              <div className="ml-auto flex flex-wrap gap-2" role="group" aria-label="How to pick">
                {(
                  [
                    ["new", "New to this"],
                    ["know", "I know my way"],
                    ["surprise", "Surprise me"],
                  ] as const
                ).map(([m, label]) => (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={mode === m}
                    onClick={() => {
                      setMode(m);
                      if (m === "surprise") setSeed(Math.random() * 1000);
                    }}
                    className={`${chip} h-9 ${mode === m ? chipOn : chipOff}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <ul className="m-0 grid list-none gap-5 p-0 lg:grid-cols-3">
              {picks.map((c) => (
                <li key={c.id} className="grid grid-cols-[minmax(0,180px)_minmax(0,1fr)] overflow-hidden rounded-[22px] bg-surface xl:grid-cols-[200px_minmax(0,1fr)]">
                  <Link href={`/${c.id}`} className="block bg-black">
                    <Picture c={c} className="aspect-square h-full w-full" />
                  </Link>
                  <div className="flex flex-col p-5">
                    <span className="font-mono text-xs font-medium tracking-[0.06em] text-accent uppercase">{kicker(c)}</span>
                    <Link href={`/${c.id}`} className="mt-1.5 text-2xl leading-tight font-bold tracking-tight text-fg no-underline hover:text-accent">
                      {c.name}
                    </Link>
                    <span className="font-mono text-xs text-fg-3">{c.deviceLabel}</span>
                    <p className="m-0 mt-2 line-clamp-3 text-[14.5px] leading-snug text-fg-2">{clean(c.description)}</p>
                    <div className="mt-auto flex flex-wrap gap-2 pt-3">
                      {c.installable ? (
                        <>
                          <Link href={`/${c.id}#install`} className="inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-accent px-3.5 text-sm font-semibold whitespace-nowrap text-on-accent no-underline active:scale-[0.98]">
                            <DownloadSimple size={16} weight="bold" aria-hidden="true" />
                            Install
                          </Link>
                          {c.player && (
                            <Link href={c.player} className="inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-line px-3.5 text-sm font-semibold whitespace-nowrap text-fg no-underline active:scale-[0.98]">
                              <Play size={16} aria-hidden="true" />
                              Try
                            </Link>
                          )}
                        </>
                      ) : (
                        <>
                          <a href={c.url} rel="noopener" className="inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-line px-3.5 text-sm font-semibold whitespace-nowrap text-fg no-underline active:scale-[0.98]">
                            <GithubLogo size={16} aria-hidden="true" />
                            Source
                          </a>
                          <Link href={`/${c.id}`} className="inline-flex h-10 items-center gap-1.5 rounded-[10px] bg-line px-3.5 text-sm font-semibold whitespace-nowrap text-fg no-underline active:scale-[0.98]">
                            <BookOpen size={16} aria-hidden="true" />
                            Details
                          </Link>
                        </>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <Link href={sel === "all" ? "/devices" : `/${sel}`} className="mt-5 inline-flex items-center gap-1.5 font-semibold text-accent no-underline">
              {sel === "all" ? "Pick your device to see everything for it" : `All ${inSel.length} firmwares for the ${selDevice?.short}`}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </>
        )}
      </section>

      {/* ------------------------------------------------------------ magazine */}
      <section aria-labelledby="weekly-h" className="mt-16 border-t-2 border-fg">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 pt-4">
          <h2 id="weekly-h" className="m-0 text-3xl font-extrabold tracking-[-0.04em]">
            The <span className="text-accent">Weekly</span>
          </h2>
          <p className="m-0 font-mono text-[13px] text-fg-2 uppercase">
            {issue} · {editionName}
          </p>
        </div>

        <div className="mt-6 grid gap-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          {cover && (
            <article>
              <Link href={`/${cover.id}`} className="block overflow-hidden rounded bg-black">
                <Picture c={{ ...cover, logo: null }} className={`aspect-[4/3] w-full ${cover.display ? "" : "object-cover"}`} />
              </Link>
              <p className="m-0 mt-4 font-mono text-[13px] font-semibold tracking-[0.08em] text-accent uppercase">
                Firmware of the week · {cover.deviceLabel}
              </p>
              <h3 className="m-0 mt-2 text-5xl leading-[1.02] font-bold tracking-[-0.045em]">
                <Link href={`/${cover.id}`} className="text-fg no-underline hover:text-accent">
                  {cover.name}
                </Link>
              </h3>
              <p className="m-0 mt-3 line-clamp-4 max-w-[60ch] text-lg leading-relaxed text-fg-2">
                {clean(cover.description)}
                {cover.owner && ` Made by ${cover.owner}, updated ${relative(now, cover.pushedAt)}.`}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {cover.installable ? (
                  <Link href={`/${cover.id}#install`} className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-accent px-4 font-semibold text-on-accent no-underline active:scale-[0.98]">
                    <DownloadSimple size={18} weight="bold" aria-hidden="true" />
                    Install
                  </Link>
                ) : (
                  <Link href={`/${cover.id}`} className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-line px-4 font-semibold text-fg no-underline active:scale-[0.98]">
                    <BookOpen size={18} aria-hidden="true" />
                    Read more
                  </Link>
                )}
                {cover.player && (
                  <Link href={cover.player} className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-line px-4 font-semibold text-fg no-underline active:scale-[0.98]">
                    <Play size={18} aria-hidden="true" />
                    Try in the browser
                  </Link>
                )}
              </div>
            </article>
          )}

          <div>
            <h3 className="m-0 flex justify-between border-b border-fg pb-2 font-mono text-[13px] font-semibold tracking-[0.08em]">
              UPDATED THIS WEEK
              <Link href="/new" className="font-medium text-fg-3 no-underline hover:text-fg">
                all {updated.length} →
              </Link>
            </h3>
            {list.length === 0 && <p className="mt-4 text-fg-2">Nothing new this week for these devices.</p>}
            <ol className="m-0 list-none p-0">
              {list.map((c, i) => (
                <li key={c.id}>
                  <Link href={`/${c.id}`} className="group grid grid-cols-[44px_84px_minmax(0,1fr)] items-center gap-4 border-b border-line py-3 text-fg no-underline">
                    <span className="text-[28px] font-bold tracking-tight text-accent">{String(i + 1).padStart(2, "0")}</span>
                    <Picture c={c} className="size-[84px] rounded" />
                    <span>
                      <span className="text-[19px] font-bold tracking-tight group-hover:text-accent">{c.name}</span>{" "}
                      <span className="font-mono text-xs text-fg-3">
                        {c.category}
                        {c.owner ? ` · ${c.owner}` : ""}
                      </span>{" "}
                      <span className="ml-1 inline-block rounded-md border border-accent/40 px-1.5 py-px align-[2px] font-mono text-[11px] text-accent uppercase">
                        {byKey.get(deviceOf(c))?.short}
                      </span>
                      <span className="mt-1 line-clamp-2 text-sm leading-snug text-fg-2">{clean(c.description)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>

            {edition && elsewhere.length > 0 && (
              <button
                type="button"
                onClick={() => setPicked("all")}
                className="mt-5 flex w-full items-center gap-3.5 rounded-md border border-line bg-transparent px-5 py-4 text-left text-[15px] text-fg-2 hover:border-fg-3"
              >
                <GlobeHemisphereWest size={22} className="shrink-0 text-accent" aria-hidden="true" />
                <span>
                  <b className="text-fg">Elsewhere this week:</b> {elsewhere.length} updates for{" "}
                  {new Set(elsewhere.map(deviceOf)).size} other devices
                  {elsewhereTop ? `, among them ${elsewhereTop.name} for the ${byKey.get(deviceOf(elsewhereTop))?.short}` : ""}.
                </span>
                <ArrowRight size={20} className="ml-auto shrink-0 text-fg" aria-hidden="true" />
              </button>
            )}

            {maker && (
              <a
                href={`https://github.com/${maker.owner}`}
                rel="noopener"
                className="mt-5 flex items-center gap-4 rounded-md bg-accent px-5 py-4 text-on-accent no-underline"
              >
                <img src={`https://github.com/${maker.owner}.png?size=112`} alt="" width={52} height={52} className="size-[52px] shrink-0 rounded-full bg-on-accent" />
                <span>
                  <b className="block text-[19px]">Maker of the month: {maker.owner}</b>
                  <span className="text-sm text-on-accent/75">
                    {maker.n} firmware{maker.n === 1 ? "" : "s"} for the {maker.where.join(" and ")}, {maker.recent} updated this month.
                    {maker.names.length > 0 && ` Among them ${maker.names.join(" and ")}.`}
                  </span>
                </span>
                <ArrowRight size={22} className="ml-auto shrink-0" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
