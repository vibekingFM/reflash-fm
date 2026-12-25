"use client";

import { makePrompt } from "@/lib/makePrompt";
import { useOrigin } from "@/lib/useOrigin";
import { CopyButton } from "./CopyButton";
import { More } from "./Section";

const COPY = "Copy this text into an AI that writes code, such as Claude Code or Codex.";
const PLAYED = [COPY, "It asks what you want your synth to be, then builds and tests it.", "You play the result in your browser, change what you like, and install it."];
/** For synths our player cannot run, the AI has to find out first what is possible. */
const OTHERS = [COPY, "It finds out whether your synth can run your own firmware, and tells you if not.", "It asks what you want, builds it and tests it on the computer. Nothing goes onto your synth without your OK."];

/** The start page's invitation to make a firmware: three steps, and the text that starts it. */
export function MakeBand({ synth, device, plays, siteUrl }: { synth: string; device: string; /** our player runs this synth */ plays: boolean; siteUrl: string }) {
  const text = makePrompt({ synth }, useOrigin(siteUrl));
  return (
    <section aria-labelledby="make-h" className="tile mt-18 grid gap-x-16 gap-y-8 rounded-3xl p-12 max-lg:p-8 max-sm:mt-13 max-sm:p-5 max-sm:pt-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div>
        <h2 id="make-h" className="m-0 text-[34px] leading-[1.08] font-bold tracking-[-0.038em] max-sm:text-[26px]">
          Nothing fits? <span className="text-accent">Make your own.</span>
        </h2>
        <ol className="m-0 mt-6 grid list-none gap-4 p-0">
          {(plays ? PLAYED : OTHERS).map((s, i) => (
            <li key={s} className="grid grid-cols-[22px_minmax(0,1fr)] gap-3 text-[17px] leading-[1.42] text-fg-2 max-sm:text-[16px]">
              <span className="font-semibold text-accent tabular-nums">{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>
      </div>
      <div className="flex min-w-0 flex-col">
        <pre className="m-0 max-h-[250px] flex-1 rounded-2xl p-5 font-mono text-[13px] leading-relaxed whitespace-pre-wrap text-fg-2">{text}</pre>
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4">
          <CopyButton text={text} className="max-sm:w-full" />
          <More href={`/build?synth=${device}`}>Add your idea first</More>
        </div>
      </div>
    </section>
  );
}
