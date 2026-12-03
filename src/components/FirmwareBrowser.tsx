"use client";

import Link from "next/link";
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
        <ul className="card-grid">
          {shown.map((c) => (
            <li key={c.id} className="fw-item">
              <Link href={`/${c.id}`} className="fw-card">
                <Thumb name={c.name} category={c.category} src={c.image} display={c.display} height={118} />
                <span className="fw-name">{c.name}</span>
                <span className="fw-meta">
                  {c.category}
                  {showDevice && c.deviceLabel ? ` · ${c.deviceLabel}` : ""}
                </span>
                <span className="fw-desc">{c.description}</span>
                <span className="fw-foot">
                  {c.installable && !installDevice && <span className="badge badge-accent">Installs in browser</span>}
                  {c.stars != null && <span title="GitHub stars">★ {c.stars}</span>}
                  {STATUS_CLASS[c.status] && <span className={`badge ${STATUS_CLASS[c.status]}`}>{c.status}</span>}
                  {c.paid && <span className="badge badge-muted">Paid</span>}
                  {c.external && <span className="badge badge-muted">External</span>}
                </span>
              </Link>
              <div className="fw-actions">
                <FirmwareLinks
                  name={c.name}
                  set={{ links: c.links, notes: c.notes, feedback: c.feedback, player: c.player }}
                  onPlay={(url) => setPlaying({ url, name: c.name })}
                />
                {installDevice && c.install && (
                  <button
                    type="button"
                    className="button button-primary fw-install"
                    onClick={() => setInstalling({ id: c.id, name: c.name, pkg: c.install!, sourceHref: c.url })}
                    aria-label={`Install ${c.name} on your ${installDevice.label}`}
                  >
                    Install
                  </button>
                )}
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
