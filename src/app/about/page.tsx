import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { SourceCredit } from "@/components/SourceCredit";
import { generatedAt } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "About, safety and takedown",
  description: "How synthcoders.com works, how to flash custom firmware safely, and how to report a listing.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <PageHead title="About synthcoders.com" here="About" text="What this site is, how to flash safely, and how to report a listing." />
      <div className="prose">
      <p>
        synthcoders.com is a directory of custom, open source and vibe-coded firmware for synthesizers, samplers, grooveboxes
        and other music gear. It links to each project and does not host firmware files: packages for the browser
        installer are passed through from the project&apos;s own GitHub release or repository.
      </p>
      <p>
        The catalog starts from <SourceCredit /> and is enriched with public GitHub data. Last update:{" "}
        <time dateTime={generatedAt}>{generatedAt.slice(0, 10)}</time>.
      </p>

      <h2 id="safety">Flash safely</h2>
      <ol>
        <li>Back up your device before you write anything. Many installers can save the full flash first.</li>
        <li>Check that the firmware supports your hardware revision.</li>
        <li>Find the way back to stock firmware before you start.</li>
        <li>Use the developer&apos;s own installer and instructions, or ours where it is offered.</li>
      </ol>

      <h2 id="installer">The browser installer (M-VAVE FM-1 and SMK-37)</h2>
      <p>
        Many FM-1 and SMK-37 firmwares come with their maker&apos;s own browser installer. Then the Install button takes
        you there: it can set up more than the firmware file, and its maker supports it. Makers can ask us to change
        that for their firmware, either way.
      </p>
      <p>
        For firmwares without an installer of their own, synthcoders.com installs them straight from Chrome or Edge,
        using the devices&apos; own update over USB MIDI (Web MIDI with SysEx). If such an install goes wrong, tell us,
        not the maker. What it checks:
      </p>
      <ul>
        <li>
          Every package is downloaded when the catalog is built, checked as an FM-1 update package and pinned by its
          SHA-256. In your browser, the package must match that checksum exactly, or nothing is written.
        </li>
        <li>
          The device must report the same model as the package (FM-1 or MKE-P37 for the SMK-37). An FM-1 never receives
          an SMK-37 package and the other way round.
        </li>
        <li>Bootloader and recovery packages are never offered, only firmware.</li>
        <li>Only MIDI ports named like these devices are contacted, so other gear on your computer is left alone.</li>
        <li>
          The device stays in update mode until a write completes, so an interrupted install can be finished. The way
          back is one click on the FM-1 page: M-VAVE&apos;s own firmware, checked against its published checksum.
        </li>
      </ul>
      <p>
        The update protocol code is a port of the installer in{" "}
        <a href="https://github.com/hugelton/Felucca" rel="noopener">
          Felucca
        </a>{" "}
        by Leo Kuroshita (Hügelton Instruments), licensed GPL-3.0. Our port is GPL-3.0 as well. For backups of the whole
        flash and for units that no longer start, use{" "}
        <a href="https://github.com/jvitkauskas/m-flasher" rel="noopener">
          M-Flasher
        </a>
        .
      </p>
      <p className="note">Custom firmware can void your warranty or brick your device. You flash at your own risk.</p>

      <h2 id="images">Images</h2>
      <p>
        Firmware screenshots come from each project&apos;s own repository on GitHub and link back to it. For devices with a
        known display, such as the M-VAVE FM-1, we show the developer&apos;s own captures of the screen. Developers who prefer
        a different image, or none, can email us. Device drawings are our own line drawings, measured from the makers&apos;
        manuals and product photos where we have them, otherwise a general form.
      </p>

      <h2 id="report">Report a listing</h2>
      <p>
        To report malware, a broken build, a rights problem or anything else, email <code>report@synthcoders.com</code> with
        the page address. Reports are reviewed and handled promptly.
      </p>
      </div>
    </>
  );
}
