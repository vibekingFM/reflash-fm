# synthcoders (vorher reflash.fm) – Konzept, Entscheidungen, offene Fragen

Stand: 2026-12-04. Diese Datei ist das Produktgedächtnis. Neue Wünsche und Entscheidungen sofort
hier eintragen und committen (siehe `CLAUDE.md`).

Legende: **[entschieden]** vom Inhaber bestätigt · **[vorgeschlagen]** wartet auf sein OK ·
**[offen]** Frage an den Inhaber

## Ziel

Marktführer für Custom-Firmware für Synthesizer. Vorbild und Messlatte: thefirmwarehub.com, aber
ohne KI-Slop, durchdachter und polierter. Für Einsteiger („Vibe-Coder“) selbsterklärend, für
Fortgeschrittene ohne Lücken. Mehrwert, den keine andere Seite bietet, von Anfang an.

## Name und Domain

- **[entschieden]** 2026-12-04: Die Seite heißt vorerst **synthcoders**, Domain **synthcoders.com**
  (betont die Gemeinschaft). reflash.fm verworfen: `.fm` ist teuer (80–130 €/Jahr) und „fm“ klingt
  nach M-VAVE FM-1 oder FM-Synthese, zu eng für alle Geräte.
- Domain noch nicht gekauft (Stand 2026-12-04, laut DNS frei). Der Inhaber kauft sie selbst,
  danach in Vercel verbinden und `NEXT_PUBLIC_SITE_URL` prüfen. Empfehlung: `.org` und `.club`
  mitsichern; `synthcoder.com` (Einzahl) gehört jemand anderem.
- 2026-12-04: Claim auf der Startseite kleiner (40 statt 56 px, Handy 30 statt 40).
- **[entschieden]** 2026-12-04: Sichtbarer Name ist jetzt **synthcoders.com** (Logo mit grauem „.com“, Seitentitel,
  Brotkrumen, Texte). Nur der Name: Die Adresse bleibt reflash-fm.vercel.app, bis die Domain gekauft und verbunden ist.
- GitHub-Repo und Vercel-Projekt heißen weiter `reflash-fm` (nur intern, nicht sichtbar).
- Weitere Namensideen, falls sich das ändert: synthtinker(s).com, makers.audio, firmwareguild.com,
  newtricks.audio, firmwerk.audio.

## Wünsche des Inhabers (2026-12-04)

### Layout und Optik
- **[entschieden]** Am PC volle Bildschirmbreite nutzen.
- **[entschieden]** Firmware-Screenshots groß, mindestens so groß wie auf thefirmwarehub.com.
- **[entschieden]** Echte Icon-Bibliothek statt selbst gezeichneter SVG-Icons.
- **[vorgeschlagen]** 2026-12-04 Neue Präsentation als Kombination aus „Finder“ (Was willst du
  machen?), „Magazin“ als Startseite (Firmware der Woche, Updates, Maker des Monats) und Hörproben
  (zurückgestellt, siehe unten). Entwürfe liegen nur lokal in `reflash-fm-screens/vorschlaege`
  (2, 5, 6, 7). Umsetzung noch nicht freigegeben.
- **[entschieden]** 2026-12-04 Startseite = **nur Magazin, Variante 1** („Zeitung mit Ressorts“,
  Entwurf `magazin/m1-zeitung-ressorts.png`). Der Finder oben fällt weg (gefiel nicht). Oben keine
  Zeitungsüberschrift („The Weekly“ abgelehnt), sondern ein Claim, der Besucher ins Thema holt:
  „The biggest firmware inventory / for your music gear.“ (Konstante `CLAIM` in `StartPage.tsx`,
  vom Inhaber am 2026-12-04 so vorgegeben). Davor: „Same hardware. / New instrument.“, gewählt
  aus vier Vorschlägen (verworfen: „Teach your synth new tricks.“, „Your gear can do more than the
  box says.“, „Flash it. Play something nobody sold you.“). Darunter Geräte-Ressorts als Leiste (Meine Geräte zuerst, dann beliebte), die die
  ganze Seite zur Ausgabe dieses Geräts machen; Titelgeschichte links, „This week“-Liste rechts;
  „From the device desks“ mit vier Spalten (bei allen Geräten die aktivsten Geräte der Woche, bei
  einem Gerät die Firmware-Arten aus `goals.ts`); Maker des Monats als grünes Band. Ersetzt den
  folgenden Eintrag.
- **[entschieden]** 2026-12-04 Nachbesserung Startseite (Wunsch des Inhabers): Claim kleiner. Die
  Geräte-Leiste unter dem Claim wechselt nicht mehr die Magazin-Ausgabe, sondern führt direkt zur
  Firmware-Liste des Geräts (mit Anzahl). Das Magazin zeigt immer alle Geräte; „Meine Geräte“ stehen
  in der Leiste vorne. Auch „Alle für das …“ unter den Geräte-Spalten führt zur Liste.
- **[Wunsch]** 2026-12-06 Anforderungen an die Startseite (Inhaber, nach den Layout-Ideen M bis V):
  1. Die Startseite zeigt die **besten** und die **neuesten** Firmwares.
  2. Ein Klick auf „mehr“ führt zur bisherigen Übersicht in Tabellenform (Rangliste je Gerät).
  3. Der Besucher muss klar erkennen, dass er **seinen Synthesizer auswählen** soll, sonst sieht er viel
     zu viel, was er nicht braucht. Die Gerätewahl ist deshalb der erste, auffällige Schritt.
  Entwurf dazu: Variante W (lokal in `reflash-fm-screens/vorschlaege/design`). Die Zeitstrahl-Vorschau
  (Branch `zeitstrahl`) ist damit nicht mehr der Favorit.
- **[Vorschau]** 2026-12-06 Startseite W gebaut auf Branch `beste-neueste` (Merge erst nach OK):
  Claim, darunter die Gerätewahl. Ohne Gerät ein grün umrandeter Kasten „Start here: Which synth do you
  have?“ mit den beliebtesten Geräten und „All N devices“; die Wahl landet in „Meine Geräte“ (Browser).
  Mit Gerät eine schmale Leiste „Your synth“ (entfernen, weiteres hinzufügen). Dann zwei Reihen mit je 6
  Karten: „Best“ (Redaktions-Auswahl mit Schild „Editor’s pick“ zuerst, dann meiste Sterne) und „Newest“
  (zuletzt aktualisiert). Ohne Gerät höchstens zwei pro Gerät, und dasselbe Projekt nur einmal. „Mehr“
  führt zur Rangliste des Geräts, schon sortiert (`?sort=stars` bzw. `?sort=updated`); ohne Gerät
  führt es zurück zur Gerätewahl. Wegfallen: Feature-Artikel mit „Read more“, „This week“-Liste,
  Geräte-Spalten und Maker des Monats. Suche und Player-Kasten unten bleiben.
- **[entschieden]** 2026-12-04 Titelgeschichte kann von Hand gesetzt werden: `src/lib/feature.ts`
  (Firmware-ID, kleine Zeile über dem Titel, kurzer Artikel in Absätzen, Enddatum). Sie steht bei
  „All devices“ und beim eigenen Gerät; nach dem Enddatum wählt die Seite wieder automatisch. Erste
  Titelgeschichte auf Wunsch des Inhabers: Melodee for the MPC Sample (ganz neu, bis 18.12.2026).
  Artikel nur mit Fakten aus der README des Makers.
- **[überholt]** 2026-12-04 Startseite = oben Finder „What do you want to make?“, darunter das
  Magazin „The Weekly“ (Entwürfe 8 und 9). Damit die Seite nicht nur aufs FM-1 schaut: eine Zeile
  „ON …“ unter der Überschrift wählt das Gerät, alles darunter richtet sich danach. Neue Besucher
  sehen „Any device“ mit den beliebtesten Geräten; wer „Meine Geräte“ gesetzt hat, sieht zuerst
  seine Geräte, das Magazin als eigene Ausgabe plus „Elsewhere this week“. Nacht-Farben für die
  ganze Seite. Gebaut auf Branch `startseite-nacht` (Vorschau), Merge erst nach OK.
  Umsetzung: `src/components/StartPage.tsx` (Finder und Magazin, rechnet alles im Browser aus den
  Katalogdaten), Ziele in `src/lib/goals.ts`, „My gear“ im Kopf (`MyGear.tsx`). Firmware der Woche =
  meiste Sterne unter den in 7 Tagen aktualisierten mit Bild; Listen mischen Geräte (bzw. Maker),
  damit das FM-1 nicht alles füllt; Maker des Monats = meiste Updates in 30 Tagen. Auf Geräteseiten
  hat der Install-Knopf jetzt eine eigene Zeile, damit er bei fünf Karten pro Reihe nicht abgeschnitten wird.
- **[entschieden]** 2026-12-04 Farbkonzept für diesen Stil: **A · Nacht**. Fast schwarzer
  Hintergrund `#0f0f0e`, Text `#f2f1ec`, gedämpfter Text `#a8a79f`, Linien `#2b2b28`, Karten
  `#1a1a18`, eine Akzentfarbe Neon-Grün `#c8f03c` (Text darauf fast schwarz). Grund: Die bunten
  Firmware-Bildschirme leuchten darauf am stärksten. Verworfen: Kobalt/Gelb, Riso/Pink,
  FM-1-Grau/Orange und das bisherige Rot auf Weiß.
- **[Vorschlag]** 2026-12-06 Inhaber will „noch andere Farbkonzepte und Styles ausprobieren“. Sechs neue
  Konzepte auf der echten Seite (Startseite mit FM-1, SLOOP-Seite), nur Farben, Schrift und Ecken getauscht,
  lokal in `reflash-fm-screens/vorschlaege/farben-2` (`0-uebersicht.html`): B Bernstein-Terminal
  (warmes Schwarz, Bernstein `#ffb000`, alles JetBrains Mono, eckig), C Tiefsee (Nachtblau, Cyan `#5ce1e6`,
  Space Grotesk, rund), D Labor hell (Weißgrau, Smaragd `#0a8f5a`, IBM Plex), E Schwarzweiß-Rohbau (keine
  Akzentfarbe, Archivo breit in Großbuchstaben), F Aubergine (Violett, Flieder `#c3a6ff`, Bricolage Grotesque,
  sehr rund), G Tag (Nacht in hell, Neon-Grün als Marker). Auf „mehr ideen“ dazu: H Blaupause (Blau mit
  Raster, weiße Linien, Plex Mono, gestrichelt), I Schweizer Zeitung (Weiß, Schwarz, riesige enge Überschriften,
  dicke Linien), J Handheld (vier Konsolen-Grüntöne, Pixelschrift), K Wald und Messing (Waldgrün, Sandton,
  Outfit), L Lavendel hell (Violett, Plus Jakarta Sans, sehr rund), M Schiefer und Terrakotta (Grau,
  Ziegelrot, Sora). A Nacht gilt weiter, bis L als Vorschau gebaut und freigegeben ist.
- **[Wunsch]** 2026-12-06 Inhaber zu den Konzepten: „L gefällt mir gut“ (Lavendel hell: Grund `#f5f3fc`, Karten
  weiß, Text `#17142a`, Akzent Violett `#6d4aff` mit weißer Schrift, Plus Jakarta Sans, Ecken 16 px).
- **[Vorschau]** 2026-12-06 L als ganze Seite gebaut (Inhaber: „Ja, Vorschau bauen“), Branch `lavendel` (auf
  `qualitaet`, also mit Startseite W, Stufen, Sternen und Redaktions-Wertung). Farben in `globals.css`, Schrift
  Plus Jakarta Sans und DM Mono (`layout.tsx`), Ecken etwas runder, Fehlertexte über die neue Farbe `danger`.
  Firmware-Bilder, Platzhalter-Cover und Emulator bleiben dunkel gerahmt, damit die Bildschirme leuchten; das
  Orange der Platzhalter ist jetzt helles Violett. Der alte Hinweis „Ratings open with user accounts“ auf der
  Firmware-Seite heißt jetzt „Does it work on your unit?“. Merge erst nach OK.
- **[Vorschau]** 2026-12-06 Inhaber: „das Lavendel-Design aber im Schwarz-Modus“, Startseite „erst Synth wählen,
  dann gleich auf die Übersichtsseite mit den Zeilen“, Zeilen größer (Bild, Knöpfe, mehr Beschreibung),
  Detailseite: Fakten (Sterne, Release, letzte Änderung, Lizenz) klein, die Link-Knöpfe (Demo, Manual, Editor,
  What's new) groß. Gebaut auf Branch `lavendel`:
  Dunkel-Lavendel: Grund `#0f0d16`, Karten `#181522`, Text `#f2effb`, Violett `#7c5cff` mit weißer Schrift,
  helles Violett `#c9b8ff` für Text-Hervorhebungen; Plus Jakarta Sans, runde Ecken bleiben. Die helle Fassung
  liegt in der Git-Geschichte des Branches.
  Startseite: Claim, dann „Start here · Which synth do you have?“ als Kachelraster aller Geräte (Strichzeichnung,
  Name, Hersteller, Zahl der Firmwares); Klick führt direkt auf die Geräteseite mit der Rangliste und merkt das
  Gerät („Yours“, eigene Geräte zuerst). Darunter Best und Newest über alle Geräte (höchstens 2 je Gerät).
  Die Filterung der Startseite nach Gerät entfällt, dafür gibt es die Geräteseite.
  Rangliste: Bild 240 × 180, Name 26 px, bis 4 Zeilen Beschreibung, Install-Knopf 48 px hoch, Link-Knöpfe 44 px.
  Detailseite: Fakten als kleine Zeile unter den Knöpfen; Link-Knöpfe 48 px hoch, zwei pro Reihe.
- **[Vorschlag]** 2026-12-06 Synth-Auswahl kompakter (Inhaber: „nimmt zu viel Platz ein und ist zu
  unübersichtlich, mehrere Ideen“). Entwürfe in der echten Startseite, lokal `reflash-fm-screens/vorschlaege/auswahl`:
  P1 Suchfeld zuerst (Vorschläge mit Zeichnung beim Tippen, darunter 8 beliebte als Chips), P2 Top 6 als Kacheln
  plus Suchfeld und „Alle Geräte“, P3 Verzeichnis nach Hersteller (Textspalten mit Zahl), P4 erst Hersteller,
  dann dessen Geräte, P5 ein seitlich wischbarer Streifen, P6 für Wiederkehrer nur „Your synth: FM-1, Open its
  256 firmwares“ (kombinierbar).
- **[Vorschau]** 2026-12-06 P4 gebaut (Inhaber: „P4 bitte bauen“), Branch `lavendel`: Unter „Which synth do you
  have?“ eine Reihe Hersteller-Knöpfe (mit Zahl der Geräte, meiste Firmwares zuerst). Ein Klick öffnet darunter
  die Geräte dieses Herstellers als Kacheln (Zeichnung, Name, Zahl der Firmwares); Klick auf ein Gerät führt zur
  Geräteseite und merkt es. Ohne Wahl nur die Knöpfe und ein Hinweis; wer schon ein Gerät hat, findet dessen
  Hersteller offen und das Gerät als „Yours“ markiert.
- **[Vorschau]** 2026-12-06 Sterne auch in der Übersichtsliste (Inhaber: „die Sterne auch noch auf der
  Übersichtsliste anzeigen“), Branch `lavendel`: Jede Zeile zeigt die Besucher-Wertung als fünf kleine Sterne,
  Durchschnitt und Anzahl, dazu „Editor 4/5“, wenn die Redaktion bewertet hat. Ohne Wertung steht nichts da.
  GitHub-Sterne stehen jetzt mit GitHub-Zeichen statt Stern, damit sie nicht verwechselt werden. Daten kommen
  aus `/api/rating?all=1` (eine Abfrage für die ganze Liste, eine Minute zwischengespeichert).
- **[Vorschlag]** 2026-12-06 Gedämpfte Farbvarianten (Inhaber: „Farbvarianten mit weniger knalligen Farben“), im
  Lavendel-Aufbau dunkel, nur Farben getauscht, lokal `reflash-fm-screens/vorschlaege/farben-3`: B Staub-Lavendel
  (`#9d8fd0`), C Salbei (`#8fae94`), D Schieferblau (`#7f95b8`), E Malve (`#b58a9a`), F Sand (`#b8a68a`),
  G Petrol (`#6fa3a0`), H Graphit (`#c9c6d2`, ohne Farbe). Alle mit dunkler Schrift auf den Knöpfen, Kontrast
  mindestens 6:1.
- **[Vorschau]** 2026-12-06 Farbe gewählt: **Petrol** (Inhaber: „Petrol ist wunderbar“), Branch `lavendel`. Grund
  `#0f1213`, Karten `#171b1c`, Text `#e9eeee`, gedämpfter Text `#a6b1b1`, Linien `#242b2c`, Akzent Petrol
  `#6fa3a0` mit dunkler Schrift `#0c1514`, helles Petrol `#a9d1ce` für Text-Hervorhebungen. Aufbau, Schrift (Plus
  Jakarta Sans) und runde Ecken wie Lavendel. Ersetzt das kräftige Violett. Nebenbei: Auf Tool-Seiten stand
  „Tool“ doppelt, jetzt einmal.
- **[entschieden, live]** 2026-12-06 Inhaber: „Ja, live schalten“. Branch `lavendel` ist auf `main` und live
  (Commit 08cb8f6): Petrol-Farben, Startseite mit Auswahl erst Hersteller dann Gerät, Qualitätsstufen und
  Prüfliste, Besucher-Sterne und Redaktions-Wertung (auch in der Liste), nur noch Geräte mit genug brauchbaren
  Firmwares, größere Zeilen, Detailseite mit großen Link-Knöpfen. Die Neon-Datenbank antwortet auch live.
  Damit sind die Vorschau-Einträge oben zu Startseite W, Stufen, Sternen, Redaktions-Wertung, Geräte-Filter,
  Lavendel/Petrol und P4 umgesetzt. Die Branches `beste-neueste`, `qualitaet` und `lavendel` sind darin
  enthalten; `zeitstrahl` bleibt verworfen.
- **[entschieden, live]** 2026-12-06 Inhaber: „es werden zu viele neue firmwares ausgeblendet nur weil sie
  noch keine bewertungen auf github haben. damit haben sie ja keine chance auf meiner seite hochgevotet zu
  werden“. Darum: (1) Schonfrist in `scripts/quality.mjs`: Projekte jünger als 90 Tage werden nicht mehr
  wegen fehlender GitHub-Sterne zum Experiment, wenn sie fertig aussehen (Release oder Installation,
  brauchbares Bild, Beschreibung). Holt nur hoch, stuft nie herunter: 89 Firmwares von Experiment auf
  normal (Grund „new, grace period“). Unfertige neue bleiben Experiment. (2) Besucher-Wertung schlägt
  GitHub: ein Experiment mit mindestens 3 Wertungen und im Schnitt 4 Sternen oder mehr wird in der Liste
  nicht mehr eingeklappt und verliert das Experiment-Schild. Gerätezahl bleibt 31.
- **[Wunsch]** 2026-12-06 Inhaber: „petrol farbe passt grundsätzlich und auch das darkdesign. trotzdem noch
  verschiedene design varianten ausprobieren in der farbwelt“. Petrol und dunkel bleiben gesetzt; Varianten
  bei Form, Schrift, Dichte und Aufbau.
- **[Vorschlag]** 2026-12-06 Stil-Varianten in Petrol, Bilder der echten Seite in
  `reflash-fm-screens/vorschlaege/petrol-stile/0-uebersicht.html` (außerhalb des Repos): A heute,
  B Messgerät (IBM Plex, eckig, Überschriften in Großbuchstaben), C Kissen (keine Linien, sehr rund, Outfit),
  D Synth-Panel (Karten gewölbt mit Schatten, Space Grotesk), E Umriss (nur Linien, Knöpfe als Rahmen, Sora),
  F Magazin (riesige Überschriften, keine Kästen, Schibsted Grotesk), G Tiefsee-Glanz (Petrol-Leuchten im
  Hintergrund, halb durchsichtige Karten), H Schaltplan (Punktraster, gestrichelt, alles DM Mono).
  **[entschieden]** 2026-12-06 Inhaber: „Keine, so lassen“. Die Seite bleibt wie live (A).
- **[entschieden, live]** 2026-12-06 Inhaber: „baue auf der übersichtsliste zum bild noch einen like (herz) button der
  mit cooky gespeichert wird und dann sortierung nach likes / außerdem eine sortierung nach neu hochgeladen wie
  auf thefirmwarehub“. Branch `likes` (von main aus, unabhängig von `umriss`):
  - Herz oben rechts auf dem Bild jeder Zeile, mit Zahl. Ein Klick liked, noch ein Klick nimmt es zurück. Der
    Browser wird über dasselbe Cookie `sc_voter` wie bei den Sternen erkannt; Likes liegen in der Neon-Datenbank
    (Tabelle `likes`, legt sich selbst an), höchstens 3 Browser pro Internetanschluss und Firmware zählen.
  - Neue Sortierungen „Most liked“ (mit Rangnummern) und „Newly added“.
  - „Newly added“: Der Katalog merkt sich ab jetzt, an welchem Tag ein Eintrag zu uns kam (Feld `added`, im
    täglichen Import). Alles, was heute schon da war, kam in einem Rutsch; dafür zählt der Tag, an dem der Maker
    das Projekt auf GitHub veröffentlicht hat. Die Zeile zeigt dann „added …“ oder „published …“.
  - Ab 5 Likes wird ein Experiment in der Liste nicht mehr eingeklappt (wie bei guten Sternen).
  - Inhaber: „warum kommt das herz erst nach kurzer zeit? auch die sterne“. Grund: Die Seite ist fertig
    vorgebaut, Sterne und Likes kommen danach aus der Datenbank; nach ein paar Minuten ohne Besucher schlafen
    Server und Datenbank, das erste Aufwachen dauerte 2,7 Sekunden (aus dem Zwischenspeicher 0,2). Darum: Herz
    und Sterne stehen sofort da, die Zahlen kommen dazu; der Browser merkt sich die zuletzt gesehenen Zahlen und
    eigenen Likes/Sterne (localStorage) und zeigt sie beim nächsten Besuch sofort; der Zwischenspeicher bei
    Vercel liefert die Zahlen jetzt immer sofort und frischt sie im Hintergrund auf (bis zu einem Tag alt).
  - Inhaber: „Ja, live schalten“. Branch `likes` am 2026-12-06 in `main` gemergt (Commit b491e9a), live; die
    Tabelle `likes` hat sich in der Neon-Datenbank selbst angelegt.
- **[entschieden, live]** 2026-12-06 Inhaber danach: „e ist am besten“. Stil E (Umriss) auf Branch `umriss`: Sora statt
  Plus Jakarta Sans, Karten und Kästen ohne Füllung (nur Linie, etwas heller `#2c3637`), Ecken überall 10px,
  Rahmen-Knöpfe statt gefüllter (Install-Knöpfe bleiben gefüllt wie im Bild). Dialoge behalten einen festen
  Grund (`--raised`). Merge erst nach OK.
  Inhaber: „e noch einarbeiten“. Branch `umriss` am 2026-12-06 in `main` gemergt, live.
- **[entschieden, live]** 2026-12-06 Inhaber: „die sortierung effect herausnehmen das ist zu wenig trennscharf“.
  In der Firmware-Liste gibt es keinen Filter-Knopf „Effects“ mehr; die Einträge bleiben unter „All“ und in der
  Suche. Die Kategorie selbst (Detailseite, Startseiten-Ziel „Effects“) bleibt.
- **[entschieden]** Geräte bleiben Strichzeichnungen im bisherigen Stil (gefällt), müssen aber dem
  echten Gerät so genau wie möglich entsprechen. Heute gibt es nur sechs allgemeine Bauformen
  (`DeviceArt.tsx`), die mit dem echten Gerät wenig zu tun haben. Keine Herstellerfotos.
- **[entschieden]** 2026-12-04 Pro Gerät eine Layout-Datei mit den echten Proportionen und Positionen von
  Display, Tasten, Reglern, Pads (nach Fotos und Handbuch-Grafiken vermessen). Daraus wird die
  Zeichnung erzeugt. Dieselben Daten dienen später dem Cheat-Sheet-Overlay im Emulator. Zuerst die
  meistgenutzten Geräte (FM-1, SMK-37, Digitakt, Move …), der Rest danach.
- **[live]** 2026-12-07 Vier weitere Geräte nachgemessen (Inhaber: „Ja, vier Geräte“): Elektron Digitakt
  (Panel-Zeichnung im Quick Guide), Ableton Move (Zeichnung im Online-Handbuch), Akai MPC Sample
  (Produktfoto auf akaipro.com), Polyend Tracker (Zeichnung im Handbuch 1.7.0). Quelle steht in
  `src/lib/layouts.ts` bei jedem Gerät. Branch `geraete-zeichnungen`.
- **[entschieden]** „All devices“ sortiert nach Beliebtheit (Anzahl Firmwares und Nutzer), die
  wichtigsten oben; die Seite soll nicht wie ein Fremdkörper wirken.
- **[vorgeschlagen]** Grundlage: Tailwind + shadcn/ui, an die Marke angepasst. Erst eine Seite
  als Vorher/Nachher, dann der Rest.
- **[entschieden]** Vercels UI SDK nutzen: https://github.com/vercel-labs/ui (`@ui-sdk/react`,
  Apache-2.0, Beta). Das ist eine Verhaltens-Bibliothek ohne eigene Optik: Tastatur, Fokus,
  Popups, Auswahl, Drag and Drop, Barrierefreiheit. Passender Agent-Skill:
  `npx skills@latest add vercel-labs/ui --skill ui-sdk`.
- **[vorgeschlagen]** Aufteilung: UI SDK für das Verhalten (Suche, Menüs, Dialoge, Filter,
  Tasten-Overlay im Emulator), Tailwind für die Optik, shadcn/ui nur als Vorlage für das Aussehen.
  Grund: shadcn bringt sein eigenes Verhalten (Radix) mit, zwei Verhaltens-Bibliotheken nebeneinander
  wären doppelt. Risiko: UI SDK ist noch Beta.

### Mein Gerät merken
- **[entschieden]** Die zuletzt gewählten Synths merken, damit man direkt dort landet.
- **[entschieden]** 2026-12-04 „Meine Geräte“ zum Ankreuzen (mehrere möglich), im Browser gespeichert;
  Startseite zeigt dann zuerst Firmwares für diese Geräte. Dazu eine neue Startseite.
- **[live]** 2026-12-07 Synth-Auswahl (Startseite und /devices): Hinzufügen und Öffnen getrennt
  (Inhaber: „kein Plus, Minus mehr, man weiß nicht, wie man eine Auswahl hinzufügt und wann man auf
  die Übersichtsseite kommt“). Jede Geräte-Kachel hat oben rechts ein Plus (44 px), gewählt wird es
  ein Haken; ein Klick auf die Kachel selbst („Show N firmwares“) öffnet die Liste und merkt nichts
  mehr still. Darüber „Your synths“ mit allen gewählten Geräten, jedes mit X zum Entfernen.
  Branch `auswahl-fix`.

### Cheat Sheet im Emulator
- **[entschieden]** Keine KI-generierten Anleitungen. Stattdessen das vorhandene Cheat Sheet des
  Makers nutzen und im Emulator direkt an jeder Taste anzeigen, was sie tut (Hover/Tippen).
- **[entschieden]** 2026-12-04 Tastenbelegung als Datei je Firmware (`controls`: Taste → Funktion), aus dem
  Cheat Sheet übernommen und mit Quelle verlinkt. Maker können sie selbst pflegen (`synthcoders.json`).
  Cheat Sheets, die nur als Bild vorliegen, müssen einmal abgetippt werden.

### Firmware-Übersicht je Gerät
- **[entschieden]** 2026-12-04 Aus 4 Vorschlägen (Liste, Regale nach Art, Bildschirm-Wand, Rangliste) gewählt:
  **Rangliste**. Große Rangnummern (Top 3 in Akzentfarbe), Bild, Name mit Maker, Kurztext, Sterne/Art/Update,
  rechts Install und Links; daneben „Just updated“. Sortierung als Knöpfe (Most stars, Recently updated, A–Z),
  Suche rechts, Kategorien darunter. Erst 40 Einträge, dann „Show all“.

### Web-Player (Emulator)
- **[Problem]** 2026-12-04 „Manche Firmwares spielen nicht in der Vorschau, z. B. DUELL.“ DUELL läuft,
  startet aber mit einer Einrichtung (5 Schritte); bis die durch ist (HOME überspringt), machen die Tasten keinen Ton.
- **[entschieden]** 2026-12-04 Hinweis unter dem Player: erst Einrichtung oder Menü auf dem Display befolgen.
- **[entschieden]** 2026-12-04 Takt mitgeben: fm1-emu misst je Firmware, wie schnell der emulierte Chip
  mindestens sein muss (bis 200 MHz), wendet das aber nur auf seine eigene Liste an. Unser Player öffnet
  Pakete per Link und startete deshalb immer mit 100 MHz (zu langsam für 14 Firmwares, z. B. Adrift, Carnac OS,
  MC-1). `scripts/emulator-clocks.mjs` holt die Werte täglich nach `src/data/emulator-clocks.json`,
  der Player hängt `mhz=` an.
- **[Problem]** 2026-12-04 „GameDude: Failed to fetch“ auf der Vorschau-Adresse: Vercel-Vorschauen verlangen eine
  Anmeldung, die der Emulator (fremde Seite) nicht hat. **[entschieden]** Der Player holt Pakete auf Vorschauen
  immer von der Live-Seite; Fehlerantworten der Paket-Adresse sind für den Emulator lesbar, ein Wiederholversuch bei GitHub.

### Bewertungen und Anmeldung
- **[entschieden]** Nutzer können pro Firmware Sterne vergeben, Ranking nach Sternen.
- **[entschieden]** 2026-12-04 Sterne **ohne Anmeldung**. Ein Cookie merkt sich, dass dieser
  Browser schon bewertet hat (eine Wertung pro Firmware und Browser, änderbar). Gegen Massen-Wertungen
  zusätzlich eine Grenze pro Internetanschluss (nur als unumkehrbarer Hash gespeichert). Ranking mit
  gewichtetem Durchschnitt, damit eine einzelne 5-Sterne-Wertung nicht ganz oben landet.
- Verworfen: Anmeldung über GitHub/Google (vorerst).
- **[Vorschau]** 2026-12-06 Sterne-Abstimmung gebaut (Inhaber: „Sternesystem zum Abstimmen ohne Anmeldung
  aber mit Cookie“), Branch `qualitaet`. Auf jeder Firmware-Seite unter der Beschreibung 5 Sterne zum Anklicken,
  dazu Durchschnitt und Anzahl. Cookie `sc_voter` (zufällige Kennung, 1 Jahr) = eine Wertung pro Firmware und
  Browser, änderbar. Höchstens 3 Browser pro Internetanschluss und Firmware (Anschluss nur als gesalzener Hash).
  Datenbank: Neon über Vercel (Variable `DATABASE_URL`), Tabelle legt die Seite selbst an. Ohne Datenbank
  bleiben die Sterne unsichtbar. Code: `src/lib/ratings.ts`, `src/app/api/rating/route.ts`,
  `src/components/RatingStars.tsx`. Gewichteter Durchschnitt für die Rangfolge ist vorbereitet (`weighted`),
  fließt aber erst ein, wenn es genug Wertungen gibt.
- **[Wunsch, offen]** 2026-12-06 Inhaber fragt, ob wir zum Start die Sterne von thefirmwarehub.com übernehmen
  (dort z. B. SLOOP 4.3 aus 184 Wertungen). Rat von Claude: nicht als unsere eigenen Wertungen eintragen. Das
  wären fremde Stimmen unter unserem Namen (täuscht Besucher, Daten gehören der Hub-Seite, fällt sofort auf).
  Ehrliche Wege: (a) den Betreiber fragen, ob wir „4.3 auf The Firmware Hub“ mit Link anzeigen dürfen,
  getrennt von unseren Sternen; (b) bis genug eigene Wertungen da sind, weiter GitHub-Sterne und Qualitätsstufe
  zeigen.
- **[abgelehnt]** 2026-12-06 Eigene Sterne grob nach dem Hub als Nutzer-Wertungen eintragen: wären erfundene
  Bewertungen.
- **[Vorschau]** 2026-12-06 Redaktions-Wertung gebaut (Inhaber: „editors rating einfügen“, weil die Nutzer-Sterne
  funktionieren), Branch `qualitaet`. In `/admin` in der Prüfliste bei jeder Firmware 1 bis 5 Sterne
  „Redaktion“, gespeichert in `curation.json` unter `ratings`. Auf der Firmware-Seite als eigene Zeile
  „Editor's rating 4/5 from the synthcoders team“ über den Besucher-Sternen, nie mit ihnen vermischt. Auf der
  Startseite sortiert „Best“ danach: Redaktions-Auswahl, dann Empfohlen, dann Redaktions-Sterne, dann GitHub-Sterne.
- **[entschieden]** 2026-12-04 Datenbank (für Sterne und Installationen): Postgres bei Neon (kostenloser Einstieg, läuft mit Vercel und
  Cloudflare).

### GitHub als Fundament
- **[entschieden]** Überall direkt auf die GitHub-Repos der Maker verlinken.
- **[entschieden]** Unterversionen („Varianten“) einer Firmware ermöglichen.
- **[vorgeschlagen]** Forks einer Firmware auf GitHub automatisch als Varianten anzeigen (nur
  welche mit eigenen Änderungen), plus Button „Eigene Variante erstellen“ (Fork auf GitHub).
- **[entschieden]** 2026-12-04 Installationen selbst zählen und öffentlich zeigen, Statistik und Badge für
  Maker, weil unsere Paket-Zwischenstation den GitHub-Downloadzähler umgeht.

### Redaktion (Features und Aufräumen)
- **[Wunsch]** 2026-12-04 Der Inhaber will selbst gute Firmwares auswählen, die auf der Startseite
  als Feature mit kurzem Text stehen, und zwar mehrere gleichzeitig. Außerdem schlechte Einträge
  löschen können.
- **[entschieden]** 2026-12-04 (Inhaber: „Ja, so bauen“) Kleine Admin-Seite `/admin` mit Passwort (setzt der Inhaber selbst
  in Vercel). Dort: Firmware suchen, „Feature“ anklicken, Text schreiben, Reihenfolge und Enddatum;
  „Ausblenden“ mit Grund, rückgängig machbar. Gespeichert wird in einer Datei
  `src/data/curation.json` im Repo: Die Admin-Seite schreibt sie über GitHub, Vercel baut neu, nach
  etwa 2 Minuten live. Keine Datenbank nötig, jede Änderung bleibt in der Historie. Ausgeblendete
  Einträge holt der tägliche Import nicht zurück. Startseite: erstes Feature als große
  Titelgeschichte, die nächsten 2 bis 3 als Reihe darunter. **Geändert 2026-12-04 (Inhaber):** Alle
  Features gleichberechtigt untereinander unter „Featured“ (bis zu 4), je Bild links, Titel, Kurzbeschreibung
  und „Read more“, das den Artikel aufklappt. So ist der Text oben kurz.
  Umsetzung auf Branch `redaktion`: `src/app/admin` (Seite und Server-Aktionen), `src/lib/admin.ts`
  (Passwort-Cookie, Lesen und Schreiben über die GitHub-API), `src/lib/curation.ts`,
  `src/components/AdminApp.tsx` (auf Deutsch, nur für den Inhaber). Geheimnisse in Vercel:
  `ADMIN_PASSWORD` und `ADMIN_GITHUB_TOKEN` (fein abgestufter Schlüssel, nur dieses Repo, Contents
  lesen und schreiben). Gespeichert wird auf den Branch, aus dem die Seite gebaut wurde. Ausgeblendete
  Einträge filtert `src/lib/catalog.ts` heraus, auch aus den Zählern. `src/lib/feature.ts` ist
  dadurch ersetzt. Nach Speichern im Admin liegt ein neuer Commit auf GitHub: vor lokaler Arbeit
  `git pull`.
  Dazu auf jeder Firmware-Seite eine Admin-Leiste (nur nach Login sichtbar, `AdminBar.tsx`):
  „Feature“ (mit Standardtext, 14 Tage), „Feature entfernen“, „Ausblenden“ mit Grund, „Im Admin
  bearbeiten“. Speichert sofort. Ein harmloses Hinweis-Cookie sorgt dafür, dass normale Besucher
  den Server gar nicht erst fragen.

- **[Wunsch]** 2026-12-06 „Es gibt viel zu viele unfertige, veraltete und schludrige Firmwares im Verzeichnis.“
  Sie sollen aussortiert werden. Stand der Daten: 497 Firmwares, davon 166 mit höchstens 2 GitHub-Sternen,
  182 ohne Release, 151 ohne Bild, 25 seit über einem Jahr ohne Änderung; beim FM-1 85 von 256 mit höchstens
  2 Sternen. Schludrigkeit selbst sieht man in den Daten nicht, nur Anzeichen.
- **[vorgeschlagen]** 2026-12-06 Drei Stufen statt Löschen: (1) Automatische Qualitätsstufe je Eintrag im
  täglichen Import (Empfohlen, Normal, Experiment, Veraltet) aus Release/Paket, Bild, Lizenz, Beschreibung,
  Sternen, letzter Änderung, dazu neu von GitHub: Alter des Repos, Zahl der Commits, Länge der README.
  Startseite und „Best“ nur Empfohlen; die Rangliste zeigt Experimente und Veraltetes zugeklappt am Ende.
  Nichts wird gelöscht, Maker können aufsteigen. (2) Prüfliste im Admin: schwächste und neue Einträge,
  ein Klick für Ausblenden, „Geprüft: gut“ oder „Experiment“; die Entscheidung des Inhabers gilt vor der
  Automatik. (3) Später Signale der Nutzer: Sterne, „Funktioniert nicht“-Meldung, Installationen über den
  Web-Installer. Dazu ein strengerer Filter für neue Funde im Import. Noch nicht freigegeben.
- **[Vorschau]** 2026-12-06 Weniger Geräte (Inhaber: „viel zu viele Gears, wirf alle raus, die nur experimentelle
  oder alte oder nur max 2 Firmwares haben“), Branch `qualitaet` und `lavendel`. Regel in `src/lib/catalog.ts`:
  Ein Gerät bleibt nur mit mindestens 3 Firmwares (Tools zählen nicht) und mindestens einer davon in Stufe
  Empfohlen oder Normal. Wird bei jedem Import neu geprüft; ein Gerät kommt von selbst zurück, sobald es genug
  hat, und eine Firmware auf Normal hochstufen in `/admin` kann ein Gerät zurückholen. Seiten wegfallender
  Geräte und ihrer Firmwares verschwinden, `/admin` sieht weiter alles. Stand: 31 von 72 Geräten bleiben.
  Strengere Variante (mindestens 3 Empfohlene oder Normale) ließe nur 19 übrig, dann fielen auch Digitone,
  Syntakt, Push 3, OP-XY, Volca und Pocket Operators weg; nicht gewählt.
- **[abgelehnt]** 2026-12-06 Alles vor 2026 ausblenden (Idee des Inhabers, „da konnte KI noch nicht gut coden“):
  Trifft nur 19 Einträge, fast alle bewährte, von Hand geschriebene Klassiker (Launchpad Pro, Mutable
  Instruments, Pocket Operator); die schludrigen Firmwares sind fast alle von 2026. Alter allein ist kein Grund.
- **[Vorschau]** 2026-12-06 Stufe 1 und 2 gebaut (Inhaber: „ja 1 und 2 bauen“, mit dem Bild als wichtigem
  Kriterium, „sonst wird die Seite unansehnlich“), Branch `qualitaet` (enthält auch Startseite W).
  `scripts/quality.mjs` läuft im täglichen Import: lädt jedes Bild einmal an (Cache 14 Tage,
  `data/quality-cache.json`), liest die Größe und bewertet es (gut: echter Bildschirm oder scharfer Screenshot;
  schwach: Logo, kleiner als 320 × 180 oder Banner; kaputte Bilder werden entfernt). Stufen:
  Veraltet = archiviert, oder 2 Jahre ohne Änderung bei unter 50 Sternen, oder 1 Jahr ohne Änderung ohne
  Release bei unter 10 Sternen. Experiment = unter 20 Sternen und (wenig Punkte, kein Release bei unter 10
  Sternen, oder unter 3 Sterne). Empfohlen = gutes Bild, Release oder Paket, mindestens 5 Sterne, viele
  Punkte. Sonst Normal. Erster Lauf: 158 Empfohlen, 125 Normal, 206 Experiment, 8 Veraltet (FM-1: 128, 43, 85, 0).
  Wirkung: Startseite nur Empfohlen und Normal mit gutem Bild (Empfohlen zuerst; Redaktions-Auswahl immer);
  Rangliste zeigt Experimente und Veraltetes zugeklappt am Ende („Show N experiments and outdated entries“),
  die Suche findet alles. Admin: neue „Prüfliste“ (je automatische Stufe, ungeprüfte zuerst, wenigste
  Sterne zuerst, großes Bild, Gründe) mit Knöpfen Empfohlen, Normal, Experiment, Veraltet, Automatik,
  Ausblenden. Die Wahl steht in `curation.json` unter `tiers` und gilt vor der Automatik.

### Katalog-Import
- **[entschieden]** 2026-12-04 (für alle Geräte) Zusätzlich zur Liste `awesome-music-gear-firmware` selbst auf GitHub suchen,
  täglich per API: Topic `synthcoders-firmware`, Forks bekannter Basis-Firmwares (z. B. Felucca),
  Repos mit `.fwsc`-Releases, Suchbegriffe je Gerät. Neue Funde mit Qualitätsfilter, Updates
  automatisch.

### KI-Skills und Lernen (Wachstumshebel)
- **[entschieden]** Fertige KI-Prompts/Skills auf der Seite zum Kopieren, mit denen eine KI direkt
  gute Firmware für ein Gerät baut. Bestehende Skills als Grundlage (der Inhaber hat bereits einen
  FM-1-Firmware-Skill).
- **[entschieden]** Für Profis: erklären, wie man Firmware für andere Hardware baut/portiert.
  Für Einsteiger: ganz einfach erklärt.
- **[entschieden]** Ein Skill, mit dem die KI auch für andere Synthesizer Firmware bauen kann.
- **[Wunsch]** 2026-12-25 Inhaber: ein mehrstufiger Skill nach dem Vorbild von Leon Lins Taste-Skill. Die KI kennt das Gerät,
  denkt an Bedienung, Klang und Bild (in dieser Reihenfolge), prüft sich selbst in einer Schleife und macht auch aus dem
  schlechtesten Prompt etwas Gutes. Er kann neu bauen, Bestehendes verbessern und fremde Firmwares remixen.
- **[Vorschau]** 2026-12-25 Skill `synth-firmware` (`public/skills/synth-firmware/`, Branch
  `claude/clever-mccarthy-xg8xy2`) löst `fm1-firmware` ab. Drin: Gesprächsleitfaden, Regeln für Bedienung, Klang und Bild,
  ein getesteter C-Baukasten auf Dinghy (Stimmen, Drums, Effekte, Zeichnen, Bedienfeld), `new.py` (fertiges Projekt in
  einer Minute) und `fm1.mjs`, das jede Taste und jeden Knopf im Emulator drückt, misst, Bilder macht und einen Film dreht.
- **[Vorschau]** 2026-12-25 Der Skill wird mit absichtlich schlechten Prompts getestet („mach was cooles mit drums“): frische
  Agenten bauen damit, die Ergebnisse werden im Emulator angesehen und gemessen, und was sie aufhält, wird im Skill behoben.
  `fm1.mjs page` baut daraus eine Seite, auf der man jeden Synth im Browser spielt, auch am Handy.
- **[entschieden]** 2026-12-25 Erst reden, dann bauen: Die KI fragt eine Sache nach der anderen, macht einen Vorschlag und
  baut erst nach dem Ja. Bleibt der Mensch vage, entscheidet die KI und baut trotzdem etwas Gutes.
- **[Vorschau]** 2026-12-25 Dritte Testrunde: Derselbe Prompt („mach mir was cooles für den fm1“) ergab zweimal ganz
  Verschiedenes (Hinterhof und Murmelei). Davor waren zwei Agenten bei derselben Waschmaschine gelandet; geholfen haben
  fünfmal so viele Startideen in `spark.mjs`. Insgesamt sind es jetzt zwölf spielbare Synths.
- **[wichtig]** Nach jeder Änderung am Skill `python3 scripts/pack-skill.py` laufen lassen, sonst ist das Zip veraltet.
  Die alten Adressen leitet `public/_redirects` um.

### Skill: nächste Runde
- **[Wunsch]** 2026-12-25 Inhaber: Der Skill soll noch besser werden und besser getestet. Von den bestbewerteten Firmwares auf
  thefirmwarehub.com lernen und von anderen Skills (Taste-Skill von Leon Lin). Viele Richtungen anbieten, auch Instrumente, mit denen
  man fertige Lieder live spielt. Die Bedienung zuerst zu Ende denken, dann bauen.
- **[entschieden]** 2026-12-25 Jeder Test zeigt dasselbe dreimal nebeneinander: ohne Skill, mit dem Skill davor, mit dem neuen. Der
  Inhaber spielt und bewertet sie, seine Bewertung verbessert den Skill. Vergleichsstand „davor“ ist der Commit `43b2712`.

- **[Vorschau]** 2026-12-25 Neu im Skill (Branch `claude/synth-skill`): Erst vier verschiedene Richtungen mit ihrer ersten Minute, dann bauen
  (`references/directions.md`). Lieder live spielen als eigener Baustein (`kit/song.h`, `kit/songs.h`: neun gemeinfreie Melodien, Tasten leuchten
  vor, die Begleitung folgt der Hand). Tricks teurer Geräte (`references/tricks.md`). Schau-Befehl mit Runden, Vorher/Nachher und
  Protokoll (`fm1.mjs look`), Polier-Regeln mit Stopp (`references/polish.md`). Hörprüfung ohne Lautsprecher (Übersteuern, Knackser, Matsch, Schärfe).
- **[Quelle]** Grundsätze, keine Texte, aus [taste-skill](https://github.com/Leonxlnx/taste-skill) (MIT), impeccable (Apache-2.0),
  emilkowalski/skill (MIT) und web-interface-guidelines (MIT): die naheliegende Antwort benennen und ausschließen; Richtungen
  müssen sich darin unterscheiden, was die Hand tut; Startwerte auswürfeln; ein frischer Betrachter mit wenigen Funden; Korrekturen werden Regeln.
- **[Quelle]** 2026-12-25 Auswertung der Bewertungen auf [The Firmware Hub](https://thefirmwarehub.com) (Katalog CC-BY-4.0): 20 Firmwares im Emulator angespielt, dazu
  Notizen der Bewerter. Fast alles steht bei 5 Sternen (Mittel 4,5), deshalb zählt nur, was viele Stimmen hat oder klar beschrieben ist. Gelernt: eine Idee
  in einem Satz, vier beschriftete Regler, PLAY ist nie leer, Selbstspieler brauchen eine zweite Ebene, Eigenes bleibt gespeichert, und nie ein Gerät
  einsperren (einziger klarer Grund für 1 Stern). Steht in `references/instrument.md`. Die meistgeladene (sloop) ist nicht die bestbewertete.
- **[wichtig]** Test der Lieder: `scripts/skill-tests/song.c`. Regeln des Vergleichs: `scripts/skill-tests/dreifach-test.md`.

### Skill: Umbau vom Rezept zum Ausprobieren (2026-12-25)
- **[Wunsch]** 2026-12-25 Inhaber nach den ersten Ergebnissen: „irgendwie low-key nicht so zufrieden“, „immer noch so ein Synthesizer“,
  „overcooked“, „manchmal simpler sogar besser“. Aufbau wie der Taste-Skill von Leon Lin, nie vorschreiben, was gebaut wird.
- **[entschieden]** Danach schärfer: Der Skill sagt der KI auch nicht, was gut ist. Er gibt ihr Wege, das Gerät intuitiv in die Hand zu nehmen und
  selbst zu prüfen, ob es gut ist („dadurch halt selber die Stärke der KI genutzt wird“).
- **[entschieden]** Die KI darf sich andere Firmwares auf unserer Webseite ansehen und daraus lernen. Ergebnisse sollen nicht alle gleich sein, dafür
  poliert, durchdacht und im Klang so gut wie möglich. Es muss auch gehen, was die beliebten Firmwares können: alles drücken und es klingt immer
  gut; richtige Beats bauen; ein Loop läuft, und was man drückt, kommt im Takt passend dazu.
- **[Vorschau]** Umgesetzt: rund 12.000 Wörter Anleitung auf rund 4.000 gekürzt. Weg sind Richtungslisten, Trickliste, Aufgabe für jeden Knopf,
  Pflichtformular, Pflichtrunden und Losverfahren. Neu: `fm1.mjs hand` (der Synth bleibt zwischen zwei Handgriffen an; bei laufender Musik wird
  derselbe Moment auch ohne Hände gespielt, daraus steht da, was der Druck geändert hat und wann er zu hören war) und `fm1.mjs others`
  (holt spielbare Firmwares aus unserem offenen Katalog, prüft die Prüfsumme). `check` nennt stumme Knöpfe nur noch als Beobachtung. Das Gerüst
  spielt nur noch einen schlichten Ton vor leerem Bildschirm, damit es keine Idee vorgibt.
- **[Ergebnis]** Dreifach-Test vor dem Umbau (12 Firmwares, sechs Blindvergleiche): mit Skill sechsmal klar besser als ohne;
  der neue Skill gewann fünfmal gegen den davor, aber nur knapp, einmal verlor er. Grundlage der Kritik oben. Vergleichsseite (privat):
  https://claude.ai/artifact/34A1i2tVmpEz5PDaGPPtMt
- **[entschieden]** 2026-12-25 Inhaber: Der Nutzer darf „richtig kacke prompten“. Der Skill passt sich an den Wunsch an (Spiel heißt gutes Spiel, Synthesizer heißt gut
  klingender, gut aussehender Synthesizer), zeigt der KI, wie man das Gerät bedient, und macht das Ergebnis in einer **Verbesserungsschleife** besser. Die KI
  braucht dafür Mittel, um selbst herauszufinden, was gut und was schlecht ist. Von anderen Synths und aus Recherche zu KI-Prompts lernen.
- **[Vorschau]** Schleife im Skill: Wunsch verstehen; eine gute und eine schwache Firmware derselben Art spielen und daraus drei bis sechs eigene Fragen
  schreiben, die nur Spielen beantwortet (eine Frage, die beide nicht unterscheidet, fliegt raus); kleinste Version; spielen, das Schlimmste ändern, alt gegen
  neu blind vergleichen, die bessere behalten; fremder Prüfer; aufhören, wenn nichts mehr besser wird. Neue Werkzeuge: `versus` (zwei Firmwares, dieselben
  Hände, welche welche ist steht erst nach dem Urteil da), `hand . back` (Zug zurücknehmen und anders spielen). Zwischen zwei Handgriffen steht die Zeit still,
  der Zustand wird eingefroren, so bleiben auch lange Spiele schnell.
- **[Quelle]** Grundsätze, keine Texte: Fremder Prüfer, der das Ergebnis wirklich bedient, weil eine KI eigene Arbeit zu gut bewertet
  ([Anthropic, Harness design](https://www.anthropic.com/engineering/harness-design-long-running-apps)); Selbstverbesserung ohne Rückmeldung von außen verstärkt
  die Vorliebe für Eigenes ([arXiv 2402.11436](https://arxiv.org/abs/2402.11436)); ungeprüfte selbst geschriebene Kriterien können das Urteil verschlechtern
  ([arXiv 2602.05125](https://arxiv.org/html/2602.05125v1)), darum der Abgleich an gut und schwach. Gelesen als Suchergebnis-Zusammenfassung, nicht im Volltext.
- **[Beobachtung]** Zehn Firmwares aus dem Katalog kurz gespielt: Die beliebten zeigen eine eigene Welt und antworten sofort, die schwache vier Zahlen vor dunklem Grund,
  sehr leise, Tasten ändern kaum etwas. Kleine Stichprobe, steht deshalb nicht als Regel im Skill.
- **[offen]** Neuer Test des umgebauten Skills, dazu drei Prompts für die Arten, die der Inhaber genannt hat. Nicht geprüft: echtes Gerät, Klang mit Ohren.

**Messlatte sind die beliebtesten Firmwares (2026-12-25, Nachtrag)**

- **[Wunsch]** 2026-12-25 Inhaber: Es reicht nicht, wenn es besser als vorher ist. Nach einem Satz soll fast immer die Qualität der
  meistgenutzten Firmwares herauskommen, bei jeder Art von Wunsch, auch bei Musik, und ohne dass sich die Ergebnisse gleichen.
- **[entschieden]** Aus der Schleife wird ein Vergleich mit dem Besten der Art: `others` nennt zwölf beliebte Firmwares verschiedener Art und
  gibt Szenen mit, die zeigen, warum man sie mag (`scripts/lib/loved.json`, alle im Emulator nachgespielt). Vorher hat die KI wahllos
  gedrückt, bei Groovebox und Drum-Maschine nur Stille gehört und nichts gelernt. `judge` legt die eigene Firmware ohne Namen neben eine
  beliebte und schreibt die Aufgabe für einen fremden Prüfer. Aufhören darf die KI erst, wenn der die eigene behalten würde, oder sie
  sagt ehrlich, was die andere noch besser macht.
- **[wichtig]** Beobachtet beim Durchspielen: Die beliebten sind einfach zu bedienen, aber sehr aufwendig gemacht. In einem bis zwei Griffen klingt
  etwas Gutes, der Bildschirm nennt, was man gerade getan hat, und eine Sache darin hat viel mehr Arbeit bekommen als nötig. Unsere Ergebnisse
  waren einfach zu bedienen, aber auch einfach gemacht. Laut gespielt liegen die beliebten bei etwa -16 bis -21 dBFS.
- **[Ergebnis]** Erste Blindurteile gegen beliebte Firmwares, mit Ergebnissen aus dem Skill noch ohne Schleife (je ein Prüfer, nach Bildern und
  Messwerten): „press anything“ schlägt FoMni. „Real groovebox“ verliert gegen X0X: die ersten zehn Minuten gewinnt unsere, nach einem Monat
  bleibt X0X, weil sie mehr als einen Takt, Muster, Song und benannte Regler hat. Folge im Skill: Wie tief etwas gehen muss, steht im Wunsch.
- **[Fehler behoben]** Neue Projekte waren ab Werk 5 dB leiser als die lautesten beliebten Firmwares: Die Grundlage begrenzt den Ausgang auf
  -6 dBFS. `new.py` hebt das auf -1 dBFS, das ist der Wert, den mehrere viel genutzte Firmwares auf echten Geräten nutzen. Auf dem eigenen Gerät noch nicht angehört.
- **[Wunsch]** 2026-12-25 Inhaber: Klingt schon ganz gut, der Ansatz passt, wenn die Ergebnisse beim Testen wirklich gut sind. Es soll in jeder
  Hinsicht weitergehen: schnell gut, und trotzdem etwas, das man lange benutzt, mit echter Mühe für jede Art von Wunsch, auch für Spiele. Er
  testet selbst und gibt Rückmeldung. Agenten, die zum Test Synths bauen, laufen auf mittlerer Stufe (medium), nicht auf hoher.
- **[Prüfung]** Blind gegen die Messlatte, Satz 7 (Loop läuft, Drücken fällt in den Takt): „Drop In“ aus dem neuen Skill gewinnt gegen choppah,
  ein Prüfer, nur aus Bildern und Messwerten. Gründe: läuft sofort, ein Druck holt Bass, Akkorde oder Melodie auf den Schlag dazu. choppah sieht reicher aus.
- **[Prüfung]** Satz 6 (Groovebox): „Head Nod“ aus dem neuen Skill gewinnt blind gegen sloop, ein Prüfer. Grund vor allem: Kick und Snare sind auf
  dem kleinen Lautsprecher zu hören, und alles steht auf einem Bild. sloop bleibt für Tiefe und Klangauswahl vorn.
- **[neu]** Das Zeichenwerkzeug merkt sich, welches Wort wo steht. `hand` und `check` melden Wörter, die ineinander laufen oder abgeschnitten sind.
- **[Wunsch, gilt ab jetzt]** 2026-12-25 Inhaber: Vergleichen ist vielleicht nicht der Kern. Viel tiefer überlegen, was in den Skill gehört, und ihn in
  mehreren Runden verbessern. Ergebnisse sollen den Synthesizer und seine Grenzen gut nutzen, einfach zu verstehen sein, einen guten Stil haben,
  gut klingen und Spaß machen. Keine festen Regeln, sondern Grundsätze.
- **[Umbau, dritte Runde]** 2026-12-25, nach dem Wunsch „Grundsätze statt Regeln, krank gut, in jeder Hinsicht“:
  - **Befund:** Die eigenen Bildschirme neben die beliebten gelegt. Die beliebten zeigen eine Welt (Teich, Fenster mit Katze, Holzgehäuse), unsere
    waren Kästchen, Wörter und dunkler Grund. Ursache war der Werkzeugkasten: Es gab nur Rechteck, Kreis, Schrift und live gerechnete Klänge.
  - **Atelier:** `art.py` malt Bilder mit Licht, Schatten und Material und baut echte Körper im Raum, `sound.py` macht Klänge wie im Studio vorab,
    `samples.h` spielt sie (eine Stimme 2 MHz statt rund 15), `image_turn` dreht und staucht Bilder weich, `image.py --soft` für weiche Ränder.
  - **Regal:** `shelf` legt den eigenen Bildschirm oder Skizzen ohne Namen zwischen die beliebten. `judge` ohne zweiten Synth: ein Fremder allein damit.
  - **Ablauf:** acht Grundsätze, dann Skizzen vor dem ersten Code (drei Ideen, die sich in der Art unterscheiden, mit Bild, Momenten und Klang), dann das
    Herzstück, dann Runden mit je einem Sinn (Hand, Ohr, Auge, Zeit, Weniger, Fremder). Der Vergleich ist nur noch ein Mittel davon.
  - **Entscheidung:** kein eigener Emulator. Der vorhandene führt genau die Datei aus, die aufs Gerät kommt; ein neuer wäre ungenauer.
- **[Wunsch]** 2026-12-25 Inhaber, vier Punkte:
  1. Der Skill soll für **jeden Synthesizer** gehen: Die KI findet selbst heraus, wie das Gerät funktioniert, passt alles an seine Bedienung an und prüft sich selbst.
  2. Firmware machen soll auch **ohne PC** gehen, gleich auf unserer Webseite, und die KI soll trotzdem testen können.
  3. Bei „Make your firmware“, Weg „Change an existing one“, nur Firmwares zeigen, die der Nutzer **geliked oder benutzt** hat. Sonst weiß man nicht mehr, was was war.
  4. Ist die Firmware fertig und der Nutzer zufrieden, soll er gefragt werden, ob **andere sie nutzen dürfen**, und sie mega einfach auf die Seite hochladen können.
  Punkt 3 und die Annahmestelle für Punkt 4 gehören zur Webseite (andere Session, Wünsche dorthin weitergegeben).
- **[Vorschau]** Dafür im Skill: `devices/other.md` neu (was ist möglich, Rückweg zuerst, Körper des Geräts, Zwilling, Übertragen). **Zwilling** (`scripts/lib/twin/`): eigener Code
  plus gezeichnetes Bedienfeld werden zu einem spielbaren Gerät im Rechner; `hand`, `let`, `check`, `page` und der Rest gehen damit wie beim FM-1. `ready` sagt, was am Rechner
  oder in der Cloud fehlt und welche Adressen freizugeben sind. `others --device NAME` zeigt, was es im Katalog für ein anderes Gerät gibt. `share` packt Firmware, Quellcode, Bilder,
  Klang und `controls.json` in eine Datei (`share.json`, Format `synthcoders-share/1`), sucht nach privaten Daten und lädt nichts hoch.
- **[Grenze]** Der Zwilling sagt nicht, ob der echte Prozessor reicht. Geräte ohne offenen Weg hinein bekommen keine Firmware, das sagt der Skill ehrlich. Aufspielen braucht weiter
  einen Computer mit Chrome oder Edge.
- **[entschieden]** 2026-12-25 Inhaber: Die KI ist immer **die eigene des Nutzers**. Sie läuft bei ihm, nicht bei uns. Ausprobiert wird **über unsere Webseite mit einem Link**, ohne dass der
  Nutzer etwas installiert, ohne Kosten und ohne Sicherheitslücke für uns.
- **[entschieden]** Kein eigener HTML-Prototyp vor der Firmware. Was man im Browser spielt, ist schon die echte Firmware; ein Prototyp wäre doppelte Arbeit und verspräche, was das Gerät nicht kann.
  Stattdessen drei Blicke: Skizzen (Bild, Satz, Klang), dann das spielbare Herzstück, dann jede Runde „Good“ oder „Not good“.
- **[Vorschau]** `live`: der Synth im Browser, während die KI baut; neue Fassungen erscheinen von selbst. „Good/Not good“ auf der Seite schickt den Moment samt allem, was gedrückt wurde, an die KI,
  `heard` spielt ihr genau diesen Moment noch einmal vor. In der Cloud: `page --ask`, dort kopiert der Knopf ein paar Zeilen für den Chat.
- **[entschieden]** 2026-12-25 Inhaber, ersetzt alles Frühere zum Testen über die Webseite: Es läuft **nur lokal** auf dem Rechner des Nutzers, mit einer Vorschau als Webseite im eigenen Browser
  (`live`), und die KI richtet alles mit einem Befehl ein (`scripts/setup.sh`). **Keine Links, die Firmware von fremden Adressen laden** (Viren-Gefahr), **kein Bauen über GitHub**, kein Testprojekt in
  seinem Konto. Die Testbank `/bench/` und das GitHub-Bauen waren gebaut und sind wieder entfernt (nie live gewesen; in der Geschichte bis Commit 8bbdfd6).
- **[entschieden]** 2026-12-25 Inhaber: Wichtig ist jetzt nur der Skill selbst: bei jedem Satz etwas richtig Gutes. **Die Hälfte aller Tests sind echte Synthesizer und Beat-Maschinen**: Chill, House,
  Techno; man dreht, und es kommt etwas Cooles; Filter auf, Aufbau, Höhepunkt, Drop.
- **[Inhaber]** Die Tasten des FM-1 sind alle gleichfarbig und liegen in zwei Reihen: es heißt überall „lower keys“ und „upper keys“ (deutsch: untere und obere Tasten). Weiße und schwarze hat nur
  der SMK-37. Die Kurznamen w1 bis w16 und b1 bis b11 in den Werkzeugen bleiben.
- **[gelernt]** Fünf fremde Tester haben fünf Synths des neuen Skills gespielt und fast dasselbe bemängelt: Kick und Bass verschwinden auf dem kleinen Lautsprecher; wer viel drückt, bekommt eine
  Klangwand; wichtige Folgen eines Drucks werden nicht gesagt und nur zufällig gefunden; Hi-Hats klingen immer gleich; am Rand schleichen sich App-Banner ein. Steht jetzt als Grundsatz in `sound.md`,
  `play.md` und SKILL.md, den kleinen Lautsprecher misst das Werkzeug selbst (beliebte Firmwares: 1 bis 5 dB leiser, ab 8 dB fehlt der Boden).
- **[Grenze]** Zum Bauen der Firmware braucht die KI weiter den Compiler des Chip-Herstellers (Linux, am PC WSL oder Docker). Das geht nicht im Browser. In einer Cloud-Session ist er dabei, sonst holt ihn `setup.sh`.
- **[wichtig]** Fremde Firmwares werden nur gespielt. In manchen stecken Musik oder Figuren, die den Machern nicht gehören; davon wird nichts übernommen.

- **[Ergebnis]** 2026-12-25, gleiche Handgriffe auf allen Fassungen (ohne Skill, alter Skill, neuer Skill, sieben Sätze): Beim Aussehen und bei der Idee ist der neue Skill klar besser.
  Ohne Skill und mit dem alten sehen sich fast alle ähnlich (dunkler Grund, Raster, Balken), mit dem neuen ist jedes eine eigene Welt. Auch auf dem kleinen Lautsprecher bleibt meist mehr
  übrig. Schwach waren die Beat-Maschinen: Der Beat wiederholt sich unverändert (sieben Takte, einer verschieden), kein Knopf geht wirklich weit, kein Aufbau, kein Drop.
- **[Vorschau]** Darum neu im Skill: `references/beats.md` (Grundsätze für Beats, Knöpfe, Aufbau und Drop, echte Synths; Chill, House, Techno als Beispiele, woraus ein Gefühl besteht), `fm1.mjs knobs`
  (jeder Knopf einmal ganz durch, während die Musik läuft, neben derselben Musik ohne) und `fm1.mjs arc` (Takt für Takt: laut, Boden, hell, dicht; landet der Drop, wiederholt es sich nur). Im Kit `rise_t`
  (Aufbau, solange man hält; loslassen landet auf der Eins) und `ride_t` (ein Knopf für den ganzen Mix). Gemessen: Beliebte Beat-Maschinen haben ein oder zwei Knöpfe mit einem Ausschlag
  von 10 bis 30, die aus dem Skill bisher höchstens 8.

- **[entschieden]** 2026-12-25 Inhaber: Arbeit am Skill **gestoppt**. Sein Urteil über die Ergebnisse des neuen Skills: „nur Slop“. Es sieht vielleicht gut aus, aber darum geht es nicht. **Wichtig ist der
  Klang, und der ist schlecht.** Das gilt vor den Einträgen oben, die den neuen Skill als klar besser beschreiben: Dort wurden Bilder und Messwerte verglichen, gehört hat es niemand. Vier Tests
  (Chill, House, Techno, fetter Synth) und das Zirkus-Spiel sind abgebrochen, ohne Ergebnis. Nicht live stellen und nicht weiterbauen ohne sein OK.

### Skill: Übergabe Premium-Tricks
Stand 2026-12-25, von der nächsten Session übernommen und fertig verdrahtet (siehe „nächste Runde“). Wunsch des Inhabers: Tricks, die teure Synthesizer nutzen
(zum Beispiel: ein Druck wechselt den Takt genau auf der Eins), und eine KI, die ihr Ergebnis ansieht und so lange poliert,
bis sie wirklich zufrieden ist.

| In `perform.h` | Was es tut | Vorbild |
| --- | --- | --- |
| `later_t` | Wechsel wartet auf den Takt und zählt herunter; dasselbe noch einmal heißt „auf die nächste Sechzehntel“, das alte noch einmal heißt „doch nicht“ | Digitakt II: Das neue Pattern blinkt, bis der letzte Schritt gespielt ist ([Handbuch](https://www.analoguehaven.com/elektron/digitakt-ii/manual.pdf)). Ableton Move startet Clips beim nächsten Takt ([Handbuch](https://www.ableton.com/en/move/manual/)) |
| `latch_t` | Taste halten = nur so lange, antippen = bleibt an | Fill beim Digitakt II (halten, für eine Runde oder einrasten) |
| `punch_t` | Stottern, rückwärts, Tonband-Stopp, Gate, zwei Filterfahrten; die Musik läuft darunter weiter, Loslassen landet im Takt | [OP-Z](https://teenage.engineering/guides/op-z/punch-in-effects), [EP-133](https://teenage.engineering/guides/ep-133/effects), DJFX Looper im [SP-404MKII](https://static.roland.com/manuals/sp-404mk2_reference_v550/en-US/7976359578551691.html) (0,012 bis 0,230 s). „BREAK“ im [OP-1](https://teenage.engineering/guides/op-1/original/tape-mode): Der Loop läuft im Hintergrund weiter, damit die Pause im Takt bleibt |
| `motion_t` | REC halten und drehen: Die Bewegung kehrt jeden Takt wieder; ohne REC drehen gibt den Knopf zurück | Motion Sequence bei [Korg](https://www.korg.com/us/products/dj/volca_sample/features.php) |
| `snap_take/put/blend` | Einstellungen merken, zurückholen, zwei Zustände überblenden | Temporary Save/Reload (Digitakt II), Szenen und Crossfader im [Octatrack](https://www.manualsdir.com/manuals/657165/elektron-octatrack.html?page=74) |
| `catch_t` | hört immer mit, behält auf Druck das eben Gespielte und findet das Tempo | Capture (Move), Skip-Back im [SP-404MKII](https://static.roland.com/manuals/sp-404mk2_reference_v550/en-US/7907879578474123.html) (dort Ton, hier Noten) |
| `rule`, `fill_vel`, `roll_t` | Schritte mit Bedingung oder Zufall, vier Fills, Wirbel in einem Schritt | Trig Conditions und Retrigs (Digitakt II) |

**Getestet:** alle Funktionen in einem kleinen C-Programm auf dem Rechner (`scripts/skill-tests/perform.c`). Dabei auch: Nach dem Loslassen ist jeder
Effekt wieder gleich der laufenden Musik, kein Knacks, ein Stottern wiederholt sich genau. Das Tempo stimmt bei 72 bis 132 BPM in
1040 von 1040 Versuchen mit bis zu 20 % einer Sechzehntel Wackeln (Abweichung höchstens 4 %); über 135 BPM wird es bei lauter
gleichmäßigen Vierteln unzuverlässig (bei 147 nur 3 von 20). Die Datei lief außerdem, ganz verdrahtet, in einer Probe-Firmware im
Emulator: Tempo 100 erkannt, Wechsel wartet und landet, alle sechs Effekte im Klangbild gesehen, `run_tests.sh` bestanden.
**Nicht geprüft:** Fills, Wirbel, Bedingungen und Knopfbewegungen im Klang, `check` und `check --busy`, echtes Gerät.

**Gemessen:** `punch_tick` braucht je Sample etwa 70 Zyklen im Leerlauf, 90 bis 125 mit Schleife, 200 mit Filter, 250 mit allem
(auf etwa 10 genau). Der Ringspeicher kostet 59 KB Pool, danach bleiben im Starter 33 KB. Alles zusammen 2,5 KB RAM und
4,5 KB Code. Starter mit PLAY, Stottern, Filterfahrt und Dreiklang: 140 von 240 MHz.

**Aus dem Plan umgesetzt (2026-12-25, Branch `claude/synth-skill`):** eigener Klang je Note bis zum Ende, Hall am Eingang geregelt, `band.drift`,
`hall_hold`, `references/tricks.md`, `references/polish.md`, `fm1.mjs look`, verdrahteter Starter. **Offen:** das Beweis-Instrument „Ringbahn“, eine
Modelleisenbahn von oben (eine Runde ist ein Takt, eine gestellte Weiche der wartende Wechsel, der Tunnel der Filter).

**Verworfen:** Ton-Looper und Resampling (25 Sekunden Stereo brauchen über 4 MB, der Pool hat 336 KB).

**Fallen:** `punch_clock` muss in `app_tick` stehen, bevor die Trommeln schlagen, sonst fehlt der Schleife der Anschlag. `later` muss an zwei Stellen gerufen
werden (im Takt und, wenn PLAY aus ist, einmal je Block). `perform.h` gehört hinter `music.h` und vor `panel.h`. Mit Hall, Echo und Chorus
bleiben 90 KB Pool. Der Starter allein braucht mit PLAY und acht
Tasten schon 180 MHz.

### Hörproben
- **[zurückgestellt]** 2026-12-04 Hörproben pro Firmware (10 Sekunden zum Anhören). Ein Test mit
  Felucca hat funktioniert: Das Skript startet die Firmware im Emulator fm1-emu, spielt eine kurze
  Melodie auf den Tasten und nimmt den Ton auf, etwa 20 Sekunden pro Firmware, etwa 160 KB als
  Opus-Datei. Grenzen: Spiele und Sequencer ohne Demo geben beim Tastendrücken wenig her, und
  Firmwares, die noch nicht live sind, kann der Emulator nicht laden. Inhaber: „lassen wir erstmal
  weg“. Testseite und Skripte liegen nur lokal in `reflash-fm-screens/vorhoeren` (nicht im Repo).

### Open Source
- **[vorgeschlagen]** Lizenz GPL-3.0 oder AGPL-3.0 fürs ganze Projekt (der Installer ist schon
  GPL-3.0). Das Repo ist bereits öffentlich, aber ohne Lizenz.

### Hosting
- **[vorgeschlagen]** Vorerst Vercel. Wechsel zu Cloudflare, sobald es kommerziell wird oder viel
  Traffic kommt (Vercel Hobby ist nur nicht-kommerziell erlaubt).

## Reihenfolge (vom Inhaber am 2026-12-04 freigegeben)

1. „Meine Geräte“ + neue Startseite
2. „Alle Geräte“ nach Beliebtheit
3. GitHub-Suche nach neuen Firmwares für alle Geräte
4. KI-Prompts, Skills und Portier-Anleitungen zum Kopieren
5. Tastenbelegung im Emulator aus dem Cheat Sheet des Makers
6. Genaue Gerätezeichnungen (meistgenutzte Geräte zuerst)
7. Sterne ohne Anmeldung und Installationen zählen mit Maker-Abzeichen (braucht die Datenbank;
   die Neon-Datenbank legt der Inhaber in Vercel unter „Storage“ an)

## Stand der Umsetzung

- 2026-12-04: Konzept vom Inhaber freigegeben („loslegen“).
- 2026-12-04: Branch `redesign-detail`: Firmware-Detailseite neu (volle Breite, große Galerie mit
  Vollbild, Maker-Box mit „Make your own version“ = GitHub-Fork), Tailwind v4, Geist-Schrift,
  Phosphor-Icons, UI SDK (Dialog). Vom Inhaber abgenommen und am 2026-12-04 in `main` übernommen, live auf https://reflash-fm.vercel.app.
  Technik: Die alten Styles liegen in `@layer legacy` unter Tailwind, damit neue Seiten sie
  überschreiben können; Tailwind ohne Preflight, damit alte Seiten unverändert bleiben.

- 2026-12-04: Korrektur des Inhabers: Große Screenshots gehören auf die Übersicht (Geräteseite),
  nicht riesig auf die Detailseite. Detailbild jetzt auf 480 px (native Größe, scharf), Karten auf
  der Geräteseite quadratisch mit vollem Display-Screenshot (~430 px).
- 2026-12-04: Kartengröße auf der Geräteseite vom Inhaber bestätigt: fünf pro Reihe bei 1440 px,
  sechs auf sehr breiten Bildschirmen.

## Arbeitsweise
- **[entschieden]** Nach jedem Schritt committen und zu GitHub pushen; Gedächtnis liegt im Repo
  (`CLAUDE.md`, diese Datei), damit jeder Rechner denselben Stand hat.
- **[entschieden]** Umsetzung erst nach OK des Inhabers.

- 2026-12-04: Screenshots für jede Firmware: Bildsuche repariert (z. B. JIANT FM), Fallbacks
  Repo-Foto → og:image der Homepage → YouTube-Vorschaubild, eigene Emulator-Aufnahmen für FM-1 und
  SMK-37 (`scripts/capture-screens.mjs`, läuft in der täglichen Action, nur bei neuer Version),
  sonst ein eigenes Titelbild (Name, Gerät, Maker) statt Platzhalter-Optik. Maker-eigene
  Screenshots haben immer Vorrang vor unseren Aufnahmen.
- 2026-12-04: Screenshots und Umbenennung vom Inhaber freigegeben und live geschaltet.
- 2026-12-04: **[entschieden]** Links zu einer Firmware gehen zur Webseite, die der Maker bei GitHub hinterlegt hat (Feld „Website“ im Repo). Nur wenn es keine gibt, zu GitHub. Discord-Links und Links zurück zu GitHub zählen nicht als Webseite.
- 2026-12-04: Umbenennung in synthcoders (Logo, Texte, Maker-Datei `synthcoders.json`, Topic
  `synthcoders-firmware`).
- 2026-12-04: FM-1- und SMK-37-Firmwares aus awesome-fm-1 (CC0, Texte übernommen) und
  aroum/fm1-custom-fw (ohne Lizenz, darum nur Name und GitHub-Adresse, Beschreibung aus dem Repo).
  Spiele als eigene Kategorie. Branch `fm1-quellen`.
- 2026-12-04: Punkt 2 und 3 angefangen: genaue Zeichnungen von FM-1 und SMK-37, vermessen nach den
  Produktfotos von M-VAVE (`src/lib/layouts.ts`). Jedes Bedienelement hat eine feste Kennung. Die
  Tastenbelegung pro Firmware steht in `src/data/controls.ts`, in eigenen kurzen Worten aus dem
  Handbuch des Makers, mit Link zum Original. Erste Firmwares: Polly und LOOM-8. Auf der
  Firmware- und der Spielseite: Zeichnung mit Nummern, Zeigen auf eine Zeile markiert das Element.
  Weitere Geräte und Firmwares folgen nach und nach.
- 2026-12-04: **[entschieden]** Bilder in dieser Reihenfolge: eigene Screenshots des Makers (README,
  Repo, Projektseite, Video), dann unsere Emulator-Aufnahmen, und wenn es gar nichts gibt, das Logo
  oder der Schriftzug der Firmware aus dem GitHub-Repo (ganz gezeigt, auf hellem oder dunklem Grund
  je nach Logo). Erst danach das Titelbild. Emulator-Aufnahmen neuer Firmwares entstehen erst, wenn
  sie live sind; das Aufnahme-Skript speichert nie ein Bild, wenn die Firmware-Datei nicht geladen hat.
- 2026-12-04: Firmware-Kacheln höchstens 5 pro Reihe, Schnellknöpfe (Spielen, Handbuch, Video,
  Installieren) größer. Installieren-Knopf jetzt auch für Firmwares mit nur Beta-Releases und für
  Pakete in großen Repos (GitHub-Dateibaum statt jsDelivr): 270 von 347 statt 238. Rest: nur
  Quellcode ohne fertige Datei (63), nicht auf GitHub (6), Paket nur im Zip (2), Paketformat
  unbekannt (9, v. a. SMK-37-Eigenbauten).
- 2026-12-04: **[entschieden]** Beim FM-1 und SMK-37 werden nur Firmwares gezeigt, die sich direkt
  im Browser installieren lassen (fertige Datei vorhanden). Reine Quellcode-Projekte sind
  ausgeblendet (83). Werkzeuge bleiben sichtbar. Andere Geräte sind davon nicht betroffen, weil es
  dort keine Browser-Installation gibt.
- **[entschieden, live]** 2026-12-07 Domain synthcoders.com (bei All-Inkl) ist mit Vercel verbunden: Hauptadresse
  https://synthcoders.com, `www` leitet dauerhaft dorthin um. Damit stimmen Sitemap und Canonical-Links für Google.
  Nächster Schritt für Google: Seite in der Google Search Console anmelden (Inhaber, mit eigenem Konto).
- **[Vorschlag]** 2026-12-07 Inhaber: „noch 10 farbschemas zu ausprobieren“. Auf dem Stil „Umriss“, nur die Farben
  getauscht, Bilder in `reflash-fm-screens/vorschlaege/farben-4/0-uebersicht.html` (außerhalb des Repos): A Petrol
  (heute), B Tiefsee-Blau, C Moos, D Kupfer, E Pflaume, F Graphit und Senf, G Koralle, H Eis, I Phosphor,
  J Nachtblau und Bernstein, K Papier hell. Wahl offen.
- **[entschieden, live]** 2026-12-07 Inhaber: Am Handy ist der Install-Knopf zu groß, und vor dem ersten Eintrag steht zu viel.
  Umgesetzt auf Branch `handy`: Einleitungstext auf der Geräteseite („256 firmwares and 91 tools … Back up your
  device …“) entfernt, Suchfeld über der Liste entfernt (braucht man nicht), Sortierung am Handy als Auswahlliste
  statt fünf Knöpfen (am Computer bleiben die Knöpfe), Install-Knopf am Handy kleiner, Kategorien am Handy in einer
  Zeile zum Wischen. Seit 2026-12-07 live.
- **[entschieden, live]** 2026-12-07 Inhaber: „bitte petrol beibehalten aber weißes schema zum umschalten einbauen“. Dunkles
  Petrol bleibt Standard; ein Knopf (Sonne/Mond) in der Kopfzeile schaltet auf das helle Schema K (Papier hell), die
  Wahl merkt sich der Browser. Im dunklen Petrol sind Schrift und Symbole heller und weißer. Startseite: Überschrift
  jetzt „The biggest custom firmware inventory for your music gear.“, der Satz „First the maker, then your device …“
  ist gelöscht, und M-VAVE ist beim ersten Besuch schon aufgeklappt (am häufigsten gesucht; wer schon ein Gerät
  gewählt hat, sieht weiter seinen Hersteller). Alles auf Branch `handy` zusammen mit den Handy-Änderungen.
  Der Branch `papier` ist damit überholt. Inhaber: „Ja, live schalten“ (2026-12-07).
- **[entschieden, live]** 2026-12-07 Inhaber: „wir brauchen dringend noch impressum und datenschutzerklärung auf englisch und
  cooky banner“. Umgesetzt auf Branch `rechtliches`: Seiten `/imprint` und `/privacy` (Englisch, Angaben in
  `src/lib/legal.ts`), verlinkt im Seitenfuß und in der Sitemap. Kein Cookie-Banner: Die Seite hat kein Tracking, keine
  Werbung, keine Statistik; der einzige Besucher-Cookie `sc_voter` entsteht erst beim Bewerten oder Liken (unbedingt
  nötig, § 25 Abs. 2 Nr. 2 TDDDG), der Rest liegt nur im Browser. Damit beim bloßen Ansehen nichts an fremde Server
  geht, laufen Screenshots (`/api/img`, nur Adressen aus dem Katalog) und Maker-Bilder (`/api/avatar`) über unseren
  Server; der Emulator auf den Play-Seiten lädt erst nach Klick auf „Load the emulator“ mit Hinweis. Regel ab jetzt:
  nichts von fremden Servern automatisch laden, sonst Datenschutzerklärung anpassen. Keine Rechtsberatung; die
  Mailadresse info@synthcoders.com muss bei All-Inkl als Postfach oder Weiterleitung existieren. Inhaber nach
  Ansicht der Vorschau: „live schalten“ (2026-12-07).
- [Live] 2026-12-07 Inhaber: „Ja, so umbauen“. Die Build-Seite wird ein Wegweiser statt eines eigenen
  Lehrbuchs. Grund: Es gibt keinen gemeinsamen FM-1-Skill; der Standard sind die offenen Basen, die ihre eigene Doku
  für Coding-Agenten mitbringen (zvenson/dinghy, charlesvestal/fm1-base). Aufbau: 1. Basis wählen (zwei Karten aus
  dem Katalog), 2. Prompt kopieren (Basis zuerst lesen, Steuerung absprechen, beide Speicherchips, nichts ohne
  Nachfrage flashen), 3. unser Skill optional als kurzer Sicherheits-Skill (CC0), daneben Skills anderer mit Namen
  und Dank (felucca-to-fm1-base von Charles Vestal, mvave-fm1 von maxfridbe). Unser Skill verweist für alles
  Technische auf die Doku der Basis, damit er nicht veraltet; `references/hardware-and-api.md` ist entfernt.
  Basis-Karten verlinken direkt auf GitHub (Inhaber: „links direkt auf github verlinken“). Branch
  `build-seite`, Merge erst nach OK.
- [Live] 2026-12-07 Inhaber: „ja, bau das besucherzählen ein“. Besucherzahlen über Vercel Web Analytics
  (`@vercel/analytics`, `<Analytics />` im Layout). Ohne Cookies, Script von der eigenen Domain, kein Banner nötig;
  Abschnitt „Visitor statistics“ in der Datenschutzerklärung. Zählt erst, wenn im Vercel-Projekt der Reiter
  „Analytics“ eingeschaltet ist (macht der Inhaber selbst). Zahlen: Vercel → reflash-fm → Analytics.
- **[Live]** 2026-12-07 Inhaber: „bau vor dem flashen noch die warnmeldung ein“ (Text aus dem Leitfaden auf
  r/MVaveFM1, mit Link dorthin). Steht im Installer für das FM-1 über der Checkliste, gelb hinterlegt, ohne Emoji und
  Gedankenstrich. Dabei repariert: gelbe/grüne/rote Hinweiskästen wurden von der Grundregel `.note` überschrieben und
  sahen grau gestrichelt aus. Inhaber danach: den Satz „If unsure, stop: … full error message.“ löschen (erledigt). Außerdem Inhaber: „ein klick auf die ganze zeile [soll] auch den eintrag öffnen“: In der
  Firmware-Liste öffnet jetzt die ganze Zeile den Eintrag; Herz, Install und die Symbol-Knöpfe tun weiter ihr eigenes.
  Branch `warnung`, live erst nach OK.
- **[Live]** 2026-12-07 Inhaber: „mobil die ansicht anschauen und vorschlag machen wie die ansicht noch kompakter
  werden könnte“. Branch `kompakt` (baut auf `warnung` auf), nur am Handy: Listenzeilen kleiner (Bild 96×72,
  Beschreibung 2 Zeilen, „updated“ nur bei dieser Sortierung, Install-Knopf kleiner und neben dem Bild, die
  Symbol-Knöpfe fallen in der Liste weg, weil die ganze Zeile die Detailseite öffnet), Zeile 265 → 177 px, FM-1-Liste
  12 984 → 9 241 px. Detailseite: Vorschaubilder in einer Wischzeile, „Try it“ statt „Try it in the browser“, Link-Knöpfe
  als kleinere Chips. Startseite: „Best“ und „Newest“ als Wischzeile, Seite 3 344 → 2 452 px. Live erst nach OK.
- [Live] 2026-12-07 Inhaber: „Ja, Maker zuerst“ (nach einem Reddit-Kommentar: halb installierte Firmwares,
  Supportfragen landen beim Maker). Wo ein Maker einen eigenen Browser-Installer hat, führt jeder Install-Knopf
  (Liste, Detailseite, Player) dorthin; unser Installer ist für diese Firmware aus. Er bleibt für Firmwares ohne
  eigenen Installer, mit dem Hinweis „Probleme beim Installieren an uns, nicht an den Maker“, und für den Weg zurück
  zur M-VAVE-Firmware. Erkennung im täglichen Import (`scripts/install-pages.mjs`): Seite muss Web MIDI/WebUSB nutzen,
  ein .fwsc-Paket laden und vom Installieren sprechen; Demo-, Emulator- und Editor-Seiten zählen nicht; FM-1-Firmwares
  nie über SMK-37-Seiten. Stand: 163 von 270. Korrekturen von Hand in `src/data/corrections.json` (falsche
  Install-Seite, Maker will unseren Installer zusätzlich oder gar nicht, falsche Kategorien). Zum Vergleich:
  The Firmware Hub installiert 402 von 411 selbst. Kategorien korrigiert (Reddit: H1 stand unter Drums): H1 und
  DX747 Synth, X0X, BB1, Telegram 101, Dreadnought, Araminta Groovebox, Morse Other. Branch `maker-zuerst`.
- [Live] 2026-12-07 Inhaber, vier Wünsche zu Listen (Branch `listen`):
  1. Startseite: Hat der Besucher einen Synth gewählt („My gear“), zeigen „Best“ und „Newest“ nur Firmwares für
     diesen Synth (Untertitel nennt ihn); sonst wie bisher alle Geräte.
  2. /devices: nach Hersteller sortiert, A bis Z, mit Sprungleiste oben; innerhalb eines Herstellers das aktivste Gerät
     zuerst. Die alte „By brand“-Liste entfällt.
  3. /new: die richtige Liste wie auf Geräteseiten (Bilder, Sortierung, Kategorien), über alle Geräte, zuerst nach
     „Recently updated“ sortiert.
  4. Bewertungssterne direkt in jeder Listenzeile, mit einem Klick abstimmen (dieselbe Stimme wie auf der Detailseite).
  Dazu: Haken und Plus bei „I own this“ auf /devices größer (44 px statt 32 px, Inhaber: „viel zu klein“).
- [Live] 2026-12-07 Inhaber: „Ja, alles live“. Zusammen live gegangen: Build-Seite als Wegweiser, Warnhinweis vor dem
  Flashen und klickbare Listenzeilen, kompakte Handy-Ansicht, Maker zuerst samt Kategorie-Korrekturen, Listen-Wünsche
  (Startseite nach gewähltem Synth, Devices nach Hersteller, /new als Liste, Sterne in der Liste, größerer Haken).
  Der Warnhinweis steht jetzt auch über dem Link zum Installer des Makers (`src/components/FlashWarning.tsx`).
- [Live] 2026-12-07 Inhaber: „auswahl unter devices wie auf der startseite“. /devices zeigt jetzt dieselbe
  Synth-Auswahl wie die Startseite (erst Hersteller, dann Gerät; eigener Baustein `src/components/SynthPicker.tsx`,
  Geräteliste aus `src/lib/deviceOptions.ts`). Die Hersteller-Abschnitte A bis Z vom Vormittag entfallen dafür.
  Branch `devices-auswahl`, live nach OK („Ja, live schalten“).

- [Live] 2026-12-07 Inhaber: „Kategorien in der zeile nach am meisten inhalt von links nach recht sortieren /
  Einteilung nochmal genau überprüfen … Die einteilung muss sitzen.“ Branch `kategorien`:
  1. Die Kategorie-Knöpfe stehen nach Menge, die vollste links, gezählt in der gerade gezeigten Liste.
  2. Alle 497 Einträge von Hand geprüft, unklare über das README. 215 Korrekturen in `src/data/corrections.json`.
     Eine Korrektur auf „Tool“ macht den Eintrag zum Werkzeug (23 Stück: SDKs, Emulatoren, Editoren, Doku, Konverter),
     jede andere zur Firmware. Die Zahlen pro Gerät werden danach neu gezählt.
  3. Die Regeln der Einteilung (gelten für Korrekturen und für `classify()` im Import):
     - Synth: spielbares Instrument, auch Piano, Orgel, Emulationen, Sprach- und Gesangssynths, Akkord-Instrumente,
       von Hand gespielte Drone-Synths.
     - Groovebox: mehrere Spuren mit eigenem Sequencer für ganze Tracks, auch Tracker, Begleitautomatik, Band,
       Arranger, Forks von SLOOP oder X0X.
     - Drums: Drum-Machine oder Perkussion. Sampler: Samples aufnehmen, zerschneiden, abspielen.
     - Sequencer: Sequenzieren oder Arpeggio als Hauptsache. Generative: Musik entsteht weitgehend von selbst.
     - Effects: Audio-Bearbeitung und Looper.
     - OS mod: die eigene Firmware des Geräts wird verändert oder geöffnet (Community Editions, Mod-Pakete, Patches,
       Workflow, Themes). Eine einzelne neue Engine wird danach eingeordnet, was sie ist.
     - Game & toy: Spiele, Spielzeug, Lernsoftware.
     - Other: Firmware ohne Musik als Hauptsache (MIDI-Monitor, Controller, Radio, Bootauswahl, Plattformen).
     - Tool: läuft nicht als Firmware auf dem Gerät (SDK, Emulator, Editor, Doku, Konverter).
  4. `classify()` kennt jetzt mehr Wörter (selbstspielend, Spuren, Band, Arranger, Spiele, Patches für die eigene
     Firmware). Geprüft: keine bisher richtige Einordnung ändert sich dadurch.
- [Einstellung] 2026-12-07 Inhaber: „Ja, beides abschalten“. In Vercel (Storage, Neon „synthcoders“, Projekt-Verbindung)
  legt die Datenbank keinen eigenen Zweig mehr pro Deploy an, weder für Vorschau noch für Production. Grund: Das
  Gratis-Limit an Zweigen war voll, und jeder Deploy brach sofort ab („Branch limit reached“). Folge: Vorschauen nutzen
  dieselbe Datenbank wie die echte Seite, eine Bewertung in einer Vorschau zählt also mit.
- [Live] 2026-12-07 Inhaber: „Ja, live schalten“. Kategorien (Sortierung nach Menge, geprüfte Einteilung, neue Import-Regeln) sind live.
- [Live] 2026-12-07 Inhaber: „die beschreibungen der firmwares sind noch zu knapp. bitte alle durchgehen und die
  beschreibungen erweitern“, nach Beispielen (SLOOP, KIST, DigiFilter): „ja so machen“. Branch `beschreibungen`:
  Für alle 474 Firmwares eine neue Kurzzeile (Liste, höchstens 140 Zeichen) und ein ausführlicher Text (Detailseite,
  3 bis 5 Sätze), in eigenen Worten aus dem README, auf Englisch. Inhalt: was sie aus dem Gerät macht, wie man sie
  spielt, worauf sie aufbaut (Maker fair genannt), Hinweise für Einsteiger (Beta, OS selbst bauen). Keine Versionen,
  keine Links, keine Werbewörter, keine Gedankenstriche, kein Hinweis auf andere Verzeichnisse.
  Ablage: `src/data/descriptions.json` (id -> short, long), der tägliche Import überschreibt sie nicht.
  Schreibregeln und Ablauf: `docs/BESCHREIBUNGEN.md`, fehlende Texte findet `scripts/missing-descriptions.mjs`.
- [Einstellung] 2026-12-07 Inhaber: neue Firmwares bekommen ihre Texte über eine „wöchentliche aufgabe“ (statt per
  API-Schlüssel im Import). Cloud-Aufgabe „synthcoders: Texte für neue Firmwares“, jeden Montag 7 Uhr (6 Uhr UTC),
  Claude Sonnet 5.5, folgt `docs/BESCHREIBUNGEN.md`, pusht auf main (sonst Pull Request). Verwalten:
  https://claude.ai/code/routines/trig_01SrLaVWQy3pdX3MCbQXM2vN . Bis dahin zeigen neue Einträge ihre Kurzzeile aus dem Import.
- [Live] 2026-12-07 Inhaber: „es gibt noch ein paar doppelte einträge die zumindest auch dasselbe bild haben“,
  dann „Ja, alle drei“ und „fehlende screenshots selber anfertigen durch start der firmware“. Branch `doppelte`:
  1. 10 Doppelte ausgeblendet (`src/data/curation.json`, mit Grund, im Admin zurückholbar): umbenannte oder
     umgezogene Repos (digiemu, digikit, Felucca 8 Patterns, Tessera, TERKINSTEIN), gleiche Projekte unter zwei
     Adressen (Machinedrum firmware, ptsdj, mod_pr4x1s) und Teile eines Projekts als eigener Eintrag
     (fm1-flasher-py, USB key dongle notes).
  2. Der Import folgt Umbenennungen: GitHub nennt den aktuellen Namen (`fullName` im Cache). Führen zwei Einträge
     zum selben Repo, bleibt der mit der aktuellen Adresse (sonst der erste), die ids der anderen bleiben gleich.
     Links zeigen auf die aktuelle Adresse.
  3. Gleiches Bild bei verschiedenen Projekten (Forks und Vorlagen übernehmen Screenshots, z. B. 18 Mal das
     SLOOP-Bild): pro Gerät behält nur das Original das Bild (kein GitHub-Fork, dann die meisten Sterne, dann das
     älteste Repo), die anderen verlieren es (`scripts/shared-images.mjs`, läuft im Import). Ports auf ein anderes
     Gerät behalten ihr Bild.
  4. Wer so kein eigenes Bild hat, bekommt einen echten Screenshot aus dem Emulator (`scripts/capture-screens.mjs`,
     läuft schon täglich in der Action für FM-1 und SMK-37); sonst die gezeichnete Illustration.
  5. Die Screenshots waren seit einem Update des Emulators (fm1-emu) still kaputt: Er lädt ein verlinktes Paket
     erst nach Start, das Skript wartete vorher darauf. Reihenfolge umgedreht; 77 neue echte Screenshots. Ohne Bild
     bleiben 6 Firmwares, deren Bildschirm genau wie das Original aussieht (SLOOP-/Felucca-Ableger) oder leer blieb.

- [live] 2026-12-07 Inhaber: „Redaktion statt nur Verzeichnis. Kurze Ratgeber …, Porträts von Makern und eine
  Auswahl der Woche … sowas erstell und auf der startseite anzeigen“. Branch `ratgeber`:
  - Neue Seiten `/guides` (Übersicht) und `/guides/<slug>` (Artikel), Menüpunkt „Guides“, Sitemap, llms.txt.
  - Startseite: Abschnitt „Guides and stories“ unter den Firmware-Listen, groß die aktuelle „Pick of the week“,
    daneben die vier neuesten Ratgeber und Porträts.
  - Texte auf Englisch in `src/content/articles/` (eine Datei je Artikel, Liste in `index.ts`). Firmwares werden
    per id genannt und erscheinen als Karte mit Bild und Links; eine ausgeblendete id fällt still weg.
  - Regeln wie bei den Beschreibungen: nur Fakten aus README und Katalog, keine Werbewörter, kein „The Firmware
    Hub“, Maker fair nennen. Porträts nur mit öffentlichen Angaben (GitHub-Name, ihre Projekte), kein Wohnort,
    kein Arbeitgeber.
  - Erste Artikel: FM-1 für Einsteiger, Digitakt, Spiele, selbstspielende Firmware, Porträts Charles Vestal und
    GenkiGenki, Pick of the week OberVave.
  - Offen: wer die Pick of the week jede Woche schreibt (Vorschlag: die wöchentliche Cloud-Aufgabe mit erledigen).

- [live] 2026-12-07 Startseite „Guides and stories“ neu gruppiert (Inhaber: „2 große stories und 4 kleine“):
  links zwei große Einträge untereinander (Auswahl der Woche und die neueste Story), rechts daneben vier
  kleine untereinander (Inhaber: „besser 2 größere untereinander und 4 rechts daneben“). Bilder bleiben klein, damit sie scharf sind.
### Prüfung 2026-12-07: Fehler behoben (live seit 2026-12-07)
- **[Live]** Inhaber: „fehler beheben“ plus einheitlicher Begriff, „den rest erstmal nicht bearbeiten“
  (Liste in `docs/PRUEFUNG-2026-12-07.md`). Behoben: Menü-Knopf auf dem Handy; Vorschaubild zum Teilen für
  alle Seiten ohne eigenes Bild (`src/app/opengraph-image.tsx`); Platzhalter „Reports … are coming“ und
  „(coming next)“ weg, /submit verspricht keine `synthcoders.json` mehr (wird vom Import nicht gelesen);
  404-Seite mit Suche und gewählter Farbe; Hinweiszeile der Synth-Auswahl bricht auf dem Handy nicht mehr
  um; Player-Knöpfe in einer Spalte; Guide-Beschreibungen für Google auf etwa 155 Zeichen gekürzt.
- **[Live]** Ein Begriff für gemerkte Geräte: **„My synths“** (vorher „Add your synth“, „My gear“,
  „Your synths“, „I own this“, „marks as yours“).
- **[Live]** Inhaber: „das kleine website icon oben im browser fehlt auch noch“. Bisher war es das
  Next.js-Standard-Icon. Neu: Phosphor „WaveSine“ (fett) dunkel auf Petrol, als `icon.svg`,
  `favicon.ico` und `apple-icon.png` in `src/app`.

### Startseite: Best und Newest nur FM-1 (live seit 2026-12-07)
- **[Live]** Inhaber 2026-12-07: „zeige auf der startseite bei best und newest nur fm-1 firmwares an und
  nenne es auch best fm-1“. Überschriften jetzt „Best FM-1 firmwares“ und „Newest FM-1 firmwares“.
  Hat ein Besucher eigene Synths unter „My synths“ gemerkt, zeigen beide Listen weiter deren Firmware
  (sonst stimmt das Versprechen der Synth-Auswahl nicht mehr); Überschrift dann z. B. „Best Digitakt firmwares“.
- **[Live]** Inhaber 2026-12-07: „die fm-1 synths mit den meisten github stars sind nicht unbedingt die
  besten, sie waren nur einfach die ersten … die neuen echt guten firmwares gehen unter“. Entscheidung:
  **„Best“ sortiert nach den GitHub-Sternen der letzten 14 Tage** (nach Qualitätsstufe und den eigenen Sternen
  aus /admin). Die Karten zeigen „+N“ neue Sterne. GitHub gibt die Zeitpunkte einzelner Sterne nicht mehr
  heraus; deshalb merkt sich der tägliche Lauf die Sternzahlen (`data/stars-history.json`) und rechnet die
  Differenz (`src/data/recent-stars.json`). Nachgetragen aus der Git-Historie ab 2026-12-03; volle 14 Tage
  ab etwa 2026-12-17. Offen als nächster Schritt: höchstens 2 der 6 Plätze für die alten Bekannten.
- **[Live]** Inhaber 2026-12-07: „bitte so auch die sortierung most stars machen“. Die Sortierung in den
  Gerätelisten heißt jetzt **„Most new stars“**: GitHub-Sterne der letzten 14 Tage, bei Gleichstand alle Sterne.
  In dieser Sortierung steht bei jedem Eintrag „+N in 14 days“.

### Herzen: nur noch eigener Merkzettel (live seit 2026-12-07)
- **[Live]** Inhaber 2026-12-07: „die "most liked" liste kann weg. ich wollte eigentlich nur dass man sich
  selber firmwares mit dem herz klicken kann, damit man sie wieder findet, also die herzen werden gar nicht
  gezählt. es werden nur die eigenen herzen angezeigt“. Umgesetzt: Herz ohne Zahl, gespeichert nur im Browser
  (`synthcoders:hearts` im localStorage, wie „My synths“; nichts geht an den Server). Sortierung „Most liked“
  entfernt, Server-Zählung (`/api/like`, `src/lib/likes.ts`) entfernt. In jeder Liste erscheint ein Filter
  „My hearts (N)“, sobald man dort etwas markiert hat; /new zeigt sie über alle Geräte. Bisher gegebene Herzen
  dieses Browsers werden übernommen. Die alte Tabelle `likes` in Neon wird nicht mehr benutzt und kann gelöscht
  werden. Datenschutzseite angepasst.

### Eigene Einträge ohne GitHub: SHRUB (live seit 2026-12-10)
- **[Live]** Inhaber 2026-12-10: „bitte in die Datenbank die Firmware von dem Serum 2 Programmierer auf, weil
  diese wahnsinnig gut ist. Die ist nicht auf GitHub, sondern es gibt eine eigene Webseite … und schreibe dann
  auch gleich noch einen Artikel“. SHRUB von Steve Duda (Xfer Records), https://shrub.audio, kostenlos, nicht
  quelloffen, Beta. Rückfragen beantwortet: Screenshots von shrub.audio verwenden (laufen über unseren
  Bild-Proxy), Einträge beim FM-1 **und** beim SMK-37, als **Editor's Pick** hervorheben.
- Neu: `src/data/own-entries.json` für Firmware, die nicht auf GitHub und in keiner Liste steht. Der tägliche
  Import nimmt sie wie jeden anderen Eintrag auf; Bild, Screens, Links (Demo, Editor, Anleitung), Installer des
  Makers, Maker, Version, Lizenzhinweis, Release Notes und Feedback-Adresse stehen in der Datei. Version dort
  von Hand nachziehen, wenn der Maker ein Update bringt (Stand: V2.02 vom 2026-12-09).
- FM-1/SMK-37-Einträge ohne eigenes Paket bleiben sichtbar, wenn der Maker einen eigenen Browser-Installer hat.
  Firmware-Seite zeigt bei eigenen Einträgen „by Steve Duda, Xfer Records“, „Made by …“ mit Link zur Website,
  „Latest version“ und „License: Free, closed source“ statt GitHub-Angaben.
- Stufe „Recommended“ für beide Einträge (die Automatik hätte mangels GitHub-Sternen „Experiment“ gewählt),
  Editor's Pick bis 2026-12-24 (steht in „Best FM-1 firmwares“ vorn; Picks jetzt in der Reihenfolge aus /admin).
  Artikel als Pick of the week: `/guides/shrub-serum-on-the-fm-1`, mit Quellen.
- **[Live]** Inhaber 2026-12-10: „bei newly added hat der erste eintrag kein bild“. Ursache: Switch Blade
  (OllieNicklinUK) hat sein Logo aus dem Repo gelöscht, wir zeigten die alte Adresse. Jetzt: ein Bild, das nicht
  lädt, wird in Listen und Artikeln sofort durch die Zeichnung ersetzt (`src/components/SafeImage.tsx`, auf der
  Startseite gab es das schon). README-Bilder werden alle 2 statt 7 Tage neu gesucht, kaputte Bilder alle 3 statt
  14 Tage geprüft.

### Helles Design als Standard (live seit 2026-12-11)
- **[Live]** Inhaber 2026-12-10: „mache das helle design als standard“. Die Seite startet jetzt im hellen
  Schema („Papier hell“); dunkles Petrol nur, wenn der Besucher es per Knopf wählt (gespeichert als
  `synthcoders:theme = dark`). Wer früher schon hell gewählt hatte, bleibt hell.

### Umzug von Vercel zu Cloudflare
- **[Live]** Seit 2026-12-12 („Ja, umschalten“) in `main`, synthcoders.com und www hängen am Worker.
- **[Erledigt]** Inhaber 2026-12-12: „bitte wechsle das hosting zu cloudflare“, nach Erklärung von Aufwand und
  Ablauf: „Ja, vorbereiten“. Ablauf: Cloudflare baut zuerst unter einer Test-Adresse, Vercel bleibt so lange
  live; erst danach zieht die Domain um, dann wird Vercel abgeschaltet. Anleitung mit allen Schritten für den
  Inhaber und der Technik: `docs/CLOUDFLARE.md`.
- Tarif: Workers Paid (5 $ im Monat), weil der Gratis-Tarif pro Aufruf zu wenig Rechenzeit erlaubt.
- Besucherzählung: Cloudflare Web Analytics (ohne Cookies) statt Vercel Analytics; Datenschutzseite angepasst.
  **[Live]** 2026-12-12 mit automatischer Einrichtung (Cloudflare fügt den Zähler selbst ein, kein Token im Code).
- Code-Folgen: Cache Components und `ensureStatic` abgeschaltet (laufen auf Cloudflare noch nicht),
  `/admin` und Teilen-Bild ohne Dateizugriff, Bild-Proxys mit eigenem Cache, Notfall-Adresse des Players
  jetzt synthcoders.com statt reflash-fm.vercel.app.
- Den Branch erst mergen, wenn die Test-Adresse geprüft ist; die Datenschutzseite nennt dann schon Cloudflare.
- 2026-12-12: Inhaber will **nur den Gratis-Tarif** („nur kostenlos“), kein Workers Paid. Worker `synthcoders` bei
  Cloudflare angelegt, GitHub-App nur für `reflash-fm` freigegeben, Vorschau-Builds an. Ob die Seite mit 10 ms
  Rechenzeit pro Aufruf auskommt, zeigt die Test-Adresse.
- 2026-12-12: Bewertungen von Neon zu **Cloudflare D1** (Inhaber: „gibt es bei cloudflare nicht eine eigene datenbank?“,
  dann „es gibt eh nur meine eigenen bewertungen bisher. wir können auch neu anfangen“). Neustart ohne alte
  Bewertungen, Datenbank im Hoheitsgebiet EU, kein `DATABASE_URL`/`RATING_SALT` mehr. Datenschutzseite angepasst.

### Eigener Player: Emulator auf synthcoders.com (live seit 2026-12-12)
- **[Live]** „Ja, live schalten“ nach Test der Vorschau. Inhaber 2026-12-12: Beim Online-Emulator muss man „manchmal dreimal auf Play klicken“, ob das
  mit einem Klick geht oder ein eigener Player möglich ist. Nach Erklärung (Klick 1 Play-Link, Klick 2 unser
  Datenschutz-Knopf, weil der Emulator von GitHub Pages kam, Klick 3 Start im Emulator) und drei Wegen:
  „A, bau den eigenen Player“.
- Kein neuer Emulator, sondern eine Kopie von fm1-emu (MIT, Joakim Eriksson) in `public/emu`, geholt von
  `scripts/sync-emulator.mjs` (läuft im täglichen Import mit). Vier geprüfte kleine Änderungen an der Kopie:
  kein Abruf der Hub-Liste bei verlinktem Paket, `?autostart=1` startet sofort (wo der Browser Ton ohne Klick
  erlaubt, sonst bleibt Start), kein fremdes Bild, „full page“ zeigt auf die Seite des Entwicklers.
- Der Player lädt den Emulator sofort (kein Datenschutz-Klick mehr, es lädt nichts von fremden Seiten) und
  startet ihn selbst. Getestet: ein Klick auf die Karte unter /play, und FM-1 und SMK-37 laufen mit Ton.
- Datenschutzerklärung angepasst (eigene Kopie; nur die freiwillige 3D-Ansicht lädt eine Grafikbibliothek von
  jsDelivr).

### Player optisch in die Seite eingebunden (live seit 2026-12-12)
- **[Live]** Inhaber 2026-12-12: „könne wir den player optisch noch schöner in die webseite integrieren?“
- Die Seite legt ihre Farben und Schriften über den Emulator (`src/lib/emulatorSkin.ts`, ein `<style>` im
  Frame, die Kopie in `public/emu` bleibt unverändert) und folgt hell/dunkel sofort. Der Rahmen wächst mit dem
  Inhalt (kein dunkler Kasten mit Leerraum, keine eigene Scrollleiste). Das Gerät liegt auf einer dunklen Fläche
  in der Farbe seines eigenen Hintergrunds, wie Bilder und Bildschirme sonst auf der Seite.
- Eigener „full page“-Link des Emulators ausgeblendet; unter dem Player eine Tastenhilfe mit Tasten-Kacheln
  statt eines Fließtexts, daneben der Link zum vollen Emulator.

### Google: Suchmaschinen-Paket (live seit 2026-12-12)
- **[Live]** Inhaber: „Ja, beides live“. Inhaber 2026-12-12: „sämtliche seo optimierungen die du oben heaurgefunden hast umsetzen. mach das
  ordentlich“. Grundlage: Search-Console-Auswertung in `docs/SEO.md`, dort auch die Liste, was umgesetzt ist.
  Texte der Geräteseiten in `src/content/devices.ts` (von Hand, nur belegte Fakten), neue Ratgeber in
  `src/content/articles/`.
- **[entschieden]** 2026-12-12 Inhaber zur Einleitung am Handy (drei Zeilen, zweiter Absatz ausgeblendet): „So lassen“.
- [Live] 2026-12-12 Inhaber: „sind die langen synth beschreibungen gut für seo? sonst fände ich kurze fakten mit
  unterpunkten sortiert mit passenden icons besser. der im browser spiel button sollte auch besser hervorgehoben
  werden und am handy auch in der übersicht erscheinen“. Nach Entwürfen: „die knöpfe passen so“, gemeint war die
  Beschreibung auf der Firmware-Seite, dann „Ja, beides“, nach der Vorschau „Ja, live“. Branch `fakten-play`:
  - Firmware-Seite: statt Fließtext ein Einleitungssatz und sortierte Fakten mit festen Icons und Rubriken (Sound,
    Tracks, Playing, Effects, Game, Screen, Features, Connects, Runs on, Built on, Note; Note in Bernstein). Für alle
    Firmwares aus den bisherigen Texten umgeformt, ohne neue Behauptungen. Der Fließtext bleibt als Rückfall in
    `descriptions.json` (`long`); Felder `lead` und `facts`, Regeln in `docs/BESCHREIBUNGEN.md`.
  - Liste: spielbare Firmwares haben „Play in browser“ als farbigen Hauptknopf, auch am Handy („Play“ neben
    „Install“); Install wird dann zum umrandeten Knopf. Für SEO zählen die Wörter, nicht das Format: die Fakten
    tragen dieselben Begriffe, die Fragen und Antworten auf den Geräteseiten bleiben.
- [Live] 2026-12-13 Inhaber: „auf mobil eine möglichkeit einbauen dass emulator mit einem klick im querformat im
  vollbild läuft. Aktuell gibt es im querformat bildstörungen. außerdem mobilansicht überprüfen. teilweise kann man nach
  rechts ins leere scrollen.“ Nach der Vorschau „Ja, live“. Branch `mobil-vollbild`:
  - Player: Knopf „Fullscreen“ über dem Emulator. Zeigt nur den Synth, bildschirmfüllend, mit Schließen-Knopf; wo der
    Browser es kann (Android), echtes Vollbild und Querformat, auf dem iPhone deckt der Player die Seite ab und bittet
    ums Drehen. Ursache der Bildstörungen: der Emulator richtete sich im Querformat nach der Höhe seines Rahmens, der
    Rahmen nach dem Emulator, beide schaukelten sich auf. Dazu sprang er, wenn die Adressleiste beim Scrollen kam und ging.
  - Rechts-Scrollen: die Kopfzeile war zwischen 721 und 1060 px (Handy quer) und unter 400 px (kleine Handys) zu breit,
    und unsichtbare Screenreader-Texte in den Wischreihen ragten über den Rand. Behoben; dazu ein Sicherheitsnetz, damit
    die Seite nie mehr seitlich scrollt. 22 Seiten in beiden Handy-Breiten geprüft.
- [Live] 2026-12-13 Inhaber zum Player am Handy (mit Bildschirmfoto): „Die Ansicht aufräumen weniger Informationen.“
  Branch `player-handy`: am Handy (bis 720 px) unter dem Titel nur noch der Synth und darunter ein großer farbiger
  „Fullscreen“-Knopf. Ausgeblendet: Einleitungssatz, Statuszeile, Big screen, 3D, Bildschirmfarben, Hinweis zum
  Drehen, Takt, Panel-Farbe, MIDI, Tastatur-Belegung, Hilfetext und das Bild der Firmware daneben. Am Computer bleibt
  alles. Stockt der Ton, bietet die Warnung des Emulators weiter den schnelleren Takt an.
  Danach: „Play another FM-1 firmware als dropdown unter fullscreen“: am Handy eine Auswahlliste direkt unter dem
  Fullscreen-Knopf, sie ersetzt dort die lange Liste; am Computer bleibt die Liste in der Seitenspalte.
- [Live] 2026-12-13 Inhaber: „ich weiß nicht ob die synth auswahl auf der startseite soviel sinn macht“, nach
  dem Vorschlag „Schmale Zeile“. Branch `startseite-zeile`: Statt „Start here · Which synth do you have?“ mit
  Hersteller-Knöpfen steht unter dem Claim eine schmale Zeile „Your synth“ mit sechs Geräten (eigene „My synths“
  zuerst, sonst die mit den meisten Firmwares) und „All devices“. Ein Tipp öffnet die Geräteseite; am Handy wischt
  man die Zeile seitlich. Die volle Auswahl (Hersteller, dann Gerät) bleibt auf /devices. Grund: rund die Hälfte
  aller Firmwares ist für den FM-1, die große Auswahl kostete den ganzen ersten Bildschirm für einen Tipp.
- [Live] 2026-12-13 Inhaber: „die seite wenn man auf play im browser klickt auch am desktop entschlacken und schöner
  anordnen“. Branch `player-desktop`: Über dem Synth eine Leiste mit „Play another FM-1 firmware“ (Auswahlliste, jetzt
  auch am Computer) links und „Fullscreen“ rechts. Der Synth passt ganz auf den ersten Bildschirm. Alle Einstellungen
  (Big screen, 3D, Bildschirmfarben, Takt, Panel-Farbe, MIDI) stehen in einer schmalen Reihe direkt darunter, ohne
  Kästen; die Statuszeile entfällt. Seitenspalte nur noch Gerät, Kurzbeschreibung, Install, Details und Links, ohne das
  Firmware-Bild und ohne die lange, eigens scrollende Liste. Hilfetext auf einen Satz gekürzt.
  Dazu „der install knopf mobil und desktop besser hervorheben“: „Install on your FM-1“ ist jetzt ein gefüllter
  Knopf in Akzentfarbe, volle Breite, 48 px hoch, mit Download-Zeichen; „Details and screens“ darunter in voller Breite.
