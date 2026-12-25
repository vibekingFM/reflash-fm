"use client";

import { ArrowRight, Play } from "@phosphor-icons/react";
import Link from "next/link";
import type { ReactNode } from "react";
import { byBest, deviceOf, isFinished, popular, take } from "@/lib/best";
import type { FirmwareCard } from "@/lib/catalog";
import { layoutFor, type Layout } from "@/lib/layouts";
import { useMyDevices } from "@/lib/myDevices";
import { weighted, type Ratings } from "@/lib/rating";
import { useRatings } from "@/lib/useRatings";
import { DeviceDrawing } from "./DeviceDrawing";
import { FirmwareTile, TILE_ROW } from "./FirmwareTile";
import { KindTiles, type KindTile } from "./KindTiles";
import { MakeBand } from "./MakeBand";
import { PopularBlock } from "./PopularBlock";
import { RatingBadge } from "./RatingBadge";
import type { DeviceOption } from "./SynthPicker";
import { SynthTiles } from "./SynthTiles";
import { Ways } from "./Ways";

/** Tiles in a row on a wide screen. */
const ROW = 5;
/** The large one and the numbered list beside it. */
const POPULAR = 7;
/** Coloured tiles for the kinds of firmware: two rows of four. */
const KINDS = 8;
/** The device the page shows until the visitor picks one (owner's wish 2026-12-07, docs/KONZEPT.md). */
const DEFAULT_DEVICE = "m-vave/fm-1";

/** The drawn synth beside the claim. */
const DRAWING = "mx-auto block rounded-[14px] bg-raised shadow-[0_24px_44px_-14px_rgba(0,0,0,0.55)] [&_svg]:block [&_svg]:h-auto [&_svg]:w-full";
/** As wide as the column, or narrower for a synth that is taller than an FM-1. */
const drawingWidth = (l: Layout) => Math.min(400, Math.round((240 * l.width) / l.height));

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

function Block({ id, title, note, href, link, children }: { id: string; title: string; note?: string; href?: string; link?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-13 max-sm:mt-10">
      <div className="mb-4 flex items-end justify-between gap-x-5">
        <div>
          <h2 id={id} className="m-0 text-[25px] leading-tight font-bold tracking-[-0.03em] max-sm:text-[21px]">
            {title}
          </h2>
          {note && <p className="m-0 mt-1 text-[15px] text-fg-3 max-sm:text-[14px]">{note}</p>}
        </div>
        {href && (
          <Link href={href} className="inline-flex shrink-0 items-center gap-1.5 pb-0.5 text-[15px] font-semibold text-accent-ink no-underline hover:underline">
            {link}
            <ArrowRight size={14} weight="bold" aria-hidden="true" />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

/**
 * The start page. On the stage: which synth. On its edge: what one can do here. Below, for that synth only, blocks that
 * differ in shape so the eye finds its way: the popular ones as a chart, the kinds as coloured tiles, then what is new,
 * what visitors rated best, making one's own, and the guides.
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

  const layout = layoutFor(current);
  const playable = scope.filter((c) => c.player).length;
  const running = top.find((c) => c.image && !c.logo && c.display);
  const badges = Object.fromEntries(top.map((c) => [c.id, picks.includes(c.id) ? "Editor's pick" : c === top[0] ? "Most popular now" : ""]));

  return (
    <>
      <section aria-labelledby="claim-h" className="stage on-stage pt-9 pb-16 max-sm:pt-6 max-sm:pb-11">
        <div className="flex items-center justify-between gap-12">
          <div className="min-w-0">
            <h1 id="claim-h" className="m-0 max-w-[17ch] text-[50px] leading-[1.04] font-extrabold tracking-[-0.04em] text-balance max-lg:max-w-[22ch] max-sm:text-[31px]">
              The biggest custom firmware inventory for your music gear.
            </h1>
            <p className="mt-4 mb-0 max-w-[46ch] text-[18px] leading-normal text-pretty text-fg-2 max-sm:mt-3 max-sm:text-[16px]">
              Turn your synth into a different instrument. Pick yours, and you only see what runs on it.
            </p>
          </div>
          {layout && (
            <div className="w-[400px] shrink-0 max-lg:hidden">
              {running?.image ? (
                <Link
                  href={running.player ?? `/${running.id}`}
                  className="group block text-fg-3 no-underline"
                  aria-label={running.player ? `Play ${running.name} on the ${name} in your browser` : `${running.name} on the ${name}`}
                >
                  <span className={DRAWING} style={{ width: drawingWidth(layout) }}>
                    <DeviceDrawing layout={layout} height={238} screen={running.image} />
                  </span>
                  <span className="mt-3 flex items-center justify-center gap-2 text-[15px] text-fg-2 group-hover:text-fg">
                    {running.player && <Play size={14} weight="fill" aria-hidden="true" className="text-accent" />}
                    {running.name} running on the {name}
                  </span>
                </Link>
              ) : (
                <span className={`${DRAWING} text-fg-3`} style={{ width: drawingWidth(layout) }}>
                  <DeviceDrawing layout={layout} height={238} />
                </span>
              )}
            </div>
          )}
        </div>
        <div className="mt-7 max-sm:mt-5">
          <SynthTiles devices={devices} current={current} />
        </div>
      </section>

      <Ways device={current} name={name} playable={playable} total={scope.length} />

      <Block id="popular-h" title={`Popular on the ${name}`} href={`/${current}`} link={`See all ${scope.length}`}>
        <PopularBlock list={top} shots={shots} badges={badges} ratings={ratings} />
      </Block>

      {kinds.length >= 3 && (
        <Block id="kinds-h" title="What do you feel like?" note={`Everything for the ${name}, by kind`}>
          <KindTiles kinds={kinds} device={current} />
        </Block>
      )}

      {newest.length >= 3 && (
        <Block id="new-h" title={`New for the ${name}`} href={`/${current}?sort=new`} link="See the newest">
          <ul className={TILE_ROW}>
            {newest.map((c) => (
              <li key={c.id} className="min-w-0">
                <FirmwareTile c={c} meta={relative(now, c.newAt)} />
              </li>
            ))}
          </ul>
        </Block>
      )}

      {ratingsOn && loved.length >= 3 && (
        <Block id="rated-h" title="Rated best by visitors" note="Played one? Give it stars on its page, no account needed." href={`/${current}?sort=rated`} link="See all ratings">
          <ul className={TILE_ROW}>
            {loved.map((c) => (
              <li key={c.id} className="min-w-0">
                <FirmwareTile c={c} meta={<RatingBadge r={ratings[c.id]} />} />
              </li>
            ))}
          </ul>
        </Block>
      )}

      <MakeBand synth={synth?.label ?? name} device={current} plays={playable > 0} siteUrl={siteUrl} />
      {editorial}
    </>
  );
}
