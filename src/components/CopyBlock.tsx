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
    <div className="tile overflow-hidden">
      <div className="flex items-center justify-between gap-3 pt-3 pr-3 pl-5">
        <span className="text-[14px] font-medium text-fg-3">{label}</span>
        <button type="button" onClick={copy} className="btn btn-sm">
          {copied ? <Check size={15} weight="bold" aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
          <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <pre className="m-0 overflow-x-auto bg-transparent px-5 pt-2 pb-5 text-[13px] leading-relaxed whitespace-pre-wrap">
        <code>{text}</code>
      </pre>
    </div>
  );
}
