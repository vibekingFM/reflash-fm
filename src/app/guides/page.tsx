import type { Metadata } from "next";
import Link from "next/link";
import { ArticleTile, PickCard } from "@/components/Articles";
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
      <section aria-labelledby={id} className="mt-14">
        <h2 id={id} className="m-0 border-b border-line-strong pb-2 text-[26px] leading-tight font-bold tracking-[-0.03em]">
          {title}
        </h2>
        <ul className="m-0 mt-4 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((a) => (
            <li key={a.slug}>
              <ArticleTile a={a} />
            </li>
          ))}
        </ul>
      </section>
    );

  return (
    <>
      <p className="crumbs">
        <Link href="/">synthcoders.com</Link> / Guides
      </p>
      <h1 className="m-0 mt-4 text-[30px] leading-[1.05] font-extrabold tracking-[-0.035em] md:text-[40px]">Guides and stories</h1>
      <p className="m-0 mt-3 max-w-[62ch] text-lg text-fg-2">
        Where to start, what is worth installing on your synth, and the people who write the firmware. Written by the
        synthcoders editors from the projects&apos; own documentation.
      </p>

      {pick && (
        <section aria-label="Pick of the week" className="mt-10 max-w-[720px]">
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
