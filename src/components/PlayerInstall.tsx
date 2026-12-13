"use client";

import { ArrowSquareOut, DownloadSimple } from "@phosphor-icons/react";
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
  installPage,
  installHere,
}: {
  id: string;
  name: string;
  pkg: Package;
  sourceHref: string;
  device: { model: string; label: string };
  /** The maker's own installer: Install goes there (owner's decision, "Maker zuerst"). */
  installPage?: string | null;
  installHere?: boolean;
}) {
  const [target, setTarget] = useState<InstallTarget | null>(null);
  if (installPage)
    return (
      <a className="button player-install" href={installPage} target="_blank" rel="noopener">
        <DownloadSimple size={20} weight="bold" aria-hidden="true" />
        Install on your {device.label}
        <ArrowSquareOut size={16} aria-hidden="true" />
      </a>
    );
  if (!installHere) return null;
  return (
    <>
      <button type="button" className="button player-install" onClick={() => setTarget({ id, name, pkg, sourceHref })}>
        <DownloadSimple size={20} weight="bold" aria-hidden="true" />
        Install on your {device.label}
      </button>
      <InstallDialog target={target} device={device} onClose={() => setTarget(null)} />
    </>
  );
}
