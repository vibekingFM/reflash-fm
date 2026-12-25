import { FolderOpen } from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import Link from "next/link";
import { CopyBlock } from "@/components/CopyBlock";
import { buildLine } from "@/lib/buildLine";

export const metadata: Metadata = {
  title: "Build your own synth firmware",
  description: "Copy one line into Claude Code, Codex or another coding agent. It asks what you want and builds the firmware for your synth with you. No programming needed.",
  alternates: { canonical: "/build" },
};

/** What such a talk is like. An example, and labelled as one. */
const TALK: ["you" | "agent", string][] = [
  ["agent", "Which synth do you have, and what should it do?"],
  ["you", "FM-1. something dark that plays by itself"],
  ["agent", "Should it start as soon as you switch it on, or when you hold a key?"],
  ["you", "hold a key"],
  ["agent", "Good. Here is what each knob would do. Shall I build it?"],
];

export default function BuildPage() {
  return (
    <>
      <p className="crumbs">
        <Link href="/">synthcoders.com</Link> / Build
      </p>
      <section className="pt-4">
        <h1 className="m-0 max-w-[22ch] text-4xl leading-[1.1] font-semibold tracking-tight md:text-5xl">Build your own synth</h1>
        <p className="mt-4 mb-6 max-w-[58ch] text-lg text-fg-2">
          Copy this line into Claude Code, Codex or another coding agent. It asks what you want and builds the firmware with you. You do not need to know how to program.
        </p>
        <div className="build-line">
          <CopyBlock label="Paste this into your coding agent" text={buildLine()} />
        </div>
        <p className="mt-3 mb-0 max-w-[62ch] text-fg-2">
          A coding agent is a program on your computer that writes code while you talk to it. No agent yet? Set up{" "}
          <a href="https://code.claude.com/docs/en/quickstart" target="_blank" rel="noopener">
            Claude Code
          </a>{" "}
          or{" "}
          <a href="https://developers.openai.com/codex/quickstart/" target="_blank" rel="noopener">
            Codex
          </a>{" "}
          first.
        </p>
      </section>

      <div className="build-grid mt-14">
        <section aria-labelledby="next-h">
          <h2 id="next-h" className="m-0 text-2xl font-semibold tracking-tight md:text-3xl">
            What happens next
          </h2>
          <ol className="build-go">
            <li>
              <h3>You talk</h3>
              <p>The agent asks, you answer in your own words and your own language. Half a sentence is enough.</p>
            </li>
            <li>
              <h3>It builds</h3>
              <p>You get a file that ends in .fwsc. Open it here and hear it before it goes on your synth.</p>
              <Link href="/play/open" className="button">
                <FolderOpen size={18} aria-hidden="true" /> Open a .fwsc file
              </Link>
            </li>
            <li>
              <h3>You put it on your synth</h3>
              <p>
                When you like it, <Link href="/play/open">the same page</Link> installs it over USB, in Chrome or Edge on a computer. <Link href="/about#safety">Back up your projects first</Link>, custom firmware can erase them.
              </p>
            </li>
            <li>
              <h3>Others can play it too</h3>
              <p>
                Ask the agent to put it on GitHub, then <Link href="/submit">submit it</Link>. It gets its own page here with your name on it.
              </p>
            </li>
          </ol>
        </section>
        <figure className="build-talk">
          <figcaption>Example of a talk</figcaption>
          {TALK.map(([who, text]) => (
            <p key={text} className={who}>
              <span className="sr-only">{who === "you" ? "You: " : "Agent: "}</span>
              {text}
            </p>
          ))}
        </figure>
      </div>

      <section aria-labelledby="remix-h" className="mt-16">
        <h2 id="remix-h" className="m-0 text-2xl font-semibold tracking-tight">
          Rather change one that exists?
        </h2>
        <p className="mt-3 mb-0 max-w-[62ch] text-fg-2">
          <Link href="/play">Play a few</Link>, open the one you like and press Remix this. You get the same line with that firmware in it. Its maker stays credited.
        </p>
      </section>
      <p className="mt-14 border-t border-line pt-5 text-fg-2">
        Want to choose the parts yourself? See the <Link href="/build/bases">open bases, skills by others and how to bring firmware to another synth</Link>.
      </p>
    </>
  );
}
