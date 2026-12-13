"use client";

import { CaretDown } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";

/**
 * Phones: the other playable firmwares of this device as one dropdown under Fullscreen (owner, 2026-12-13), in place
 * of the long list further down. Picking one opens its player.
 */
export function PlayAnother({ device, options }: { device: string; options: { href: string; name: string; category: string }[] }) {
  const router = useRouter();
  if (!options.length) return null;
  return (
    <label className="play-another">
      <span className="sr-only">Play another {device} firmware</span>
      <select
        defaultValue=""
        onChange={(e) => e.target.value && router.push(e.target.value)}
      >
        <option value="" disabled>
          Play another {device} firmware
        </option>
        {options.map((o) => (
          <option key={o.href} value={o.href}>
            {o.name} · {o.category}
          </option>
        ))}
      </select>
      <CaretDown size={16} aria-hidden="true" />
    </label>
  );
}
