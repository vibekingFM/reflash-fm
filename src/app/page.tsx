import { EditorialSection } from "@/components/Articles";
import { StartPage, type Pick } from "@/components/StartPage";
import { deviceOptions } from "@/lib/deviceOptions";
import { articles, currentPick } from "@/lib/articles";
import { activeFeatures } from "@/lib/curation";
import { SITE_NAME, SITE_URL, deviceTotal, firmwareOnly, firmwares, generatedAt, toCard } from "@/lib/catalog";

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
    </>
  );
}
