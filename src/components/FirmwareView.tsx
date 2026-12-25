import { DownloadSimple, GithubLogo, Globe, Star } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import emulatorClocks from "@/data/emulator-clocks.json";
import { kindName } from "@/lib/categories";
import {
  EMULATOR,
  INSTALL_DEVICES,
  deviceHref,
  deviceTitle,
  firmwareHref,
  firmwareLink,
  playable,
  playerHref,
  websiteOf,
  type Brand,
  type Device,
  type Firmware,
} from "@/lib/catalog";
import { editorRatings } from "@/lib/curation";
import { EMULATOR_PAGE } from "@/lib/emulatorPages";
import { canInstall, FirmwareInfo, FirmwareNumbers } from "./FirmwareInfo";
import { HeartToggle } from "./HeartToggle";
import { Crumbs } from "./PageHead";
import { PlayAnother } from "./PlayAnother";
import { PlayStage } from "./PlayStage";
import { RatingStars } from "./RatingStars";
import { Thumb } from "./Thumb";

/**
 * A firmware: its screens or the running synth, beside it what it is, how visitors rate it and the way onto the synth, and
 * under it everything else in tabs (FirmwareInfo). Shown by the firmware's own page and, with the synth already running, by its player page (/play/...).
 */
export function FirmwareView({ f, brand, device, running = false }: { f: Firmware; brand: Brand; device: Device; running?: boolean }) {
  const key = `${f.brand}/${f.device}`;
  const title = deviceTitle(brand, device);
  const g = f.github;
  const website = websiteOf(f);
  const screens = f.screens ?? [];
  const images = screens.length ? screens : f.image ? [f.image.src] : [];
  const pixel = screens.length > 0 || !!f.image?.display;
  const version = g?.release?.tag ?? f.install?.version ?? f.version?.tag;
  const base = EMULATOR.pages[key];
  const others = playerHref(f)
    ? playable()
        .filter((x) => x.brand === f.brand && x.device === f.device && x.id !== f.id)
        .sort((x, y) => (y.github?.stars ?? 0) - (x.github?.stars ?? 0))
    : [];
  const player = playerHref(f)
    ? {
        base: EMULATOR_PAGE[key] ?? base,
        full: base,
        packagePath: `/api/package/${f.id}`,
        mhz: (emulatorClocks as Record<string, number>)[f.id],
        toolbar: <PlayAnother device={device.name} options={others.map((o) => ({ href: playerHref(o)!, name: o.name, category: kindName(o.category) }))} />,
      }
    : null;
  const quiet = "font-medium text-accent-ink no-underline hover:underline underline-offset-4";

  return (
    <>
      <Crumbs way={[[`/${brand.slug}`, brand.name], [deviceHref(f.brand, f.device), device.name], ...(running ? ([[firmwareHref(f), f.name]] as [string, string][]) : [])]} here={running ? "Play" : f.name} />
      <PlayStage
        id={f.id}
        name={f.name}
        images={images}
        pixel={pixel}
        logo={screens.length ? null : (f.image?.logo ?? null)}
        drawn={<Thumb name={f.name} category={kindName(f.category)} owner={g?.owner} form={device.form} height="100%" />}
        credit={
          images.length && images.every((src) => src.startsWith("/screens/")) ? (
            // Taken by scripts/capture-screens.mjs: this firmware running in the browser emulator.
            "Taken from this firmware running in the browser player."
          ) : images.length ? (
            <>
              {pixel ? "Screens" : !screens.length && f.image?.logo ? "Logo" : "Picture"} from{" "}
              <a href={f.url} rel="noopener" className="text-fg-2">
                {g ? "the maker's repository" : "the maker's website"}
              </a>
              .
            </>
          ) : (
            "Drawn by us, until the maker shows a picture."
          )
        }
        player={player}
        running={running}
      >
        <p className="m-0 text-[15px] text-fg-3 md:pt-1">
          <Link href={`${deviceHref(f.brand, f.device)}?type=${encodeURIComponent(f.category)}`} className={quiet}>
            {kindName(f.category)}
          </Link>{" "}
          for the{" "}
          <Link href={deviceHref(f.brand, f.device)} className={`${quiet} whitespace-nowrap`}>
            {title}
          </Link>
        </p>
        <h1 className="mt-2.5 mb-0 text-[34px] leading-[1.04] font-bold tracking-[-0.04em] [overflow-wrap:anywhere] @md:text-[50px]">
          {running && <span className="sr-only">Play </span>}
          {f.name}
          {version && <span className="ml-3 inline-block font-mono text-[14px] font-normal tracking-normal text-fg-3 @md:text-[15px]">{version}</span>}
        </h1>
        <p className="mt-3 mb-0 text-[15px]">
          {g ? (
            <a href={`https://github.com/${g.owner}`} rel="noopener" className="inline-flex items-center gap-2 text-fg-2 no-underline transition-colors hover:text-fg">
              {/* eslint-disable-next-line @next/next/no-img-element -- the maker's GitHub avatar */}
              <img src={`/api/avatar/${g.owner}`} alt="" width={24} height={24} className="rounded-full" referrerPolicy="no-referrer" />
              by {g.owner}
            </a>
          ) : (
            f.maker && (
              <span className="text-fg-2">
                by {f.maker.name}
                {f.maker.org && `, ${f.maker.org}`}
              </span>
            )
          )}
        </p>
        <p className="mt-5 mb-0 max-w-[52ch] text-[17px] leading-[1.45] text-pretty text-fg @md:text-[20px]">{f.lead ?? f.description}</p>
        <RatingStars id={f.id} name={f.name} />
        {editorRatings.has(f.id) && <EditorRating stars={editorRatings.get(f.id)!} />}

        <div className="mt-6 flex flex-wrap gap-2.5">
          {canInstall(f) ? (
            <a href="#install" className="btn btn-main btn-lg min-w-[210px] max-w-[400px] flex-1">
              <DownloadSimple size={20} weight="bold" aria-hidden="true" />
              Install on your {INSTALL_DEVICES[key]!.label}
            </a>
          ) : (
            <a href={firmwareLink(f)} rel="noopener" className="btn btn-main btn-lg min-w-[210px] max-w-[400px] flex-1">
              {website || !g ? <Globe size={19} aria-hidden="true" /> : <GithubLogo size={19} aria-hidden="true" />}
              {website ? "Open the website" : g ? "Open on GitHub" : "Open the project page"}
            </a>
          )}
          <HeartToggle id={f.id} name={f.name} />
        </div>
        <FirmwareNumbers f={f} />
      </PlayStage>
      <FirmwareInfo f={f} brand={brand} device={device} running={running} />
    </>
  );
}

/** The owner's own verdict, labelled as such so it is never mistaken for visitors' votes. */
function EditorRating({ stars }: { stars: number }) {
  return (
    <p className="mt-2 mb-0 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] text-fg-2">
      <span className="font-semibold text-fg">Editor&apos;s rating</span>
      <span className="flex gap-0.5 text-star" role="img" aria-label={`${stars} of 5 stars`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Star key={n} size={16} weight="fill" className={n <= stars ? "" : "opacity-20"} aria-hidden="true" />
        ))}
      </span>
      <span>from the synthcoders team</span>
    </p>
  );
}
