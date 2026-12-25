"use client";

import type { ReactNode } from "react";
import { byBest, deviceOf, isFinished, popular, take } from "@/lib/best";
import type { FirmwareCard } from "@/lib/catalog";
import { useMyDevices } from "@/lib/myDevices";
import { weighted, type Ratings } from "@/lib/rating";
import { useRatings } from "@/lib/useRatings";
import { FirmwareTile, TILE_ROW } from "./FirmwareTile";
import { KindTiles, type KindTile } from "./KindTiles";
import { MakeBand } from "./MakeBand";
import { Ranking } from "./Ranking";
import { RatingBadge } from "./RatingBadge";
import { Section } from "./Section";
import { Spotlight } from "./Spotlight";
import type { DeviceOption } from "./SynthPicker";
import { SynthTiles } from "./SynthTiles";
import { Ways } from "./Ways";

/** Tiles in a row on a wide screen. */
const ROW = 5;
/** The one on the stage and the numbered list under it. */
const POPULAR = 7;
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
 * The start page: which synth, what one can do here, and then for that synth only what is popular, the kinds, what is new,
 * what visitors rated best, making one's own, and the guides. Each part has its own shape, so the eye finds its way.
 */
export function StartPage({
  cards,
  devices,
  picks,
  shots,
  generatedAt,
  initialRatings,
  siteUrl,
  editorial,
}: {
  cards: FirmwareCard[];
  devices: DeviceOption[];
  /** Firmware ids the owner picked on /admin; the first for a synth leads with a badge. */
  picks: string[];
  /** Screens of the firmwares that lead a synth's chart. */
  shots: Record<string, string[]>;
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
  const current = (ready && mine.find((k) => byKey.get(k)?.choice)) || DEFAULT_DEVICE;
  const synth = byKey.get(current);
  const name = synth?.short ?? "";

  const scope = cards.filter((c) => deviceOf(c) === current);
  const finished = scope.filter(isFinished).sort(byBest);
  const seen = new Set<string>();
  const top = popular(scope, picks, POPULAR, seen);
  const newest = take([...finished.filter((c) => c.picture === "good")].sort((a, b) => time(b.newAt) - time(a.newAt)), ROW, seen);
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
  const [lead, ...rest] = top;

  return (
    <>
      <h1 className="mt-12 mb-0 max-w-[20ch] text-[clamp(33px,4.6vw,60px)] leading-[1.03] font-bold tracking-[-0.042em] text-balance max-sm:mt-8">
        The biggest custom firmware inventory <span className="text-accent">for your music gear.</span>
      </h1>
      <p className="mt-4 mb-0 max-w-[62ch] text-[19px] leading-[1.45] text-pretty text-fg-2 max-sm:mt-3 max-sm:text-[17px]">
        Turn your synth into a different instrument. Pick yours, and you only see what runs on it.
      </p>

      <div className="mt-8 max-sm:mt-6">
        <SynthTiles devices={devices} current={current} />
      </div>
      <Ways device={current} name={name} playable={playable} total={scope.length} />

      {lead && <Spotlight c={lead} shots={shots[lead.id] ?? []} badge={picks.includes(lead.id) ? "Editor's pick" : `Most popular on the ${name}`} device={current} synth={name} ratings={ratings} />}

      {rest.length > 0 && (
        <Section id="popular" title={`Popular on the ${name}`} href={`/${current}`} link={`See all ${scope.length}`}>
          <Ranking list={rest} ratings={ratings} />
        </Section>
      )}

      {kinds.length >= 3 && (
        <Section id="kinds" title="What do you feel like?" note={`Everything for the ${name}, by kind`}>
          <KindTiles kinds={kinds} device={current} />
        </Section>
      )}

      {newest.length >= 3 && (
        <Section id="newest" title={`New for the ${name}`} href={`/${current}?sort=new`} link="See the newest">
          <ul className={TILE_ROW}>
            {newest.map((c) => (
              <li key={c.id} className="min-w-0">
                <FirmwareTile c={c} meta={relative(now, c.newAt)} />
              </li>
            ))}
          </ul>
        </Section>
      )}

      {ratingsOn && loved.length >= 3 && (
        <Section id="rated" title="Rated best by visitors" note="Played one? Give it stars on its page, no account needed." href={`/${current}?sort=rated`} link="See all ratings">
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
