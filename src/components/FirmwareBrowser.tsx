"use client";

import { CaretDown, CaretUp, X } from "@phosphor-icons/react";
import { useEffect, useMemo, useState } from "react";
import type { FirmwareCard } from "@/lib/catalog";
import { groupName } from "@/lib/categories";
import { useHearts } from "@/lib/hearts";
import { useMyDevices } from "@/lib/myDevices";
import { keep, recall } from "@/lib/remembered";
import { QUERY_EVENT, searchScore } from "@/lib/search";
import { FilterChips, FilterPanel, type Option, type Toggle } from "./FirmwareFilters";
import { FirmwareRow } from "./FirmwareRow";
import { InstallDialog, type InstallTarget } from "./InstallDialog";
import { PlayDialog } from "./PlayDialog";
import { RateInline, type Rating } from "./RateInline";

type Sort = "stars" | "new" | "updated" | "az";
type Kind = "firmware" | "tool";

const SORTS: [Sort, string][] = [
  // GitHub stars of the last 14 days, then all of them (owner, 2026-12-07: the first projects have the most
  // stars only because they came first, and the new good ones went under).
  ["stars", "Popular now"],
  ["new", "Newly added"],
  ["updated", "Recently updated"],
  ["az", "A to Z"],
];
const isSort = (s: unknown): s is Sort => SORTS.some(([k]) => k === s);

type Ratings = Record<string, Rating>;

/** Categories without their own filter (owner: "Effects" says too little); they stay under All. */
const NO_FILTER = new Set(["Effects"]);
/** Rows shown before "Show all". */
const PAGE = 40;
/** Devices offered as a filter in a list across all of them. */
const DEVICES = 8;

/** What the visitor chose. It survives a visit to a firmware page and Back (owner, 2026-12-12), and links can set it. */
type View = { sort?: Sort; kind?: Kind; category?: string; device?: string; play?: boolean; install?: boolean; hearts?: boolean; q?: string; all?: boolean };
const viewKey = () => `synthcoders:list:${location.pathname}`;
function readView(): View {
  const url = new URLSearchParams(location.search);
  if (["q", "type", "sort", "play"].some((k) => url.has(k))) {
    const sort = url.get("sort");
    return { q: url.get("q") ?? undefined, category: url.get("type") ?? undefined, sort: isSort(sort) ? sort : undefined, play: url.has("play") };
  }
  try {
    return (JSON.parse(sessionStorage.getItem(viewKey()) ?? "null") as View | null) ?? {};
  } catch {
    return {};
  }
}
function writeView(v: View) {
  try {
    sessionStorage.setItem(viewKey(), JSON.stringify(v));
  } catch {
    // storage blocked: the list simply starts fresh next time
  }
  // The address of a filtered link would bring its filter back over the visitor's later choice.
  if (location.search) history.replaceState(history.state, "", location.pathname + location.hash);
}

// Visitors lift an experiment: good ratings on this site count more than missing GitHub stars.
const liked = (r: Rating | undefined) => Boolean(r && r.count >= 3 && r.average >= 4);
const folded = (c: FirmwareCard, ratings: Ratings) => c.tier === "outdated" || (c.tier === "experiment" && !liked(ratings[c.id]));
const time = (iso: string | null) => (iso ? Date.parse(iso) : 0);
const deviceOf = (c: FirmwareCard) => c.id.split("/").slice(0, 2).join("/");
const installs = (c: FirmwareCard) => Boolean(c.install || c.installPage);

function ago(iso: string | null, now: number) {
  if (!iso) return null;
  const days = Math.max(0, Math.round((now - Date.parse(iso)) / 86_400_000));
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 60) return `${days} days ago`;
  if (days < 730) return `${Math.round(days / 30)} months ago`;
  return `${Math.round(days / 365)} years ago`;
}

/** A list of firmwares and tools: filters on the left (chips on a phone), order on the right, one row per entry. */
export function FirmwareBrowser({
  cards,
  showDevice = false,
  installDevice,
  updatedAt,
  initialSort = "stars",
}: {
  cards: FirmwareCard[];
  /** The order before the visitor picks one, e.g. "updated" on /new. */
  initialSort?: Sort;
  /** The list spans several devices: rows name theirs, and there is a filter for it. */
  showDevice?: boolean;
  /** Set on device pages with the browser installer: rows get an Install button. */
  installDevice?: { model: string; label: string };
  /** When the catalog was read; "updated 3 days ago" counts from here. */
  updatedAt?: string;
}) {
  const [view, setView] = useState<View>({});
  const [restored, setRestored] = useState(false);
  const [installing, setInstalling] = useState<InstallTarget | null>(null);
  const [playing, setPlaying] = useState<{ url: string; name: string } | null>(null);
  const [showRest, setShowRest] = useState(false);
  const [ratings, setRatings] = useState<Ratings>({});
  const [myRatings, setMyRatings] = useState<Record<string, number>>({});
  const [ratingsOn, setRatingsOn] = useState(true);
  const { hearts, ready: heartsRead } = useHearts();
  const { devices: mine } = useMyDevices();

  const change = (v: View) => setView((old) => ({ ...old, all: false, ...v }));

  useEffect(() => {
    let live = true;
    Promise.resolve(readView()).then((v) => {
      if (!live) return;
      setView(v);
      setRestored(true);
    });
    const search = (e: Event) => setView({ q: (e as CustomEvent<string>).detail });
    window.addEventListener(QUERY_EVENT, search);
    return () => {
      live = false;
      window.removeEventListener(QUERY_EVENT, search);
    };
  }, [cards]);
  useEffect(() => {
    if (restored) writeView(view);
  }, [restored, view]);

  // Visitors' star ratings (src/app/api/rating). The last ones seen show at once, the fresh ones
  // replace them. Without the database the list simply shows none.
  useEffect(() => {
    let live = true;
    Promise.resolve(recall<Ratings>("ratings")).then((old) => live && old && setRatings(old));
    Promise.resolve(recall<Record<string, number>>("my-ratings")).then((own) => live && own && setMyRatings(own));
    fetch("/api/rating?all=1")
      .then((r) => (r.ok ? r.json() : null))
      .then((r: Ratings | null) => {
        if (live && !r) setRatingsOn(false);
        if (!live || !r) return;
        setRatings(r);
        keep("ratings", r);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  const rated = (id: string, r: Rating, stars: number) => {
    const all = { ...ratings, [id]: r };
    const own = { ...myRatings, [id]: stars };
    setRatings(all);
    setMyRatings(own);
    keep("ratings", all);
    keep("my-ratings", own);
  };

  const sort = view.sort ?? initialSort;
  const q = view.q?.trim() ?? "";
  const now = updatedAt ? Date.parse(updatedAt) : Math.max(0, ...cards.map((c) => time(c.pushedAt)));

  // Every number beside a filter says what a click on it would show, so each is counted with the other filters on.
  const score = useMemo(() => searchScore(q), [q]);
  const passes = (c: FirmwareCard, without?: "kind" | "category" | "device" | "play" | "install" | "hearts") =>
    (!q || score(c) > 0) &&
    (without === "kind" || c.kind === kind) &&
    (without === "category" || !view.category || c.category === view.category) &&
    (without === "device" || !view.device || deviceOf(c) === view.device) &&
    (without === "play" || !view.play || Boolean(c.player)) &&
    (without === "install" || !view.install || installs(c)) &&
    (without === "hearts" || !view.hearts || hearts.includes(c.id));
  const kinds = (["firmware", "tool"] as const).filter((k) => cards.some((c) => c.kind === k));
  const kind: Kind = view.kind ?? kinds[0] ?? "firmware";

  const kindOptions: Option[] = kinds.map((k) => ({ key: k, label: k === "tool" ? "Tools" : "Firmwares", count: cards.filter((c) => c.kind === k && passes(c, "kind")).length }));

  const count = (list: FirmwareCard[], by: (c: FirmwareCard) => string) => {
    const m = new Map<string, number>();
    for (const c of list) m.set(by(c), (m.get(by(c)) ?? 0) + 1);
    return m;
  };
  const inCategory = cards.filter((c) => passes(c, "category"));
  const perCategory = count(inCategory, (c) => c.category);
  // The fullest category first (owner's wish, docs/KONZEPT.md), in an order that does not jump while filtering.
  const categories: Option[] = [
    { key: "", label: "All", count: inCategory.length },
    ...[...count(cards.filter((c) => c.kind === kind), (c) => c.category)]
      .filter(([c]) => !NO_FILTER.has(c))
      .sort((a, b) => Number(a[0] === "Other") - Number(b[0] === "Other") || b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([c]) => ({ key: c, label: groupName(c), count: perCategory.get(c) ?? 0 })),
  ];
  const inDevice = showDevice ? cards.filter((c) => passes(c, "device")) : [];
  const perDevice = count(inDevice, deviceOf);
  const devices: Option[] = showDevice
    ? [
        { key: "", label: "All synths", count: inDevice.length },
        ...[...count(cards, deviceOf)]
          .sort((a, b) => Number(mine.includes(b[0])) - Number(mine.includes(a[0])) || b[1] - a[1])
          .slice(0, DEVICES)
          .map(([k]) => ({ key: k, label: cards.find((c) => deviceOf(c) === k)!.deviceLabel, count: perDevice.get(k) ?? 0 })),
      ]
    : [];

  const toggles: Toggle[] = [];
  // A filter that nearly everything passes, or nothing, helps nobody.
  const telling = (has: (c: FirmwareCard) => boolean) => {
    const list = cards.filter((c) => c.kind === kind);
    const n = list.filter(has).length;
    return n > 0 && n < list.length * 0.9;
  };
  const toggle = (key: "play" | "install" | "hearts", label: string, icon: Toggle["icon"], has: (c: FirmwareCard) => boolean) => {
    if (!view[key] && !(key === "hearts" ? cards.some(has) : telling(has))) return;
    toggles.push({ key, label, icon, count: cards.filter((c) => passes(c, key) && has(c)).length, on: Boolean(view[key]), onToggle: () => change({ [key]: !view[key] }) });
  };
  toggle("play", "Plays in browser", "play", (c) => Boolean(c.player));
  toggle("install", "Installs over USB", "install", installs);
  if (heartsRead) toggle("hearts", "My hearts", "heart", (c) => hearts.includes(c.id));

  const shown = cards
    .filter((c) => passes(c))
    .sort((a, b) => {
      if (q && !view.sort) {
        const d = score(b) - score(a);
        if (d) return d;
      }
      if (sort === "az") return a.name.localeCompare(b.name);
      if (sort === "updated") return time(b.pushedAt) - time(a.pushedAt);
      if (sort === "new") return time(b.newAt) - time(a.newAt);
      return (b.recentStars ?? -1) - (a.recentStars ?? -1) || (b.stars ?? -1) - (a.stars ?? -1);
    });
  // Experiments and abandoned projects wait folded at the end (scripts/quality.mjs). A search and the visitor's own
  // hearts show everything.
  const everything = Boolean(q || view.hearts);
  const main = everything ? shown : shown.filter((c) => !folded(c, ratings));
  const rest = everything ? [] : shown.filter((c) => folded(c, ratings));
  const rows = view.all ? main : main.slice(0, PAGE);

  const set: { label: string; clear: View }[] = [
    ...(q ? [{ label: `“${q}”`, clear: { q: "" } }] : []),
    ...(view.category ? [{ label: groupName(view.category), clear: { category: "" } }] : []),
    ...(view.device ? [{ label: devices.find((d) => d.key === view.device)?.label ?? "", clear: { device: "" } }] : []),
    ...toggles.filter((t) => t.on).map((t) => ({ label: t.label, clear: { [t.key]: false } })),
  ];

  const row = (c: FirmwareCard) => (
    <FirmwareRow
      key={c.id}
      c={c}
      hearted={heartsRead && hearts.includes(c.id)}
      rating={ratingsOn && <RateInline id={c.id} name={c.name} rating={ratings[c.id]} mine={myRatings[c.id]} onRated={rated} />}
      when={sort === "new" && c.newAt ? `${c.addedHere ? "added" : "published"} ${ago(c.newAt, now)}` : c.pushedAt ? `updated ${ago(c.pushedAt, now)}` : null}
      showDevice={showDevice}
      experiment={c.tier === "experiment" && !liked(ratings[c.id])}
      installLabel={installDevice?.label}
      onInstall={() => setInstalling({ id: c.id, name: c.name, pkg: c.install!, sourceHref: c.url })}
      onDemo={(url) => setPlaying({ url, name: c.name })}
    />
  );
  const noun = kind === "tool" ? ["tool", "tools"] : ["firmware", "firmwares"];

  /** How many there are, and every filter that is on, to take away again. The kind also stands in the chips on a phone. */
  const status = (
    <>
      <p className="m-0 mr-1 text-[15px] text-fg-2" aria-live="polite">
        {shown.length} {noun[shown.length === 1 ? 0 : 1]}
      </p>
      {set.map((f) => (
        <button
          key={f.label}
          type="button"
          onClick={() => change(f.clear)}
          aria-label={`Remove the filter ${f.label}`}
          className={`inline-flex h-8 items-center gap-1.5 rounded-full! border-accent! bg-accent-bg! px-3! text-[14px]! font-medium text-accent-ink! ${"q" in f.clear ? "" : "max-lg:hidden"}`}
        >
          {f.label}
          <X size={13} weight="bold" aria-hidden="true" />
        </button>
      ))}
    </>
  );

  return (
    <section aria-label="Firmware list" className="mt-6 grid gap-x-7 gap-y-4 lg:grid-cols-[256px_minmax(0,1fr)]">
      <aside aria-label="Filter" className="max-lg:hidden">
        <div className="sticky top-21 max-h-[calc(100dvh-100px)] overflow-y-auto [scrollbar-width:thin]">
          <FilterPanel
            groups={[
              ...(kinds.length > 1 ? [{ title: "Show", options: kindOptions, value: kind as string, onPick: (k: string) => change({ kind: k as Kind, category: "" }) }] : []),
              // "All" and a single kind would be no choice.
              ...(categories.length > 2 ? [{ title: "Kind", options: categories, value: view.category ?? "", onPick: (category: string) => change({ category }) }] : []),
              ...(showDevice ? [{ title: "Synth", options: devices, value: view.device ?? "", onPick: (device: string) => change({ device }) }] : []),
            ]}
            toggles={toggles}
          />
        </div>
      </aside>

      <div className="min-w-0">
        <div className="flex items-center justify-between gap-2">
          {kinds.length > 1 && (
            <div role="group" aria-label="Firmwares or tools" className="inline-flex rounded-[10px] border border-line bg-raised p-1 lg:hidden">
              {kindOptions.map((o) => (
                <button
                  key={o.key}
                  type="button"
                  aria-pressed={o.key === kind}
                  onClick={() => change({ kind: o.key as Kind, category: "" })}
                  className={`h-9 rounded-[7px]! border-0! px-3.5! text-[15px]! max-sm:px-2.5! max-sm:text-[14px]! ${o.key === kind ? "bg-accent-bg! font-semibold text-accent-ink!" : "bg-transparent! text-fg-2! hover:text-fg!"}`}
                >
                  {o.label}
                  <span className="ml-1.5 text-[13px] font-normal tabular-nums max-sm:hidden">{o.count}</span>
                </button>
              ))}
            </div>
          )}
          <div className={`flex min-w-0 flex-1 flex-wrap items-center gap-2 ${kinds.length > 1 ? "max-lg:hidden" : ""}`}>{status}</div>
          <label className="relative inline-flex min-w-0 items-center">
            <span className="sr-only">Order</span>
            <select value={sort} onChange={(e) => change({ sort: e.target.value as Sort })} className="h-11 min-w-0 max-w-full appearance-none text-ellipsis rounded-[10px]! border-line-strong! bg-raised! py-0! pr-9! pl-3.5! text-[15px]! max-sm:pr-7! max-sm:pl-2.5! max-sm:text-[14px]!">
              {SORTS.map(([s, label]) => (
                <option key={s} value={s}>
                  {label}
                </option>
              ))}
            </select>
            <CaretDown size={14} weight="bold" aria-hidden="true" className="pointer-events-none absolute right-3.5 max-sm:right-2.5" />
          </label>
        </div>

        <div className="mt-3 lg:hidden">
          <FilterChips options={categories} value={view.category ?? ""} onPick={(category) => change({ category })} toggles={toggles} />
        </div>

        {kinds.length > 1 && set.length > 0 && <div className="mt-3 flex flex-wrap items-center gap-2 lg:hidden">{status}</div>}

        {shown.length === 0 ? (
          <div className="mt-4 rounded-[10px] border border-line bg-raised p-6">
            <p className="m-0 text-[17px] font-semibold">Nothing fits.</p>
            <p className="m-0 mt-1 text-fg-2">Take a filter away, or start over.</p>
            <button type="button" onClick={() => setView({ kind })} className="mt-4 h-11 rounded-[10px]! border-accent! bg-accent! px-5! text-[15px]! font-semibold text-on-accent!">
              Show all {noun[1]}
            </button>
          </div>
        ) : (
          <ol className="m-0 mt-3 grid list-none gap-2.5 p-0">{rows.map(row)}</ol>
        )}
        {main.length > rows.length && (
          <button type="button" onClick={() => change({ all: true })} className="mt-4 h-12 w-full rounded-[10px]! border-line-strong! bg-raised! text-[15px]! font-semibold hover:border-fg-3!">
            Show all {main.length}
          </button>
        )}
        {rest.length > 0 && (
          <div className="mt-6">
            <button
              type="button"
              aria-expanded={showRest}
              onClick={() => setShowRest(!showRest)}
              className="flex w-full items-center justify-between gap-4 rounded-[10px]! border-dashed! border-line-strong! bg-transparent! px-4! py-3! text-left text-fg-2! hover:text-fg!"
            >
              <span>
                <span className="text-[15px] font-semibold text-fg">
                  {showRest ? "Hide" : "Show"} {rest.length} experiments and outdated entries
                </span>
                <span className="mt-0.5 block text-sm">Unfinished, hardly used yet or abandoned. Some are worth a look, so they stay listed.</span>
              </span>
              {showRest ? <CaretUp size={18} aria-hidden="true" /> : <CaretDown size={18} aria-hidden="true" />}
            </button>
            {showRest && <ol className="m-0 mt-3 grid list-none gap-2.5 p-0">{rest.map(row)}</ol>}
          </div>
        )}
      </div>

      {installDevice && <InstallDialog target={installing} device={installDevice} onClose={() => setInstalling(null)} />}
      <PlayDialog url={playing?.url ?? null} name={playing?.name ?? ""} onClose={() => setPlaying(null)} />
    </section>
  );
}
