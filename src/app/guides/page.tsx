import type { Metadata } from "next";
import { ArticleTile, PickCard } from "@/components/Articles";
import { PageHead } from "@/components/PageHead";
import { Section } from "@/components/Section";
import { articles, currentPick } from "@/lib/articles";

export const metadata: Metadata = {
  title: "Guides, maker portraits and the pick of the week",
  description:
    "Which custom firmware to start with, the best firmware for your synth, the people who make it, and one firmware picked by the editors every week.",
  alternates: { canonical: "/guides" },
};

export default function GuidesPage() {
  const pick = currentPick();
  const guides = articles.filter((a) => a.kind === "guide");
  const reports = articles.filter((a) => a.kind === "report");
  const makers = articles.filter((a) => a.kind === "maker");
  const earlierPicks = articles.filter((a) => a.kind === "pick" && a !== pick);

  const grid = (id: string, title: string, list: typeof articles) =>
    list.length > 0 && (
      <Section id={id} title={title}>
        <ul className="m-0 grid list-none grid-cols-1 gap-x-6 gap-y-11 p-0 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((a) => (
            <li key={a.slug}>
              <ArticleTile a={a} />
            </li>
          ))}
        </ul>
      </Section>
    );

  return (
    <>
      <PageHead title="Guides and stories" here="Guides" text="Where to start, what is worth installing on your synth, and the people who write the firmware. Written by the synthcoders editors from the projects' own documentation." />

      {pick && (
        <section aria-label="Pick of the week" className="mt-10 max-w-[820px] max-sm:mt-7">
          <PickCard a={pick} />
        </section>
      )}

      {grid("reports-h", "Reports", reports)}
      {grid("guides-h", "Guides", guides)}
      {grid("makers-h", "Maker portraits", makers)}
      {grid("picks-h", "Earlier picks of the week", earlierPicks)}
    </>
  );
}
