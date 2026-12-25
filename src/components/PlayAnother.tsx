"use client";

import { useRouter } from "next/navigation";
import { startTransition } from "react";
import { openSound } from "@/lib/player";
import { Choose } from "./Choose";

/**
 * The other playable firmwares of this device as one dropdown in the bar under the synth (owner, 2026-12-13), in place of
 * a long list further down. Picking one opens its player.
 */
export function PlayAnother({ device, options }: { device: string; options: { href: string; name: string; category: string }[] }) {
  const router = useRouter();
  if (!options.length) return null;
  const label = `Play another ${device} firmware`;
  return (
    <Choose
      label={label}
      placeholder={label}
      value={null}
      onChange={(href) => {
        openSound();
        startTransition(() => router.push(href));
      }}
      groups={[{ items: options.map((o) => ({ value: o.href, label: o.name, note: o.category })) }]}
      className="btn emulator-another"
    />
  );
}
