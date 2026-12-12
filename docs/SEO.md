# Google: Stand und Hebel

Auswertung der Google Search Console vom 2026-12-12 (Daten ab 2026-12-06, also knapp eine Woche
seit der Domain synthcoders.com). Nur Zahlen der eigenen Seite, keine Besucherdaten.

## Stand

- 307 Klicks, 6.320 Impressionen, Klickrate 4,9 %, durchschnittliche Position 8,5.
  Wir stehen also meist unten auf Seite 1. Von Platz 8 auf Platz 3 bringt erfahrungsgemäß das Drei- bis Vierfache an Klicks.
- Indexiert: 946 Seiten. Nicht indexiert: 150
  - 39 × 404: ausgeblendete oder entfernte Firmwares, alte Bild-Links (`/api/img`)
  - 108 × „gecrawlt, zurzeit nicht indexiert“ (normal für eine junge Seite, betrifft vor allem dünne Einträge)
  - 3 Weiterleitungen
- Klicks nach Seitenart: Firmware-Seiten 165, Geräteseiten 70, Spielen 60, Ratgeber 12.

## Was die Leute suchen

1. **„<Gerät> custom firmware“** bringt die besten Klickraten: syntakt, digitone, digitakt 2,
   polyend play, pocket amp, mpc sample. Hier sind wir Anlaufstelle, die Geräteseiten sind das Kapital.
2. **Firmware-Namen** (movy.fx, octabam, synfact, fmini, loom 8, hortator, fm1 dock, skiff, jiant):
   viele Impressionen, wenig Klicks, weil das Original-Repo davor steht. Das ist in Ordnung (fair zu den Makern);
   gewinnen kann man dort mit dem, was das Repo nicht hat: im Browser spielen, ein Klick installieren, Vergleich.
3. **Emulator/Simulator** (op1 emulator, fm1 simulator): Die Spielen-Seiten holen schon 60 Klicks. Unser Alleinstellungsmerkmal.
4. **Werkzeuge und Rettung** (m-upgrade, m-bootloader, fm1 bootloader, fm1 workbench).
5. **Neue Geräte** (mvave fm2): Suchen ohne passende Seite.

## Hebel, nach Wirkung

1. **Geräteseiten zu echten Ratgebern machen:** oben ein kurzer, handgeschriebener Absatz (was geht auf dem Gerät,
   was ist sicher, womit anfangen) und unten 3 bis 5 Fragen mit Antworten (FAQ, auch als strukturierte Daten).
   Zuerst: FM-1 (507 Impressionen, Platz 5,4), Pocket AMP, Syntakt, Digitone, Polyend Play, SMK-37 (Platz 12).
2. **Ratgeber „Which FM-1 firmware to start with“** (268 Impressionen, nur 5 Klicks): Titel auf die Suche
   „best FM-1 firmware“ ausrichten, Liste der besten pro Zweck mit „im Browser spielen“-Knöpfen.
3. **Spielen-Seiten als Emulator auffindbar machen:** eine Übersichtsseite „FM-1 emulator online“
   (die /play-Seite), Titel der Spiel-Seiten mit „emulator“ / „try online“.
4. **Firmware-Seiten mit Mehrwert gegenüber dem Repo:** Snippet nennt „play in your browser“ und „one-click install“,
   wo es das gibt; Sterne in den Suchergebnissen, sobald genug Bewertungen da sind.
5. **404 aufräumen:** ausgeblendete Firmwares auf die Geräteseite umleiten (301) statt 404.
6. **Neue Ratgeber nach echten Suchen:** FM-1 Bootloader und Rettung, M-Upgrade erklärt, FM-1 Dock, FM-2.
7. **Links von außen:** „Play in browser“-Abzeichen für Maker-READMEs, Einträge in den Awesome-Listen.
8. **Ladezeit:** Suchliste (rund 800 KB) erst bei Bedarf laden.

Nach jeder Runde in der Search Console nachsehen (Leistung, 28 Tage, Spalte Position), was sich bewegt hat.
