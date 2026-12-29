# synthcoders (Repo reflash-fm) – Arbeitsanweisungen für Claude

Diese Datei liest Claude Code bei jedem Start in diesem Repo. Sie ist das gemeinsame Gedächtnis
über alle Rechner hinweg: Was hier steht, gilt auf jedem PC, auf dem das Repo geklont ist.

@AGENTS.md

## Wer hier arbeitet

- Der Inhaber (GitHub: `vibekingFM`) programmiert nicht selbst. Er beschreibt, was er will, und
  entscheidet. Antworten auf Deutsch, in einfachen Worten, ohne Fachjargon.
- Er arbeitet abwechselnd an mehreren Rechnern, nicht gleichzeitig.

## Arbeitsregeln

1. **Zu Beginn jeder Sitzung:** `git pull`, damit der Stand der anderen Rechner und der täglichen
   Katalog-Action da ist. Danach `docs/KONZEPT.md` lesen: Dort stehen Ziele, Entscheidungen und
   offene Fragen.
2. **Nach jedem fertigen Arbeitsschritt committen und zu GitHub pushen.** Nichts bleibt nur lokal
   liegen, sonst fehlt es auf dem nächsten Rechner. Kleine, verständliche Commits.
3. **Entscheidungen und Wünsche des Inhabers sofort in `docs/KONZEPT.md` festhalten** (und
   mitcommitten), nicht nur im Chat oder im lokalen Claude-Gedächtnis. Das lokale Gedächtnis gibt
   es auf dem anderen Rechner nicht.
4. **Größere Umbauten nur nach seinem OK.** Erst erklären, was geplant ist, dann umsetzen.
5. **Testen:** Build (`npm run build`) und ein kurzer Blick auf die Seite reichen. Der Inhaber
   testet selbst; keine ausführlichen Testläufe.
6. Push auf `main` geht über Cloudflare Workers Builds nach etwa 8 Minuten live (seit 2026-12-12, siehe `docs/CLOUDFLARE.md`). Riskante oder sichtbare Umbauten (z. B. Redesign)
   auf einem eigenen Branch mit Vorschau-Adresse, Merge erst nach seinem OK.
7. **Ein Entwickler will sein Projekt nicht hier:** sofort entfernen, direkt auf `main`, ohne Vorschau.
   Eintrag in `src/data/corrections.json` unter `removed` (`owners` für ein ganzes GitHub-Konto, `ids` für
   einzelne Einträge), dann den Eintrag aus `catalog.json`, `descriptions.json` und den Zwischenspeichern in
   `data/` löschen. Danach dem Inhaber eine kurze Bestätigung für den Entwickler formulieren; schicken tut er sie.

## Qualitätsanspruch

Ziel ist, Marktführer für Custom-Firmware zu werden: poliert und durchdacht in jedem Detail, für
Einsteiger („Vibe-Coder“) selbsterklärend, für Fortgeschrittene ohne Lücken.

- Kein „KI-Slop“: keine selbst gezeichneten SVG-Icons (Icon-Bibliothek nutzen), keine Floskeln,
  keine Gedankenstriche als Stilmittel, keine Platzhalter-Optik.
- Maker immer sichtbar und fair behandeln: Herkunft, Lizenz und Link zum Original-Repo deutlich.

## Lokal starten

```powershell
npm install
npm run dev
```

Seite: http://localhost:3000. Mehr in `README.md`, Hosting und andere Rechner in `DEPLOY.md`.
