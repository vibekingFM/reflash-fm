"use client";

import { ArrowSquareOut, DownloadSimple } from "@phosphor-icons/react";
import { useState } from "react";
import type { Package } from "@/lib/catalog";
import { InstallDialog, type InstallTarget } from "./InstallDialog";

/** The main button of a firmware's page: opens the browser installer, or goes to the maker's own. */
export function PlayerInstall({
  id,
  name,
  pkg,
  sourceHref,
  device,
  installPage,
  installHere,
  className = "",
}: {
  id: string;
  name: string;
  /** Ours to install; without it the maker's installer is the only way. */
  pkg?: Package | null;
  sourceHref: string;
  device: { model: string; label: string };
  /** The maker's own installer: Install goes there (owner's decision, "Maker zuerst"). */
  installPage?: string | null;
  installHere?: boolean;
  className?: string;
}) {
  const [target, setTarget] = useState<InstallTarget | null>(null);
  if (installPage)
    return (
      <a className={`btn btn-main btn-lg ${className}`} href={installPage} target="_blank" rel="noopener" title="Opens the maker's own installer">
        <DownloadSimple size={20} weight="bold" aria-hidden="true" />
        Install on your {device.label}
        <ArrowSquareOut size={16} aria-hidden="true" />
      </a>
    );
  if (!installHere || !pkg) return null;
  return (
    <>
      <button type="button" className={`btn btn-main btn-lg ${className}`} onClick={() => setTarget({ id, name, pkg, sourceHref })}>
        <DownloadSimple size={20} weight="bold" aria-hidden="true" />
        Install on your {device.label}
      </button>
      <InstallDialog target={target} device={device} onClose={() => setTarget(null)} />
    </>
  );
}
