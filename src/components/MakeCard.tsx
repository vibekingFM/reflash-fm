"use client";

import { ClipboardText, Copy, Play } from "@phosphor-icons/react";
import { useState, type ReactNode } from "react";
import { makePrompt, makeWords } from "@/lib/makePrompt";
import { useOrigin } from "@/lib/useOrigin";
import { CopyButton } from "./CopyButton";

/**
 * "Make your own" in one card: the very text for the visitor's AI, to copy as it is. The idea can be written here or after
 * pasting; `what` and `forSynth` are the two words of it one can choose.
 */
export function MakeCard({ synth, repo, what, forSynth, siteUrl, className = "" }: { synth: string; repo?: string; what: ReactNode; forSynth: ReactNode; siteUrl: string; className?: string }) {
  const [idea, setIdea] = useState("");
  const origin = useOrigin(siteUrl);
  const words = makeWords({ synth, repo }, origin);
  return (
    <div className={`make-card ${className}`}>
      <p className="m-0 text-[15px] leading-normal [overflow-wrap:anywhere] text-fg-3">{words.skill}</p>
      <p className={`m-0 mt-4 text-[22px] font-semibold tracking-[-0.02em] max-sm:text-[19px] ${typeof what === "string" ? "leading-snug" : "leading-[2] max-sm:leading-[2.15]"}`}>
        {repo ? "Change" : "Make"} {what} for my {forSynth}
      </p>
      <label className="mt-3 block">
        <span className="text-[22px] font-semibold tracking-[-0.02em] max-sm:text-[19px]">{words.ask}</span>
        <textarea value={idea} onChange={(e) => setIdea(e.target.value)} rows={2} placeholder="Write it here, or after you paste" className="make-idea" />
      </label>
      <CopyButton text={makePrompt({ synth, repo, idea }, origin)} className="mt-5 w-full" />
    </div>
  );
}

const PASTE = (
  <>
    Into <a href="https://claude.com/claude-code" target="_blank" rel="noopener">Claude Code</a> or <a href="https://openai.com/codex/" target="_blank" rel="noopener">Codex</a>
  </>
);

/** The three steps, a few words each. */
export function MakeSteps({ plays = true, className = "" }: { /** our player runs this synth */ plays?: boolean; className?: string }) {
  const steps = [
    { Icon: Copy, title: "Copy", text: "Take the text as it is" },
    { Icon: ClipboardText, title: "Paste it, add your idea", text: PASTE },
    { Icon: Play, title: "Play it", text: plays ? "In your browser first, then on your synth" : "On the computer first, then on your synth" },
  ];
  return (
    <ol className={`m-0 grid list-none gap-6 p-0 max-sm:gap-5 ${className}`}>
      {steps.map(({ Icon, title, text }) => (
        <li key={title} className="grid grid-cols-[44px_minmax(0,1fr)] items-center gap-x-4">
          <span className="inline-flex size-11 items-center justify-center rounded-full bg-accent-bg text-accent-ink">
            <Icon size={21} aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block text-[18px] leading-tight font-semibold tracking-[-0.018em]">{title}</span>
            <span className="mt-1 block text-[15px] leading-snug text-fg-2">{text}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
