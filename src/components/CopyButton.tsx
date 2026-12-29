"use client";

import { Check, Copy } from "@phosphor-icons/react";
import { useState } from "react";

/** The main button of "Make your own": copies the text for the AI and says what comes next. */
export function CopyButton({ text, className = "" }: { text: string; className?: string }) {
  const [state, setState] = useState<"" | "done" | "failed">("");
  const copy = async () => {
    const ok = await navigator.clipboard.writeText(text).then(
      () => true,
      () => false,
    );
    setState(ok ? "done" : "failed");
    setTimeout(() => setState(""), 4000);
  };
  return (
    <button type="button" onClick={copy} className={`btn btn-main btn-lg ${className}`}>
      {state === "done" ? <Check size={20} weight="bold" aria-hidden="true" /> : <Copy size={20} aria-hidden="true" />}
      <span aria-live="polite">{state === "done" ? "Copied. Now paste it into your AI" : state === "failed" ? "Not copied. Please try again" : "Copy"}</span>
    </button>
  );
}
