# Dreifach-Test: die Regeln

Festgeschrieben am 2026-12-25, bevor am Skill etwas geändert wurde. Nichts im Skill darf auf genau diese Sätze zielen.

| | Satz (wörtlich, die ganze Eingabe) | Richtung |
| --- | --- | --- |
| P1 | make me a drum machine that feels expensive | Beats |
| P2 | i want to play real songs but i cant play piano | Lieder live spielen |
| P3 | space sounds pls | Klangflächen |
| P4 | a game but it makes music | Spiel |

Am selben Tag nach der Kritik des Inhabers ergänzt, ebenfalls bevor es dafür Ergebnisse gab:

| | Satz | Richtung |
| --- | --- | --- |
| P5 | something where i can press anything and it always sounds good | immer gut |
| P6 | i wanna make beats like on a real groovebox | Beats bauen |
| P7 | a loop is running and when i press stuff it drops in on the beat | mitspielen |

Je Satz drei Läufe mit derselben Agentenart, jeder in einem eigenen Ordner, keiner weiß von den anderen:

- **A ohne Skill:** nur die offene Firmware-Basis (Dinghy), Compiler und ein Emulator, der Schritte spielt und Bilder und eine WAV-Datei
  schreibt. Kein Skill-Text, kein Baukasten, keine Messwerte.
- **B Skill davor:** Stand `43b2712`.
- **C Skill neu** (Commit in `docs/KONZEPT.md`).

Zweite Runde am 2026-12-25, für alle sieben Sätze: „ohne Skill“ bleibt gleich (P1 bis P4 sind dieselben Läufe). „Skill davor“ ist der umgebaute Skill
ohne Verbesserungsschleife (`5123a7f`), „Skill neu“ der mit Schleife und Messlatte. P4, P6 und P7 haben mit der Schleife ohne Messlatte angefangen und sie
mitten in der Arbeit dazubekommen; P1, P2, P3 und P5 liefen von Anfang an damit. P6 bekam zusätzlich einen Hinweis von außen
(mehr Tiefe, damit man nach einem Monat noch etwas findet) und ist deshalb kein sauberer Test nur des Skills. Zusätzlich tritt jedes neue Ergebnis blind gegen eine beliebte Firmware derselben Art an.

Der Mensch im Gespräch ist in B und C gleich knapp: auf jede Frage „idk, you choose“, auf einen Vorschlag „ok do it“. Fragt A etwas, gilt dasselbe.

Blindvergleich: Frische Betrachter bekommen je Satz drei Firmwares unter zufälligen Buchstaben, ohne zu wissen, woher sie kommen.
