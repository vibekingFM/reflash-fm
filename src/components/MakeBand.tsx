"use client";

import { ArrowRight } from "@phosphor-icons/react";
import Link from "next/link";
import { makePrompt } from "@/lib/makePrompt";
import { useOrigin } from "@/lib/useOrigin";
import { CopyButton } from "./CopyButton";

const COPY = "Copy this text into an AI that writes code, such as Claude Code or Codex.";
const PLAYED = [COPY, "It asks what you want your synth to be, then builds and tests it.", "You play the result in your browser, change what you like, and install it."];
/** For synths our player cannot run, the AI has to find out first what is possible. */
const OTHERS = [COPY, "It finds out whether your synth can run your own firmware, and tells you if not.", "It asks what you want, builds it and tests it on the computer. Nothing goes onto your synth without your OK."];

/** The start page's invitation to make a firmware: three steps, and the text that starts it. */
export function MakeBand({ synth, device, plays, siteUrl }: { synth: string; device: string; /** our player runs this synth */ plays: boolean; siteUrl: string }) {
  const text = makePrompt({ synth }, useOrigin(siteUrl));
  return (
    <section aria-labelledby="make-h" className="on-stage mt-14 grid gap-x-12 gap-y-7 rounded-2xl bg-stage p-9 shadow-card max-sm:mt-11 max-sm:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div>
        <h2 id="make-h" className="m-0 text-[30px] leading-tight font-extrabold tracking-[-0.03em] max-sm:text-[24px]">
          Nothing fits? Make your own.
        </h2>
        <ol className="m-0 mt-5 grid list-none gap-4 p-0">
          {(plays ? PLAYED : OTHERS).map((s, i) => (
            <li key={s} className="grid grid-cols-[30px_minmax(0,1fr)] gap-3.5 text-[16px] leading-snug text-fg-2">
              <span className="flex size-7.5 items-center justify-center rounded-full bg-accent-bg text-[15px] font-bold text-accent-ink">{i + 1}</span>
              <span className="pt-1">{s}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="flex min-w-0 flex-col">
        <pre className="m-0! max-h-[190px] flex-1 rounded-xl! border-line! bg-black/25! p-4.5! font-mono text-[13px]! leading-relaxed whitespace-pre-wrap text-fg-2">{text}</pre>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
          <CopyButton text={text} className="max-sm:w-full" />
          <Link href={`/build?synth=${device}`} className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-accent-ink no-underline hover:underline">
            Add your idea or change an existing one
            <ArrowRight size={14} weight="bold" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
