import type { Metadata } from "next";
import Link from "next/link";
import { BuildFlow, type IdeaExample } from "@/components/BuildFlow";
import { getFirmware, playerHref } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Build your own synth firmware",
  description:
    "Say what you want, or pick a firmware you like and change it. You get a prompt and a skill for Claude Code, Codex or another coding agent that builds the firmware for your synth.",
  alternates: { canonical: "/build" },
};

/** Suggestions for people without an idea, each with a firmware that already does it, to listen to. */
const IDEAS: [string, string][] = [
  ["It plays by itself while I listen.", "amb-1"],
  ["One finger plays whole chords.", "choralroot"],
  ["A band that follows my chords.", "polly"],
  ["It cuts up an old drum break.", "choppah"],
  ["Dark, spooky drones.", "ghoulbox"],
  ["A toy for my kid.", "rainbow-mode"],
  ["A harp I can strum.", "fomni"],
  ["A drum machine with an acid bass.", "x0x"],
];

export default function BuildPage() {
  const ideas: IdeaExample[] = IDEAS.flatMap(([text, slug]) => {
    const f = getFirmware("m-vave", "fm-1", slug);
    const href = f && playerHref(f);
    return f && href ? [{ text, name: f.name, owner: f.github?.owner ?? f.maker?.name ?? "", href }] : [];
  });
  return (
    <>
      <p className="crumbs">
        <Link href="/">synthcoders.com</Link> / Build
      </p>
      <section className="pt-4">
        <h1 className="m-0 max-w-[22ch] text-4xl leading-[1.1] font-semibold tracking-tight md:text-5xl">Build your own synth</h1>
        <p className="mt-4 mb-0 max-w-[58ch] text-lg text-fg-2">
          Say what you want. We turn it into a prompt, and a coding agent on your computer writes the firmware. You do not need to know how to program.
        </p>
      </section>
      <BuildFlow ideas={ideas} />
      <p className="mt-14 border-t border-line pt-5 text-fg-2">
        Want to choose the parts yourself? See the <Link href="/build/bases">open bases, skills by others and how to bring firmware to another synth</Link>.
      </p>
    </>
  );
}
