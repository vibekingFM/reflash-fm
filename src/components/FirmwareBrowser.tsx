"use client";

import { DownloadSimple, Star } from "@phosphor-icons/react";
import Link from "next/link";
import { imageClass } from "@/lib/imageClass";
import { useMemo, useState } from "react";
import type { FirmwareCard } from "@/lib/catalog";
import { FirmwareLinks } from "./FirmwareLinks";
import { InstallDialog, type InstallTarget } from "./InstallDialog";
import { PlayDialog } from "./PlayDialog";
import { Thumb } from "./Thumb";

type Sort = "stars" | "updated" | "az";

const STATUS_CLASS: Record<string, string> = {
  Released: "badge-ok",
  Beta: "badge-warn",
  "In development": "badge-danger",
  Archived: "badge-muted",
};

export function FirmwareBrowser({
  cards,
  showDevice = false,
  initialKind = "firmware",
  installDevice,
}: {
  cards: FirmwareCard[];
  showDevice?: boolean;
  initialKind?: "firmware" | "tool" | "all";
  /** Set on device pages with the browser installer: cards get an Install button. */
  installDevice?: { model: string; label: string };
}) {
  const [installing, setInstalling] = useState<InstallTarget | null>(null);
  const [playing, setPlaying] = useState<{ url: string; name: string } | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [kind, setKind] = useState<"firmware" | "tool" | "all">(
    cards.some((c) => c.kind === initialKind) ? initialKind : "all",
  );
  const [sort, setSort] = useState<Sort>("stars");

  const categories = useMemo(() => {
    const set = new Set(cards.filter((c) => kind === "all" || c.kind === kind).map((c) => c.category));
    return ["All", ...[...set].sort()];
  }, [cards, kind]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = cards.filter(
      (c) =>
        (kind === "all" || c.kind === kind) &&
        (category === "All" || c.category === category) &&
        (!q || c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q) || c.deviceLabel.toLowerCase().includes(q)),
    );
    return list.sort((a, b) => {
      if (sort === "az") return a.name.localeCompare(b.name);
      if (sort === "updated") return (b.pushedAt ? Date.parse(b.pushedAt) : 0) - (a.pushedAt ? Date.parse(a.pushedAt) : 0);
      return (b.stars ?? -1) - (a.stars ?? -1);
    });
  }, [cards, kind, category, query, sort]);

  const counts = {
    firmware: cards.filter((c) => c.kind === "firmware").length,
    tool: cards.filter((c) => c.kind === "tool").length,
  };

  return (
    <section aria-label="Firmware list">
      <div className="browser-bar">
        <div className="segmented" role="group" aria-label="Type">
          {(
            [
              ["firmware", `Firmware (${counts.firmware})`],
              ["tool", `Tools (${counts.tool})`],
              ["all", "All"],
            ] as const
          ).map(([k, label]) => (
            <button key={k} type="button" className={kind === k ? "on" : ""} aria-pressed={kind === k} onClick={() => { setKind(k); setCategory("All"); }}>
              {label}
            </button>
          ))}
        </div>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter by name or feature" aria-label="Filter list" />
        <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Sort">
          <option value="stars">Most starred</option>
          <option value="updated">Recently updated</option>
          <option value="az">A–Z</option>
        </select>
      </div>

      <div className="chips" role="group" aria-label="Category">
        {categories.map((c) => (
          <button key={c} type="button" className={`chip ${category === c ? "on" : ""}`} aria-pressed={category === c} onClick={() => setCategory(c)}>
            {c}
          </button>
        ))}
      </div>

      <p className="muted small" aria-live="polite">
        {shown.length} shown
      </p>

      {shown.length === 0 ? (
        <p className="muted">No firmware matches. Try another filter.</p>
      ) : (
        <ul className="mt-4 grid list-none grid-cols-2 gap-4 p-0 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {shown.map((c) => (
            <li key={c.id} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-colors focus-within:border-accent hover:border-accent">
              <Link href={`/${c.id}`} className="flex flex-1 flex-col text-fg no-underline">
                <span className="block aspect-square w-full overflow-hidden bg-[#0b0b0a]">
                  {c.image ? (
                    // eslint-disable-next-line @next/next/no-img-element -- hotlinked from the project's repository
                    <img
                      src={c.image}
                      alt={`${c.logo ? "Logo" : "Screenshot"} of ${c.name}`}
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
                <span className="flex flex-1 flex-col gap-1 p-4 pb-2">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="text-base font-semibold leading-tight">{c.name}</span>
                    {c.stars != null && (
                      <span className="flex shrink-0 items-center gap-1 text-sm text-fg-3" title="GitHub stars">
                        <Star size={14} aria-hidden="true" />
                        {c.stars}
                      </span>
                    )}
                  </span>
                  <span className="text-sm text-fg-3">
                    {c.category}
                    {showDevice && c.deviceLabel ? `, ${c.deviceLabel}` : ""}
                  </span>
                  <span className="line-clamp-3 text-sm text-fg-2">{c.description}</span>
                  <span className="mt-auto flex flex-wrap gap-1.5 pt-2 text-xs">
                    {c.installable && !installDevice && <span className="badge badge-accent">Installs in browser</span>}
                    {STATUS_CLASS[c.status] && <span className={`badge ${STATUS_CLASS[c.status]}`}>{c.status}</span>}
                    {c.paid && <span className="badge badge-muted">Paid</span>}
                    {c.external && <span className="badge badge-muted">External</span>}
                  </span>
                </span>
              </Link>
              {installDevice && c.install && (
                <div className="px-3">
                  <button
                    type="button"
                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border-accent bg-accent px-4 text-[15px] font-semibold text-on-accent hover:brightness-110 active:scale-[0.98]"
                    onClick={() => setInstalling({ id: c.id, name: c.name, pkg: c.install!, sourceHref: c.url })}
                    aria-label={`Install ${c.name} on your ${installDevice.label}`}
                  >
                    <DownloadSimple size={18} weight="bold" aria-hidden="true" />
                    Install
                  </button>
                </div>
              )}
              <div className="flex min-h-14 items-center gap-1 px-3 pb-3 [&_.fw-links]:flex-nowrap [&_.fw-links]:gap-0.5 [&_.link-icon]:h-10 [&_.link-icon]:min-w-10 [&_.link-icon]:rounded-lg [&_.link-icon]:px-1 [&_.link-icon_svg]:size-5">
                <FirmwareLinks
                  name={c.name}
                  set={{ links: c.links, notes: c.notes, feedback: c.feedback, player: c.player }}
                  onPlay={(url) => setPlaying({ url, name: c.name })}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
      {installDevice && <InstallDialog target={installing} device={installDevice} onClose={() => setInstalling(null)} />}
      <PlayDialog url={playing?.url ?? null} name={playing?.name ?? ""} onClose={() => setPlaying(null)} />
    </section>
  );
}
