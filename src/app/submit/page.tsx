import type { Metadata } from "next";
import Link from "next/link";
import { SourceCredit } from "@/components/SourceCredit";

export const metadata: Metadata = {
  title: "Submit your firmware",
  description: "Get your custom synth firmware listed on synthcoders.com automatically: tag your GitHub repo and add a synthcoders.json file.",
  alternates: { canonical: "/submit" },
};

const manifest = `{
  "$schema": "https://synthcoders.com/schema/synthcoders.v1.json",
  "name": "Driftwood",
  "device": "m-vave/fm-1",
  "category": "Synth",
  "summary": "Six-voice FM synth with a step sequencer.",
  "screenshots": ["docs/screen-main.png"],
  "demo": "https://www.youtube.com/watch?v=...",
  "compatibility": {
    "hardware": ["rev-a", "rev-b"],
    "requires_stock_firmware": ">=15"
  },
  "install": { "method": "webmidi-sysex", "asset": "driftwood.syx" },
  "restore": "https://github.com/you/driftwood#restore",
  "ai_assisted": true
}`;

export default function SubmitPage() {
  return (
    <div className="prose">
      <p className="crumbs">
        <Link href="/">synthcoders.com</Link> / Submit
      </p>
      <h1>Get your firmware listed</h1>
      <p className="lead" style={{ color: "var(--text-2)" }}>
        No form and no waiting for approval. synthcoders.com finds open source firmware on GitHub and updates itself.
      </p>

      <h2>1. Tag your repository</h2>
      <p>
        Add the GitHub topic <code>synthcoders-firmware</code> to your repository and name the device in its description,
        for example &ldquo;Custom firmware for the Elektron Digitakt&rdquo;. The catalog looks for tagged repositories once a
        week and takes the description from your repository.
      </p>

      <h2>2. Publish a release</h2>
      <p>
        A public repository with a license and a GitHub release is all it takes. New releases show up by themselves. For
        the M-VAVE FM-1 and SMK-37, attach the <code>.fwsc</code> file to the release: the listing then gets an Install
        button and runs in the web player, and we take a screenshot of it in the emulator.
      </p>

      <h2>3. Screenshots and controls (coming next)</h2>
      <p>
        A <code>synthcoders.json</code> file in the root of your repository will let you choose the screenshots and
        describe what each button does, shown right on the emulator. Name, device and category are the only required
        fields.
      </p>
      <pre>
        <code>{manifest}</code>
      </pre>

      <h2>Found without tagging</h2>
      <p>
        Many projects are listed before their makers do anything: the catalog also reads the open lists{" "}
        <SourceCredit /> and searches GitHub for each device once a week. Something wrong or missing? Open an issue on{" "}
        <a href="https://github.com/vibekingFM/reflash-fm/issues" rel="noopener">
          our repository
        </a>
        .
      </p>
    </div>
  );
}
