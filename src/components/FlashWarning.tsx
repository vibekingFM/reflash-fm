import { Lifebuoy, Warning } from "@phosphor-icons/react/dist/ssr";

/**
 * The owner's warning before flashing an FM-1, from the community guide on r/MVaveFM1 (docs/KONZEPT.md).
 * Shown above our installer and above the link to a maker's own installer.
 */
export function FlashWarning({ className = "" }: { className?: string }) {
  const list = "m-0 mt-1.5 grid list-disc gap-1 pl-[18px] marker:text-current/60";
  return (
    <div className={`note note-warn mb-3 grid gap-4 sm:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] sm:gap-x-8 ${className}`} role="note">
      <div>
        <strong className="flex items-center gap-2 text-[15px]">
          <Warning size={18} weight="bold" aria-hidden="true" className="shrink-0" />
          Before flashing or recovery
        </strong>
        <ul className={list}>
          <li>Make a full backup first.</li>
          <li>Install m-bootloader if you have not already.</li>
          <li>Use only FM-1-compatible firmware with its matching installer.</li>
          <li>Do not interrupt the update: keep the installer tab in the foreground, do not unplug the FM-1 or let the computer sleep.</li>
        </ul>
      </div>
      <div>
        <strong className="flex items-center gap-2 text-[15px]">
          <Lifebuoy size={18} weight="bold" aria-hidden="true" className="shrink-0" />
          If it will not boot
        </strong>
        <ul className={list}>
          <li>Hold PLAY while powering on for the m-bootloader recovery menu.</li>
          <li>Hold REC while powering on for Download Mode.</li>
          <li>
            Full guide and recovery options:{" "}
            <a href="https://www.reddit.com/r/MVaveFM1/comments/1xzt2xq/read_this_before_flashing_custom_firmware_or_if/" target="_blank" rel="noopener">
              Before you flash / if your FM-1 won&apos;t boot
            </a>
          </li>
        </ul>
      </div>
    </div>
  );
}
