import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { deviceTotal, firmwareOnly, playable } from "@/lib/catalog";

// The picture a shared link shows (Reddit, Discord, chat apps) for every page without one of its own:
// start page, device lists, /new, /play and the rest. Firmware and guide pages keep their screenshot.
export const alt = "synthcoders.com: custom and vibe-coded firmware for synths and music gear";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const icon = await readFile(join(process.cwd(), "src/app/icon.svg"));
  const stats = [`${firmwareOnly.length} firmwares`, `${deviceTotal} devices`, `${playable().length} playable in the browser`];
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#0f1213", color: "#f5f8f8" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`data:image/svg+xml;base64,${icon.toString("base64")}`} width={88} height={88} alt="" />
          <div style={{ display: "flex", fontSize: 52, fontWeight: 700, letterSpacing: -2 }}>
            <span>synth</span>
            <span style={{ color: "#7fb3b0" }}>coders</span>
            <span style={{ color: "#a0abab" }}>.com</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 76, fontWeight: 700, lineHeight: 1.05, letterSpacing: -3 }}>
          <span>The biggest custom firmware inventory</span>
          <span style={{ color: "#7fb3b0" }}>for your music gear.</span>
        </div>
        <div style={{ display: "flex", gap: 16 }}>
          {stats.map((s) => (
            <span key={s} style={{ display: "flex", padding: "12px 24px", borderRadius: 999, border: "2px solid #354041", fontSize: 30, color: "#c8d1d1" }}>
              {s}
            </span>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
