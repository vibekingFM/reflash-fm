import data from "@/data/catalog.json";
import corrections from "@/data/corrections.json";
import playerCheck from "@/data/player-check.json";
import descriptions from "@/data/descriptions.json";
import { sortedFacts, type Fact } from "@/lib/facts";
import recent from "@/data/recent-stars.json";
import { editorRatings, hiddenIds, tierOverrides, type Tier } from "@/lib/curation";

export type Form = "keys" | "pads" | "steps" | "grid" | "pocket" | "box";

export type Device = {
  slug: string;
  name: string;
  form: Form;
  count: number;
  firmwareCount: number;
};

export type Brand = {
  slug: string;
  name: string;
  devices: Device[];
};

export type GitHubFacts = {
  owner: string;
  repo: string;
  stars: number | null;
  license: string | null;
  pushedAt: string | null;
  createdAt?: string | null;
  archived: boolean;
  release: { tag: string; date: string } | null;
};

/** An update package (.fwsc) checked at import time and pinned by its SHA-256. */
export type Package = {
  url: string;
  file: string;
  version: string;
  source: "release" | "repo" | "official";
  size: number;
  sha256: string;
  /** Identity inside the package, e.g. "FM-1_906": model and version. */
  product: string;
};

/** The developer's own resources, found in the README or on the project's GitHub Pages. */
export type FirmwareLinks = Partial<Record<"play" | "manual" | "cheatsheet" | "editor" | "video", string>>;

/** Set only on the owner's own entries, for firmware not on GitHub (src/data/own-entries.json). */
export type OwnFacts = {
  maker?: { name: string; org?: string; url?: string };
  version?: { tag: string; date: string };
  licenseNote?: string;
  notesPage?: string;
  feedbackPage?: string;
};

export type Firmware = OwnFacts & {
  id: string;
  slug: string;
  name: string;
  url: string;
  external: boolean;
  description: string;
  brand: string;
  device: string;
  category: string;
  kind: "firmware" | "tool";
  status: string;
  paid: boolean;
  homepage?: string | null;
  github: GitHubFacts | null;
  /** logo: the project's logo instead of a screenshot, and the background it needs. */
  image?: { src: string; alt: string; display?: boolean; logo?: "light" | "dark" } | null;
  /** Raw captures of the device screen found in the repo (only for devices with a known display). */
  screens?: string[];
  /** The package: runs in our web player, and installs from our site when installHere is true. */
  install?: Package | null;
  /** The maker's own browser installer (scripts/install-pages.mjs). When there is one, Install goes there. */
  installPage?: string | null;
  /** The longer hand-written text for the firmware page (src/data/descriptions.json). */
  about?: string;
  /** The same as a lead sentence and sorted facts (src/lib/facts.ts); shown instead of `about` when present. */
  lead?: string;
  facts?: Fact[];
  /** Our installer is offered: there is a package and the maker has no installer of their own (or asked for ours). */
  installHere?: boolean;
  links?: FirmwareLinks;
  /** Set by the import (scripts/quality.mjs). */
  quality?: Quality;
  /** Day the entry first appeared in our catalog (scripts/import-catalog.mjs). */
  added?: string;
};

/**
 * Everything in the catalog on this day was taken over in one go, so its "added" day says nothing.
 * For those, "Newly added" goes by the day the maker published the project on GitHub instead.
 */
const TAKEN_OVER = "2026-12-06";

/** How finished and presentable an entry looks. picture: good, ok, weak or none. */
export type Quality = { tier: Tier; score: number; picture: "good" | "ok" | "weak" | "none"; reasons: string[] };

/** The tier the site uses: the owner's choice on /admin, else the automatic one. */
export function tierOf(f: Pick<Firmware, "id" | "quality">): Tier {
  return tierOverrides.get(f.id) ?? f.quality?.tier ?? "normal";
}

type Catalog = {
  generatedAt: string;
  source: { name: string; url: string; license: string };
  sources?: { name: string; url: string; license: string }[];
  brands: Brand[];
  firmwares: Firmware[];
};

const catalog = data as Catalog;

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://synthcoders.com";
export const SITE_NAME = "synthcoders.com";
export const CLAIM_A = "Your synth ships with one brain.";
export const CATEGORIES = [
  "Synth",
  "Groovebox",
  "Drums",
  "Sampler",
  "Sequencer",
  "Generative",
  "Effects",
  "OS mod",
  "Game & toy",
  "Tool",
  "Other",
] as const;

export const generatedAt = catalog.generatedAt;
export const source = catalog.source;
export const sources = catalog.sources?.length ? catalog.sources : [catalog.source];
/** External picture URLs in the catalog. /api/img passes only these through. */
export const remotePictures = new Set<string>();
/** Pictures from other sites go through our server, so a page view sends no visitor IP to GitHub or YouTube (/privacy). */
function viaUs(src: string) {
  if (!src.startsWith("https://") && !src.startsWith("http://")) return src;
  remotePictures.add(src);
  return `/api/img?u=${encodeURIComponent(src)}`;
}
/** Manual corrections to the import: categories, and makers' wishes about installing (src/data/corrections.json). */
const fixes = corrections as {
  categories: Record<string, string>;
  installPages: Record<string, string | null>;
  onSiteInstall: string[];
  noOnSiteInstall: string[];
  mainScreens?: Record<string, string>;
  noPlay?: Record<string, string>;
  removed?: { owners?: string[]; ids?: string[] };
};
/**
 * A package that does not work in the emulator: it halts there (scripts/player-check.mjs, daily) or shows only an error or nothing
 * (noPlay, by hand). Both hold for exactly this package, so a new version gets its Play button back by itself.
 */
const cannotPlay = (f: { id: string; install?: { sha256: string } | null }) => {
  const sha = f.install?.sha256;
  const checked = (playerCheck as Record<string, { sha256: string; runs: boolean } | undefined>)[f.id];
  return Boolean(sha) && (fixes.noPlay?.[f.id] === sha || (checked !== undefined && checked.sha256 === sha && !checked.runs));
};
/** Makers who asked us to take their projects off the site: never listed, whatever the import brought. */
const removedOwners = new Set((fixes.removed?.owners ?? []).map((o) => o.toLowerCase()));
const removedIds = new Set(fixes.removed?.ids ?? []);
/** Hand-written texts: a better list line and a longer text for the firmware page. */
const texts = descriptions as unknown as Record<string, { short?: string; long?: string; lead?: string; facts?: unknown } | undefined>;
const onSite = new Set(fixes.onSiteInstall);
const noOnSite = new Set(fixes.noOnSiteInstall);
/** Every entry, including the ones the owner hid on /admin. */
export const allFirmwares: Firmware[] = catalog.firmwares
  .filter((f) => !removedIds.has(f.id) && !removedOwners.has(f.github?.owner?.toLowerCase() ?? ""))
  .map((f) => {
  // Owner's decision ("Maker zuerst"): where the maker has an installer, Install goes there, not to ours.
  const installPage = f.id in fixes.installPages ? fixes.installPages[f.id] : (f.installPage ?? null);
  // A corrected category also settles the kind: "Tool" moves an entry to the tools, anything else to the firmwares.
  const fixed = fixes.categories[f.id];
  const text = texts[f.id];
  // A picture set by hand leads (owner, 2026-12-12: fm1-dock showed its AMB-1 screen, the same as AMB-1's own page).
  const main = fixes.mainScreens?.[f.id];
  // Our own pictures come from the emulator (public/screens): where a firmware does not start there, they show no more than an error.
  const pictures = cannotPlay(f) ? f.screens?.filter((s) => !s.startsWith("/screens/")) : f.screens;
  const picture = cannotPlay(f) && f.image?.src.startsWith("/screens/") ? null : f.image;
  const screens = main ? [main, ...(pictures ?? []).filter((s) => s !== main)] : pictures;
  const image = main ? { src: main, alt: f.image?.alt ?? `${f.name} on the display`, display: true } : picture;
  return {
    ...f,
    description: text?.short ?? f.description,
    ...(text?.long ? { about: text.long } : {}),
    ...(text?.lead && sortedFacts(text.facts).length ? { lead: text.lead, facts: sortedFacts(text.facts) } : {}),
    category: fixed ?? f.category,
    kind: fixed ? (fixed === "Tool" ? "tool" : "firmware") : f.kind,
    installPage,
    installHere: Boolean(f.install) && !noOnSite.has(f.id) && (!installPage || onSite.has(f.id)),
    image: image ? { ...image, src: viaUs(image.src) } : image,
    ...(screens ? { screens: screens.map(viaUs) } : {}),
  };
});
const deviceKey = (f: Pick<Firmware, "brand" | "device">) => `${f.brand}/${f.device}`;
const notHidden = allFirmwares.filter((f) => !hiddenIds.has(f.id));

/**
 * A device stays on the site only with at least MIN_FIRMWARES firmwares (tools don't count), at least one of
 * them neither an experiment nor outdated (owner, 2026-12-06: "too many gears"). Checked again with every
 * import, so a device comes back by itself once it has enough; the owner can also lift a firmware to Normal
 * on /admin. Pages of dropped devices and their firmwares are gone, the admin still sees every entry.
 */
const MIN_FIRMWARES = 3;
const keptDevices = (() => {
  const byDevice = new Map<string, Firmware[]>();
  for (const f of notHidden) if (f.kind === "firmware") byDevice.set(deviceKey(f), [...(byDevice.get(deviceKey(f)) ?? []), f]);
  const ok = new Set<string>();
  for (const [key, list] of byDevice) {
    if (list.length >= MIN_FIRMWARES && list.some((f) => tierOf(f) === "top" || tierOf(f) === "normal")) ok.add(key);
  }
  return ok;
})();

/** What the site shows: the catalog without hidden entries and without dropped devices. */
export const firmwares = notHidden.filter((f) => keptDevices.has(deviceKey(f)));
export const brands: Brand[] = catalog.brands
  .map((b) => ({
    ...b,
    devices: b.devices
      .filter((d) => keptDevices.has(`${b.slug}/${d.slug}`))
      .map((d) => {
        // Counted again here, because hidden entries and corrected kinds change the import's numbers.
        const list = notHidden.filter((f) => f.brand === b.slug && f.device === d.slug);
        return { ...d, count: list.length, firmwareCount: list.filter((f) => f.kind === "firmware").length };
      }),
  }))
  .filter((b) => b.devices.length > 0);

/** Devices with the browser installer: the model name the device and its packages report. */
export const INSTALL_DEVICES: Record<string, { model: string; label: string }> = {
  "m-vave/fm-1": { model: "FM-1", label: "FM-1" },
  "m-vave/smk-37": { model: "MKE-P37", label: "SMK-37 Pro / Elite" },
};

/**
 * The web player's engine: fm1-emu by Joakim Eriksson (MIT), which emulates the FM-1's chip and
 * runs the same .fwsc package the installer writes. One page per hardware. `pages` is the author's own
 * site (linked as "the full emulator"); the player runs our copy of it (emulatorPages.ts, public/emu,
 * made by scripts/sync-emulator.mjs), so nothing loads from another site and one press is enough to start it.
 */
export const EMULATOR = {
  name: "fm1-emu",
  author: "Joakim Eriksson",
  license: "MIT",
  repo: "https://github.com/joakimeriksson/fm1-emu",
  pages: {
    "m-vave/fm-1": "https://joakimeriksson.github.io/fm1-emu/",
    "m-vave/smk-37": "https://joakimeriksson.github.io/fm1-emu/smk37/",
  } as Record<string, string>,
};

/** The vendor's own firmware, offered as the way back. Pinned to the published file's hash. */
export const OFFICIAL_PACKAGES: Record<string, Package & { name: string }> = {
  "m-vave/fm-1": {
    name: "Official M-VAVE firmware 016",
    url: "https://yms-file-store.oss-cn-hongkong.aliyuncs.com/software/firmware/FM-1.fwsc",
    file: "FM-1.fwsc",
    version: "016",
    source: "official",
    size: 718196,
    sha256: "d017fb65e70aca97ee29d944470c3515a74581df5c0576bf70de917c7b2b61d5",
    product: "FM-1_016",
  },
};

export const firmwareOnly = firmwares.filter((f) => f.kind === "firmware");
export const deviceTotal = brands.reduce((n, b) => n + b.devices.length, 0);

export function getBrand(slug: string) {
  return brands.find((b) => b.slug === slug);
}

export function getDevice(brandSlug: string, deviceSlug: string) {
  const brand = getBrand(brandSlug);
  const device = brand?.devices.find((d) => d.slug === deviceSlug);
  return brand && device ? { brand, device } : undefined;
}

/**
 * Where an address that is no longer a page should send people (and search engines, with a permanent redirect):
 * a firmware that was hidden or dropped goes to its device, a dropped device to its brand. Null: nothing left to
 * point at, so the page is a plain 404.
 */
export function fallbackHref(brandSlug: string, deviceSlug?: string): string | null {
  if (deviceSlug && getDevice(brandSlug, deviceSlug)) return deviceHref(brandSlug, deviceSlug);
  return getBrand(brandSlug) ? `/${brandSlug}` : null;
}

export function getFirmware(brandSlug: string, deviceSlug: string, slug: string) {
  return firmwares.find((f) => f.id === `${brandSlug}/${deviceSlug}/${slug}`);
}

export function firmwaresFor(brandSlug: string, deviceSlug: string) {
  return firmwares.filter((f) => f.brand === brandSlug && f.device === deviceSlug);
}

export function allDevices() {
  return brands.flatMap((brand) => brand.devices.map((device) => ({ brand, device })));
}

/**
 * Devices ranked by how much the community does with them: the number of firmwares counts most,
 * GitHub stars across those firmwares stand in for users until we count installs ourselves.
 */
export function popularDevices() {
  const stars = new Map<string, number>();
  for (const f of firmwares) {
    if (f.kind !== "firmware") continue;
    const k = `${f.brand}/${f.device}`;
    stars.set(k, (stars.get(k) ?? 0) + (f.github?.stars ?? 0));
  }
  return allDevices()
    .map((x) => {
      const total = stars.get(`${x.brand.slug}/${x.device.slug}`) ?? 0;
      return { ...x, stars: total, score: x.device.firmwareCount * 4 + Math.sqrt(total) + x.device.count * 0.5 };
    })
    .sort((a, b) => b.score - a.score || a.device.name.localeCompare(b.device.name));
}

export function topDevices(n: number) {
  return allDevices()
    .sort((a, b) => b.device.firmwareCount - a.device.firmwareCount || b.device.count - a.device.count)
    .slice(0, n);
}

export function deviceTitle(brand: Brand, device: Device) {
  return device.name.startsWith("Various") ? device.name : `${brand.name} ${device.name}`;
}

export function deviceHref(brandSlug: string, deviceSlug: string) {
  return `/${brandSlug}/${deviceSlug}`;
}

export function firmwareHref(f: Pick<Firmware, "id">) {
  return `/${f.id}`;
}

export function recentlyUpdated(n: number) {
  return firmwareOnly
    .filter((f) => f.github?.pushedAt)
    .sort((a, b) => Date.parse(b.github!.pushedAt!) - Date.parse(a.github!.pushedAt!))
    .slice(0, n);
}

export function mostStarred(n: number) {
  return firmwareOnly
    .filter((f) => f.github?.stars != null)
    .sort((a, b) => b.github!.stars! - a.github!.stars!)
    .slice(0, n);
}

export function relativeDays(iso: string | null | undefined) {
  if (!iso) return null;
  const days = Math.max(0, Math.round((Date.parse(generatedAt) - Date.parse(iso)) / 86_400_000));
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 60) return `${days} days ago`;
  const months = Math.round(days / 30);
  if (months < 24) return `${months} months ago`;
  return `${Math.round(months / 12)} years ago`;
}

/** Slim records for client-side filtering and search. */
export type FirmwareCard = Pick<
  Firmware,
  "id" | "name" | "description" | "category" | "kind" | "status" | "paid" | "external" | "url"
> & {
  stars: number | null;
  /** GitHub stars of the last 14 days (scripts/import-catalog.mjs), for "Best" on the start page. */
  recentStars: number | null;
  pushedAt: string | null;
  deviceLabel: string;
  owner: string | null;
  form?: Form;
  image: string | null;
  display: boolean;
  logo: "light" | "dark" | null;
  installable: boolean;
  install: Package | null;
  installPage: string | null;
  installHere: boolean;
  links?: FirmwareLinks;
  /** Release notes of the latest release. */
  notes: string | null;
  /** Where to report problems (GitHub issues). */
  feedback: string | null;
  /** Our web player, when the firmware can run in it. */
  player: string | null;
  /** Quality tier (the owner's choice first) and how good the picture is. */
  tier: Tier;
  picture: Quality["picture"];
  /** The owner's own 1 to 5 stars, if given. */
  editor: number | null;
  /** For "Newly added": when it came to this site, or else when its maker published it. */
  newAt: string | null;
  /** True when newAt is the day it came to this site. */
  addedHere: boolean;
};

/** Our web player's page for a firmware, when the emulator can run its package. */
/**
 * Where a link to the firmware goes: the website its maker set on GitHub, and the repository only
 * when there is none. Chat invites and links back to GitHub don't count as a website.
 */
export function websiteOf(f: Pick<Firmware, "homepage">) {
  const h = f.homepage?.trim();
  if (!h || !/^https?:\/\//i.test(h) || /discord\.(gg|com)|github\.com\//i.test(h)) return null;
  return h;
}

export function firmwareLink(f: Pick<Firmware, "homepage" | "url">) {
  return websiteOf(f) ?? f.url;
}

/** The player's address, or null: no package, no emulator for the synth, or it does not start there (corrections.json, noPlay). */
export function playerHref(f: Pick<Firmware, "id" | "brand" | "device" | "install">) {
  return f.install && !cannotPlay(f) && EMULATOR.pages[`${f.brand}/${f.device}`] ? `/play/${f.id}` : null;
}

export function playable() {
  return firmwares.filter((f) => playerHref(f));
}

export function notesUrl(f: Firmware) {
  const g = f.github;
  return g?.release ? `https://github.com/${g.owner}/${g.repo}/releases/tag/${encodeURIComponent(g.release.tag)}` : (f.notesPage ?? null);
}

export function feedbackUrl(f: Firmware) {
  return f.github ? `https://github.com/${f.github.owner}/${f.github.repo}/issues` : (f.feedbackPage ?? null);
}

export function toCard(f: Firmware): FirmwareCard {
  const d = getDevice(f.brand, f.device);
  return {
    id: f.id,
    name: f.name,
    description: f.description,
    category: f.category,
    kind: f.kind,
    status: f.status,
    paid: f.paid,
    external: f.external,
    stars: f.github?.stars ?? null,
    recentStars: f.github ? ((recent as Record<string, number>)[`${f.github.owner}/${f.github.repo}`.toLowerCase()] ?? 0) : null,
    pushedAt: f.github?.pushedAt ?? f.version?.date ?? null,
    deviceLabel: d ? deviceTitle(d.brand, d.device) : "",
    owner: f.github?.owner ?? f.maker?.name ?? null,
    form: d?.device.form,
    image: f.image?.src ?? null,
    display: Boolean(f.image?.display),
    logo: f.image?.logo ?? null,
    installable: Boolean(f.install),
    install: f.install ?? null,
    installPage: f.installPage ?? null,
    installHere: Boolean(f.installHere),
    url: f.url,
    links: f.links,
    notes: notesUrl(f),
    feedback: feedbackUrl(f),
    player: playerHref(f),
    tier: tierOf(f),
    picture: f.quality?.picture ?? (f.image ? "ok" : "none"),
    editor: editorRatings.get(f.id) ?? null,
    ...newness(f),
  };
}

function newness(f: Firmware) {
  if (f.added && f.added > TAKEN_OVER) return { newAt: f.added, addedHere: true };
  return { newAt: f.github?.createdAt ?? null, addedHere: false };
}