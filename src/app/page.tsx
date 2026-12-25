import { EditorialSection } from "@/components/Articles";
import { StartPage } from "@/components/StartPage";
import ratings from "@/data/ratings.json";
import { articles, currentPick } from "@/lib/articles";
import { SITE_NAME, SITE_URL, deviceTotal, firmwareOnly, firmwares, generatedAt, toCard } from "@/lib/catalog";
import { activeFeatures } from "@/lib/curation";
import { deviceOptions } from "@/lib/deviceOptions";

export default function Home() {
  const cards = firmwareOnly.map(toCard);
  const devices = deviceOptions();
  const known = new Set(firmwares.map((f) => f.id));
  const picks = activeFeatures(Date.parse(generatedAt)).flatMap((feature) => (known.has(feature.id) ? [feature.id] : []));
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
      <StartPage
        cards={cards}
        devices={devices}
        picks={picks}
        generatedAt={generatedAt}
        initialRatings={ratings}
        siteUrl={SITE_URL}
        editorial={<EditorialSection big={big.filter(Boolean)} small={small} />}
      />
    </>
  );
}
