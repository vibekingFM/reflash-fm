import type { Metadata } from "next";
import Link from "next/link";
import { source } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Submit your firmware",
  description: "Get your custom synth firmware listed on synthcoders automatically: tag your GitHub repo and add a synthcoders.json file.",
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
        <Link href="/">synthcoders</Link> / Submit
      </p>
      <h1>Get your firmware listed</h1>
      <p className="lead" style={{ color: "var(--text-2)" }}>
        No form and no waiting for approval. synthcoders finds open source firmware on GitHub and updates itself.
      </p>

      <h2>1. Tag your repository</h2>
      <p>
        Add the GitHub topic <code>synthcoders-firmware</code> to your repository. The crawler checks for new tagged
        repositories every few hours.
      </p>

      <h2>2. Add a synthcoders.json file</h2>
      <p>Put this file in the root of your repository. Only name, device and category are required.</p>
      <pre>
        <code>{manifest}</code>
      </pre>

      <h2>3. Publish a release</h2>
      <p>
        Your listing goes live when the repository is public, has a license and has at least one GitHub release. New
        releases show up automatically. Screenshots, the demo and compatibility come from your manifest.
      </p>

      <h2>What gets checked automatically</h2>
      <ul>
        <li>The source is public and has a license.</li>
        <li>The release exists, and its files match their checksums.</li>
        <li>The manifest is valid and names a known device.</li>
        <li>Listings with several community problem reports are hidden until the developer responds.</li>
      </ul>

      <p className="note">
        Prototype note: auto-discovery via the topic and manifest is the planned flow. Today the catalog is built from{" "}
        <a href={source.url} rel="noopener">
          {source.name}
        </a>
        . To be listed now, add your project there with a pull request.
      </p>
    </div>
  );
}
