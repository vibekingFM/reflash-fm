# synthcoders online bringen

> **Seit 2026-12-12 läuft die Seite bei Cloudflare**, siehe `docs/CLOUDFLARE.md`. Die Teile zu Vercel und den
> alten DNS-Einträgen unten sind überholt.

Ablauf: Der Code liegt auf **GitHub**. **Vercel** baut daraus die Seite und stellt sie online, bei
jeder Änderung neu. Einmal täglich aktualisiert eine **GitHub Action** den Katalog.

Dauer: etwa 20 Minuten, plus Wartezeit für die Domain.

---

## 1. Repo auf GitHub anlegen

1. Auf <https://github.com/new>:
   - Name: `reflash-fm`
   - Sichtbarkeit: **Public** (empfohlen; der Installer-Code steht unter GPL und muss offen sein)
   - **Nichts** ankreuzen (kein README, keine .gitignore, keine Lizenz): Das Repo muss leer sein.
2. „Create repository“.

## 2. Code hochladen (auf diesem PC)

In PowerShell im Projektordner (`D:\Claude_projekte\reflash-fm`).

```powershell
git remote add origin https://github.com/vibekingFM/reflash-fm.git
```

```powershell
git push -u origin main
```

Beim ersten Push öffnet sich ein Anmeldefenster von GitHub im Browser. Dort anmelden und erlauben.

## 3. Vercel verbinden

1. Auf <https://vercel.com/signup> mit **„Continue with GitHub“** anmelden (Tarif: Hobby).
2. „Add New…“ → „Project“ → bei `reflash-fm` auf **Import**.
3. Einstellungen so lassen (Vercel erkennt Next.js selbst) → **Deploy**.
4. Nach etwa 2 Minuten läuft die Seite unter einer Adresse wie `reflash-fm-xyz.vercel.app`.

Hinweis: Der Hobby-Tarif ist kostenlos, aber nur für **nicht-kommerzielle** Nutzung. Sobald Werbung
oder Affiliate-Links dazukommen, im Vercel-Dashboard auf **Pro** wechseln (ca. 20 $ im Monat).

## 4. Domain synthcoders verbinden

Die Domain `synthcoders.com` liegt bei **All-Inkl** (2026-12-06 gekauft) und ist seit 2026-12-07 mit Vercel
verbunden und live (https://synthcoders.com, `www` leitet mit 308 dorthin um). Im KAS stehen dafür: `A` (Name
leer) `216.198.79.1` und `CNAME` `www` auf den Vercel-Wert unten; der Platzhalter `*` (CNAME auf den
All-Inkl-Server) und die E-Mail-Einträge (MX, SPF, DMARC, DKIM) sind unverändert.

1. In Vercel: Projekt → **Settings → Domains** → `synthcoders.com` eintragen → Add.
   Dazu `www.synthcoders.com` hinzufügen und auf `synthcoders.com` umleiten lassen (Vercel schlägt das vor).
2. Vercel zeigt die nötigen DNS-Einträge an: ein `A`-Eintrag für `synthcoders.com` (ohne Namen, „@“) und
   ein `CNAME` für `www`. Immer die Werte nehmen, die Vercel dort anzeigt. Stand 2026-12-06 (in Vercel
   eingerichtet: `synthcoders.com` ist die Hauptadresse, `www` leitet dauerhaft mit 308 dorthin um):
   - `A`, Name leer bzw. `@`, Wert `216.198.79.1`
   - `CNAME`, Name `www`, Wert `c4fffd1775c049ae.vercel-dns-017.com.`
3. Bei All-Inkl im **KAS** (kas.all-inkl.com) → **Tools → DNS-Einstellungen** → bei `synthcoders.com` auf
   **bearbeiten**:
   - Den `A`-Eintrag ohne Namen auf die IP von Vercel ändern.
   - Den Eintrag für `www` löschen und neu als `CNAME` mit dem Wert von Vercel anlegen.
   - Die `AAAA`-Einträge (lange IPv6-Adressen von All-Inkl) für die Domain und `www` löschen, sonst landen
     manche Besucher auf dem leeren All-Inkl-Speicher statt bei Vercel.
   - `MX`- und `TXT`-Einträge (E-Mail) nicht anfassen.
4. Nach einigen Minuten bis Stunden zeigt Vercel „Valid Configuration“. HTTPS kommt automatisch.

Die Seite nennt Suchmaschinen schon `https://synthcoders.com` als Adresse (Sitemap, Canonical-Links).
Seit die Domain läuft, passt das zusammen.

## 5. Tägliche Aktualisierung prüfen

Die Action `.github/workflows/import.yml` läuft jeden Tag um 04:17 UTC. Sie holt neue Firmwares,
Screenshots und Pakete, prüft, ob die Seite noch baut, und speichert nur Änderungen. Vercel
stellt die neue Version dann automatisch online.

Einmal von Hand testen: GitHub → Repo → **Actions** → „Daily catalog import“ → **Run workflow**.
Falls sie beim Speichern mit „Permission denied“ scheitert: **Settings → Actions → General →
Workflow permissions → „Read and write permissions“** einschalten.

---

## Von einem anderen PC aus arbeiten

**Ohne Einrichtung, im Browser:** <https://claude.ai/code> öffnen, das Repo `reflash-fm` wählen
und sagen, was geändert werden soll. Jede Änderung wird ein eigener Zweig mit Pull Request. Vercel
baut dazu eine **Vorschau-Adresse**, auf der du die Änderung ansehen kannst, bevor du sie übernimmst
(„Merge“). Erst dann geht sie live.

**Mit der Claude-App auf einem anderen PC:** Einmal herunterladen:

```powershell
git clone https://github.com/vibekingFM/reflash-fm.git
```

Dann bei jedem Start zuerst den neuesten Stand holen (auch die Änderungen der täglichen Action):

```powershell
git pull
```

Zum Ausprobieren auf dem PC einmalig `npm install`, dann `npm run dev`.

Bitte **nicht** über pCloud oder einen anderen Sync-Dienst abgleichen: `node_modules` und `.next`
haben zehntausende Dateien, und zwei PCs würden sich gegenseitig überschreiben. Git übernimmt das.

---

## Gut zu wissen

- **Vorschau-Adressen** von Vercel werden von Suchmaschinen nicht erfasst, nur `synthcoders`.
- **Firmware-Pakete** für den Installer laufen über `/api/package/…`, eine kleine Server-Funktion bei
  Vercel. Vercel speichert sie einen Tag lang zwischen, damit GitHub nicht bei jedem Install gefragt wird.
- **Lizenz:** `src/lib/fm1-update.ts` steht unter GPL-3.0 (Text in `LICENSES/GPL-3.0.txt`). Welche
  Lizenz der Rest des Projekts bekommt, ist noch offen. Siehe README.
