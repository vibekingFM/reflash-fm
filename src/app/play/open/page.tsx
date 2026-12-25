import type { Metadata } from "next";
import Link from "next/link";
import { OpenPlayer } from "@/components/OpenPlayer";
import { EMULATOR, INSTALL_DEVICES } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Play and install your own .fwsc file",
  description: "Open a firmware file for the M-VAVE FM-1 or SMK-37 Pro and play it in your browser, then install it on your synth. The file stays on your computer.",
  alternates: { canonical: "/play/open" },
};

export default function OpenPage() {
  const bases = Object.fromEntries(Object.entries(EMULATOR.pages).map(([k, full]) => [k, { base: EMULATOR.local[k] ?? full, full }]));
  return (
    <>
      <p className="crumbs">
        <Link href="/">synthcoders.com</Link> / <Link href="/play">Play</Link> / Your file
      </p>
      <h1 style={{ marginBottom: 4 }}>Play your own firmware</h1>
      <p className="muted play-lead" style={{ marginTop: 0 }}>
        Open the .fwsc file your coding agent built and hear it, then put it on your synth from here. The file stays on your computer.
      </p>
      <OpenPlayer bases={bases} models={INSTALL_DEVICES} />
      <p className="small muted" style={{ marginTop: 18 }}>
        Emulation by{" "}
        <a href={EMULATOR.repo} rel="noopener">
          {EMULATOR.name}
        </a>{" "}
        by {EMULATOR.author} ({EMULATOR.license}).
      </p>
    </>
  );
}
