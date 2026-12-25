"use client";

import { ArrowLeft, DownloadSimple, FileArrowUp, Keyboard } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import type { Package } from "@/lib/catalog";
import { parseControls, type SourcedSheet } from "@/lib/controls";
import { controlIds, layoutFor } from "@/lib/layouts";
import { readOwnPackage } from "@/lib/ownPackage";
import { EmulatorFrame } from "./EmulatorFrame";
import { Installer } from "./Installer";

const DEVICES = [
  ["m-vave/fm-1", "M-VAVE FM-1"],
  ["m-vave/smk-37", "M-VAVE SMK-37 Pro"],
] as const;

type Own = { bytes: Uint8Array; pkg?: Package; problem?: string };

/**
 * A visitor's own firmware file, and if they have one its controls.json: play it, then put it on the synth with our
 * installer. Nothing is uploaded. The player is gone while installing, so only the installer uses the computer's MIDI.
 */
export function OpenPlayer({
  bases,
  models,
}: {
  bases: Record<string, { base: string; full: string }>;
  models: Record<string, { model: string; label: string }>;
}) {
  const [device, setDevice] = useState<string>(DEVICES[0][0]);
  const [file, setFile] = useState<File | null>(null);
  const [sheet, setSheet] = useState<SourcedSheet | undefined>();
  const [notes, setNotes] = useState<string[]>([]);
  const [round, setRound] = useState(0);
  const [own, setOwn] = useState<Own | null>(null);
  const [installing, setInstalling] = useState(false);
  const [busy, setBusy] = useState(false);

  const take = async (files: FileList | File[]) => {
    if (busy) return;
    const said: string[] = [];
    let dev = device;
    for (const f of files) {
      if (/\.fwsc$/i.test(f.name)) {
        // read once: what is played is what is installed, even if the file is built again meanwhile
        const bytes = new Uint8Array(await f.arrayBuffer());
        const read = await readOwnPackage(f.name, bytes);
        if ("pkg" in read) {
          // the file says which synth it is for
          const model = read.pkg.product.split("_")[0];
          const hit = Object.keys(models).find((k) => models[k].model === model);
          if (hit) setDevice((dev = hit));
          setOwn(hit ? { bytes, pkg: read.pkg } : { bytes, problem: `${f.name} is for a ${model}, which cannot be installed from here.` });
        } else setOwn({ bytes, problem: read.problem });
        setInstalling(false);
        setFile(new File([bytes], f.name));
        setSheet(undefined);
        setRound((n) => n + 1); // a new file starts the player anew; key help alone does not
      }
    }
    for (const f of files) {
      if (/\.json$/i.test(f.name)) {
        try {
          const { sheet, problems } = parseControls(JSON.parse(await f.text()), dev, controlIds(layoutFor(dev)!));
          if (sheet) setSheet({ sheet, source: "", by: "maker" });
          said.push(...problems);
        } catch {
          said.push(`${f.name} is not valid JSON.`);
        }
      } else if (!/\.fwsc$/i.test(f.name)) said.push(`${f.name} is not a .fwsc or controls.json file.`);
    }
    setNotes(said);
  };

  const b = bases[device];
  const target = models[device];
  const name = file?.name.replace(/\.fwsc$/i, "") ?? "";
  const fits = own?.pkg?.product.split("_")[0] === target?.model;
  return (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        void take([...e.dataTransfer.files]);
      }}
    >
      <div className="build-chips mt-5" role="group" aria-label="Which synth is it for?">
        {DEVICES.map(([id, name]) => (
          <button
            key={id}
            type="button"
            aria-pressed={device === id}
            disabled={busy || installing}
            onClick={() => {
              setDevice(id);
              setSheet(undefined);
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <label className="button button-cta open-file">
          <FileArrowUp size={20} aria-hidden="true" />
          {file ? "Open another file" : "Open a .fwsc file"}
          <input type="file" accept=".fwsc" disabled={busy} onChange={(e) => e.target.files?.length && (void take([...e.target.files]), (e.target.value = ""))} />
        </label>
        {file && !installing && (
          <label className="button open-file">
            <Keyboard size={20} aria-hidden="true" />
            {sheet ? "Change controls.json" : "Add controls.json for key help"}
            <input type="file" accept=".json" onChange={(e) => e.target.files?.length && (void take([...e.target.files]), (e.target.value = ""))} />
          </label>
        )}
      </div>
      {notes.length > 0 && (
        <ul className="mt-3 mb-0 pl-5 text-fg-2" role="status">
          {notes.slice(0, 8).map((n, i) => (
            <li key={i}>{n}</li>
          ))}
        </ul>
      )}
      {installing && own?.pkg ? (
        <section aria-label={`Install ${name}`} className="mt-6 max-w-[760px]">
          <button type="button" className="button" disabled={busy} onClick={() => setInstalling(false)}>
            <ArrowLeft size={18} aria-hidden="true" /> Back to the player
          </button>
          <h2 className="mt-6 mb-0 text-2xl font-semibold tracking-tight">Good to know first</h2>
          <ul className="mt-3 mb-6 grid gap-2 pl-5 text-fg-2">
            <li>{name} replaces the firmware that is on your {target.label} now. Its songs and sounds can be lost.</li>
            <li>Use a USB data cable, straight into the computer. Many cables only charge.</li>
            <li>
              We checked that the file is whole, not that the firmware works. If you built it from scratch with the synthcoders skill, it
              has a rescue: if the screen stays dark, switch off, hold OCT-, switch on and install again. If it is a remix, look up the
              rescue in the original&apos;s README first.
            </li>
            <li>
              {device === "m-vave/fm-1" ? (
                <>
                  You can <Link href="/m-vave/fm-1#official">put M-VAVE&apos;s own firmware back</Link> the same way.
                </>
              ) : (
                <>
                  To be able to go back, make a full backup with <a href="https://github.com/jvitkauskas/m-flasher">M-Flasher</a> first.
                </>
              )}
            </li>
          </ul>
          <Installer key={round} pkg={own.pkg} bytes={own.bytes} firmwareName={name} device={target} onBusyChange={setBusy} />
        </section>
      ) : file && b ? (
        <div className="mt-5">
          <EmulatorFrame key={`${device}-${round}`} base={b.base} full={b.full} name={name} device={device} controls={sheet} file={file} />
          {own?.pkg && fits ? (
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-6">
              <p className="m-0 max-w-[46ch] text-lg">Does it play and sound the way you want? Then put it on your synth.</p>
              <button
                type="button"
                className="button button-cta"
                onClick={() => {
                  setInstalling(true);
                  window.scrollTo({ top: 0 });
                }}
              >
                <DownloadSimple size={20} aria-hidden="true" /> Install on your {target.label}
              </button>
            </div>
          ) : (
            own?.problem && <p className="note note-warn mt-6">{own.problem}</p>
          )}
        </div>
      ) : (
        <p className="mt-5 text-fg-2">
          No file yet? <Link href="/build">Build a firmware</Link> or <Link href="/play">play one from the catalog</Link>.
        </p>
      )}
    </div>
  );
}
