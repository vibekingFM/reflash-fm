"use client";

import { useState, useSyncExternalStore } from "react";
import { makePrompt } from "@/lib/makePrompt";
import { useMyDevices } from "@/lib/myDevices";
import { useOrigin } from "@/lib/useOrigin";
import { Choose } from "./Choose";
import { CopyButton } from "./CopyButton";

export type MakeSynth = { key: string; label: string };
/** A firmware on GitHub that can be changed. */
export type MakeBase = { id: string; name: string; repo: string };

const IDEAS = ["A drum machine on the white keys", "Dreamy pads that play by themselves", "A looper that sounds like old tape", "A game that makes music"];
const NEW = "new";
const none = () => () => {};

/**
 * Three small questions (which synth, new or changed, what idea), and the text for the visitor's AI grows beside them.
 * Links can fill in the first two: /build?synth=m-vave/fm-1 or /build?from=m-vave/fm-1/sloop.
 */
export function MakeForm({ synths, bases, siteUrl }: { synths: MakeSynth[]; bases: MakeBase[]; siteUrl: string }) {
  const url = new URLSearchParams(useSyncExternalStore(none, () => location.search, () => ""));
  const { devices } = useMyDevices();
  const origin = useOrigin(siteUrl);
  const [synthPick, setSynth] = useState<string>();
  const [basePick, setBase] = useState<string>();
  const [idea, setIdea] = useState("");

  const asked = bases.find((b) => b.id === url.get("from"));
  const known = (key: string | null | undefined) => synths.find((s) => s.key === key);
  const synth = known(synthPick) ?? known(asked?.id.split("/").slice(0, 2).join("/")) ?? known(url.get("synth")) ?? devices.map(known).find(Boolean) ?? synths[0];
  const fits = bases.filter((b) => b.id.startsWith(`${synth.key}/`));
  const base = fits.find((b) => b.id === (basePick ?? asked?.id));
  const text = makePrompt({ synth: synth.label, idea, repo: base?.repo }, origin);

  const label = "mb-2 block text-[15px] font-semibold";
  return (
    <section aria-label="Your firmware" className="mt-10 grid gap-4 max-sm:mt-7 lg:grid-cols-2">
      <div className="tile grid content-start gap-6 p-8 max-sm:p-5">
        <div className="grid gap-x-4 gap-y-6 sm:grid-cols-2">
          <div className="min-w-0">
            <span className={label}>Your synth</span>
            <Choose
              label="Your synth"
              value={synth.key}
              onChange={(key) => {
                setSynth(key);
                setBase(NEW);
              }}
              groups={[{ items: synths.map((s) => ({ value: s.key, label: s.label })) }]}
              align="start"
              className="field flex items-center gap-3 pr-4 text-left"
            />
          </div>
          <div className="min-w-0">
            <span className={label}>Start from</span>
            <Choose
              label="Start from"
              value={base?.id ?? NEW}
              onChange={setBase}
              groups={[{ items: [{ value: NEW, label: "Something new" }] }, ...(fits.length ? [{ label: "Change an existing one", items: fits.map((b) => ({ value: b.id, label: b.name })) }] : [])]}
              align="start"
              className="field flex items-center gap-3 pr-4 text-left"
            />
          </div>
        </div>
        <label className="block">
          <span className={label}>{base ? `What should be different in ${base.name}?` : "What should it do?"}</span>
          <textarea
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            rows={4}
            placeholder={base ? "For example: more drums, bigger letters, a softer sound" : "One sentence is enough. Leave it empty and the AI helps you find an idea."}
            className="field block h-auto resize-y px-4 py-3.5 leading-normal font-normal"
          />
        </label>
        {!base && (
          <div className="-mt-3 flex flex-wrap gap-2 max-sm:-mx-5 max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:px-5 max-sm:[scrollbar-width:none]" role="group" aria-label="Ideas">
            {IDEAS.map((i) => (
              <button key={i} type="button" aria-pressed={idea === i} onClick={() => setIdea(idea === i ? "" : i)} className="btn btn-sm shrink-0 font-medium">
                {i}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="tile flex min-w-0 flex-col p-8 max-sm:p-5">
        <p className="m-0 mb-2 text-[15px] font-semibold">Your text for the AI</p>
        <pre className="m-0 max-h-[290px] min-h-[190px] flex-1 overflow-y-auto rounded-2xl p-5 font-mono text-[13px] leading-relaxed break-words whitespace-pre-wrap text-fg-2">{text}</pre>
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4">
          <CopyButton text={text} className="max-sm:w-full" />
          <p className="m-0 min-w-0 flex-1 basis-[220px] text-[14px] leading-snug text-fg-3">
            Paste it into <a href="https://claude.com/claude-code" rel="noopener">Claude Code</a>, <a href="https://openai.com/codex/" rel="noopener">Codex</a> or another AI that writes code.
          </p>
        </div>
      </div>
    </section>
  );
}
