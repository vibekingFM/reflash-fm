import { Warning } from "@phosphor-icons/react/dist/ssr";

/**
 * The owner's warning before flashing an FM-1, from the community guide on r/MVaveFM1 (docs/KONZEPT.md).
 * Shown above our installer and above the link to a maker's own installer.
 */
export function FlashWarning({ className = "" }: { className?: string }) {
  return (
    <div className={`note note-warn mb-3 flex gap-2.5 ${className}`} role="note">
      <Warning size={20} weight="bold" aria-hidden="true" className="mt-0.5 shrink-0" />
      <div className="[&_p]:m-0 [&_p+p]:mt-2">
        <p>
          <strong>Before flashing or recovery:</strong> make a full backup first, install m-bootloader if you have not
          already, use only FM-1-compatible firmware with its matching installer, and do not interrupt the update. Keep
          the installer tab in the foreground; do not unplug the FM-1 or let the computer sleep.
        </p>
        <p>
          <strong>If it will not boot:</strong> try holding PLAY while powering on for the m-bootloader recovery menu,
          or REC for Download Mode.
        </p>
        <p>
          Full guide and recovery options:{" "}
          <a href="https://www.reddit.com/r/MVaveFM1/comments/1xzt2xq/read_this_before_flashing_custom_firmware_or_if/" target="_blank" rel="noopener">
            Before you flash / if your FM-1 won&apos;t boot
          </a>
        </p>
      </div>
    </div>
  );
}
