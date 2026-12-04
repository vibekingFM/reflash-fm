# synthcoders – Prototyp

Verzeichnis für Custom- und vibe-coded Firmware für Synthesizer und Musikhardware.
Claim: „Your synth ships with one brain. The community made N more.“

Online bringen und von anderen PCs aus arbeiten: siehe [DEPLOY.md](DEPLOY.md).

## Starten

```powershell
npm install
npm run build
npm start          # http://localhost:3000
```

Für die Entwicklung: `npm run dev`.

## Katalog aktualisieren

```powershell
npm run import
```

Das Skript `scripts/import-catalog.mjs` liest die CC0-Liste
[awesome-music-gear-firmware](https://github.com/Lapin/awesome-music-gear-firmware),
ordnet jeden Eintrag automatisch einer Kategorie zu und holt GitHub-Daten (Sterne, Lizenz,
letztes Update, mit Token auch das neueste Release). Ergebnis: `src/data/catalog.json`.

Ohne Token erlaubt GitHub nur 60 Abfragen pro Stunde, deshalb werden pro Lauf nur ~55 Repos
aufgefrischt. Der Rest bleibt in `data/github-cache.json` und wird bei späteren Läufen ergänzt.
Mit Token geht alles in einem Lauf:

```powershell
$env:GITHUB_TOKEN = "<persönlicher GitHub-Token, nur Lesezugriff auf öffentliche Repos>"
npm run import
```

## Bilder

- **Firmware-Screenshots:** `scripts/images.mjs` sucht beim Import das passendste Bild aus der README
  des Projekts auf GitHub (Logos, Badges und SVGs werden aussortiert; Cache `data/images-cache.json`,
  eine Woche gültig). Die Bilder werden direkt von GitHub eingebunden, nicht kopiert.
  Ohne Treffer zeigt die Karte eine Display-Illustration.
- **Display-Aufnahmen:** Für Geräte mit bekannter Displaygröße (`DISPLAYS` in `scripts/images.mjs`, z. B.
  FM-1 und SMK-37 mit 240×240) sucht der Import im ganzen Repo nach Bildern, die genau so groß sind oder ein
  Vielfaches davon (480×480 …). Das sind die Bildschirm-Aufnahmen der Entwickler. Das erste wird Kartenbild,
  bis zu sechs erscheinen auf der Detailseite. Dateilisten kommen über jsDelivr, damit das GitHub-Limit nicht greift.
  Ein weiteres Gerät ergänzen: Displaygröße in `DISPLAYS` eintragen und `npm run import` laufen lassen.
- **Geräte:** bewusst als eigene Strichzeichnungen der Bauform (`DeviceArt.tsx`), keine Fotos.

## Links pro Firmware (Play, Anleitung, Cheat Sheet, Editor, Video)

`scripts/links.mjs` liest beim Import die README jedes Projekts und ordnet die Links ein: Demo
oder Emulator im Browser, Anleitung, Cheat Sheet, Web-Editor, Video. Für FM-1 und SMK-37 probiert es
zusätzlich die üblichen GitHub-Pages-Adressen (`…github.io/<repo>/emu/`, `/try/`, `/webapp/editor/` …).
Es zählen nur Seiten des Entwicklers selbst. Bei Forks wird nicht das Original verlinkt.
„What's new“ (Release-Notizen) und „Feedback“ (Issues) kommen aus den GitHub-Daten.
Auf den Karten erscheinen sie als Symbole. „Play“ öffnet die Demo des Entwicklers in einem
Fenster auf unserer Seite. Cache: `data/links-cache.json`, eine Woche gültig.

## Installieren im Browser (FM-1, SMK-37)

`scripts/packages.mjs` sucht beim Import für jede FM-1- und SMK-37-Firmware ein `.fwsc`-Paket: zuerst im
neuesten GitHub-Release (über die Release-Seite, ohne API-Limit), dann im Repo. Jedes Paket wird
heruntergeladen, als FM-1-Paket geprüft und mit seiner SHA-256 festgehalten (`install` im Katalog,
Cache `data/packages-cache.json`, einen Tag gültig). Bootloader- und Recovery-Pakete werden aussortiert,
und das Modell im Paket muss zum Gerät passen (`FM-1` bzw. `MKE-P37` für das SMK-37).

Im Browser (`src/components/Installer.tsx`, Protokoll in `src/lib/fm1-update.ts`) läuft das Update über
Web MIDI mit SysEx, nur in Chrome und Edge. Das Paket kommt über `/api/package/…`, weil GitHub-Releases
keinen direkten Browser-Abruf erlauben. Die Route liefert nur Adressen aus dem Katalog aus.
Vor dem Schreiben prüft der Browser die Prüfsumme, und das Gerät muss das passende Modell melden.
Ein abgebrochener Schreibvorgang lässt sich fortsetzen. Auf der FM-1-Seite gibt es den Weg zurück zur
offiziellen Firmware 016 von M-VAVE (`OFFICIAL_PACKAGES` in `src/lib/catalog.ts`).

`src/lib/fm1-update.ts` ist eine Portierung des Installers von Felucca und steht deshalb unter GPL-3.0.

## Web-Player (/play)

`/play` listet alle Firmwares, die im Browser laufen; `/play/<brand>/<device>/<slug>` spielt eine davon. Engine ist
[fm1-emu](https://github.com/joakimeriksson/fm1-emu) von Joakim Eriksson (MIT): Es emuliert den Chip des FM-1 bzw.
SMK-37 und lädt dasselbe `.fwsc`-Paket wie der Installer, über `/api/package/<id>` (braucht https und CORS, darum nutzt
ein lokaler http-Server das Paket der Live-Seite, einstellbar mit `NEXT_PUBLIC_PACKAGE_ORIGIN`). Daneben: Infos, Links,
„Install on your …“ und eine Liste zum Wechseln. Das Play-Symbol auf den Kacheln führt dorthin; die eigene Demo des
Entwicklers bleibt auf der Detailseite als „Developer's demo“.

## Aufbau

| Pfad | Inhalt |
|---|---|
| `src/app/page.tsx` | Startseite: Claim, Suche, Geräte, zuletzt aktualisiert, meiste Sterne |
| `src/app/[brand]/[device]/page.tsx` | Geräteseite mit Filter (Typ, Kategorie) und Sortierung |
| `src/app/[brand]/[device]/[slug]/page.tsx` | Firmware-Detailseite mit Fakten und JSON-LD |
| `src/app/devices`, `new`, `submit`, `about` | Übersicht, Neuheiten, Einreichen, Sicherheit/Meldungen |
| `src/app/sitemap.ts`, `robots.ts`, `llms.txt/`, `api/catalog/` | SEO und Daten für KI-Suchen |
| `src/components/DeviceArt.tsx` | Gezeichnete Geräte (keine Herstellerfotos) |
| `src/components/Screen.tsx` | Display-Illustration, bis Entwickler echte Screenshots liefern |

Alle Katalogseiten werden beim Build statisch erzeugt (`ensureStatic = "navigation"`),
unbekannte Adressen liefern einen echten 404.

## Noch nicht gebaut

- Benutzerkonten, Bewertungen und „works on my unit“-Berichte (Plan: GitHub-Login + Datenbank)
- Automatische Aufnahme über das GitHub-Topic `synthcoders-firmware` und eine `synthcoders.json` im Repo
- Echte Screenshots und Audio-Demos aus dem Manifest
- Browser-Installer für weitere Geräte (bisher nur FM-1 und SMK-37) und ein Test am echten Gerät
- Mobile Navigation (auf dem Handy ist das Menü ausgeblendet)

## Lizenz

`src/lib/fm1-update.ts` ist eine Portierung aus Felucca und steht unter GPL-3.0
([LICENSES/GPL-3.0.txt](LICENSES/GPL-3.0.txt)). Für das übrige Projekt ist noch keine Lizenz
festgelegt. Weil der Installer mit dem Rest der Seite im Browser ausgeliefert wird, ist GPL-3.0 für
das ganze Projekt die einfachste saubere Lösung. Die Katalogdaten stammen aus einer CC0-Liste.
