"use client";

import { MagnifyingGlass, X } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { flushSync } from "react-dom";
import { useEffect, useMemo, useRef, useState } from "react";
import type { SearchEntry } from "@/app/api/search/route";
import { kindName } from "@/lib/categories";
import { imageClass } from "@/lib/imageClass";
import { useMyDevices } from "@/lib/myDevices";
import { QUERY_EVENT, searchScore } from "@/lib/search";
import { SafeImage } from "./SafeImage";

const MINE = 6;
const OTHERS = 4;
const deviceOf = (id: string) => id.split("/").slice(0, 2).join("/");

/**
 * The search in the header, on every page. Firmwares for the synth at hand come first (the page's own device, else
 * the visitor's synths), then a few for others. Enter shows all hits as a list. On a phone it opens under the header.
 */
export function HeaderSearch({ total, names }: { total: number; names: Record<string, string> }) {
  const [q, setQ] = useState("");
  const [list, setList] = useState<SearchEntry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState(false);
  const [active, setActive] = useState(-1);
  const loading = useRef(false);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const path = usePathname();
  const { devices } = useMyDevices();

  const onPage = path.split("/").slice(1, 3).join("/");
  const near = names[onPage] ? [onPage] : devices.filter((k) => names[k]);
  const nearKey = near.join();

  const load = () => {
    if (list || loading.current) return;
    loading.current = true;
    setFailed(false);
    fetch("/api/search")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: SearchEntry[]) => setList(data))
      .catch(() => setFailed(true))
      .finally(() => {
        loading.current = false;
      });
  };

  /** On a phone the field appears first. The focus follows at once: the next letter typed is for it, and iPhones open their keyboard only then. */
  const show = () => {
    flushSync(() => setPhone(true));
    input.current?.focus();
  };

  useEffect(() => {
    const slash = (e: KeyboardEvent) => {
      const at = e.target as HTMLElement | null;
      if (e.key !== "/" || e.ctrlKey || e.metaKey || at?.closest("input, textarea, select, [contenteditable]")) return;
      e.preventDefault();
      show();
    };
    window.addEventListener("keydown", slash);
    return () => window.removeEventListener("keydown", slash);
  }, []);

  const query = q.trim();
  const { mine, others, count } = useMemo(() => {
    if (query.length < 2 || !list) return { mine: [], others: [], count: 0 };
    const keys = nearKey ? nearKey.split(",") : [];
    const score = searchScore(query);
    const hits = list
      .map((e) => [score(e), e] as const)
      .filter(([s]) => s > 0)
      .sort((a, b) => b[0] - a[0] || (b[1].stars ?? 0) - (a[1].stars ?? 0))
      .map(([, e]) => e);
    const own = keys.length ? hits.filter((e) => keys.includes(deviceOf(e.id))) : hits;
    const rest = keys.length ? hits.filter((e) => !keys.includes(deviceOf(e.id))) : [];
    return { mine: own.slice(0, MINE), others: rest.slice(0, own.length ? OTHERS : MINE), count: own.length };
  }, [query, list, nearKey]);
  const options = [...mine, ...others];

  const close = () => {
    setOpen(false);
    setPhone(false);
    setActive(-1);
    input.current?.blur();
  };
  /** All hits as a list: on the device's own page, or across all synths when none is known. */
  const target = near[0] ? `/${near[0]}` : "/new";
  const showAll = () => {
    if (query.length < 2) return;
    close();
    if (path === target) window.dispatchEvent(new CustomEvent(QUERY_EVENT, { detail: query }));
    else router.push(`${target}?q=${encodeURIComponent(query)}`);
    setQ("");
  };

  const hit = (e: SearchEntry, i: number) => (
    <li key={e.id} id={`hit-${i}`} role="option" aria-selected={i === active}>
      <Link
        href={`/${e.id}`}
        tabIndex={-1}
        onClick={() => {
          close();
          setQ("");
        }}
        onMouseEnter={() => setActive(i)}
        className={`grid grid-cols-[44px_minmax(0,1fr)] items-center gap-3 rounded-xl px-2 py-1.5 text-fg no-underline ${i === active ? "bg-fill" : ""}`}
      >
        <span className="block size-11 overflow-hidden rounded-[10px] bg-[#0b0b0a]">
          {e.image && <SafeImage src={e.image} alt="" loading="lazy" referrerPolicy="no-referrer" className={`h-full w-full ${imageClass(e)}`} fallback={null} />}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[15px] leading-tight font-semibold">{e.name}</span>
          <span className="mt-0.5 block truncate text-[13px] text-fg-3">
            <span className="text-fg-2">{near.length === 1 && mine.includes(e) ? kindName(e.category) : e.deviceLabel}</span> · {e.description}
          </span>
        </span>
      </Link>
    </li>
  );
  const heading = "m-0 px-2 pt-2 pb-1 text-[13px] font-semibold text-fg-3";
  const dropdown = open && query.length >= 2;

  return (
    <>
      <button
        type="button"
        aria-label={phone ? "Close the search" : "Search"}
        aria-expanded={phone}
        onClick={() => {
          if (phone) return close();
          load();
          show();
        }}
        className="btn btn-icon btn-sm ml-auto md:hidden"
      >
        {phone ? <X size={19} aria-hidden="true" /> : <MagnifyingGlass size={19} aria-hidden="true" />}
      </button>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (active >= 0 && options[active]) {
            router.push(`/${options[active].id}`);
            close();
            setQ("");
          } else showAll();
        }}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
        className={`relative min-w-0 flex-1 max-md:absolute max-md:inset-x-0 max-md:top-full max-md:border-b max-md:border-line max-md:bg-bg max-md:px-4 max-md:py-3 md:max-w-[340px] ${phone ? "" : "max-md:hidden"}`}
      >
        <MagnifyingGlass size={17} aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-fg-3 max-md:left-8" />
        <input
          ref={input}
          type="search"
          role="combobox"
          aria-label="Search firmwares and tools"
          aria-expanded={dropdown}
          aria-controls="search-hits"
          aria-activedescendant={active >= 0 ? `hit-${active}` : undefined}
          autoComplete="off"
          value={q}
          placeholder={near.length === 1 ? `Search for your ${names[near[0]]}` : `Search ${total} firmwares and tools`}
          onFocus={() => {
            load();
            setOpen(true);
          }}
          onChange={(e) => {
            load();
            setQ(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") close();
            if ((e.key === "ArrowDown" || e.key === "ArrowUp") && options.length) {
              e.preventDefault();
              setActive((i) => (e.key === "ArrowDown" ? (i + 1) % options.length : (i <= 0 ? options.length : i) - 1));
            }
          }}
          className="h-9 w-full rounded-full py-0 pr-4 pl-10 text-[14px] transition-colors placeholder:text-fg-3 hover:bg-fill-2 max-md:h-12 max-md:pl-11 max-md:text-[16px]"
        />
        {dropdown && (
          <div className="search-menu absolute top-full right-0 z-50 mt-2 max-h-[70dvh] w-[min(460px,100%)] overflow-y-auto rounded-2xl bg-[var(--menu,var(--raised))] p-2 shadow-float md:w-[460px] max-md:left-0 max-md:mx-4 max-md:mt-0 max-md:w-auto">
            {!list && !failed && <p className="m-0 p-2 text-sm text-fg-3">Searching…</p>}
            {failed && <p className="m-0 p-2 text-sm text-fg-2">The search did not load. Check your connection and type again.</p>}
            {list && !options.length && <p className="m-0 p-2 text-sm text-fg-2">Nothing fits “{query}”. Try one word, such as drums, bass or piano.</p>}
            <ul id="search-hits" role="listbox" aria-label="Search results" className="m-0 list-none p-0">
              {mine.length > 0 && near.length > 0 && (
                <li role="presentation" className={heading}>
                  For {near.length === 1 ? names[near[0]] : "your synths"}
                </li>
              )}
              {mine.map((e, i) => hit(e, i))}
              {others.length > 0 && (
                <li role="presentation" className={`${heading} ${mine.length ? "mt-1 border-t border-line" : ""}`}>
                  For other synths
                </li>
              )}
              {others.map((e, i) => hit(e, mine.length + i))}
            </ul>
            {count > mine.length && (
              <button type="submit" onMouseEnter={() => setActive(-1)} className="mt-1 w-full rounded-xl bg-transparent px-2 py-2.5 text-left text-[15px] text-accent-ink hover:bg-fill">
                Show all {count}
              </button>
            )}
          </div>
        )}
      </form>
    </>
  );
}
