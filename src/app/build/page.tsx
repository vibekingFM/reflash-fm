import { ChatsCircle, DownloadSimple, FileText, GithubLogo, Hammer, Play, Star, Usb } from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import Link from "next/link";
import { MakeForm, type MakeBase } from "@/components/MakeForm";
import { PageHead } from "@/components/PageHead";
import { SITE_URL, deviceTitle, firmwareHref, firmwareOnly, firmwares, getDevice } from "@/lib/catalog";
import { deviceOptions } from "@/lib/deviceOptions";

export const metadata: Metadata = {
  title: "Make your own synth firmware with AI",
  description:
    "Tell an AI your idea and it builds a firmware for your M-VAVE FM-1 or another synth: a free skill and a text to copy, played in your browser first, and the open bases to start from.",
  alternates: { canonical: "/build" },
};

/** What happens after pasting the text. */
const COURSE = [
  { Icon: ChatsCircle, title: "It asks you", text: "A few short questions: what should it sound like, how do you want to play it, what goes on the screen." },
  { Icon: Hammer, title: "It builds and checks", text: "The AI knows every key, knob and light of the FM-1. It listens to its own sounds and looks at its own screens until they are good." },
  { Icon: Play, title: "You play it", text: "First in your browser, without risk. Say what you want changed, as often as you like." },
  { Icon: Usb, title: "It goes onto your synth", text: "Only when you say so, over USB, with a backup and a way back." },
];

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
    .sort((a, b) => (b.github?.stars ?? 0) - (a.github?.stars ?? 0))
    .slice(0, 9);
  const aiKits = firmwares
    .filter((f) => f.id !== "m-vave/fm-1/mvave-fm1" && /\b(skill|coding agent|claude code|codex|ai agent)\b/i.test(`${f.name} ${f.description}`))
    .sort((a, b) => (b.github?.stars ?? 0) - (a.github?.stars ?? 0))
    .slice(0, 8);
  const bases = BASES.flatMap((b) => {
    const f = firmwares.find((x) => x.id === b.id);
    return f ? [{ ...b, f }] : [];
  });
  const synths = deviceOptions()
    .filter((d) => d.choice)
    .map(({ key, label }) => ({ key, label }));
  const changeable: MakeBase[] = firmwareOnly
    .filter((f) => f.github && !f.paid)
    .map((f) => ({ id: f.id, name: f.name, repo: `${f.github!.owner}/${f.github!.repo}` }))
    .sort((a, b) => a.name.localeCompare(b.name));
  const h2 = "m-0 text-[25px] leading-tight font-bold tracking-[-0.03em] max-sm:text-[21px]";
  const lead = "m-0 mt-1.5 max-w-[72ch] text-[16px] text-fg-2";
  const card = "rounded-xl bg-raised shadow-card transition-shadow duration-200";
  const label = (f: (typeof firmwares)[number]) => {
    const d = getDevice(f.brand, f.device);
    return d ? deviceTitle(d.brand, d.device) : "";
  };

  return (
    <>
      <div className="[&_.stage]:pb-22 max-sm:[&_.stage]:pb-15">
        <PageHead title="Make your own firmware" here="Make your own" text="Say what your synth should become. An AI builds it with our free skill, you play it in your browser, and only then does it go onto your synth. You need no code of your own." />
      </div>
      <MakeForm synths={synths} bases={changeable} siteUrl={SITE_URL} />

      <section aria-labelledby="course-h" className="mt-14">
        <h2 id="course-h" className={h2}>
          What happens then
        </h2>
        <ol className="m-0 mt-4 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {COURSE.map(({ Icon, title, text }, i) => (
            <li key={title} className={`${card} p-5`}>
              <Icon size={30} weight="duotone" aria-hidden="true" className="text-accent" />
              <h3 className="m-0 mt-3 text-[17px] font-bold">
                {i + 1}. {title}
              </h3>
              <p className="m-0 mt-1.5 text-[15px] leading-normal text-fg-2">{text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-4 mb-0 max-w-[80ch] text-[15px] text-fg-3">
          The skill knows the FM-1 best. For other synths the AI first finds out whether they can run your own firmware, and tells you if not. When yours is done, <Link href="/submit">get it listed here</Link>.
        </p>
      </section>

      <section aria-labelledby="skill-h" className="mt-14">
        <h2 id="skill-h" className={h2}>
          The skill, and more to build on
        </h2>
        <p className={lead}>A skill is a set of instructions and tools your AI reads. The text above fetches ours by itself; here it is by hand.</p>
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <div className={`${card} flex flex-col p-5`}>
            <h3 className="m-0 text-[18px] font-bold">synth-firmware</h3>
            <span className="text-[14px] text-fg-3">by synthcoders.com</span>
            <p className="m-0 mt-2 mb-4 text-[15px] text-fg-2">From an idea to a playable firmware: sound, screens, controls, tests and a safe way onto the synth.</p>
            <div className="mt-auto flex flex-wrap gap-2.5">
              <a href="/skills/synth-firmware.zip" download className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-accent px-4.5 text-[15px] font-semibold text-on-accent no-underline hover:brightness-110 active:scale-[0.98]">
                <DownloadSimple size={18} weight="bold" aria-hidden="true" />
                Download
              </a>
              <a href="/skills/synth-firmware/SKILL.md" className="inline-flex h-11 items-center gap-2 rounded-[10px] border border-line-strong px-4.5 text-[15px] font-semibold text-fg no-underline hover:border-fg-3">
                <FileText size={18} aria-hidden="true" />
                Read it
              </a>
            </div>
          </div>
          {bases.map(({ f, who, pick, licence }) => (
            <a key={f.id} href={f.url} rel="noopener" className={`${card} group flex flex-col p-5 text-fg no-underline hover:shadow-lift`}>
              <span className="text-[18px] font-bold group-hover:text-accent-ink">{f.name}</span>
              <span className="text-[14px] text-fg-3">
                Open base by {who}, {licence}
              </span>
              <span className="mt-2 mb-4 text-[15px] text-fg-2">{pick}</span>
              <GitHubLine f={f} />
            </a>
          ))}
        </div>
        <ul className="m-0 mt-4 grid list-none gap-4 p-0 lg:grid-cols-2">
          {OTHER_SKILLS.map((k) => (
            <li key={k.name}>
              <a href={k.href} rel="noopener" className={`${card} group flex h-full items-start gap-3.5 p-5 text-fg no-underline hover:shadow-lift`}>
                <GithubLogo size={22} className="mt-0.5 shrink-0 text-fg-3" aria-hidden="true" />
                <span>
                  <span className="text-[16px] font-bold group-hover:text-accent-ink">{k.name}</span> <span className="text-[14px] text-fg-3">by {k.by}</span>
                  <span className="mt-1 block text-[15px] text-fg-2">{k.text}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="port-h" className="mt-14">
        <h2 id="port-h" className={h2}>
          Bringing a firmware to another synth
        </h2>
        <p className={lead}>
          Every synth is different, but the path is always the same. Most of the work is in the first three steps.
        </p>
        <ol className="mt-4 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className={`${card} p-5`}>
              <h3 className="m-0 text-[17px] font-bold">
                {i + 1}. {s.title}
              </h3>
              <p className="m-0 mt-1.5 text-[15px] leading-normal text-fg-2">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {starts.length > 0 && (
        <section aria-labelledby="sdk-h" className="mt-14">
          <h2 id="sdk-h" className={h2}>
            Starting points by synth
          </h2>
          <p className={lead}>SDKs, frameworks and templates, the most starred first.</p>
          <ul className="mt-4 grid list-none gap-3 p-0 md:grid-cols-2 xl:grid-cols-3">
            {starts.map((f) => (
              <li key={f.id}>
                <Link href={firmwareHref(f)} className={`${card} flex h-full flex-col p-4 text-fg no-underline hover:shadow-lift`}>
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
        <section aria-labelledby="kits-h" className="mt-14">
          <h2 id="kits-h" className={h2}>
            AI kits from the community
          </h2>
          <ul className="mt-4 grid list-none gap-3 p-0 md:grid-cols-2">
            {aiKits.map((f) => (
              <li key={f.id}>
                <Link href={firmwareHref(f)} className={`${card} flex h-full items-start gap-3 p-4 text-fg no-underline hover:shadow-lift`}>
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

function GitHubLine({ f }: { f: (typeof firmwares)[number] }) {
  return (
    <span className="mt-auto inline-flex items-center gap-2 text-[14px] font-semibold text-accent-ink">
      <GithubLogo size={17} aria-hidden="true" />
      {f.github ? `${f.github.owner}/${f.github.repo}` : "Repository"}
      {f.github?.stars != null && <span className="font-normal text-fg-3">{f.github.stars} stars</span>}
    </span>
  );
}
