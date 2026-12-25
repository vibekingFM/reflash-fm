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
    <button type="button" onClick={copy} className={`btn btn-main btn-lg ${className}`}>
      {state === "done" ? <Check size={19} weight="bold" aria-hidden="true" /> : <Copy size={19} aria-hidden="true" />}
      <span aria-live="polite">{state === "done" ? "Copied. Paste it into your AI" : state === "failed" ? "Select the text and copy it" : label}</span>
    </button>
  );
}
