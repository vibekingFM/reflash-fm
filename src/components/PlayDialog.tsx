"use client";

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
            <a className="button" href={url} target="_blank" rel="noopener" style={{ marginLeft: "auto" }}>
              Open in new tab ↗
            </a>
            <button type="button" className="button" onClick={onClose}>
              Close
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
