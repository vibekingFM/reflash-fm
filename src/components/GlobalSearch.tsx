"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import type { SearchEntry } from "@/app/api/search/route";

/**
 * Search over every firmware and tool. The list (about 640 entries) loads from /api/search on the first focus or
 * keystroke, so pages that show the box (the start page, and the 404 page that Next.js puts into every page's data)
 * stay small.
 */
export function GlobalSearch({ placeholder }: { placeholder: string }) {
  const [q, setQ] = useState("");
  const [list, setList] = useState<SearchEntry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const loading = useRef(false);

  const load = () => {
    if (list || loading.current) return;
    loading.current = true;
    fetch("/api/search")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: SearchEntry[]) => setList(data))
      .catch(() => setFailed(true))
      .finally(() => {
        loading.current = false;
      });
  };

  const hits = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (s.length < 2 || !list) return [];
    return list
      .filter((c) => `${c.name} ${c.description} ${c.deviceLabel} ${c.category}`.toLowerCase().includes(s))
      .sort((a, b) => Number(b.name.toLowerCase().includes(s)) - Number(a.name.toLowerCase().includes(s)) || (b.stars ?? 0) - (a.stars ?? 0))
      .slice(0, 12);
  }, [q, list]);

  const searching = q.trim().length >= 2;
  return (
    <div className="search-row">
      <input
        type="search"
        value={q}
        onFocus={load}
        onChange={(e) => {
          load();
          setQ(e.target.value);
        }}
        placeholder={placeholder}
        aria-label="Search firmware"
      />
      {searching && (
        <ul className="row-list" aria-live="polite" style={{ marginTop: 8 }}>
          {!list && !failed && <li className="muted small" style={{ padding: "10px 0" }}>Searching…</li>}
          {failed && <li className="muted small" style={{ padding: "10px 0" }}>The search did not load. Try again, or browse the <Link href="/devices">device list</Link>.</li>}
          {list && hits.length === 0 && <li className="muted small" style={{ padding: "10px 0" }}>Nothing found. Try a device name such as FM-1 or Digitakt.</li>}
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
