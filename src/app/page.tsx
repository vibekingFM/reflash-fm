/* eslint-disable @next/next/no-img-element -- screenshots are hotlinked from the makers' repositories */
import { ArrowRight, PlayCircle, Star } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { GlobalSearch } from "@/components/GlobalSearch";
import { MyDevices, type DeviceChoice } from "@/components/MyDevices";
import {
  CLAIM_A,
  SITE_NAME,
  SITE_URL,
  deviceTitle,
  deviceTotal,
  firmwareHref,
  firmwareOnly,
  firmwares,
  getDevice,
  mostStarred,
  playable,
  popularDevices,
  recentlyUpdated,
  relativeDays,
  toCard,
} from "@/lib/catalog";

/**
 * Four real screens for the hero, most starred first: one per device while there are devices with
 * display captures, then one per maker, so the first view shows variety rather than four of a kind.
 */
function heroScreens() {
  const pool = firmwares
    .filter((f) => f.kind === "firmware" && f.image?.display)
    .sort((a, b) => (b.github?.stars ?? 0) - (a.github?.stars ?? 0));
  const picked: typeof pool = [];
  const devices = new Set<string>();
  const owners = new Set<string>();
  const files = new Set<string>();
  const file = (f: (typeof pool)[number]) => f.image!.src.split("/").pop()!.toLowerCase();
  const take = (f: (typeof pool)[number]) => {
    if (files.has(file(f))) return; // forks often reuse the original's screenshot
    files.add(file(f));
    picked.push(f);
    devices.add(`${f.brand}/${f.device}`);
    owners.add(f.github?.owner ?? f.id);
  };
  for (const f of pool) if (picked.length < 4 && !devices.has(`${f.brand}/${f.device}`)) take(f);
  for (const f of pool) if (picked.length < 4 && !picked.includes(f) && !owners.has(f.github?.owner ?? f.id)) take(f);
  return picked;
}

export default function Home() {
  const cards = firmwares.map(toCard);
  const choices: DeviceChoice[] = popularDevices()
    .filter(({ device }) => !device.name.startsWith("Various"))
    .map(({ brand, device }) => ({
      key: `${brand.slug}/${device.slug}`,
      brand: brand.name,
      name: device.name,
      form: device.form,
      firmwareCount: device.firmwareCount,
      toolCount: device.count - device.firmwareCount,
    }));
  const screens = heroScreens();
  const recent = recentlyUpdated(6);
  const starred = mostStarred(6);
  const label = (id: string) => {
    const f = firmwares.find((x) => x.id === id)!;
    const d = getDevice(f.brand, f.device);
    return d ? deviceTitle(d.brand, d.device) : "";
  };
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    description: `Directory of custom, open source and vibe-coded firmware for ${deviceTotal} music devices.`,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="grid items-center gap-10 pt-10 pb-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] lg:pt-14">
        <div>
          <h1 className="m-0 max-w-[22ch] text-4xl leading-[1.08] font-semibold tracking-tight md:text-5xl">
            {CLAIM_A} The community made <span className="text-accent">{firmwareOnly.length} more</span>.
          </h1>
          <p className="mt-4 max-w-[52ch] text-lg text-fg-2">
            Custom firmware for {deviceTotal} synths, samplers and grooveboxes. Compare, try it in the browser, install.
          </p>
          <div className="mt-6 max-w-[560px] [&_.search-row]:m-0">
            <GlobalSearch cards={cards} placeholder={`Search ${firmwares.length} firmwares and tools`} />
          </div>
        </div>
        {screens.length === 4 && (
          <ul className="m-0 hidden list-none grid-cols-2 gap-3 p-0 sm:grid" aria-label="Firmware screens">
            {screens.map((f, i) => (
              <li key={f.id} className={i % 2 === 1 ? "translate-y-6" : ""}>
                <Link href={firmwareHref(f)} className="group block overflow-hidden rounded-2xl border border-line bg-[#0b0b0a] no-underline">
                  <img
                    src={f.image!.src}
                    alt={`${f.name} on the ${label(f.id)}`}
                    width={240}
                    height={240}
                    referrerPolicy="no-referrer"
                    className="block aspect-square w-full object-contain [image-rendering:pixelated] transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <span className="flex items-baseline justify-between gap-2 bg-surface px-3 py-2 text-sm">
                    <span className="truncate font-medium text-fg">{f.name}</span>
                    <span className="shrink-0 text-xs text-fg-3">{label(f.id)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <MyDevices choices={choices} cards={cards} deviceTotal={deviceTotal} />

      <section aria-labelledby="play-h" className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-accent-bg px-6 py-5 text-accent-ink">
        <div>
          <h2 id="play-h" className="m-0 text-xl font-semibold">
            Play before you flash
          </h2>
          <p className="m-0 mt-1 max-w-[62ch]">
            {playable().length} FM-1 and SMK-37 firmwares run in your browser, on an emulated device, with your computer keyboard
            or a MIDI keyboard.
          </p>
        </div>
        <Link href="/play" className="inline-flex h-11 items-center gap-2 rounded-xl bg-accent px-5 font-semibold text-white no-underline active:scale-[0.98]">
          <PlayCircle size={20} weight="fill" aria-hidden="true" />
          Open the player
        </Link>
      </section>

      <div className="mt-14 grid gap-10 md:grid-cols-2">
        <section aria-labelledby="recent-h">
          <h2 id="recent-h" className="m-0 text-xl font-semibold">
            Recently updated
          </h2>
          <ul className="row-list mt-3">
            {recent.map((f) => (
              <li key={f.id}>
                <Link href={firmwareHref(f)}>
                  <span className="fw-name">{f.name}</span>
                  <span className="small muted">{label(f.id)}</span>
                  <span className="fw-meta">{relativeDays(f.github?.pushedAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/new" className="mt-3 inline-flex items-center gap-1.5 text-sm">
            All recent updates <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </section>
        <section aria-labelledby="starred-h">
          <h2 id="starred-h" className="m-0 text-xl font-semibold">
            Most starred on GitHub
          </h2>
          <ul className="row-list mt-3">
            {starred.map((f) => (
              <li key={f.id}>
                <Link href={firmwareHref(f)}>
                  <span className="fw-name">{f.name}</span>
                  <span className="small muted">{label(f.id)}</span>
                  <span className="fw-meta inline-flex items-center gap-1">
                    <Star size={13} aria-hidden="true" />
                    {f.github?.stars}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
