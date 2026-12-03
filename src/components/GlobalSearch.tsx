"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { FirmwareCard } from "@/lib/catalog";

export function GlobalSearch({ cards, placeholder }: { cards: FirmwareCard[]; placeholder: string }) {
  const [q, setQ] = useState("");
  const hits = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (s.length < 2) return [];
    return cards
      .filter((c) => `${c.name} ${c.description} ${c.deviceLabel} ${c.category}`.toLowerCase().includes(s))
      .sort((a, b) => Number(b.name.toLowerCase().includes(s)) - Number(a.name.toLowerCase().includes(s)) || (b.stars ?? 0) - (a.stars ?? 0))
      .slice(0, 12);
  }, [q, cards]);

  return (
    <div className="search-row">
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} aria-label="Search firmware" />
      {q.trim().length >= 2 && (
        <ul className="row-list" aria-live="polite" style={{ marginTop: 8 }}>
          {hits.length === 0 && <li className="muted small" style={{ padding: "10px 0" }}>Nothing found. Try a device name such as FM-1 or Digitakt.</li>}
          {hits.map((c) => (
            <li key={c.id}>
              <Link href={`/${c.id}`}>
                <span className="fw-name">{c.name}</span>
                <span className="small muted">{c.category}</span>
                <span className="fw-meta">{c.deviceLabel}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
