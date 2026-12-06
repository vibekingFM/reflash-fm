"use client";

/* eslint-disable @next/next/no-img-element -- screenshots are hotlinked from the makers' repositories */
import {
  ArrowDown,
  ArrowSquareOut,
  ArrowUp,
  CheckCircle,
  Eye,
  EyeSlash,
  FloppyDisk,
  MagnifyingGlass,
  SignOut,
  Star,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import Link from "next/link";
import { startTransition, useEffect, useState } from "react";
import { load, login, logout, save, type LoadResult } from "@/app/admin/actions";
import type { Curation, EditorRating, Tier, TierEntry } from "@/lib/curation";

export type AdminEntry = {
  id: string;
  name: string;
  device: string;
  description: string;
  image: string | null;
  kind: "firmware" | "tool";
  owner: string | null;
  /** What the import decided, and why. */
  autoTier: Tier;
  reasons: string[];
  picture: "good" | "ok" | "weak" | "none";
  stars: number;
  createdAt: string | null;
};

const TIER_LABEL: Record<Tier, string> = { top: "Empfohlen", normal: "Normal", experiment: "Experiment", outdated: "Veraltet" };
const TIER_HELP: Record<Tier, string> = {
  top: "Startseite und oben in den Listen",
  normal: "in den Listen",
  experiment: "zugeklappt am Ende der Listen",
  outdated: "zugeklappt am Ende der Listen",
};
const PICTURE_LABEL = { good: "gutes Bild", ok: "Bild ok", weak: "schwaches Bild", none: "kein Bild" } as const;
/** The import's reasons, in German for the owner. */
const reasonDe = (r: string) =>
  r
    .replace("no release", "kein Release")
    .replace("no picture", "kein Bild")
    .replace("weak picture", "schwaches Bild")
    .replace("no license", "keine Lizenz")
    .replace("short description", "kurze Beschreibung")
    .replace("brand new", "ganz neu")
    .replace("archived by its maker", "vom Maker archiviert")
    .replace(/no change for (\d+) years?/, "seit $1 Jahr(en) unverändert")
    .replace(/^(\d+) stars$/, "$1 GitHub-Sterne");
const REVIEW_PAGE = 30;

/** A feature while it is being edited: the article as one text, paragraphs split by a blank line. */
type Draft = { id: string; kicker: string; until: string; text: string };
type Hidden = Curation["hidden"][number];

const today = () => new Date().toISOString().slice(0, 10);
const inDays = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
const toDrafts = (c: Curation): Draft[] => c.features.map((f) => ({ id: f.id, kicker: f.kicker, until: f.until, text: f.article.join("\n\n") }));
const toCuration = (drafts: Draft[], hidden: Hidden[], tiers: TierEntry[], ratings: EditorRating[]): Curation => ({
  features: drafts.map((d) => ({
    id: d.id,
    kicker: d.kicker.trim(),
    until: d.until,
    article: d.text
      .split(/\n\s*\n/)
      .map((p) => p.replace(/\s+/g, " ").trim())
      .filter(Boolean),
  })),
  hidden,
  tiers,
  ratings,
});

const input =
  "w-full rounded-lg border border-line-strong bg-bg px-3 py-2 text-[15px] text-fg outline-none placeholder:text-fg-3 focus:border-accent";
const small = "inline-flex h-9 items-center gap-1.5 rounded-lg border border-line-strong bg-transparent px-3 text-sm text-fg-2 hover:text-fg disabled:opacity-40";

function Thumb({ e, big = false }: { e?: AdminEntry; big?: boolean }) {
  const size = big ? "h-24 w-32" : "size-14";
  return e?.image ? (
    <img src={e.image} alt="" loading="lazy" referrerPolicy="no-referrer" className={`${size} shrink-0 rounded bg-black ${big ? "object-contain" : "object-cover"}`} />
  ) : (
    <span className={`flex ${size} shrink-0 items-center justify-center rounded bg-surface p-1 text-center font-mono text-[9px] leading-tight text-fg-3`}>
      {e?.name ?? "?"}
    </span>
  );
}

export function AdminApp({ entries, generatedAt }: { entries: AdminEntry[]; generatedAt: string }) {
  const byId = new Map(entries.map((e) => [e.id, e]));
  const [status, setStatus] = useState<LoadResult | null>(null);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [hidden, setHidden] = useState<Hidden[]>([]);
  const [tiers, setTiers] = useState<TierEntry[]>([]);
  const [ratings, setRatings] = useState<EditorRating[]>([]);
  const [reviewTier, setReviewTier] = useState<Tier>("experiment");
  const [onlyOpen, setOnlyOpen] = useState(true);
  const [reviewQuery, setReviewQuery] = useState("");
  const [reviewShown, setReviewShown] = useState(REVIEW_PAGE);
  const [sha, setSha] = useState<string | null>(null);
  const [saved, setSaved] = useState("");
  const [log, setLog] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [hiding, setHiding] = useState<{ id: string; reason: string } | null>(null);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string; link?: string } | null>(null);

  function apply(r: LoadResult) {
    setStatus(r);
    if (r.state !== "ok") return;
    setDrafts(toDrafts(r.curation));
    setHidden(r.curation.hidden);
    setTiers(r.curation.tiers);
    setRatings(r.curation.ratings);
    setSha(r.sha);
    // Compare in the editor's own shape, so field order or spacing in the file never counts as a change.
    setSaved(JSON.stringify(toCuration(toDrafts(r.curation), r.curation.hidden, r.curation.tiers, r.curation.ratings)));
    setLog([]);
  }

  useEffect(() => {
    startTransition(async () => apply(await load()));
  }, []);

  const current = toCuration(drafts, hidden, tiers, ratings);
  const dirty = status?.state === "ok" && JSON.stringify(current) !== saved;
  const note = (s: string) => setLog((l) => (l.includes(s) ? l : [...l, s]));
  const featured = new Set(drafts.map((d) => d.id));
  const hiddenSet = new Set(hidden.map((h) => h.id));
  const name = (id: string) => byId.get(id)?.name ?? id;

  // ---------------------------------------------------------------- actions
  const feature = (e: AdminEntry) => {
    setDrafts((d) => [...d, { id: e.id, kicker: e.device, until: inDays(14), text: e.description }]);
    note(`Feature: ${e.name}`);
    setMessage(null);
  };
  const unfeature = (id: string) => {
    setDrafts((d) => d.filter((x) => x.id !== id));
    note(`Feature entfernt: ${name(id)}`);
  };
  const move = (i: number, by: number) =>
    setDrafts((d) => {
      const n = [...d];
      [n[i], n[i + by]] = [n[i + by], n[i]];
      return n;
    });
  const edit = (id: string, patch: Partial<Draft>) => {
    setDrafts((d) => d.map((x) => (x.id === id ? { ...x, ...patch } : x)));
    note(`Text: ${name(id)}`);
  };
  const hide = () => {
    if (!hiding) return;
    setHidden((h) => [...h, { id: hiding.id, reason: hiding.reason.trim(), at: today() }]);
    setDrafts((d) => d.filter((x) => x.id !== hiding.id));
    note(`Ausgeblendet: ${name(hiding.id)}`);
    setHiding(null);
  };
  const mine = new Map(tiers.map((t) => [t.id, t.tier]));
  const setTier = (e: AdminEntry, tier: Tier | null) => {
    setTiers((t) => [...t.filter((x) => x.id !== e.id), ...(tier ? [{ id: e.id, tier, at: today() }] : [])]);
    note(tier ? `${TIER_LABEL[tier]}: ${e.name}` : `Stufe automatisch: ${e.name}`);
    setMessage(null);
  };
  const myStars = new Map(ratings.map((r) => [r.id, r.stars]));
  const setStars = (e: AdminEntry, stars: number | null) => {
    setRatings((r) => [...r.filter((x) => x.id !== e.id), ...(stars ? [{ id: e.id, stars, at: today() }] : [])]);
    note(stars ? `Redaktions-Wertung ${stars}/5: ${e.name}` : `Redaktions-Wertung entfernt: ${e.name}`);
    setMessage(null);
  };
  const unhide = (id: string) => {
    setHidden((h) => h.filter((x) => x.id !== id));
    note(`Wieder sichtbar: ${name(id)}`);
  };

  async function onSave() {
    setBusy(true);
    setMessage(null);
    const r = await save(current, sha, log.join(", "));
    setBusy(false);
    if (!r.ok) return setMessage({ ok: false, text: r.error });
    setSha(r.sha);
    setSaved(JSON.stringify(current));
    setLog([]);
    setMessage({ ok: true, text: `Gespeichert (${r.branch}). In etwa zwei Minuten ist es auf der Seite.`, link: r.commit });
  }

  async function onLogin(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const ok = await login(password);
    setBusy(false);
    setPassword("");
    if (!ok) return setMessage({ ok: false, text: "Falsches Passwort." });
    setMessage(null);
    apply(await load());
  }

  // ---------------------------------------------------------------- not logged in
  if (!status) return <p className="mt-16 text-fg-3">Lädt…</p>;
  if (status.state === "no-password")
    return (
      <section className="mx-auto mt-16 max-w-[56ch]">
        <h1 className="m-0 text-3xl font-bold tracking-tight">Admin ist noch nicht eingerichtet</h1>
        <p className="mt-3 text-fg-2">
          Trag <code>ADMIN_PASSWORD</code> in Vercel ein (Settings, Environment Variables) und lass die Seite neu bauen.
        </p>
      </section>
    );
  if (status.state === "login")
    return (
      <form onSubmit={onLogin} className="mx-auto mt-16 flex max-w-sm flex-col gap-3">
        <h1 className="m-0 text-3xl font-bold tracking-tight">Admin</h1>
        <label className="text-sm text-fg-2" htmlFor="pw">
          Passwort
        </label>
        <input id="pw" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={input} autoFocus />
        <button type="submit" disabled={busy || !password} className="h-11 rounded-[10px] border-0 bg-accent font-semibold text-on-accent disabled:opacity-50">
          {busy ? "Prüfe…" : "Anmelden"}
        </button>
        {message && <p className="m-0 text-sm text-[#ff8a7a]">{message.text}</p>}
      </form>
    );

  // ---------------------------------------------------------------- editor
  const q = query.trim().toLowerCase();
  const results = q
    ? entries.filter((e) => `${e.name} ${e.device} ${e.owner ?? ""} ${e.id}`.toLowerCase().includes(q)).slice(0, 40)
    : [];

  return (
    <div className="pb-28">
      <header className="mt-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="m-0 text-4xl font-black tracking-[-0.04em]">Redaktion</h1>
          <p className="m-0 mt-2 max-w-[70ch] text-fg-2">
            Firmwares für die Startseite auswählen und schlechte Einträge ausblenden. Erst „Speichern“ ändert etwas, die Seite
            zeigt es dann nach etwa zwei Minuten.
          </p>
        </div>
        <button type="button" onClick={() => startTransition(async () => { await logout(); apply(await load()); })} className={small}>
          <SignOut size={16} aria-hidden="true" />
          Abmelden
        </button>
      </header>

      {!status.canSave && (
        <p className="mt-6 flex items-center gap-2 rounded-lg border border-[#ff8a7a]/40 px-4 py-3 text-sm text-[#ffb3a8]">
          <WarningCircle size={18} aria-hidden="true" />
          Speichern ist noch nicht eingerichtet: <code>ADMIN_GITHUB_TOKEN</code> fehlt in Vercel. Ausprobieren geht, Speichern nicht.
        </p>
      )}

      {/* -------------------------------------------------------------- features */}
      <section aria-labelledby="f-h" className="mt-10">
        <h2 id="f-h" className="m-0 border-b border-fg pb-2 font-mono text-[13px] font-semibold tracking-[0.08em] uppercase">
          Auf der Startseite · {drafts.length}
        </h2>
        <p className="m-0 mt-2 text-sm text-fg-3">Alle Features stehen gleichberechtigt untereinander, in dieser Reihenfolge; die ersten 4 werden gezeigt. Sichtbar ist die Kurzbeschreibung des Makers, der Artikel klappt mit „Read more“ auf. Absätze: eine Leerzeile dazwischen. Die Texte erscheinen auf der englischen Seite, also am besten auf Englisch.</p>
        {drafts.length === 0 && <p className="mt-4 text-fg-2">Keine Features. Die Startseite wählt dann selbst eine Titelgeschichte aus den Updates der Woche. Unten suchen und hinzufügen.</p>}
        <ol className="m-0 list-none p-0">
          {drafts.map((d, i) => {
            const e = byId.get(d.id);
            const over = d.until && d.until < today();
            return (
              <li key={d.id} className="grid gap-4 border-b border-line py-5 md:grid-cols-[40px_minmax(0,1fr)]">
                <span className="text-[28px] font-extrabold text-accent">{i + 1}</span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <Thumb e={e} />
                    <div className="min-w-0 flex-1">
                      <Link href={`/${d.id}`} target="_blank" className="text-lg font-bold text-fg no-underline hover:text-accent">
                        {e?.name ?? d.id}
                      </Link>
                      <span className="block text-sm text-fg-3">
                        {e?.device}
                        {i < 4 ? " · sichtbar" : " · wartet (nur 4 werden gezeigt)"}
                        {over && " · abgelaufen, nicht sichtbar"}
                      </span>
                    </div>
                    <span className="flex gap-1.5">
                      <button type="button" aria-label="Nach oben" disabled={i === 0} onClick={() => move(i, -1)} className={small}>
                        <ArrowUp size={16} />
                      </button>
                      <button type="button" aria-label="Nach unten" disabled={i === drafts.length - 1} onClick={() => move(i, 1)} className={small}>
                        <ArrowDown size={16} />
                      </button>
                      <button type="button" onClick={() => unfeature(d.id)} className={small}>
                        <X size={16} aria-hidden="true" />
                        Entfernen
                      </button>
                    </span>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px]">
                    <label className="text-sm text-fg-2">
                      Kleine Zeile über dem Titel
                      <input value={d.kicker} maxLength={80} onChange={(ev) => edit(d.id, { kicker: ev.target.value })} className={`${input} mt-1`} />
                    </label>
                    <label className="text-sm text-fg-2">
                      Zeigen bis
                      <input type="date" value={d.until} onChange={(ev) => edit(d.id, { until: ev.target.value })} className={`${input} mt-1 [color-scheme:dark]`} />
                    </label>
                  </div>
                  <label className="mt-3 block text-sm text-fg-2">
                    Artikel
                    <textarea
                      value={d.text}
                      rows={8}
                      onChange={(ev) => edit(d.id, { text: ev.target.value })}
                      className={`${input} mt-1 resize-y font-[inherit] leading-relaxed`}
                    />
                  </label>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* -------------------------------------------------------------- search */}
      <section aria-labelledby="s-h" className="mt-12">
        <h2 id="s-h" className="m-0 border-b border-fg pb-2 font-mono text-[13px] font-semibold tracking-[0.08em] uppercase">
          Eintrag suchen
        </h2>
        <label className="relative mt-4 block">
          <MagnifyingGlass size={18} className="absolute top-1/2 left-3 -translate-y-1/2 text-fg-3" aria-hidden="true" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`${entries.length} Einträge durchsuchen: Name, Gerät oder Maker`}
            className={`${input} h-12 pl-10`}
          />
        </label>
        <ul className="m-0 list-none p-0">
          {results.map((e) => (
            <li key={e.id} className="border-b border-line py-3">
              <div className="flex flex-wrap items-center gap-3">
                <Thumb e={e} />
                <div className="min-w-0 flex-1">
                  <span className="font-semibold">{e.name}</span>{" "}
                  {featured.has(e.id) && <span className="ml-1 rounded bg-accent-bg px-1.5 py-px font-mono text-[11px] text-accent-ink">FEATURE</span>}
                  {hiddenSet.has(e.id) && <span className="ml-1 rounded bg-surface px-1.5 py-px font-mono text-[11px] text-fg-3">AUSGEBLENDET</span>}
                  <span className="block truncate text-sm text-fg-3">
                    {e.device}
                    {e.owner && ` · ${e.owner}`}
                    {e.kind === "tool" && " · tool"} · {e.description}
                  </span>
                </div>
                <span className="flex gap-1.5">
                  <Link href={`/${e.id}`} target="_blank" aria-label={`${e.name} öffnen`} className={`${small} no-underline`}>
                    <ArrowSquareOut size={16} />
                  </Link>
                  {!hiddenSet.has(e.id) && !featured.has(e.id) && (
                    <button type="button" onClick={() => feature(e)} className={`${small} border-accent! text-accent!`}>
                      <Star size={16} aria-hidden="true" />
                      Feature
                    </button>
                  )}
                  {hiddenSet.has(e.id) ? (
                    <button type="button" onClick={() => unhide(e.id)} className={small}>
                      <Eye size={16} aria-hidden="true" />
                      Wieder zeigen
                    </button>
                  ) : (
                    <button type="button" onClick={() => setHiding({ id: e.id, reason: "" })} className={small}>
                      <EyeSlash size={16} aria-hidden="true" />
                      Ausblenden
                    </button>
                  )}
                </span>
              </div>
              {hiding?.id === e.id && (
                <form
                  onSubmit={(ev) => {
                    ev.preventDefault();
                    hide();
                  }}
                  className="mt-3 flex flex-wrap gap-2 sm:pl-[68px]"
                >
                  <input
                    autoFocus
                    value={hiding.reason}
                    maxLength={200}
                    onChange={(ev) => setHiding({ id: e.id, reason: ev.target.value })}
                    placeholder="Warum? (siehst nur du, z. B. kaputt, Spam, doppelt)"
                    className={`${input} min-w-[240px] flex-1`}
                  />
                  <button type="submit" className={`${small} border-[#ff8a7a]/60! text-[#ffb3a8]!`}>
                    <EyeSlash size={16} aria-hidden="true" />
                    Von der Seite nehmen
                  </button>
                  <button type="button" onClick={() => setHiding(null)} className={small}>
                    Abbrechen
                  </button>
                </form>
              )}
            </li>
          ))}
        </ul>
        {q && results.length === 0 && <p className="mt-4 text-fg-2">Nichts gefunden.</p>}
      </section>

      {/* -------------------------------------------------------------- review */}
      {(() => {
        const now = Date.parse(generatedAt);
        const firmwareEntries = entries.filter((e) => e.kind === "firmware" && !hiddenSet.has(e.id));
        const tierOf = (e: AdminEntry) => mine.get(e.id) ?? e.autoTier;
        const count = (t: Tier) => firmwareEntries.filter((e) => e.autoTier === t && (!onlyOpen || !mine.has(e.id))).length;
        const rq = reviewQuery.trim().toLowerCase();
        const list = firmwareEntries
          .filter((e) => e.autoTier === reviewTier && (!onlyOpen || !mine.has(e.id)))
          .filter((e) => !rq || `${e.name} ${e.device} ${e.owner ?? ""}`.toLowerCase().includes(rq))
          .sort((a, b) => a.stars - b.stars || a.name.localeCompare(b.name));
        const tab = "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm";
        return (
          <section aria-labelledby="r-h" className="mt-12">
            <h2 id="r-h" className="m-0 border-b border-fg pb-2 font-mono text-[13px] font-semibold tracking-[0.08em] uppercase">
              Prüfliste · {tiers.length} von dir geprüft · {ratings.length} mit Redaktions-Wertung
            </h2>
            <p className="m-0 mt-2 max-w-[90ch] text-sm text-fg-3">
              Jede Firmware hat automatisch eine Stufe, aus Release, Bild, Sternen, Lizenz und Alter. Empfohlen steht auf der Startseite, Normal in
              den Listen, Experiment und Veraltet zugeklappt am Ende der Listen. Deine Wahl gilt vor der Automatik, auch nach jedem Import.
              Sortiert nach GitHub-Sternen, die wenigsten zuerst. Die Redaktions-Sterne stehen auf der Firmware-Seite als „Editor&apos;s rating“,
              getrennt von den Sternen der Besucher, und schieben die Firmware auf der Startseite nach vorn.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {(["experiment", "normal", "top", "outdated"] as Tier[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={reviewTier === t}
                  onClick={() => {
                    setReviewTier(t);
                    setReviewShown(REVIEW_PAGE);
                  }}
                  className={`${tab} ${reviewTier === t ? "border-fg bg-fg font-semibold text-bg" : "border-line-strong bg-transparent text-fg-2 hover:text-fg"}`}
                >
                  Automatisch {TIER_LABEL[t]} <span className="font-mono text-xs opacity-70">{count(t)}</span>
                </button>
              ))}
              <label className="ml-2 inline-flex items-center gap-2 text-sm text-fg-2">
                <input type="checkbox" checked={onlyOpen} onChange={(e) => setOnlyOpen(e.target.checked)} className="accent-[var(--color-accent)]" />
                nur ungeprüfte
              </label>
              <input
                value={reviewQuery}
                onChange={(e) => setReviewQuery(e.target.value)}
                placeholder="Filtern: Name, Gerät, Maker"
                className={`${input} ml-auto h-9 max-w-[260px] py-1`}
              />
            </div>
            <ul className="m-0 mt-2 list-none p-0">
              {list.slice(0, reviewShown).map((e) => {
                const t = tierOf(e);
                const days = e.createdAt ? Math.round((now - Date.parse(e.createdAt)) / 86_400_000) : null;
                return (
                  <li key={e.id} className="border-b border-line py-3">
                    <div className="flex flex-wrap items-center gap-4">
                      <Thumb e={e} big />
                      <div className="min-w-[220px] flex-1">
                        <Link href={`/${e.id}`} target="_blank" className="font-semibold text-fg no-underline hover:text-accent">
                          {e.name}
                        </Link>
                        <span className="block text-sm text-fg-3">
                          {e.device}
                          {e.owner && ` · ${e.owner}`} · {e.stars} Sterne{days != null && ` · seit ${days} Tagen`} · {PICTURE_LABEL[e.picture]}
                        </span>
                        {e.reasons.length > 0 && (
                          <span className="mt-1 flex flex-wrap gap-1">
                            {e.reasons.map((r) => (
                              <span key={r} className="rounded bg-surface px-1.5 py-px font-mono text-[11px] text-fg-3">
                                {reasonDe(r)}
                              </span>
                            ))}
                          </span>
                        )}
                        <span className="mt-1 line-clamp-1 block text-sm text-fg-2">{e.description}</span>
                        <span className="mt-1 flex items-center gap-1 text-sm text-fg-3">
                          Redaktion:
                          {[1, 2, 3, 4, 5].map((n) => (
                            <button
                              key={n}
                              type="button"
                              aria-label={`${n} von 5 Sternen`}
                              aria-pressed={myStars.get(e.id) === n}
                              onClick={() => setStars(e, n)}
                              className="inline-flex size-7 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 text-accent hover:scale-110"
                            >
                              <Star size={18} weight={n <= (myStars.get(e.id) ?? 0) ? "fill" : "regular"} className={n <= (myStars.get(e.id) ?? 0) ? "" : "text-fg-3"} aria-hidden="true" />
                            </button>
                          ))}
                          {myStars.has(e.id) && (
                            <button type="button" onClick={() => setStars(e, null)} aria-label="Redaktions-Wertung entfernen" className="ml-1 inline-flex size-7 cursor-pointer items-center justify-center rounded border-0 bg-transparent p-0 text-fg-3 hover:text-fg">
                              <X size={14} aria-hidden="true" />
                            </button>
                          )}
                        </span>
                      </div>
                      <span className="flex flex-wrap items-center gap-1.5">
                        {(["top", "normal", "experiment", "outdated"] as Tier[]).map((x) => (
                          <button
                            key={x}
                            type="button"
                            title={TIER_HELP[x]}
                            aria-pressed={t === x}
                            onClick={() => setTier(e, x)}
                            className={`${small} ${t === x ? (mine.has(e.id) ? "border-accent! bg-accent! font-semibold text-on-accent!" : "border-fg! text-fg!") : ""}`}
                          >
                            {TIER_LABEL[x]}
                          </button>
                        ))}
                        {mine.has(e.id) && (
                          <button type="button" onClick={() => setTier(e, null)} className={small}>
                            Automatik
                          </button>
                        )}
                        <button type="button" onClick={() => setHiding({ id: e.id, reason: "" })} className={small}>
                          <EyeSlash size={16} aria-hidden="true" />
                          Ausblenden
                        </button>
                      </span>
                    </div>
                    {hiding?.id === e.id && (
                      <form
                        onSubmit={(ev) => {
                          ev.preventDefault();
                          hide();
                        }}
                        className="mt-3 flex flex-wrap gap-2 sm:pl-[144px]"
                      >
                        <input
                          autoFocus
                          value={hiding.reason}
                          maxLength={200}
                          onChange={(ev) => setHiding({ id: e.id, reason: ev.target.value })}
                          placeholder="Warum? (siehst nur du, z. B. kaputt, Spam, doppelt)"
                          className={`${input} min-w-[240px] flex-1`}
                        />
                        <button type="submit" className={`${small} border-[#ff8a7a]/60! text-[#ffb3a8]!`}>
                          <EyeSlash size={16} aria-hidden="true" />
                          Von der Seite nehmen
                        </button>
                        <button type="button" onClick={() => setHiding(null)} className={small}>
                          Abbrechen
                        </button>
                      </form>
                    )}
                  </li>
                );
              })}
            </ul>
            {list.length === 0 && <p className="mt-4 text-fg-2">Hier ist nichts mehr offen.</p>}
            {list.length > reviewShown && (
              <button type="button" onClick={() => setReviewShown((n) => n + REVIEW_PAGE)} className={`${small} mt-4`}>
                {Math.min(REVIEW_PAGE, list.length - reviewShown)} weitere zeigen ({list.length - reviewShown} übrig)
              </button>
            )}
          </section>
        );
      })()}

      {/* -------------------------------------------------------------- hidden */}
      <section aria-labelledby="h-h" className="mt-12">
        <h2 id="h-h" className="m-0 border-b border-fg pb-2 font-mono text-[13px] font-semibold tracking-[0.08em] uppercase">
          Ausgeblendet · {hidden.length}
        </h2>
        <p className="m-0 mt-2 text-sm text-fg-3">Ausgeblendete Einträge verschwinden von allen Seiten, und der tägliche Import holt sie nicht zurück. Gelöscht wird nichts.</p>
        <ul className="m-0 list-none p-0">
          {hidden.map((h) => (
            <li key={h.id} className="flex flex-wrap items-center gap-3 border-b border-line py-3">
              <Thumb e={byId.get(h.id)} />
              <div className="min-w-0 flex-1">
                <span className="font-semibold">{name(h.id)}</span>
                <span className="block text-sm text-fg-3">
                  {byId.get(h.id)?.device} · {h.at || "?"} · {h.reason || "kein Grund angegeben"}
                </span>
              </div>
              <button type="button" onClick={() => unhide(h.id)} className={small}>
                <Eye size={16} aria-hidden="true" />
                Wieder zeigen
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* -------------------------------------------------------------- save bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line-strong bg-bg/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-4 px-6 py-3">
          <span className="min-w-0 flex-1 text-sm">
            {message ? (
              <span className={`inline-flex items-center gap-2 ${message.ok ? "text-accent" : "text-[#ffb3a8]"}`}>
                {message.ok ? <CheckCircle size={18} weight="fill" aria-hidden="true" /> : <WarningCircle size={18} aria-hidden="true" />}
                {message.text}
                {message.link && (
                  <a href={message.link} target="_blank" rel="noopener" className="text-fg-2">
                    Änderung ansehen
                  </a>
                )}
              </span>
            ) : dirty ? (
              <span className="text-fg-2">Nicht gespeichert: {log.join(", ") || "Änderungen"}</span>
            ) : (
              <span className="text-fg-3">Alles gespeichert.</span>
            )}
          </span>
          <button
            type="button"
            onClick={onSave}
            disabled={!dirty || busy}
            className="inline-flex h-11 items-center gap-2 rounded-[10px] border-0 bg-accent px-5 font-semibold text-on-accent disabled:opacity-40"
          >
            <FloppyDisk size={18} aria-hidden="true" />
            {busy ? "Speichert…" : "Speichern und veröffentlichen"}
          </button>
        </div>
      </div>
    </div>
  );
}
