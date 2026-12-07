"use client";

import { ArrowSquareOut, CaretDown, CaretUp, DownloadSimple, GithubLogo, Heart } from "@phosphor-icons/react";
import Link from "next/link";
import { imageClass } from "@/lib/imageClass";
import { keep, recall } from "@/lib/remembered";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { FirmwareCard } from "@/lib/catalog";
import { FirmwareLinks } from "./FirmwareLinks";
import { InstallDialog, type InstallTarget } from "./InstallDialog";
import { PlayDialog } from "./PlayDialog";
import { RateInline, type Rating } from "./RateInline";
import { Thumb } from "./Thumb";

type Sort = "stars" | "likes" | "new" | "updated" | "az";

const SORTS: [Sort, string][] = [
  // GitHub stars of the last 14 days, then all of them (owner, 2026-12-07: the first projects have the most
  // stars only because they came first, and the new good ones went under).
  ["stars", "Most new stars"],
  ["likes", "Most liked"],
  ["new", "Newly added"],
  ["updated", "Recently updated"],
  ["az", "A–Z"],
];

const STATUS_CLASS: Record<string, string> = {
  Released: "badge-ok",
  Beta: "badge-warn",
  "In development": "badge-danger",
  Archived: "badge-muted",
};

type Ratings = Record<string, { average: number; count: number }>;

/** Likes per firmware and the ones this browser likes (src/app/api/like). null: likes are off. */
type Likes = { counts: Record<string, number>; mine: Set<string> } | null;

/** The heart on a row's picture: shows the likes and toggles this browser's like. */
function LikeButton({ name, count, on, onToggle }: { name: string; count: number; on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={on}
      aria-label={`${on ? "Unlike" : "Like"} ${name}, ${count} like${count === 1 ? "" : "s"}`}
      className={`absolute top-1.5 right-1.5 z-10 inline-flex h-8 items-center gap-1 rounded-full border px-2 text-[13px] font-semibold tabular-nums backdrop-blur-sm active:scale-95 sm:top-2.5 sm:right-2.5 sm:h-9 sm:gap-1.5 sm:px-3 sm:text-sm ${
        on ? "border-[#7fb3b0] bg-[rgba(12,21,20,0.85)] text-[#c3e3e0]" : "border-white/15 bg-[rgba(10,13,14,0.72)] text-white hover:border-[#7fb3b0] hover:text-[#c3e3e0]"
      }`}
    >
      <Heart size={18} weight={on ? "fill" : "bold"} aria-hidden="true" />
      {count > 0 && <span>{count}</span>}
    </button>
  );
}

/** Visitors' average as five small stars, then the number and how many rated. */
/** Categories without their own filter button (owner: "Effects" says too little); they stay under All. */
const NO_FILTER = new Set(["Effects"]);

/** Rows shown before "Show all": the ranking stays readable, the rest is one click away. */
const PAGE = 40;

/** "?sort=updated" in the link (from the start page) opens the list already sorted. */
const noSubscribe = () => () => {};
const sortFromUrl = (): Sort | null => {
  const s = new URLSearchParams(location.search).get("sort");
  return SORTS.some(([k]) => k === s) ? (s as Sort) : null;
};

// Visitors lift an experiment: good ratings or enough likes on this site count more than missing GitHub stars.
const LIFT_LIKES = 5;
const liked = (r: Ratings[string] | undefined, likes = 0) => Boolean((r && r.count >= 3 && r.average >= 4) || likes >= LIFT_LIKES);
const folded = (c: FirmwareCard, ratings: Ratings, likes: Record<string, number>) =>
  c.tier === "outdated" || (c.tier === "experiment" && !liked(ratings[c.id], likes[c.id]));

const time = (iso: string | null) => (iso ? Date.parse(iso) : 0);

function ago(iso: string | null, now: number) {
  if (!iso) return null;
  const days = Math.max(0, Math.round((now - Date.parse(iso)) / 86_400_000));
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 60) return `${days} days ago`;
  if (days < 730) return `${Math.round(days / 30)} months ago`;
  return `${Math.round(days / 365)} years ago`;
}

function Picture({ c, className }: { c: FirmwareCard; className: string }) {
  return (
    <span className={`block shrink-0 overflow-hidden rounded-xl bg-[#0b0b0a] ${className}`}>
      {c.image ? (
        // eslint-disable-next-line @next/next/no-img-element -- hotlinked from the project's repository
        <img
          src={c.image}
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className={`h-full w-full ${imageClass(c)}`}
        />
      ) : (
        <span className="flex h-full w-full items-center [&_.thumb]:mb-0 [&_.thumb]:rounded-none">
          <Thumb name={c.name} category={c.category} owner={c.owner} form={c.form} height="100%" />
        </span>
      )}
    </span>
  );
}

/**
 * A device's firmware as a ranking: biggest number first, the newest updates beside it.
 * Filters, search and the browser installer work as before.
 */
export function FirmwareBrowser({
  cards,
  showDevice = false,
  initialKind = "firmware",
  installDevice,
  updatedAt,
  initialSort = "stars",
}: {
  cards: FirmwareCard[];
  /** The order before the visitor picks one, e.g. "updated" on /new. */
  initialSort?: Sort;
  showDevice?: boolean;
  initialKind?: "firmware" | "tool" | "all";
  /** Set on device pages with the browser installer: rows get an Install button. */
  installDevice?: { model: string; label: string };
  /** When the catalog was read; "updated 3 days ago" counts from here. */
  updatedAt?: string;
}) {
  const [installing, setInstalling] = useState<InstallTarget | null>(null);
  const [playing, setPlaying] = useState<{ url: string; name: string } | null>(null);
  const [category, setCategory] = useState("All");
  const [kind, setKind] = useState<"firmware" | "tool" | "all">(
    cards.some((c) => c.kind === initialKind) ? initialKind : "all",
  );
  const [picked, setSort] = useState<Sort | null>(null);
  const urlSort = useSyncExternalStore(noSubscribe, sortFromUrl, () => null);
  const sort: Sort = picked ?? urlSort ?? initialSort;
  const [all, setAll] = useState(false);
  const [showRest, setShowRest] = useState(false);
  const [ratings, setRatings] = useState<Ratings>({});
  const [myRatings, setMyRatings] = useState<Record<string, number>>({});
  const [ratingsOn, setRatingsOn] = useState(true);
  const rated = (id: string, r: Rating, mine: number) => {
    const all = { ...ratings, [id]: r };
    const own = { ...myRatings, [id]: mine };
    setRatings(all);
    setMyRatings(own);
    keep("ratings", all);
    keep("my-ratings", own);
  };
  // The heart is there from the first moment; the numbers fill in. It goes away only if likes are off.
  const [likes, setLikes] = useState<Likes>({ counts: {}, mine: new Set() });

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

  // Likes: the counts (cached for everyone) and this browser's own (by its cookie), the last ones
  // seen first.
  useEffect(() => {
    let live = true;
    type Kept = { counts: Record<string, number>; mine: string[] };
    Promise.resolve(recall<Kept>("likes")).then((old) => live && old && setLikes({ counts: old.counts, mine: new Set(old.mine) }));
    const get = (u: string) => fetch(u).then((r) => (r.ok ? r.json() : null));
    Promise.all([get("/api/like?all=1"), get("/api/like")])
      .then(([counts, me]: [Record<string, number> | null, { mine: string[] } | null]) => {
        if (!live) return;
        if (!counts) return setLikes(null);
        setLikes({ counts, mine: new Set(me?.mine ?? []) });
      })
      .catch(() => live && setLikes(null));
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    if (likes && (Object.keys(likes.counts).length || likes.mine.size)) keep("likes", { counts: likes.counts, mine: [...likes.mine] });
  }, [likes]);
  const likeCounts = likes?.counts ?? {};

  function toggleLike(id: string) {
    if (!likes) return;
    const on = !likes.mine.has(id);
    const apply = (state: NonNullable<Likes>, yes: boolean, count?: number) => {
      const mine = new Set(state.mine);
      if (yes) mine.add(id);
      else mine.delete(id);
      const n = count ?? Math.max(0, (state.counts[id] ?? 0) + (yes ? 1 : -1));
      return { counts: { ...state.counts, [id]: n }, mine };
    };
    setLikes((s) => (s ? apply(s, on) : s));
    fetch("/api/like", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, liked: on }) })
      .then((r) => (r.ok ? r.json() : Promise.reject(r)))
      .then((r: { count: number; liked: boolean }) => setLikes((s) => (s ? apply(s, r.liked, r.count) : s)))
      .catch(() => setLikes((s) => (s ? apply(s, !on) : s)));
  }

  const now = updatedAt ? Date.parse(updatedAt) : Math.max(0, ...cards.map((c) => time(c.pushedAt)));
  const ofKind = cards.filter((c) => kind === "all" || c.kind === kind);
  // The fullest category first, left to right (owner's wish, docs/KONZEPT.md).
  const perCategory = new Map<string, number>();
  for (const c of ofKind) perCategory.set(c.category, (perCategory.get(c.category) ?? 0) + 1);
  const categories = [
    "All",
    ...[...perCategory.keys()].filter((c) => !NO_FILTER.has(c)).sort((a, b) => perCategory.get(b)! - perCategory.get(a)! || a.localeCompare(b)),
  ];

  const shown = ofKind
    .filter((c) => category === "All" || c.category === category)
    .sort((a, b) => {
      if (sort === "az") return a.name.localeCompare(b.name);
      if (sort === "updated") return time(b.pushedAt) - time(a.pushedAt);
      if (sort === "new") return time(b.newAt) - time(a.newAt);
      if (sort === "likes") return (likeCounts[b.id] ?? 0) - (likeCounts[a.id] ?? 0) || (b.stars ?? -1) - (a.stars ?? -1);
      return (b.recentStars ?? -1) - (a.recentStars ?? -1) || (b.stars ?? -1) - (a.stars ?? -1);
    });
  // Experiments and abandoned projects wait folded at the end (scripts/quality.mjs); a search finds everything.
  const main = shown.filter((c) => !folded(c, ratings, likeCounts));
  const rest = shown.filter((c) => folded(c, ratings, likeCounts));
  const rows = all ? main : main.slice(0, PAGE);
  const ranked = sort === "stars" || sort === "likes";
  const fresh = sort === "updated" ? [] : ofKind.filter((c) => !folded(c, ratings, likeCounts)).sort((a, b) => time(b.pushedAt) - time(a.pushedAt)).slice(0, 8);

  const counts = {
    firmware: cards.filter((c) => c.kind === "firmware").length,
    tool: cards.filter((c) => c.kind === "tool").length,
  };
  const pill = "inline-flex h-9 items-center rounded-full border px-3.5 text-sm whitespace-nowrap";

  const row = (c: FirmwareCard, i: number, rank: boolean) => (
    <li
      key={c.id}
      // The whole row opens the entry (the name's link stretches over it); heart and buttons sit above that.
      className={`group relative grid grid-cols-[96px_minmax(0,1fr)] items-center gap-x-3.5 gap-y-2 border-b border-line py-3.5 sm:gap-y-3 sm:py-5 ${
        rank ? "sm:grid-cols-[64px_240px_minmax(0,1fr)_auto]" : "sm:grid-cols-[240px_minmax(0,1fr)_auto]"
      } sm:gap-x-6`}
    >
      {rank && (
        <span
          aria-label={`Rank ${i + 1}`}
          className={`hidden text-[52px] leading-none font-extrabold tracking-[-0.05em] tabular-nums sm:block ${i < 3 ? "text-accent" : "text-fg-3"}`}
        >
          {i + 1}
        </span>
      )}
      <div className="relative">
        <Link href={`/${c.id}`} tabIndex={-1} aria-hidden="true">
          <Picture c={c} className="h-[72px] w-[96px] sm:h-[180px] sm:w-[240px]" />
        </Link>
        {likes && <LikeButton name={c.name} count={likeCounts[c.id] ?? 0} on={likes.mine.has(c.id)} onToggle={() => toggleLike(c.id)} />}
      </div>
      <div className="min-w-0">
        <p className="m-0 leading-tight">
          {rank && <span className={`mr-1.5 font-mono text-sm font-semibold sm:hidden ${i < 3 ? "text-accent" : "text-fg-3"}`}>{i + 1}</span>}
          <Link href={`/${c.id}`} className="text-lg font-bold tracking-[-0.02em] text-fg no-underline group-hover:text-accent-ink after:absolute after:inset-0 after:content-[''] sm:text-[26px]">
            {c.name}
          </Link>
          {c.owner && <span className="ml-2 text-[15px] text-fg-3">by {c.owner}</span>}
        </p>
        <p className="m-0 mt-1 line-clamp-2 max-w-[70ch] text-[15px] leading-snug text-fg-2 sm:mt-2 sm:line-clamp-4 sm:text-base sm:leading-relaxed">{c.description}</p>
        <p className="m-0 mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[13px] text-fg-3">
          {ratingsOn && <RateInline id={c.id} name={c.name} rating={ratings[c.id]} mine={myRatings[c.id]} onRated={rated} />}
          {c.editor && (
            <span className="font-sans text-sm text-fg-2" title="The synthcoders team's own rating">
              Editor <span className="font-semibold text-fg">{c.editor}/5</span>
            </span>
          )}
          {c.stars != null && (
            <span className="inline-flex items-center gap-1" title="GitHub stars">
              <GithubLogo size={13} aria-hidden="true" />
              {c.stars}
            </span>
          )}
          {sort === "stars" && (c.recentStars ?? 0) > 0 && (
            <span className="text-accent-ink" title="New GitHub stars in the last 14 days">
              +{c.recentStars} in 14 days
            </span>
          )}
          <span>{c.category}</span>
          {showDevice && c.deviceLabel && <span>{c.deviceLabel}</span>}
          {sort === "new" && c.newAt ? (
            <span>{c.addedHere ? "added" : "published"} {ago(c.newAt, now)}</span>
          ) : (
            c.pushedAt && <span className={sort === "updated" ? "" : "max-sm:hidden"}>updated {ago(c.pushedAt, now)}</span>
          )}
          {c.installable && !installDevice && <span className="badge badge-accent font-sans">Installs in browser</span>}
          {STATUS_CLASS[c.status] && c.status !== "Released" && <span className={`badge ${STATUS_CLASS[c.status]} font-sans`}>{c.status}</span>}
          {c.tier === "experiment" && !liked(ratings[c.id], likeCounts[c.id]) && <span className="badge badge-muted font-sans">Experiment</span>}
        {c.tier === "outdated" && <span className="badge badge-muted font-sans">Outdated</span>}
        {c.paid && <span className="badge badge-muted font-sans">Paid</span>}
          {c.external && <span className="badge badge-muted font-sans">External</span>}
        </p>
      </div>
      <div className="relative z-10 col-start-2 flex flex-wrap items-center gap-2 max-sm:[&_.fw-links]:hidden sm:col-start-auto sm:w-[248px] sm:flex-col sm:items-stretch [&_.fw-links]:flex-wrap [&_.fw-links]:gap-1.5 sm:[&_.fw-links]:justify-end [&_.link-icon]:h-11 [&_.link-icon]:w-11 [&_.link-icon]:min-w-0 [&_.link-icon]:rounded-xl [&_.link-icon]:border [&_.link-icon]:border-line [&_.link-icon]:px-1 [&_.link-icon_svg]:size-[22px]">
        {installDevice && c.installPage && (
          <a
            href={c.installPage}
            target="_blank"
            rel="noopener"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border-accent bg-accent px-3.5 text-sm font-semibold sm:h-12 sm:gap-2 sm:px-6 sm:text-base whitespace-nowrap text-on-accent hover:brightness-110 active:scale-[0.98] sm:w-full no-underline"
            aria-label={`Install ${c.name} with its maker's own installer (opens a new tab)`}
            title="Opens the maker's own installer"
          >
            <DownloadSimple size={18} weight="bold" aria-hidden="true" />
            Install
            <ArrowSquareOut size={16} aria-hidden="true" />
          </a>
        )}
        {installDevice && c.install && c.installHere && !c.installPage && (
          <button
            type="button"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border-accent bg-accent px-3.5 text-sm font-semibold sm:h-12 sm:gap-2 sm:px-6 sm:text-base whitespace-nowrap text-on-accent hover:brightness-110 active:scale-[0.98] sm:w-full"
            onClick={() => setInstalling({ id: c.id, name: c.name, pkg: c.install!, sourceHref: c.url })}
            aria-label={`Install ${c.name} on your ${installDevice.label}`}
          >
            <DownloadSimple size={18} weight="bold" aria-hidden="true" />
            Install
          </button>
        )}
        <FirmwareLinks
          name={c.name}
          set={{ links: c.links, notes: c.notes, feedback: c.feedback, player: c.player }}
          onPlay={(url) => setPlaying({ url, name: c.name })}
        />
      </div>
    </li>
  );

  return (
    <section aria-label="Firmware list" className="mt-8">
      <div className="flex flex-wrap items-center gap-2 border-t-[3px] border-b border-t-fg border-b-line py-3">
        <label className="relative sm:hidden">
          <span className="sr-only">Order</span>
          <select
            value={sort}
            onChange={(e) => { setSort(e.target.value as Sort); setAll(false); }}
            className="h-9 appearance-none rounded-full! border-fg! pr-9! pl-3.5! text-sm! font-semibold"
          >
            {SORTS.map(([s, label]) => (
              <option key={s} value={s}>
                {label}
              </option>
            ))}
          </select>
          <CaretDown size={14} weight="bold" aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2" />
        </label>
        <div className="hidden flex-wrap gap-2 sm:flex" role="group" aria-label="Order">
          {SORTS.map(([s, label]) => (
            <button
              key={s}
              type="button"
              aria-pressed={sort === s}
              onClick={() => { setSort(s); setAll(false); }}
              className={`${pill} ${sort === s ? "border-fg! bg-fg! font-semibold text-bg!" : "border-line! bg-transparent text-fg-2 hover:text-fg"}`}
            >
              {label}
            </button>
          ))}
        </div>
        {counts.tool > 0 && (
          <div className="segmented" role="group" aria-label="Type">
            {(
              [
                ["firmware", `Firmware (${counts.firmware})`],
                ["tool", `Tools (${counts.tool})`],
                ["all", "All"],
              ] as const
            ).map(([k, label]) => (
              <button key={k} type="button" className={kind === k ? "on" : ""} aria-pressed={kind === k} onClick={() => { setKind(k); setCategory("All"); setAll(false); }}>
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="chips mt-3 max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:pb-1 max-sm:[scrollbar-width:none]" role="group" aria-label="Category">
        {categories.map((c) => (
          <button key={c} type="button" className={`chip shrink-0 whitespace-nowrap ${category === c ? "on" : ""}`} aria-pressed={category === c} onClick={() => { setCategory(c); setAll(false); }}>
            {c}
          </button>
        ))}
      </div>

      <div className={`grid gap-12 ${fresh.length ? "lg:grid-cols-[minmax(0,1fr)_300px]" : ""}`}>
        <div className="min-w-0">
          <p className="sr-only" aria-live="polite">
            {shown.length} shown
          </p>
          {shown.length === 0 ? (
            <p className="muted">No firmware matches. Try another filter.</p>
          ) : (
            <ol className="m-0 list-none p-0">
              {rows.map((c, i) => row(c, i, ranked))}
            </ol>
          )}
          {main.length > rows.length && (
            <button
              type="button"
              onClick={() => setAll(true)}
              className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-lg border border-line-strong bg-transparent text-[15px] font-semibold text-fg hover:border-fg"
            >
              Show all {main.length}
            </button>
          )}
          {rest.length > 0 && (
            <div className="mt-8">
              <button
                type="button"
                aria-expanded={showRest}
                onClick={() => setShowRest(!showRest)}
                className="flex w-full items-center justify-between gap-4 rounded-lg border border-dashed border-line-strong bg-transparent px-4 py-3 text-left text-fg-2 hover:text-fg"
              >
                <span>
                  <span className="font-semibold text-fg">
                    {showRest ? "Hide" : "Show"} {rest.length} experiments and outdated entries
                  </span>
                  <span className="mt-0.5 block text-sm">
                    Unfinished, hardly used yet or abandoned. Some are worth a look, so they stay listed.
                  </span>
                </span>
                {showRest ? <CaretUp size={18} aria-hidden="true" /> : <CaretDown size={18} aria-hidden="true" />}
              </button>
              {showRest && <ol className="m-0 list-none p-0 opacity-90">{rest.map((c, i) => row(c, i, false))}</ol>}
            </div>
          )}
        </div>

        {fresh.length > 0 && (
          <aside aria-labelledby="fresh-h" className="hidden lg:block">
            <h2 id="fresh-h" className="m-0 mt-4 border-b border-fg pb-2 font-mono text-[13px] font-semibold tracking-[0.08em] uppercase">
              Just updated
            </h2>
            <ul className="m-0 list-none p-0">
              {fresh.map((c) => (
                <li key={c.id} className="border-b border-line">
                  <Link href={`/${c.id}`} className="grid grid-cols-[56px_minmax(0,1fr)] items-center gap-3 py-2.5 text-fg no-underline hover:text-accent">
                    <Picture c={c} className="h-14 w-14" />
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{c.name}</span>
                      <span className="block text-[13px] text-fg-3">{ago(c.pushedAt, now)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>

      {installDevice && <InstallDialog target={installing} device={installDevice} onClose={() => setInstalling(null)} />}
      <PlayDialog url={playing?.url ?? null} name={playing?.name ?? ""} onClose={() => setPlaying(null)} />
    </section>
  );
}
