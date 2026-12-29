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
      <PageHead title="About synthcoders.com" here="About" text="Custom firmware for synths, samplers and grooveboxes, in one place." />
      <div className="prose">
        <p>
          We link to every project and host no firmware files. When you play or install one here, the file comes from the project&apos;s own
          GitHub. The list starts from <SourceCredit /> and public GitHub data. Last update: <time dateTime={generatedAt}>{generatedAt.slice(0, 10)}</time>.
        </p>

        <h2 id="safety">Flash safely</h2>
        <ol>
          <li>Back up your synth first.</li>
          <li>Check that the firmware is made for your exact model.</li>
          <li>Know how to get back to the official firmware before you start.</li>
          <li>Follow the maker&apos;s instructions.</li>
        </ol>
        <p className="note">Custom firmware can void your warranty or brick your device. You flash at your own risk.</p>

        <h2 id="installer">Installing from the browser</h2>
        <p>
          This works for the M-VAVE FM-1 and SMK-37, in Chrome or Edge on a computer. If the maker has an installer, the Install button takes
          you there. If not, we install the firmware from here, and you can tell us when something goes wrong. Makers can ask us to change
          this for their firmware.
        </p>
        <p>Our installer checks a few things:</p>
        <ul>
          <li>The file has to be exactly the one we checked (SHA-256). Otherwise nothing is written.</li>
          <li>The firmware has to match your model, so an FM-1 never gets one for the SMK-37.</li>
          <li>It never writes a bootloader or recovery package, and it leaves your other MIDI gear alone.</li>
          <li>If an install is interrupted, you can finish it later.</li>
          <li>The FM-1 page can put M-VAVE&apos;s own firmware back.</li>
        </ul>
        <p>
          The update code comes from the installer in{" "}
          <a href="https://github.com/hugelton/Felucca" rel="noopener">
            Felucca
          </a>{" "}
          by Leo Kuroshita (Hügelton Instruments). It is licensed GPL-3.0, and so is our version. For full backups and synths that no longer
          start, use{" "}
          <a href="https://github.com/jvitkauskas/m-flasher" rel="noopener">
            M-Flasher
          </a>
          .
        </p>

        <h2 id="images">Images</h2>
        <p>
          Screenshots come from the projects and link back to them, or show the firmware running in our browser player. The line drawings of
          the synths are ours. If you made a firmware and want another picture, or none, email us.
        </p>

        <h2 id="report">Report a listing</h2>
        <p>
          For malware, a broken build, a rights problem or anything else, email <code>report@synthcoders.com</code> with the page address.
        </p>
      </div>
    </>
  );
}
