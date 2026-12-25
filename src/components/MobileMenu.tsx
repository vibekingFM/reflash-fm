"use client";

import { List, X } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV } from "@/lib/nav";
import { ThemeToggle } from "./ThemeToggle";

/**
 * The main menu on phones, where the header has no room for the links (owner's review 2026-12-07: without it,
 * visitors from Reddit and Discord on a phone could not reach Guides, Play or the device list).
 */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  return (
    <div className="mobile-menu">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen(!open)}
        className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full! border-line! p-0! text-fg-2 hover:text-fg"
      >
        {open ? <X size={20} aria-hidden="true" /> : <List size={20} aria-hidden="true" />}
      </button>
      {open && (
        <nav id="mobile-nav" aria-label="Main" className="mobile-nav">
          {NAV.map(([href, label]) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined} onClick={() => setOpen(false)}>
              {label}
            </Link>
          ))}
          <ThemeToggle row />
          <Link href="/submit" className="button" onClick={() => setOpen(false)}>
            Submit firmware
          </Link>
        </nav>
      )}
    </div>
  );
}
