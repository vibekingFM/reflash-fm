import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { SourceCredit } from "@/components/SourceCredit";

export const metadata: Metadata = {
  title: "Submit your firmware",
  description: "Get your custom synth firmware listed on synthcoders.com automatically: tag your GitHub repo, publish a release, show a screenshot.",
  alternates: { canonical: "/submit" },
};

export default function SubmitPage() {
  return (
    <>
      <PageHead title="Get your firmware listed" here="Submit" text="Free, without a form. We find your project on GitHub and keep it up to date." />
      <div className="prose">
        <h2>1. Tag your repository</h2>
        <p>
          Add the GitHub topic <code>synthcoders-firmware</code> and name the synth in the description, for example &ldquo;Custom
          firmware for the Elektron Digitakt&rdquo;. We look for new projects once a week.
        </p>

        <h2>2. Publish a release</h2>
        <p>
          The repository has to be public and needs a license and a GitHub release. For the M-VAVE FM-1 and SMK-37, attach the{" "}
          <code>.fwsc</code> file: then people can play it in the browser and install it.
        </p>

        <h2>3. Show the screen</h2>
        <p>Put one or two screenshots near the top of your README. A link to a short video is shown too.</p>

        <h2>Already listed?</h2>
        <p>
          We also take projects from <SourceCredit /> and from GitHub&apos;s search. If something is wrong or missing,{" "}
          <a href="https://github.com/vibekingFM/reflash-fm/issues" rel="noopener">
            tell us on GitHub
          </a>
          .
        </p>
      </div>
    </>
  );
}
