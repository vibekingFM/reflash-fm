"use client";

import { X } from "@phosphor-icons/react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Package } from "@/lib/catalog";
import { Installer } from "./Installer";

export type InstallTarget = {
  id: string;
  name: string;
  pkg: Package;
  sourceHref?: string;
};

/** The browser installer in a modal, opened from a firmware card. Locked while it writes. */
export function InstallDialog({
  target,
  device,
  onClose,
}: {
  target: InstallTarget | null;
  device: { model: string; label: string };
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const onBusyChange = useCallback((b: boolean) => setBusy(b), []);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (target && !d.open) d.showModal();
    if (!target && d.open) d.close();
  }, [target]);

  return (
    <dialog
      ref={ref}
      className="install-dialog"
      aria-label={target ? `Install ${target.name}` : "Install firmware"}
      onCancel={(e) => {
        e.preventDefault(); // Escape: close only when nothing is running
        if (!busy) onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current && !busy) onClose(); // click on the backdrop
      }}
    >
      {target && (
        <>
          <button type="button" className="btn btn-sm btn-icon dialog-close" onClick={onClose} disabled={busy} aria-label="Close">
            <X size={15} weight="bold" aria-hidden="true" />
          </button>
          <Installer
            key={target.id}
            pkg={target.pkg}
            pkgPath={`/api/package/${target.id}`}
            firmwareName={target.name}
            device={device}
            sourceHref={target.sourceHref}
            title={`Install ${target.name} on your ${device.label}`}
            autoConnect
            onBusyChange={onBusyChange}
          />
          <p className="small muted dialog-more">
            <a href={`/${target.id}`}>Details, screenshots and facts about {target.name}</a>
          </p>
        </>
      )}
    </dialog>
  );
}
