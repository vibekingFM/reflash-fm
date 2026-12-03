"use client";

import { useState } from "react";
import type { Package } from "@/lib/catalog";
import { InstallDialog, type InstallTarget } from "./InstallDialog";

/** "Like it? Install it": opens the browser installer from the player page. */
export function PlayerInstall({
  id,
  name,
  pkg,
  sourceHref,
  device,
}: {
  id: string;
  name: string;
  pkg: Package;
  sourceHref: string;
  device: { model: string; label: string };
}) {
  const [target, setTarget] = useState<InstallTarget | null>(null);
  return (
    <>
      <button type="button" className="button button-primary" onClick={() => setTarget({ id, name, pkg, sourceHref })}>
        Install on your {device.label}
      </button>
      <InstallDialog target={target} device={device} onClose={() => setTarget(null)} />
    </>
  );
}
