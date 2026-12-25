import { EditorialSection } from "@/components/Articles";
import { StartPage } from "@/components/StartPage";
import ratings from "@/data/ratings.json";
import { articles, currentPick } from "@/lib/articles";
import { deviceOf, popular } from "@/lib/best";
import { SITE_NAME, SITE_URL, deviceTotal, firmwareOnly, firmwares, generatedAt, toCard } from "@/lib/catalog";
import { activeFeatures } from "@/lib/curation";
import { deviceOptions } from "@/lib/deviceOptions";

/** Screens shown beside the large firmware. */
const SHOTS = 4;

export default function Home() {
  const cards = firmwareOnly.map(toCard);
  const devices = deviceOptions();
  const byId = new Map(firmwares.map((f) => [f.id, f]));
  const picks = activeFeatures(Date.parse(generatedAt)).flatMap((feature) => (byId.has(feature.id) ? [feature.id] : []));
  const shots: Record<string, string[]> = {};
  for (const d of devices.filter((d) => d.choice)) {
    const [lead] = popular(cards.filter((c) => deviceOf(c) === d.key), picks, 1, new Set());
    const screens = lead && byId.get(lead.id)?.screens;
    if (screens?.length) shots[lead.id] = [...new Set([...(lead.image ? [lead.image] : []), ...screens])].slice(0, SHOTS);
  }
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
        shots={shots}
        generatedAt={generatedAt}
        initialRatings={ratings}
        siteUrl={SITE_URL}
        editorial={<EditorialSection big={big.filter(Boolean)} small={small} />}
      />
    </>
  );
}
