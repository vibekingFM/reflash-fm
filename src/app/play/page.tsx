import type { Metadata } from "next";
import { PlayGrid } from "@/components/PlayGrid";
import { EMULATOR, getDevice, playable, toCard, type FirmwareCard } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "M-VAVE FM-1 and SMK-37 emulator online: play firmware in your browser",
  description:
    "An M-VAVE FM-1 and SMK-37 emulator in your browser: play real custom firmware before you flash it, with your computer keyboard or a MIDI keyboard. Free, nothing to install.",
  alternates: { canonical: "/play" },
};

export default function PlayIndex() {
  const synths = new Map<string, FirmwareCard[]>();
  for (const f of playable()) {
    const key = `${f.brand}/${f.device}`;
    synths.set(key, [...(synths.get(key) ?? []), toCard(f)]);
  }
  return (
    <>
      <section className="pt-9 max-sm:pt-6">
        <h1 className="m-0 text-[34px] leading-[1.1] font-extrabold tracking-[-0.035em] max-sm:text-[26px]">Play before you flash</h1>
        <p className="mt-2.5 mb-0 max-w-[68ch] text-[17px] text-pretty text-fg-2 max-sm:text-[15px]">
          {playable().length} firmwares run right here in your browser, on an emulated M-VAVE FM-1 or SMK-37. Pick one and play it with your computer keyboard or a MIDI keyboard.
        </p>
      </section>
      <PlayGrid
        synths={[...synths].map(([key, cards]) => {
          const [b, d] = key.split("/");
          return { key, name: getDevice(b, d)!.device.name, cards: cards.sort((x, y) => (y.recentStars ?? 0) - (x.recentStars ?? 0) || (y.stars ?? 0) - (x.stars ?? 0)) };
        })}
      />
      <p className="small muted" style={{ marginTop: 24 }}>
        Emulation by{" "}
        <a href={EMULATOR.repo} rel="noopener">
          {EMULATOR.name}
        </a>{" "}
        by {EMULATOR.author} ({EMULATOR.license}).
      </p>
    </>
  );
}
