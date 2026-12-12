# synthcoders zu Cloudflare umziehen

Stand 2026-12-12. Der Code dafür liegt auf dem Branch `cloudflare`. Bis zur Umstellung der Domain bleibt die
Seite bei Vercel live; nichts hier schaltet sie ab.

Ablauf in vier Teilen:

1. Cloudflare-Konto und Bezahltarif (du)
2. Seite bei Cloudflare bauen lassen und unter einer Test-Adresse prüfen (du richtest ein, Claude prüft)
3. Domain zu Cloudflare umziehen (du, bei All-Inkl und Cloudflare)
4. Vercel abschalten (du, erst wenn alles läuft)

---

## 1. Konto und Tarif

1. Auf <https://dash.cloudflare.com/sign-up> ein Konto anlegen (E-Mail und Passwort, beides nur bei dir).
2. Tarif: Der Inhaber hat sich 2026-12-12 für den **Gratis-Tarif** entschieden. Reicht er nicht (Fehler 1102
   „Worker exceeded resource limits“), wäre **Workers Paid** (5 $ im Monat) der nächste Schritt.

Warum nicht der Gratis-Tarif: Er erlaubt pro Seitenaufruf nur 10 ms Rechenzeit. Unsere Seiten bringen den
ganzen Suchkatalog mit (rund 800 KB pro Seite), das Ausliefern braucht mehr. Der Bezahltarif enthält 10
Millionen Aufrufe im Monat; darüber kostet es ein paar Cent pro Million.

## 2. Seite bei Cloudflare bauen lassen

**Stand 2026-12-12:** 2a und 2b sind erledigt (Admin-Werte für Produktion und Vorschauen gesetzt, D1 verbunden). 2a ist erledigt (Worker `synthcoders`, GitHub-App nur für `reflash-fm`). Die Test-Adresse
läuft im Gratis-Tarif: 36 Aufrufe ohne Fehler, ein Neubau lädt etwa 6 Minuten lang hoch.

### 2a. Mit GitHub verbinden

1. **Workers & Pages** → **Create** → **Import a repository** → **Connect GitHub**.
   Im GitHub-Fenster nur das Repo `vibekingFM/reflash-fm` freigeben.
2. Repo `reflash-fm` auswählen und so einstellen:
   - **Project name:** `synthcoders` (muss genau so heißen, steht so in `wrangler.jsonc`)
   - **Build command:** `npx opennextjs-cloudflare build`
   - **Deploy command:** `npx opennextjs-cloudflare deploy`
   - unter **Advanced settings**, **Non-production branch deploy command:** `npx opennextjs-cloudflare upload`
   - **Production branch:** `main`
3. **Deploy**. Der erste Bau von `main` schlägt fehl: Auf `main` fehlt die Cloudflare-Einstellung noch. Das
   ist richtig so und schadet nicht, Vercel bleibt live.

### 2b. Geheime Werte eintragen

Im Worker `synthcoders` → **Einstellungen** → **Laufzeitvariablen und Geheimnisse** → **Variable hinzufügen**,
Typ **Geheimnis**. Zweimal eintragen: einmal unter **Produktion** und einmal unter **Vorschau-Basis** (die
Test-Adressen haben eigene Werte). Neue Werte gelten für Test-Versionen erst nach dem nächsten Bau. Claude fasst sie nicht an.

| Name | Woher | Hinweis |
| --- | --- | --- |
| `ADMIN_PASSWORD` | neu ausdenken | gute Gelegenheit, das alte Passwort zu ersetzen |
| `ADMIN_GITHUB_TOKEN` | neu bei GitHub erzeugen | fein eingestellt: nur `reflash-fm`, **Contents: Read and write** |

Die Bewertungen liegen seit 2026-12-12 in **Cloudflare D1** (Datenbank `synthcoders`, Hoheitsgebiet EU, in
`wrangler.jsonc` als `DB` eingebunden). Dafür ist kein geheimer Wert nötig; das Salz für die IP-Hashes legt die
Seite beim ersten Aufruf selbst in der Datenbank an. Neon wird nicht mehr gebraucht (Inhaber: „es gibt eh nur
meine eigenen bewertungen bisher. wir können auch neu anfangen“); das Neon-Projekt kann nach dem Umzug gelöscht
werden.

### 2c. Besucherzählung

**Erledigt 2026-12-12** („wie tracke ich die besucher auf cloudflare? bitte einrichten“): Web Analytics für
`synthcoders.com` mit **automatischer Einrichtung**. Cloudflare baut den Zähler selbst in jede Seite ein, die über
die Domain ausgeliefert wird (nur bei Browser-Aufrufen, nicht bei `curl`), zählte sofort. Kein Token im Code nötig;
`NEXT_PUBLIC_CF_ANALYTICS_TOKEN` bleibt leer, sonst würde doppelt gezählt. Zahlen: Cloudflare → **Web
Analytics** → `synthcoders.com`.

Der manuelle Weg (nur falls die automatische Einrichtung einmal abgeschaltet wird):

1. Links **Analytics & Logs** → **Web Analytics** → **Add a site** → `synthcoders.com` → **Manual setup**
   (kein automatisches Einfügen).
2. Cloudflare zeigt einen kurzen Code mit `"token": "…"`. Nur diesen Token kopieren. Er ist nicht geheim.
3. Im Worker `synthcoders` → **Settings** → **Build** → **Variables and secrets** → **Add**:
   Name `NEXT_PUBLIC_CF_ANALYTICS_TOKEN`, Wert der Token. (Muss beim **Bauen** da sein, daher hier und nicht
   unter 2b.)

Ohne Token zählt die Seite einfach nichts; sie läuft trotzdem.

### 2d. Test-Adresse prüfen

Jeder Push auf den Branch `cloudflare` baut eine Vorschau. Sie steht im Worker unter **Deployments** und hat
die Adresse `https://cloudflare-synthcoders.grassinger-moritz.workers.dev` (Branch-Name vorn). Diese Adresse an Claude geben;
Claude prüft dann Startseite, Firmware-Seiten, Player, Bewertungen und /admin. Anders als bei Vercel ist die
Vorschau ohne Login erreichbar (nicht verlinkt, aber nicht geheim).

Wenn dort alles stimmt: Claude merged `cloudflare` in `main`. Dann baut Cloudflare die echte Seite unter
`https://synthcoders.grassinger-moritz.workers.dev`
(unter **Domänen** erst einschalten; die Vorschau-Adressen sind seit 2026-12-12 an). Vercel baut `main` auch noch und bleibt bis Teil 3 live.

## 3. Domain zu Cloudflare umziehen

Eine eigene Domain kann ein Worker nur bekommen, wenn Cloudflare die DNS-Einträge der Domain verwaltet. Die
Domain selbst bleibt bei All-Inkl (Vertrag, Rechnung), nur die Nameserver wechseln.

**Live seit 2026-12-12:** Branch in `main`, die Vercel-Einträge (A, `www`) sind gelöscht, `synthcoders.com` und
`www.synthcoders.com` hängen als eigene Domains am Worker, und die Regel „Umleitung von WWW zum
Stammverzeichnis“ leitet `www` dauerhaft (301) auf die Hauptadresse um. Offen: Abschnitt 4 (Vercel abschalten)
nach ein paar ruhigen Tagen. Web Analytics (2c) ist eingerichtet.

Davor: 3a und der Nameserver-Wechsel sind erledigt. Die Zone ist aktiv (Nameserver
`adam.ns.cloudflare.com` und `clarissa.ns.cloudflare.com`). Alle acht Einträge aus dem KAS stehen bei
Cloudflare, auch DKIM (`kas202612041617._domainkey`), alle auf „Nur DNS“. Die Seite zeigt deshalb noch auf
Vercel. Offen: Branch `cloudflare` in `main` übernehmen, dann die Domain an den Worker hängen (3c).

### 3a. Domain bei Cloudflare anlegen

1. Cloudflare → **Add a domain** → `synthcoders.com` → Tarif **Free** (reicht für die Domain).
2. Cloudflare liest die vorhandenen Einträge ein. Mit dieser Liste vergleichen (Stand 2026-12-12) und
   Fehlendes von Hand ergänzen. Alles, was mit E-Mail zu tun hat, auf **DNS only** (graue Wolke):

| Typ | Name | Wert | Wofür |
| --- | --- | --- | --- |
| `MX` | `@` | `w00a7cf4.kasserver.com`, Priorität 10 | E-Mail an info@synthcoders.com |
| `TXT` | `@` | `v=spf1 a mx include:spf.kasserver.com ~all` | E-Mail (SPF) |
| `TXT` | `@` | `google-site-verification=…` (wie bisher) | Google Search Console |
| `TXT` | `_dmarc` | wie im KAS | E-Mail (DMARC) |
| `TXT` | `…._domainkey` | wie im KAS | E-Mail (DKIM), Namen genau aus dem KAS übernehmen |

   Die DKIM- und DMARC-Einträge sieht man von außen nicht. Bitte im KAS (Tools → DNS-Einstellungen) jeden
   `TXT`-Eintrag mit Cloudflares Liste vergleichen.
3. Die alten Einträge für die Seite **löschen**: `A @ 216.198.79.1` (Vercel), `CNAME www …vercel-dns…`, und
   ein `A @` oder `CNAME *` auf All-Inkl, falls Cloudflare welche übernommen hat. Den Platzhalter `*`
   braucht die Seite nicht. Die Seite selbst trägt Cloudflare in 3c von allein ein.

### 3b. Nameserver bei All-Inkl ändern

Cloudflare nennt zwei Nameserver (etwa `xxx.ns.cloudflare.com`). Diese bei All-Inkl eintragen: im KAS unter
**Domain** → `synthcoders.com` → Nameserver ändern. Findest du die Stelle nicht, schreibt der All-Inkl-Support
sie auf Anfrage um. Bis Cloudflare „Active“ meldet, dauert es Minuten bis wenige Stunden. Währenddessen laufen
Seite und E-Mail weiter über die alten Einträge.

Danach eine Test-Mail an info@synthcoders.com schicken.

### 3c. Domain an den Worker hängen

1. Worker `synthcoders` → **Settings** → **Domains & Routes** → **Add** → **Custom domain** →
   `synthcoders.com`. Dann noch einmal für `www.synthcoders.com`.
2. `www` auf die Hauptadresse umleiten: Domain `synthcoders.com` → **Rules** → **Redirect Rules** →
   Vorlage „Redirect from WWW to root“ → **Deploy**.

HTTPS kommt automatisch. Ab jetzt läuft synthcoders.com bei Cloudflare.

## 4. Vercel abschalten

Erst wenn synthcoders.com ein paar Tage sauber bei Cloudflare läuft:

1. Vercel → Projekt `reflash-fm` → **Settings** → **Domains**: `synthcoders.com` und `www` entfernen.
2. **Settings** → **Git** → **Disconnect** (dann baut Vercel nichts mehr).
3. Später das Projekt ganz löschen (**Settings** → **Advanced** → **Delete Project**). Die alte Neon-Datenbank
   wird nicht mehr gebraucht und kann mit gelöscht werden (bei Neon oder, falls über Vercel angelegt, dort).

---

## Technik (für Claude)

- **Adapter:** OpenNext (`@opennextjs/cloudflare`), Einstellungen in `wrangler.jsonc` und `open-next.config.ts`.
  Lokal testen: `npm run preview` (baut und startet die Seite im Cloudflare-Laufzeitsystem auf Port 8787).
  OpenNext warnt, dass Windows nicht voll unterstützt ist; Bau und Vorschau liefen trotzdem. Gebaut wird bei
  Cloudflare ohnehin unter Linux.
- **Cache Components abgeschaltet** (`next.config.ts`): Damit hingen alle Seiten bei Cloudflare. Die Seite
  nutzte davon nur `ensureStatic`; ersetzt durch `dynamicParams = false` (unbekannte Adressen geben weiter eine
  echte 404).
- **Seiten aus dem Build:** `staticAssetsIncrementalCache` liefert die vorgebauten Seiten aus, statt sie pro
  Aufruf neu zu rendern. Passt, weil jede Änderung (auch der tägliche Import) die ganze Seite neu baut. Ein
  Neubau lädt dabei rund 2,5 GB vorgebaute Seiten hoch, weil jede Seite den Suchkatalog enthält.
  Verbesserung für später: den Katalog nicht in jede Seite packen.
- **Kein Dateisystem:** `/admin` liest `curation.json` aus dem Build-Bundle, das Teilen-Bild das Icon aus
  `src/lib/iconSvg.ts`.
- **Branch für /admin:** `GIT_BRANCH` wird beim Bauen aus `WORKERS_CI_BRANCH` gesetzt (`next.config.ts`).
- **Bild-Proxys** (`/api/img`, `/api/avatar`) speichern über `src/lib/edgeCache.ts` im Cloudflare-Cache, sonst
  würde jedes Bild bei jedem Aufruf neu beim Maker geholt. Wirkt nur auf der eigenen Domain, nicht auf workers.dev.
- **Besucherzählung:** Cloudflare Web Analytics statt Vercel Analytics, nur wenn
  `NEXT_PUBLIC_CF_ANALYTICS_TOKEN` beim Bauen gesetzt ist. Datenschutzseite angepasst.

- **Bewertungen in D1:** `src/lib/ratings.ts` holt die Datenbank über `getCloudflareContext().env.DB`. In `next dev`
  stellt `initOpenNextCloudflareForDev()` (in `next.config.ts`) eine lokale Kopie in `.wrangler` bereit.
