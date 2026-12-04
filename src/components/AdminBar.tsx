"use client";

import { CheckCircle, EyeSlash, PencilSimple, Star, WarningCircle, X } from "@phosphor-icons/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { entryStatus, quickChange, type EntryStatus } from "@/app/admin/actions";

/**
 * The owner's buttons on a firmware page. Only browsers that logged in on /admin carry the hint
 * cookie; only they ask the server, and the server checks the real login before showing anything.
 */
export function AdminBar({ id }: { id: string }) {
  const [status, setStatus] = useState<EntryStatus | null>(null);
  const [hiding, setHiding] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (!document.cookie.split("; ").some((c) => c.startsWith("sc_admin_hint="))) return;
    entryStatus(id).then(setStatus, () => setStatus(null));
  }, [id]);

  if (!status?.admin) return null;

  async function run(change: "feature" | "unfeature" | "hide") {
    setBusy(true);
    setMessage(null);
    const r = await quickChange(id, change, reason);
    setBusy(false);
    if (!r.ok) return setMessage({ ok: false, text: r.error });
    setHiding(false);
    setMessage({
      ok: true,
      text:
        change === "feature"
          ? "Als Feature gespeichert. Text und Reihenfolge im Admin anpassen. In etwa zwei Minuten auf der Startseite."
          : change === "unfeature"
            ? "Feature entfernt. In etwa zwei Minuten weg von der Startseite."
            : "Ausgeblendet. In etwa zwei Minuten ist die Seite weg. Rückgängig im Admin unter „Ausgeblendet“.",
    });
    setStatus(await entryStatus(id));
  }

  const button =
    "inline-flex h-9 items-center gap-1.5 rounded-lg border border-line-strong bg-transparent px-3 text-sm whitespace-nowrap text-fg-2 hover:text-fg disabled:opacity-40";

  return (
    <aside aria-label="Admin" className="mt-6 rounded-xl border border-dashed border-accent/50 px-4 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 font-mono text-xs font-semibold tracking-[0.08em] text-accent">ADMIN</span>
        {status.hidden ? (
          <span className="text-sm text-fg-2">Ausgeblendet. Die Seite verschwindet mit dem nächsten Neubau.</span>
        ) : status.featured ? (
          <>
            <span className="text-sm text-fg-2">Feature Nr. {status.featured}</span>
            <button type="button" disabled={busy} onClick={() => run("unfeature")} className={button}>
              <X size={16} aria-hidden="true" />
              Feature entfernen
            </button>
          </>
        ) : (
          <button type="button" disabled={busy} onClick={() => run("feature")} className={`${button} border-accent! text-accent!`}>
            <Star size={16} aria-hidden="true" />
            Feature
          </button>
        )}
        {!status.hidden && !hiding && (
          <button type="button" disabled={busy} onClick={() => setHiding(true)} className={button}>
            <EyeSlash size={16} aria-hidden="true" />
            Ausblenden
          </button>
        )}
        <Link href="/admin" className={`${button} no-underline`}>
          <PencilSimple size={16} aria-hidden="true" />
          Im Admin bearbeiten
        </Link>
        {busy && <span className="text-sm text-fg-3">Speichert…</span>}
      </div>
      {hiding && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run("hide");
          }}
          className="mt-3 flex flex-wrap gap-2"
        >
          <input
            autoFocus
            value={reason}
            maxLength={200}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Warum? (siehst nur du, z. B. kaputt, Spam, doppelt)"
            className="min-w-[240px] flex-1 rounded-lg border border-line-strong bg-bg px-3 py-2 text-[15px] text-fg outline-none placeholder:text-fg-3 focus:border-accent"
          />
          <button type="submit" disabled={busy} className={`${button} border-[#ff8a7a]/60! text-[#ffb3a8]!`}>
            <EyeSlash size={16} aria-hidden="true" />
            Von der Seite nehmen
          </button>
          <button type="button" onClick={() => setHiding(false)} className={button}>
            Abbrechen
          </button>
        </form>
      )}
      {message && (
        <p className={`m-0 mt-2 flex items-center gap-2 text-sm ${message.ok ? "text-accent" : "text-[#ffb3a8]"}`}>
          {message.ok ? <CheckCircle size={16} weight="fill" aria-hidden="true" /> : <WarningCircle size={16} aria-hidden="true" />}
          {message.text}
        </p>
      )}
      {!status.canSave && <p className="m-0 mt-2 text-sm text-[#ffb3a8]">Speichern ist noch nicht eingerichtet (ADMIN_GITHUB_TOKEN fehlt).</p>}
    </aside>
  );
}
