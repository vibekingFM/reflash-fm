# Redaktion: Ratgeber, Reports, Porträts, Pick of the week

Die Artikel unter `/guides` (Inhaber, 2026-12-07: „Redaktion statt nur Verzeichnis“). Sprache der Seite: Englisch.

## Wo was liegt

- Texte: `src/content/articles/`, eine Datei je Artikel, Liste in `src/content/articles/index.ts`.
  Gleiches Datum: die Reihenfolge der Liste zählt (oben zuerst).
- Typen und Hilfen: `src/lib/articles.ts`. Darstellung: `src/components/Articles.tsx`,
  Seiten `src/app/guides/`.
- Arten: `guide` (Ratgeber), `report` (längerer Bericht mit Quellenliste), `maker` (Porträt), `pick`
  (Pick of the week; die neueste erscheint groß auf Startseite und `/guides`).
- Bausteine: `p` (Absatz, Links als `[Text](/pfad)`), `h` (Zwischenüberschrift), `firmware` (Karte mit Bild,
  Name, Gerät, Maker und Redaktionsnotiz; `id` wie im Katalog). Eine ausgeblendete id fällt still weg.

## Regeln für Texte

- Nur Fakten aus README, Katalog (`descriptions.json`) und belegten Quellen. Reports bekommen `sources`.
- Wie `docs/BESCHREIBUNGEN.md`: eigene Worte, keine Werbewörter, keine Ausrufezeichen, keine Gedankenstriche,
  keine Emojis, nie „The Firmware Hub“.
- Maker fair nennen, Basis und Original immer mit Namen.
- Porträts nur mit öffentlichen Angaben: GitHub-Name, Anzeigename, ihre Projekte. Kein Wohnort, kein Arbeitgeber.
- Ausblick und Meinung als solche kennzeichnen („our view“), Ankündigungen nicht als Tatsachen.

## Pick of the week

Jede Woche eine neue Datei `pick-JJJJ-MM-TT.ts` (Art `pick`), oben in `index.ts` eintragen. Auswahl: fertige,
gut dokumentierte Firmware mit eigenem Bild, möglichst nicht in den letzten Picks und nicht vom selben Maker.
