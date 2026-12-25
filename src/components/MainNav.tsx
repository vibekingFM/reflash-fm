"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV } from "@/lib/nav";

/** The header's links on a wide screen; the one for the current part of the site is marked. */
export function MainNav() {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="desktop-nav">
      {NAV.map(([href, label]) => (
        <Link key={href} href={href} aria-current={path === href ? "page" : path.startsWith(`${href}/`) ? "true" : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
