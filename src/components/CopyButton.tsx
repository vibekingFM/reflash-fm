"use client";

import { Check, Copy } from "@phosphor-icons/react";
import { useState } from "react";

/** The main button of "Make your own": copies the text for the AI and says so. */
export function CopyButton({ text, label = "Copy the text", className = "" }: { text: string; label?: string; className?: string }) {
  const [state, setState] = useState<"" | "done" | "failed">("");
  const copy = async () => {
    const ok = await navigator.clipboard.writeText(text).then(
      () => true,
      () => false,
    );
    setState(ok ? "done" : "failed");
    setTimeout(() => setState(""), 2600);
  };
  return (
    <button
      type="button"
      onClick={copy}
      className={`inline-flex h-12 items-center justify-center gap-2 rounded-[10px]! border-accent! bg-accent! px-6! text-[16px]! font-semibold whitespace-nowrap text-on-accent! hover:brightness-110 active:scale-[0.98] ${className}`}
    >
      {state === "done" ? <Check size={19} weight="bold" aria-hidden="true" /> : <Copy size={19} aria-hidden="true" />}
      <span aria-live="polite">{state === "done" ? "Copied. Paste it into your AI" : state === "failed" ? "Select the text and copy it" : label}</span>
    </button>
  );
}
