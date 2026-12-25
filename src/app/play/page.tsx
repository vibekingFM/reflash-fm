import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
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
      <PageHead
        title="Play in your browser"
        here="Play"
        text={`${playable().length} firmwares run right here, on an emulated M-VAVE FM-1 or SMK-37. Pick one and play it with your computer keyboard or a MIDI keyboard.`}
      />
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
