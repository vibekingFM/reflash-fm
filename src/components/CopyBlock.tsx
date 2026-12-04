"use client";

import { Check, Copy } from "@phosphor-icons/react";
import { useState } from "react";

/** A prompt or command to copy in one click. */
export function CopyBlock({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="relative overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2">
        <span className="text-sm font-medium text-fg-2">{label}</span>
        <button
          type="button"
          onClick={copy}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line-strong bg-bg px-3 text-sm font-medium hover:border-fg-3 active:scale-[0.98]"
        >
          {copied ? <Check size={16} weight="bold" className="text-accent" aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="m-0 overflow-x-auto bg-transparent p-4 text-sm leading-relaxed whitespace-pre-wrap">
        <code>{text}</code>
      </pre>
    </div>
  );
}
