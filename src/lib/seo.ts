// Small helpers for what search engines show: the title (about 60 characters, our " · synthcoders.com" included)
// and the description (about 155 characters).

const SUFFIX = " · synthcoders.com".length;

/** Search results show about 155 characters; cut a longer text at a word. */
export function snippet(text: string, max = 155) {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,.;:]$/, "")}…`;
}

/** The title with an addition that helps people pick the result, when it still fits in a search result's line. */
export function fitTitle(base: string, addition: string, max = 62) {
  return base.length + addition.length + SUFFIX <= max ? `${base}${addition}` : base;
}

/** A description built from a lead and short extras: the lead is cut so that the extras always stay whole. */
export function describe(lead: string, extras: string[], max = 158) {
  const tail = extras.filter(Boolean).join(" ");
  if (!tail) return snippet(lead, max);
  return `${snippet(lead, Math.max(60, max - tail.length - 1))} ${tail}`;
}
