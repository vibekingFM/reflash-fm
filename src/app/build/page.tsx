import { DownloadSimple, FileText, GithubLogo, Star } from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import Link from "next/link";
import { CopyBlock } from "@/components/CopyBlock";
import { deviceTitle, firmwareHref, firmwares, getDevice } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Build your own firmware",
  description:
    "Build custom firmware for the M-VAVE FM-1 with a coding agent: the open bases to start from, prompts to copy, a short safety skill, and a guide to porting firmware to other synths.",
  alternates: { canonical: "/build" },
};

const PROMPT_NEW = `I own an M-VAVE FM-1. Build me a firmware that: [describe it in a few sentences, e.g. "a drum machine with 8 sounds on the white keys and a 16-step pattern"].

Start from zvenson/dinghy (or from charlesvestal/fm1-base if it needs Bluetooth, WiFi or a licence of my own). Read the base's README and docs first and follow them. If you have the fm1-firmware skill from synthcoders.com, use it too.

Before you write any code, propose how every key, knob and button should work and wait for my OK. It must work on both FM-1 flash chips. Build it, test it on the computer, show me a screenshot of the screen, and give me the .fwsc file and a short manual. Do not flash anything without asking me.`;

const PROMPT_CHANGE = `Clone [GitHub address of a firmware you like] into a new folder. Read its README, build notes and any CLAUDE.md or AGENTS.md first. If you have the fm1-firmware skill from synthcoders.com, use it too.

I want to change this: [describe the change].

Keep the licence and credit the original author in the README. Give the firmware its own identity so it doesn't share settings with the original. Build it and give me the .fwsc file. Do not flash anything without asking me.`;

const PROMPT_RESEARCH = `I own a [brand and model]. Find out whether it can run custom firmware.

Tell me: which chip it uses, whether there is an official SDK or open source firmware, how firmware updates get onto it, and how to get back to the original firmware if something breaks. Link a source for every claim and say clearly when you are not sure. Check GitHub, not just the web. Do not download or flash anything.`;

const PROMPT_SMK = `Port [GitHub address of an FM-1 firmware] to the M-VAVE SMK-37 Pro.

Read genkigenki/fm1-to-smk37 and zvenson/dinghy's docs/SMK37.md first and follow their approach. Build with --board smk37 and keep the FM-1 build working too. Do not flash anything without asking me.`;

const STEPS = [
  {
    title: "Know the hardware",
    body: "Find the main chip, memory, display and how keys and knobs are wired. Teardown photos, the internal photos in the device's FCC filing and service manuals are the usual sources.",
  },
  {
    title: "Find the way in",
    body: "An official SDK, the vendor's updater and its file format, or an open firmware for the same chip. Read how existing mods for the device load their code before writing any of your own.",
  },
  {
    title: "Secure a way back",
    body: "Before anything touches the device: back up the stock firmware, confirm a rescue mode exists, and never overwrite the bootloader. Without a way back, stop here.",
  },
  {
    title: "Start from something that boots",
    body: "Keep a working base's platform layer (startup, USB, updater, watchdog) and change only the app on top. New hardware bring-up is a separate, much bigger project.",
  },
  {
    title: "Emulate first",
    body: "A host build or an emulator catches most mistakes without risk. Hardware comes last, with the rescue path at hand.",
  },
  {
    title: "Publish it",
    body: "Public repository, a licence, a GitHub release with the firmware file, and the topic synthcoders-firmware so it shows up here.",
  },
];

/** The open bases the community builds on: catalog entries, so stars and links stay current. */
const BASES = [
  {
    id: "m-vave/fm-1/dinghy",
    who: "zvenson",
    pick: "Something new, kept simple. Your app is about one file on a finished platform: update path, USB rescue, MIDI, USB audio, storage. Also builds for the SMK-37. The easiest start.",
    licence: "GPL-3.0",
  },
  {
    id: "m-vave/fm-1/fm1-base",
    who: "Charles Vestal, on Leo Kuroshita's felucca-bsp",
    pick: "Bigger projects, Bluetooth MIDI, WiFi, USB audio channels, or your own licence for the app. A simulator and a browser emulator run the same app. Beta: the interface may still change.",
    licence: "MPL-2.0",
  },
];

/** Skills other people wrote, credited and linked. */
const OTHER_SKILLS = [
  {
    name: "felucca-to-fm1-base",
    by: "Charles Vestal",
    href: "https://github.com/charlesvestal/fm1-base/tree/main/skill/felucca-to-fm1-base",
    text: "Claude skill that moves a Felucca-based firmware onto fm1-base and keeps its licence straight.",
  },
  {
    name: "mvave-fm1 skills",
    by: "maxfridbe",
    href: "https://github.com/maxfridbe/mvave-fm1",
    text: "Two Claude Code skills: hardware details and a comparison of the bases, and backup, flashing and recovery. MIT.",
  },
];

export default function BuildPage() {
  const starts = firmwares
    .filter((f) => f.kind === "tool" && /\b(sdk|framework|template|toolchain|bsp|starter|boilerplate)\b/i.test(f.description))
    .sort((a, b) => (b.github?.stars ?? 0) - (a.github?.stars ?? 0));
  const aiKits = firmwares
    .filter((f) => f.id !== "m-vave/fm-1/mvave-fm1" && /\b(skill|coding agent|claude code|codex|ai agent)\b/i.test(`${f.name} ${f.description}`))
    .sort((a, b) => (b.github?.stars ?? 0) - (a.github?.stars ?? 0))
    .slice(0, 8);
  const bases = BASES.flatMap((b) => {
    const f = firmwares.find((x) => x.id === b.id);
    return f ? [{ ...b, f }] : [];
  });
  const label = (f: (typeof firmwares)[number]) => {
    const d = getDevice(f.brand, f.device);
    return d ? deviceTitle(d.brand, d.device) : "";
  };

  return (
    <>
      <p className="crumbs">
        <Link href="/">synthcoders.com</Link> / Build
      </p>
      <section className="pt-4">
        <h1 className="m-0 max-w-[22ch] text-4xl leading-[1.1] font-semibold tracking-tight md:text-5xl">Build your own firmware</h1>
        <p className="mt-4 max-w-[62ch] text-lg text-fg-2">
          With a coding agent such as Claude Code you can build a firmware for the M-VAVE FM-1 without writing code
          yourself. You do not start from scratch: the community keeps open bases that explain themselves to your agent.
          Pick one, copy a prompt, keep the safety rules.
        </p>
      </section>

      <section aria-labelledby="base-h" className="mt-12">
        <h2 id="base-h" className="m-0 text-2xl font-semibold tracking-tight">
          1. Pick a base
        </h2>
        <p className="mt-3 max-w-[65ch] text-fg-2">
          Each base carries the chip&apos;s rules, a build that stops on the usual mistakes, and the update and rescue
          path. Your agent reads its documentation and follows it. Or fork a firmware you like and change it.
        </p>
        <ul className="mt-5 grid list-none gap-4 p-0 md:grid-cols-2">
          {bases.map(({ f, who, pick, licence }) => (
            <li key={f.id} className="relative flex flex-col rounded-2xl border border-line bg-surface p-5 hover:border-accent">
              <span className="flex items-baseline justify-between gap-3">
                <a href={f.url} rel="noopener" className="text-xl font-semibold text-fg no-underline after:absolute after:inset-0 hover:text-accent-ink">
                  {f.name}
                </a>
                {f.github?.stars != null && (
                  <span className="flex items-center gap-1 text-sm text-fg-3">
                    <Star size={14} aria-hidden="true" />
                    {f.github.stars}
                  </span>
                )}
              </span>
              <span className="text-sm text-fg-3">
                by {who} · {licence}
              </span>
              <p className="m-0 mt-3 text-fg-2">{pick}</p>
              <span className="mt-4 inline-flex items-center gap-2 self-start text-sm font-medium text-accent-ink">
                <GithubLogo size={16} aria-hidden="true" />
                {f.github ? `${f.github.owner}/${f.github.repo}` : "Repository"} on GitHub
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="prompt-h" className="mt-14">
        <h2 id="prompt-h" className="m-0 text-2xl font-semibold tracking-tight">
          2. Copy a prompt
        </h2>
        <p className="mt-3 max-w-[65ch] text-fg-2">Paste it into your coding agent and fill in the brackets.</p>
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <CopyBlock label="New firmware from an idea" text={PROMPT_NEW} />
          <CopyBlock label="Change a firmware you like" text={PROMPT_CHANGE} />
        </div>
      </section>

      <section aria-labelledby="skill-h" className="mt-14 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <h2 id="skill-h" className="m-0 text-2xl font-semibold tracking-tight">
            3. Add the safety skill (optional)
          </h2>
          <p className="mt-3 max-w-[60ch] text-fg-2">
            A short skill with the rules that hold for every FM-1 firmware: both flash chips, a backup and a way back,
            no flashing without your OK, test on the computer first, its own identity, licence and credits. It points
            the agent to the base&apos;s own docs for everything else, so it does not go stale. Free to use (CC0).
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a
              href="/skills/fm1-firmware.zip"
              download
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-accent px-5 font-semibold text-on-accent no-underline active:scale-[0.98]"
            >
              <DownloadSimple size={20} weight="bold" aria-hidden="true" />
              Download skill (.zip)
            </a>
            <a
              href="/skills/fm1-firmware/SKILL.md"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-line-strong bg-surface px-5 font-medium no-underline hover:border-fg-3"
            >
              <FileText size={20} aria-hidden="true" />
              Read SKILL.md
            </a>
          </div>
          <ul className="mt-5 grid list-none gap-2 p-0 text-sm text-fg-2">
            <li>
              <span className="font-semibold text-fg">Claude Code:</span> unzip into <code>~/.claude/skills/</code>.
            </li>
            <li>
              <span className="font-semibold text-fg">Claude.ai:</span> upload the zip in the settings under Skills.
            </li>
            <li>
              <span className="font-semibold text-fg">Other agents:</span> add SKILL.md to the project or the chat.
            </li>
          </ul>
        </div>
        <div>
          <h3 className="m-0 text-lg font-semibold">Skills by others</h3>
          <ul className="mt-3 grid list-none gap-3 p-0">
            {OTHER_SKILLS.map((k) => (
              <li key={k.name}>
                <a href={k.href} rel="noopener" className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4 text-fg no-underline hover:border-accent">
                  <GithubLogo size={20} className="mt-0.5 shrink-0 text-fg-3" aria-hidden="true" />
                  <span>
                    <span className="font-semibold">{k.name}</span> <span className="text-sm text-fg-3">by {k.by}</span>
                    <span className="mt-1 block text-sm text-fg-2">{k.text}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="port-h" className="mt-16">
        <h2 id="port-h" className="m-0 text-2xl font-semibold tracking-tight">
          Porting to other devices
        </h2>
        <p className="mt-3 max-w-[65ch] text-fg-2">
          Every device is different, but the path is always the same. Most of the work is in the first three steps.
        </p>
        <ol className="mt-6 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="rounded-2xl border border-line bg-surface p-5">
              <span className="text-sm font-semibold text-accent">{i + 1}</span>
              <h3 className="m-0 mt-1 text-lg font-semibold">{s.title}</h3>
              <p className="m-0 mt-2 text-fg-2">{s.body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          <CopyBlock label="Can my device run custom firmware?" text={PROMPT_RESEARCH} />
          <CopyBlock label="FM-1 firmware to the SMK-37" text={PROMPT_SMK} />
        </div>
      </section>

      {starts.length > 0 && (
        <section aria-labelledby="sdk-h" className="mt-16">
          <h2 id="sdk-h" className="m-0 text-2xl font-semibold tracking-tight">
            Starting points by device
          </h2>
          <p className="mt-3 max-w-[65ch] text-fg-2">SDKs, frameworks and templates from the catalog, most starred first.</p>
          <ul className="mt-5 grid list-none gap-3 p-0 md:grid-cols-2 xl:grid-cols-3">
            {starts.map((f) => (
              <li key={f.id}>
                <Link href={firmwareHref(f)} className="flex h-full flex-col rounded-2xl border border-line bg-surface p-4 text-fg no-underline hover:border-accent">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="font-semibold">{f.name}</span>
                    {f.github?.stars != null && (
                      <span className="flex items-center gap-1 text-sm text-fg-3">
                        <Star size={14} aria-hidden="true" />
                        {f.github.stars}
                      </span>
                    )}
                  </span>
                  <span className="text-sm text-fg-3">{label(f)}</span>
                  <span className="mt-1 line-clamp-2 text-sm text-fg-2">{f.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {aiKits.length > 0 && (
        <section aria-labelledby="kits-h" className="mt-16">
          <h2 id="kits-h" className="m-0 text-2xl font-semibold tracking-tight">
            AI kits from the community
          </h2>
          <ul className="mt-5 grid list-none gap-3 p-0 md:grid-cols-2">
            {aiKits.map((f) => (
              <li key={f.id}>
                <Link href={firmwareHref(f)} className="flex h-full items-start gap-3 rounded-2xl border border-line bg-surface p-4 text-fg no-underline hover:border-accent">
                  <GithubLogo size={20} className="mt-0.5 shrink-0 text-fg-3" aria-hidden="true" />
                  <span>
                    <span className="font-semibold">{f.name}</span> <span className="text-sm text-fg-3">{label(f)}</span>
                    <span className="mt-1 line-clamp-2 block text-sm text-fg-2">{f.description}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
