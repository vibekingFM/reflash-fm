import type { Metadata } from "next";
import Link from "next/link";
import { SourceCredit } from "@/components/SourceCredit";

export const metadata: Metadata = {
  title: "Submit your firmware",
  description: "Get your custom synth firmware listed on synthcoders.com automatically: tag your GitHub repo, publish a release, show a screenshot.",
  alternates: { canonical: "/submit" },
};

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

      <h2>3. Show what it looks like</h2>
      <p>
        Put one or two screenshots of the screen near the top of your README. The catalog picks the best one for your
        listing, links it back to your repository and refreshes it every day. A short video link in the README is shown
        too.
      </p>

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
