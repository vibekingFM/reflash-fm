"use client";

import { MakeCard, MakeSteps } from "./MakeCard";
import { More } from "./Section";

/** The start page's invitation to make a firmware: three steps, and the text to copy. */
export function MakeBand({ synth, device, plays, siteUrl }: { synth: string; device: string; /** our player runs this synth */ plays: boolean; siteUrl: string }) {
  return (
    // (on a phone the card comes right under the heading)
    <section aria-labelledby="make-h" className="mt-18 grid items-center gap-x-16 gap-y-7 max-sm:mt-13 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:grid-rows-[1fr_auto_auto_1fr]">
      <h2 id="make-h" className="m-0 text-[40px] leading-[1.06] font-bold tracking-[-0.04em] max-sm:text-[29px] max-sm:leading-[1.1] lg:row-start-2">
        Nothing fits? <span className="inline-block text-accent">Make your own.</span>
      </h2>
      <MakeCard synth={synth} what="a new firmware" forSynth={<span className="whitespace-nowrap">{synth}</span>} siteUrl={siteUrl} className="lg:col-start-2 lg:row-span-4 lg:row-start-1" />
      <div className="lg:row-start-3">
        <MakeSteps plays={plays} />
        <p className="mt-7 mb-0">
          <More href={`/build?synth=${device}`}>Change an existing one</More>
        </p>
      </div>
    </section>
  );
}
