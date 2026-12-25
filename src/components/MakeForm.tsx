"use client";

import { CaretDown } from "@phosphor-icons/react";
import { useState, useSyncExternalStore } from "react";
import { makePrompt } from "@/lib/makePrompt";
import { useMyDevices } from "@/lib/myDevices";
import { useOrigin } from "@/lib/useOrigin";
import { CopyButton } from "./CopyButton";

export type MakeSynth = { key: string; label: string };
/** A firmware on GitHub that can be changed. */
export type MakeBase = { id: string; name: string; repo: string };

const IDEAS = ["A drum machine on the white keys", "Dreamy pads that play by themselves", "A looper that sounds like old tape", "A game that makes music"];
const NEW = "";
const none = () => () => {};
const field = "h-12 w-full appearance-none rounded-[10px]! border-line-strong! bg-raised! py-0! pr-10! pl-4! text-[16px]!";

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

  const label = "mb-1.5 block text-[15px] font-semibold";
  const caret = <CaretDown size={15} weight="bold" aria-hidden="true" className="pointer-events-none absolute right-4 bottom-4" />;
  return (
    <section aria-label="Your firmware" className="relative z-10 -mt-12 grid overflow-hidden rounded-2xl bg-raised shadow-lift max-sm:-mt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="grid content-start gap-5 p-7 max-sm:p-4.5">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="relative block">
            <span className={label}>Your synth</span>
            <select
              value={synth.key}
              onChange={(e) => {
                setSynth(e.target.value);
                setBase(NEW);
              }}
              className={field}
            >
              {synths.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
            {caret}
          </label>
          <label className="relative block">
            <span className={label}>Start from</span>
            <select value={base?.id ?? NEW} onChange={(e) => setBase(e.target.value)} className={field}>
              <option value={NEW}>Something new</option>
              {fits.length > 0 && (
                <optgroup label="Change an existing one">
                  {fits.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
            {caret}
          </label>
        </div>
        <label className="block">
          <span className={label}>{base ? `What should be different in ${base.name}?` : "What should it do?"}</span>
          <textarea
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            rows={3}
            placeholder={base ? "For example: more drums, bigger letters, a softer sound" : "One sentence is enough. Leave it empty and the AI helps you find an idea."}
            className="block w-full resize-y rounded-[10px]! border-line-strong! bg-raised! px-4! py-3! font-sans! text-[16px]! leading-normal"
          />
        </label>
        {!base && (
          <div className="-mt-2 flex flex-wrap gap-2 max-sm:-mx-4.5 max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:px-4.5 max-sm:[scrollbar-width:none]" role="group" aria-label="Ideas">
            {IDEAS.map((i) => (
              <button
                key={i}
                type="button"
                aria-pressed={idea === i}
                onClick={() => setIdea(idea === i ? "" : i)}
                className={`h-10 shrink-0 rounded-full! px-3.5! whitespace-nowrap text-[14px]! ${idea === i ? "border-accent! bg-accent-bg! font-semibold text-accent-ink!" : "border-line-strong! bg-transparent! text-fg-2! hover:border-accent! hover:text-fg!"}`}
              >
                {i}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-col bg-accent-bg p-7 max-sm:p-4.5">
        <p className="m-0 mb-2 text-[15px] font-semibold">Your text for the AI</p>
        <pre className="m-0! max-h-[260px] min-h-[190px] flex-1 overflow-y-auto rounded-[10px]! border-0! bg-raised! p-4.5! font-mono text-[13px]! leading-relaxed break-words whitespace-pre-wrap text-fg-2">{text}</pre>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
          <CopyButton text={text} className="max-sm:w-full" />
          <p className="m-0 text-[14px] leading-snug text-fg-2">
            Paste it into <a href="https://claude.com/claude-code" rel="noopener">Claude Code</a>, <a href="https://openai.com/codex/" rel="noopener">Codex</a> or another AI that writes code.
          </p>
        </div>
      </div>
    </section>
  );
}
