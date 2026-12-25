import { groupName } from "./categories";

/** The fields a search looks at: a catalog card or an entry of /api/search. */
export type Searchable = { name: string; description: string; category: string; owner?: string | null; deviceLabel?: string };

/** What people type, and what the catalog calls it: "relaxing" is nowhere in the texts, "ambient" is. */
const MEANS: [RegExp, RegExp][] = [
  [/^(calm\w*|relax\w*|chill\w*|quiet|soft\w*|sleep\w*|medit\w*|peaceful)$/, /ambient|\bpads?\b|sleep|lullab|calm/i],
  [/^(drums?|drumming|rhythms?|beats?)$/, /drum|beat|groove|808|909/i],
  [/^(techno|house|acid|rave|dance|club)$/, /acid|303|909|techno|\bdub/i],
  [/^(hiphop|lofi|rap|trap)$/, /hip.?hop|lo-?fi|sampler|sampling|breakbeat|808/i],
  [/^(piano|organ|keys)$/, /piano|rhodes|organ|wurli/i],
  [/^(guitar|harp|strings?)$/, /guitar|string|pluck|strum|harp/i],
  [/^(kids?|child\w*|baby)$/, /child|kids|\btoy/i],
  [/^(songs?|melod\w*|tunes?)$/, /song|melod|arranger|sequencer/i],
  [/^(scary|spooky|horror|creepy|dark\w*)$/, /dark|horror|dungeon|ghoul|doom|drone/i],
  [/^(bass\w*)$/, /bass|303/i],
  [/^(sampl\w*|record\w*|mic|microphone)$/, /sampl|record|microphone/i],
  [/^(games?|gaming|funny|joke)$/, /\bgame|\btoy|arcade/i],
  [/^(auto\w*|itself|alone|random)$/, /self-playing|generative|by itself/i],
];
/** Words that say nothing about the firmware. */
const FILLER = /^(a|an|the|for|with|some|my|i|want|to|and|of|like|music|sounds?|firmwares?|something)$/;

/**
 * How well an entry fits what someone typed, 0 for not at all. A hit in the name counts most, then the words
 * themselves anywhere, then what they usually mean.
 */
export function searchScore(query: string) {
  const text = query.trim().toLowerCase().replace(/hip[\s-]?hop/g, "hiphop").replace(/lo[\s-]?fi\b/g, "lofi");
  const all = text.split(/\s+/).filter(Boolean);
  const telling = all.filter((w) => !FILLER.test(w));
  const words = telling.length ? telling : all;
  return (e: Searchable): number => {
    if (!words.length) return 1;
    const name = e.name.toLowerCase();
    if (name.startsWith(text)) return 4;
    if (name.includes(text)) return 3;
    const where = `${e.name} ${e.owner ?? ""} ${e.description} ${e.category} ${groupName(e.category)} ${e.deviceLabel ?? ""}`;
    const low = where.toLowerCase();
    if (words.every((w) => low.includes(w))) return 2;
    return words.every((w) => low.includes(w) || MEANS.some(([typed, meant]) => typed.test(w) && meant.test(where))) ? 1 : 0;
  };
}

/** The header's search tells a list that is already open what to look for (no page change, so no new address to read). */
export const QUERY_EVENT = "synthcoders:query";
