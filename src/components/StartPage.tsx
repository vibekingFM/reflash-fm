"use client";

import type { ReactNode } from "react";
import { byBest, deviceOf, isFinished, popular, take } from "@/lib/best";
import type { FirmwareCard } from "@/lib/catalog";
import type { DeviceOption } from "@/lib/deviceOptions";
import { useMyDevices } from "@/lib/myDevices";
import { weighted, type Ratings } from "@/lib/rating";
import { useRatings } from "@/lib/useRatings";
import { FirmwareTile, TILE_ROW } from "./FirmwareTile";
import { KindTiles, type KindTile } from "./KindTiles";
import { MakeBand } from "./MakeBand";
import { Ranking } from "./Ranking";
import { RatingBadge } from "./RatingBadge";
import { Section } from "./Section";
import { SynthTiles } from "./SynthTiles";
import { Ways } from "./Ways";

/** Tiles in a row on a wide screen. */
const ROW = 5;
/** Firmwares under "Popular" and under "New", side by side on a wide screen (owner, 2026-12-25). */
const LIST = 5;
/** Coloured tiles for the kinds of firmware: two rows of four. */
const KINDS = 8;
/** The device the page shows until the visitor picks one (owner's wish 2026-12-07, docs/KONZEPT.md). */
const DEFAULT_DEVICE = "m-vave/fm-1";

const DAY = 86_400_000;
const time = (iso: string | null | undefined) => (iso ? Date.parse(iso) : 0);

function relative(now: number, iso: string | null) {
  if (!iso) return "";
  const days = Math.max(0, Math.round((now - Date.parse(iso)) / DAY));
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 60) return `${days} days ago`;
  return `${Math.round(days / 30)} months ago`;
}

/**
 * The start page: which synth, what one can do here, and then for that synth only what is popular and what is new, the
 * kinds, what visitors rated best, making one's own, and the guides. Each part has its own shape, so the eye finds its way.
 */
export function StartPage({
  cards,
  devices,
  picks,
  generatedAt,
  initialRatings,
  siteUrl,
  editorial,
}: {
  cards: FirmwareCard[];
  devices: DeviceOption[];
  /** Firmware ids the owner picked on /admin; the first for a synth leads with a badge. */
  picks: string[];
  generatedAt: string;
  initialRatings: Ratings;
  siteUrl: string;
  /** The guides block (rendered on the server). */
  editorial?: ReactNode;
}) {
  const { devices: mine, ready } = useMyDevices();
  const { ratings, on: ratingsOn } = useRatings(initialRatings);
  const now = Date.parse(generatedAt);
  const byKey = new Map(devices.map((d) => [d.key, d]));
  const current = (ready && mine.find((k) => byKey.has(k))) || DEFAULT_DEVICE;
  const synth = byKey.get(current);
  const name = synth?.short ?? "";

  const scope = cards.filter((c) => deviceOf(c) === current);
  const finished = scope.filter(isFinished).sort(byBest);
  const seen = new Set<string>();
  const top = popular(scope, picks, LIST, seen);
  const newest = take([...finished.filter((c) => c.picture === "good")].sort((a, b) => time(b.newAt) - time(a.newAt)), LIST, seen);
  // the best of the new ones leads; too few new ones, and "Popular" stands alone
  const first = [...newest].sort(byBest)[0];
  const fresh = newest.length >= 3 ? [first, ...newest.filter((c) => c !== first)] : [];
  const loved = scope
    .filter((c) => ratings[c.id]?.count)
    .sort((a, b) => weighted(ratings[b.id]) - weighted(ratings[a.id]) || byBest(a, b))
    .slice(0, ROW);

  const perKind = new Map<string, FirmwareCard[]>();
  for (const c of [...finished, ...scope.filter((c) => !isFinished(c))]) perKind.set(c.category, [...(perKind.get(c.category) ?? []), c]);
  const covers = new Set<string>();
  const kinds: KindTile[] = [...perKind]
    .filter(([category]) => category !== "Other" && category !== "Effects")
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, KINDS)
    .map(([category, list]) => {
      const cover = list.find((c) => c.image && !c.logo && c.picture === "good" && !covers.has(c.image) && !top.includes(c)) ?? list.find((c) => c.image);
      if (cover?.image) covers.add(cover.image);
      return { category, total: list.length, cover };
    });

  const playable = scope.filter((c) => c.player).length;

  return (
    <>
      <h1 className="mt-12 mb-0 text-[clamp(35px,5vw,64px)] leading-[1.02] font-bold tracking-[-0.044em] text-balance max-sm:mt-8">
        Turn your synth into <span className="text-accent">a new instrument.</span>
      </h1>
      <p className="mt-4 mb-0 max-w-[58ch] text-[19px] leading-[1.45] text-pretty text-fg-2 max-sm:mt-3 max-sm:text-[17px]">
        Find custom firmware for it, and play it right here in your browser first.
      </p>

      <div className="mt-8 max-sm:mt-6">
        <SynthTiles devices={devices} current={current} />
      </div>
      <Ways device={current} name={name} playable={playable} total={scope.length} />

      {top.length > 0 && (
        <div className={`mt-18 grid gap-x-14 gap-y-13 max-sm:mt-13 ${fresh.length ? "lg:grid-cols-2" : ""}`}>
          <Section id="popular" title={`Popular on the ${name}`} href={`/${current}`} link={`See all ${scope.length}`} className="mt-0! min-w-0">
            <Ranking list={top} numbered note={picks.includes(top[0].id) ? "Editor's pick" : "Most popular"} wide={!fresh.length} />
          </Section>
          {fresh.length > 0 && (
            <Section id="newest" title={`New for the ${name}`} href={`/${current}?sort=new`} link="See all" className="mt-0! min-w-0">
              <Ranking list={fresh} note={relative(now, fresh[0].newAt)} rowNote={(c) => relative(now, c.newAt)} />
            </Section>
          )}
        </div>
      )}

      {kinds.length >= 3 && (
        <Section id="kinds" title="Browse by kind">
          <KindTiles kinds={kinds} device={current} />
        </Section>
      )}

      {ratingsOn && loved.length >= 3 && (
        <Section id="rated" title="Rated best" href={`/${current}?sort=rated`} link="See all">
          <ul className={TILE_ROW}>
            {loved.map((c) => (
              <li key={c.id} className="min-w-0">
                <FirmwareTile c={c} meta={<RatingBadge r={ratings[c.id]} />} />
              </li>
            ))}
          </ul>
        </Section>
      )}

      <MakeBand synth={synth?.label ?? name} device={current} plays={playable > 0} siteUrl={siteUrl} />
      {editorial}
    </>
  );
}
