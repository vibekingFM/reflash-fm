"use client";

import { Check, Shuffle } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { buildLine } from "@/lib/buildLine";

/** Copies the line that remixes this firmware and says what to do with it. The line stays readable if copying is blocked. */
export function RemixButton({ repo, name, className, noteClassName = "" }: { repo: string; name: string; className: string; noteClassName?: string }) {
  const [state, setState] = useState<"" | "copied" | "blocked">("");
  const line = buildLine(repo);
  const copy = () =>
    navigator.clipboard.writeText(line).then(
      () => setState("copied"),
      () => setState("blocked"),
    );
  return (
    <>
      <button type="button" className={className} onClick={copy}>
        {state === "copied" ? <Check size={20} weight="bold" className="text-accent" aria-hidden="true" /> : <Shuffle size={20} className="text-accent" aria-hidden="true" />}
        {state === "copied" ? "Copied" : "Remix this"}
      </button>
      {state && (
        <div role="status" className={`rounded-xl border border-line-strong p-4 text-sm text-fg-2 ${noteClassName}`}>
          <p className="m-0">
            {state === "copied" ? "Now paste it" : "Copy this line and paste it"} into Claude Code, Codex or another coding agent. It asks what you want to change about {name}.{" "}
            <Link href="/build">How it works</Link>
          </p>
          <code className="mt-2 block break-words select-all">{line}</code>
        </div>
      )}
    </>
  );
}
