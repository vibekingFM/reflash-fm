"use client";

import { ArrowSquareOut, X } from "@phosphor-icons/react";
import { useEffect, useRef } from "react";

/** The developer's own browser demo or emulator, embedded in a dialog. */
export function PlayDialog({ url, name, onClose }: { url: string | null; name: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (url && !d.open) d.showModal();
    if (!url && d.open) d.close();
  }, [url]);

  return (
    <dialog
      ref={ref}
      className="play-dialog"
      aria-label={`Play ${name} in your browser`}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      {url && (
        <>
          <div className="play-head">
            <strong>Play {name}</strong>
            <span className="small muted">the developer&apos;s own browser demo, from {new URL(url).host}</span>
            <a className="btn btn-sm ml-auto" href={url} target="_blank" rel="noopener">
              Open in new tab
              <ArrowSquareOut size={15} aria-hidden="true" />
            </a>
            <button type="button" className="btn btn-sm btn-icon" onClick={onClose} aria-label="Close" title="Close">
              <X size={15} weight="bold" aria-hidden="true" />
            </button>
          </div>
          <iframe
            src={url}
            title={`${name}: browser demo`}
            allow="midi; autoplay; fullscreen; clipboard-write; gamepad"
            referrerPolicy="no-referrer"
          />
        </>
      )}
    </dialog>
  );
}
