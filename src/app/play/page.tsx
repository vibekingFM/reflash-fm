import type { Metadata } from "next";
import Link from "next/link";
import { Thumb } from "@/components/Thumb";
import { EMULATOR, deviceTitle, getDevice, playable, playerHref } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "M-VAVE FM-1 and SMK-37 emulator online: play firmware in your browser",
  description:
    "An M-VAVE FM-1 and SMK-37 emulator in your browser: play real custom firmware before you flash it, with your computer keyboard or a MIDI keyboard. Free, nothing to install.",
  alternates: { canonical: "/play" },
};

export default function PlayIndex() {
  const groups = new Map<string, ReturnType<typeof playable>>();
  for (const f of playable().sort((x, y) => (y.github?.stars ?? 0) - (x.github?.stars ?? 0))) {
    const key = `${f.brand}/${f.device}`;
    groups.set(key, [...(groups.get(key) ?? []), f]);
  }

  return (
    <>
      <section className="hero" style={{ paddingBottom: 8 }}>
        <h1>
          Play before you <span className="accent">flash</span>.
        </h1>
        <p className="lead">
          {playable().length} firmwares run right here in your browser, in an emulator of the M-VAVE FM-1 and SMK-37: the
          real package on an emulated device, nothing installed. Play it with your computer keyboard or a MIDI keyboard,
          then install it in one click if you like it.
        </p>
        <p>
          <Link href="/play/open">Play a .fwsc file of your own</Link>
        </p>
      </section>

      {[...groups].map(([key, list]) => {
        const [b, d] = key.split("/");
        const hit = getDevice(b, d)!;
        return (
          <section key={key} id={`${b}-${d}`} aria-labelledby={`${b}-${d}-h`}>
            <h2 id={`${b}-${d}-h`}>
              {deviceTitle(hit.brand, hit.device)} <span className="muted small">{list.length} playable</span>
            </h2>
            <ul className="card-grid">
              {list.map((f) => (
                <li key={f.id}>
                  <Link href={playerHref(f)!} className="fw-card">
                    <Thumb name={f.name} category={f.category} src={f.image?.src} display={f.image?.display} logo={f.image?.logo} owner={f.github?.owner} height={118} />
                    <span className="fw-name">{f.name}</span>
                    <span className="fw-meta">{f.category}</span>
                    <span className="fw-desc">{f.description}</span>
                    <span className="fw-foot">
                      <span className="badge badge-accent">▶ Play</span>
                      {f.github?.stars != null && <span title="GitHub stars">★ {f.github.stars}</span>}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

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
