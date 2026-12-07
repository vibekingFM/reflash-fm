import { PlayCircle } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { EditorialSection } from "@/components/Articles";
import { GlobalSearch } from "@/components/GlobalSearch";
import { StartPage, type Pick } from "@/components/StartPage";
import { deviceOptions } from "@/lib/deviceOptions";
import { articles, currentPick } from "@/lib/articles";
import { activeFeatures } from "@/lib/curation";
import { SITE_NAME, SITE_URL, deviceTotal, firmwareOnly, firmwares, generatedAt, playable, toCard } from "@/lib/catalog";

export default function Home() {
  const cards = firmwareOnly.map(toCard);
  const devices = deviceOptions();
  const byId = new Map(firmwares.map((f) => [f.id, f]));
  const picks: Pick[] = activeFeatures(Date.parse(generatedAt)).flatMap((feature) => {
    const f = byId.get(feature.id);
    return f ? [{ feature, card: toCard(f) }] : [];
  });
  const pick = currentPick();
  // Two large (this week's pick and the newest story), four small (docs/KONZEPT.md).
  const rest = articles.filter((a) => a !== pick && a.kind !== "pick");
  const big = pick ? [pick, rest[0]] : rest.slice(0, 2);
  const small = rest.filter((a) => !big.includes(a)).slice(0, 4);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    description: `Directory of custom, open source and vibe-coded firmware for ${deviceTotal} music devices.`,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <StartPage cards={cards} devices={devices} picks={picks} generatedAt={generatedAt} editorial={<EditorialSection big={big.filter(Boolean)} small={small} />} />

      <section aria-labelledby="search-h" className="mt-16 grid gap-8 lg:grid-cols-2">
        <div>
          <h2 id="search-h" className="m-0 text-2xl font-bold tracking-tight">
            Looking for one in particular?
          </h2>
          <div className="mt-4 [&_.search-row]:m-0">
            <GlobalSearch cards={firmwares.map(toCard)} placeholder={`Search ${firmwares.length} firmwares and tools`} />
          </div>
        </div>
        <div className="flex flex-col items-start gap-4 rounded-2xl border border-line p-6">
          <h2 className="m-0 text-2xl font-bold tracking-tight">Play before you flash</h2>
          <p className="m-0 max-w-[60ch] text-fg-2">
            {playable().length} FM-1 and SMK-37 firmwares run in your browser on an emulated device, with your computer keyboard or a
            MIDI keyboard.
          </p>
          <Link href="/play" className="inline-flex h-11 items-center gap-2 rounded-xl bg-accent px-5 font-semibold text-on-accent no-underline active:scale-[0.98]">
            <PlayCircle size={20} weight="fill" aria-hidden="true" />
            Open the player
          </Link>
        </div>
      </section>
    </>
  );
}
