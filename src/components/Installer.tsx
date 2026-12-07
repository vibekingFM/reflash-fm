"use client";

import { Warning } from "@phosphor-icons/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Package } from "@/lib/catalog";
import {
  type Found,
  type Step,
  UpdateError,
  findDevice,
  install,
  midiAccess,
  midiPorts,
  packageIdentity,
  sha256Hex,
} from "@/lib/fm1-update";

type Phase = "idle" | "connecting" | "ready" | "installing" | "done" | "error";

const STEPS = [
  "Download and check the package",
  "The device checks the package (nothing written yet)",
  "Switch to update mode",
  "Write the firmware",
  "Restart and confirm",
] as const;

const noSubscribe = () => () => {};

// Shared by every installer on the page: MIDI permission and the checklist are asked once,
// so installing a second firmware from the overview takes two clicks.
let sharedAccess: MIDIAccess | null = null;
let checklistConfirmed = false;

function stepIndex(s: Step | null, downloading: boolean) {
  if (downloading || !s) return 0;
  if (s.phase === "start" || s.phase === "check") return 1;
  if (s.phase === "loader") return 2;
  if (s.phase === "write") return 3;
  return 4;
}

export function Installer({
  pkg,
  pkgPath,
  firmwareName,
  device,
  sourceHref,
  title,
  autoConnect = false,
  onBusyChange,
}: {
  pkg: Package;
  pkgPath: string;
  firmwareName: string;
  device: { model: string; label: string };
  sourceHref?: string;
  /** Heading of the panel; defaults to "Install on your <device>". */
  title?: string;
  /** Look for the device right away when the checklist was already confirmed on this page. */
  autoConnect?: boolean;
  /** Told when the installer starts or stops talking to the device (to lock a dialog). */
  onBusyChange?: (busy: boolean) => void;
}) {
  // null while rendering on the server, then whether this browser can do Web MIDI.
  const supported = useSyncExternalStore(
    noSubscribe,
    () => "requestMIDIAccess" in navigator && window.isSecureContext,
    () => null,
  );
  const [checks, setChecks] = useState({ backup: checklistConfirmed, cable: checklistConfirmed, power: checklistConfirmed });
  const [phase, setPhase] = useState<Phase>("idle");
  const [found, setFound] = useState<{ text: string; model: string; updateMode: boolean; port: string } | null>(null);
  const [ports, setPorts] = useState<string[]>([]);
  const [step, setStep] = useState<Step | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<{ message: string; written: boolean } | null>(null);
  const [result, setResult] = useState("");
  const dev = useRef<Found | null>(null);

  // Warn before leaving the page while the device is being written.
  useEffect(() => {
    if (phase !== "installing") return;
    const stop = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", stop);
    return () => window.removeEventListener("beforeunload", stop);
  }, [phase]);

  const busy = phase === "installing" || phase === "connecting";
  useEffect(() => {
    onBusyChange?.(busy);
  }, [busy, onBusyChange]);

  // Close the MIDI link when the panel goes away (e.g. the dialog is closed).
  useEffect(() => () => dev.current?.link.close(), []);

  // Second install on the same page: skip straight to finding the device.
  useEffect(() => {
    if (autoConnect && checklistConfirmed && "requestMIDIAccess" in navigator) void Promise.resolve().then(() => connect());
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the panel opens
  }, []);

  const allChecked = checks.backup && checks.cable && checks.power;
  const expectedModel = pkg.product.split("_")[0];

  async function connect(portName?: string) {
    setPhase("connecting");
    setError(null);
    setFound(null);
    dev.current?.link.close();
    dev.current = null;
    try {
      sharedAccess ??= await midiAccess();
      const hit = await findDevice(sharedAccess, undefined, portName);
      setPorts(midiPorts(sharedAccess));
      if (!hit) {
        setPhase("error");
        setError({
          message: `No ${device.label} answered. Check that it is switched on, connected with a USB data cable, and that no other app or browser tab (editor, DAW) is using it. You can also pick its MIDI port below.`,
          written: false,
        });
        return;
      }
      dev.current = hit;
      checklistConfirmed = true;
      setFound({ text: hit.id.text, model: hit.id.model, updateMode: hit.id.updateMode, port: hit.port });
      if (hit.id.model !== expectedModel || expectedModel !== device.model) {
        setPhase("error");
        setError({
          message: `This device reports itself as ${hit.id.model}, but this package is for the ${device.label} (${expectedModel}). Nothing was written.`,
          written: false,
        });
        return;
      }
      setPhase("ready");
    } catch (e) {
      setPhase("error");
      setError({
        message:
          e instanceof DOMException && e.name === "SecurityError"
            ? "MIDI access was not allowed. Allow MIDI (with SysEx) for this site in the browser's address bar and try again."
            : e instanceof Error
              ? e.message
              : String(e),
        written: false,
      });
    }
  }

  async function run() {
    if (!sharedAccess || !dev.current) return;
    setPhase("installing");
    setError(null);
    setStep(null);
    setDownloading(true);
    try {
      const res = await fetch(pkgPath);
      if (!res.ok) throw new Error("The package could not be downloaded. Nothing was written.");
      const raw = new Uint8Array(await res.arrayBuffer());
      const hash = await sha256Hex(raw);
      if (raw.length !== pkg.size || hash !== pkg.sha256 || packageIdentity(raw) !== pkg.product) {
        throw new Error(
          "The package is not the one we checked (its checksum differs). It may have been replaced at its source. Nothing was written.",
        );
      }
      setDownloading(false);
      const text = await install(sharedAccess, dev.current, raw, setStep);
      dev.current = null;
      setResult(text);
      setPhase("done");
    } catch (e) {
      setDownloading(false);
      dev.current = null;
      setPhase("error");
      setError({ message: e instanceof Error ? e.message : String(e), written: e instanceof UpdateError && e.written });
    }
  }

  if (supported === false) {
    return (
      <div className="installer panel">
        <h2 className="installer-title">Install on your {device.label}</h2>
        <p className="small">
          Installing from the browser needs Web MIDI: use <strong>Chrome or Edge on a computer</strong>. Or download the
          package and use the developer&apos;s own installer.
        </p>
        <a className="button" href={pkgPath} download={pkg.file}>
          Download {pkg.file}
        </a>
      </div>
    );
  }

  const current = stepIndex(step, downloading);
  const percent = step?.phase === "write" ? step.percent : null;

  return (
    <div className="installer panel">
      <h2 className="installer-title">{title ?? `Install on your ${device.label}`}</h2>
      <p className="small muted" style={{ marginBottom: 10 }}>
        {pkg.file} · version {pkg.version} · {(pkg.size / 1024).toFixed(0)} KB ·{" "}
        {pkg.source === "official" ? "from M-VAVE" : pkg.source === "release" ? "from the latest GitHub release" : "from the project's repository"}
        <br />
        <span className="mono" title={pkg.sha256}>
          SHA-256 {pkg.sha256.slice(0, 16)}…
        </span>
      </p>

      {phase === "done" ? (
        <div className="note note-ok">
          Done. Your {device.label} now runs <strong>{result}</strong>. You can unplug it.
        </div>
      ) : phase === "installing" ? (
        <>
          <ol className="steps">
            {STEPS.map((label, i) => (
              <li key={label} className={i < current ? "done" : i === current ? "now" : ""}>
                {label}
                {i === 1 && step?.phase === "check" && i === current ? ` (${step.requests})` : ""}
              </li>
            ))}
          </ol>
          {percent !== null && (
            <div className="progress" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
              <span style={{ width: `${percent}%` }} />
            </div>
          )}
          <p className="note note-warn" style={{ marginTop: 10 }}>
            Do not unplug the {device.label}, switch it off or close this tab until it says done.
          </p>
        </>
      ) : (
        <>
          {device.model === "FM-1" && (
            // The owner's warning, from the community guide on r/MVaveFM1 (docs/KONZEPT.md).
            <div className="note note-warn mb-3 flex gap-2.5" role="note">
              <Warning size={20} weight="bold" aria-hidden="true" className="mt-0.5 shrink-0" />
              <div className="[&_p]:m-0 [&_p+p]:mt-2">
                <p>
                  <strong>Before flashing or recovery:</strong> make a full backup first, install m-bootloader if you have not
                  already, use only FM-1-compatible firmware with its matching installer, and do not interrupt the update. Keep
                  the installer tab in the foreground; do not unplug the FM-1 or let the computer sleep.
                </p>
                <p>
                  <strong>If it will not boot:</strong> try holding PLAY while powering on for the m-bootloader recovery menu,
                  or REC for Download Mode. If unsure, stop: do not erase or write flash addresses, and post your firmware
                  version, installer or tool, OS, cable and the full error message.
                </p>
                <p>
                  Full guide and recovery options:{" "}
                  <a href="https://www.reddit.com/r/MVaveFM1/comments/1xzt2xq/read_this_before_flashing_custom_firmware_or_if/" target="_blank" rel="noopener">
                    Before you flash / if your FM-1 won&apos;t boot
                  </a>
                </p>
              </div>
            </div>
          )}
          <fieldset className="checklist" disabled={phase === "connecting"}>
            <legend className="small muted">Before you start</legend>
            <label>
              <input type="checkbox" checked={checks.backup} onChange={(e) => setChecks({ ...checks, backup: e.target.checked })} />
              I backed up my projects, sounds and samples. Firmwares do not share project formats.
            </label>
            <label>
              <input type="checkbox" checked={checks.cable} onChange={(e) => setChecks({ ...checks, cable: e.target.checked })} />
              My {device.label} is connected with a USB data cable, and no other app or tab uses its MIDI port.
            </label>
            <label>
              <input type="checkbox" checked={checks.power} onChange={(e) => setChecks({ ...checks, power: e.target.checked })} />
              It stays powered and connected for the next minutes.
            </label>
          </fieldset>

          {found && phase !== "error" && (
            <p className="small" style={{ margin: "10px 0" }}>
              Found on <span className="mono">{found.port}</span>:{" "}
              {found.updateMode ? (
                <strong>update mode (an earlier install did not finish)</strong>
              ) : (
                <>
                  running <strong className="mono">{found.text}</strong>
                </>
              )}
              . After the install: <strong className="mono">{pkg.product}</strong>
              {found.text === pkg.product ? " (already installed; installing again is fine)" : ""}.
            </p>
          )}

          <div className="actions" style={{ marginTop: 10 }}>
            {phase === "ready" ? (
              <button className="button button-primary" onClick={run} disabled={!allChecked}>
                {found?.updateMode ? `Finish the install with ${firmwareName}` : `Install ${firmwareName}`}
              </button>
            ) : (
              <button className="button button-primary" onClick={() => connect()} disabled={!allChecked || phase === "connecting"}>
                {phase === "connecting" ? "Looking for the device…" : error?.written ? "Finish the install" : `Connect ${device.label}`}
              </button>
            )}
            <a className="button" href={pkgPath} download={pkg.file}>
              Download .fwsc
            </a>
          </div>
          {!allChecked && <p className="small muted" style={{ marginTop: 6 }}>Tick all three boxes to continue.</p>}
        </>
      )}

      {error && (
        <div className={`note ${error.written ? "note-danger" : "note-warn"}`} style={{ marginTop: 10 }}>
          <p style={{ margin: 0 }}>{error.message}</p>
          {error.written && (
            <p style={{ margin: "6px 0 0" }}>
              The {device.label} stays in update mode until a write finishes: reconnect it and press &quot;Finish the
              install&quot;. If it does not show up at all, the free{" "}
              <a href="https://github.com/jvitkauskas/m-flasher" rel="noopener">
                M-Flasher
              </a>{" "}
              reaches it through the chip&apos;s download mode.
            </p>
          )}
          {ports.length > 0 && phase === "error" && !found && (
            <p className="small" style={{ margin: "6px 0 0" }}>
              MIDI ports:{" "}
              {ports.map((p) => (
                <button key={p} className="chip" onClick={() => connect(p)} disabled={!allChecked} style={{ marginRight: 6 }}>
                  Try {p}
                </button>
              ))}
            </p>
          )}
        </div>
      )}

      <p className="small muted" style={{ marginTop: 10, marginBottom: 0 }}>
        Uses the {device.label}&apos;s own update over USB MIDI (Chrome or Edge). The firmware on the device must support it:
        M-VAVE&apos;s firmware and most community firmwares do.
        {sourceHref && (
          <>
            {" "}
            Problems with this firmware? Ask its{" "}
            <a href={sourceHref} rel="noopener">
              developer
            </a>
            .
          </>
        )}
      </p>
    </div>
  );
}
