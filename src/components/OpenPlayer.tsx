"use client";

import { FileArrowUp, Keyboard } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { parseControls, type SourcedSheet } from "@/lib/controls";
import { controlIds, layoutFor } from "@/lib/layouts";
import { EmulatorFrame } from "./EmulatorFrame";

const DEVICES = [
  ["m-vave/fm-1", "M-VAVE FM-1"],
  ["m-vave/smk-37", "M-VAVE SMK-37 Pro"],
] as const;

/** A visitor's own firmware file, and if they have one its controls.json, in the player. Nothing is uploaded. */
export function OpenPlayer({ bases }: { bases: Record<string, { base: string; full: string }> }) {
  const [device, setDevice] = useState<string>(DEVICES[0][0]);
  const [file, setFile] = useState<File | null>(null);
  const [sheet, setSheet] = useState<SourcedSheet | undefined>();
  const [notes, setNotes] = useState<string[]>([]);
  const [round, setRound] = useState(0);

  const take = async (files: FileList | File[]) => {
    const said: string[] = [];
    for (const f of files) {
      if (/\.fwsc$/i.test(f.name)) {
        setFile(f);
        setSheet(undefined);
        setRound((n) => n + 1); // a new file starts the player anew; key help alone does not
      }
    }
    for (const f of files) {
      if (/\.json$/i.test(f.name)) {
        try {
          const { sheet, problems } = parseControls(JSON.parse(await f.text()), device, controlIds(layoutFor(device)!));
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
          <input type="file" accept=".fwsc" onChange={(e) => e.target.files?.length && (void take([...e.target.files]), (e.target.value = ""))} />
        </label>
        {file && (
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
      {file && b ? (
        <div className="mt-5">
          <EmulatorFrame key={`${device}-${round}`} base={b.base} full={b.full} name={file.name.replace(/\.fwsc$/i, "")} device={device} controls={sheet} file={file} />
        </div>
      ) : (
        <p className="mt-5 text-fg-2">
          No file yet? <Link href="/build">Build a firmware</Link> or <Link href="/play">play one from the catalog</Link>.
        </p>
      )}
    </div>
  );
}
