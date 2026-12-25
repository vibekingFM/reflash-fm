/* songs.h: tunes that everybody knows and nobody owns. Settings: public domain (CC0-1.0).
 * tune:   note, octave, :length in sixteenths; octave and length stay until a new one comes. - = a pause, | = a bar line.
 *         A few notes before the first full bar may stand before the first |. Keep it between F3 and G5, so that every note has a key.
 * chords: one word per full bar. G, Em, D7, CM (major seventh), F4 (sus), Bo (diminished), D5 (no third), C/E (bass), "C,G7" = two in a bar, - = nobody.
 * After every change: node tools/fm1/fm1.mjs songs firmware/src/songs.h   counts every bar, looks for notes that rub, and plays them to a WAV.
 * Add only what is free: the composer (and the writer of the words, if you use them) dead for more than 70 years, or your own. Old songs often have
 * a famous new arrangement: that one is not free, so set it from the bare tune. */
#ifndef SONGS_H
#define SONGS_H
static const song_t SONG[] = {
    {"ODE TO JOY", "Beethoven, 1824", 104, 16, 4,
     "B4:4 B C5 D | D C B4 A | G G A B | B:6 A:2 A:8 | B:4 B C5 D | D C B4 A | G G A B | A:6 G:2 G:8 |"
     "A:4 A B G | A B:2 C5 B4:4 G | A B:2 C5 B4:4 A | G A D:8 | B:4 B C5 D | D C B4 A | G G A B | A:6 G:2 G:8 |",
     "G D7 G G,D G D7 G D7,G D,G D,G D,G Em,D G D7 G D7,G"},
    {"AMAZING GRACE", "traditional, 1829", 84, 12, 4,
     "D4:4 | G:8 B:2 G | B:8 A:4 | G:8 E:4 | D:8 D:4 | G:8 B:2 G | B:8 A:4 | D5:12 | -:8 B4:4 |"
     "D5:6 B4:2 D5 B4 | G:8 D:4 | E:6 G:2 G E | D:8 D:4 | G:8 B:2 G | B:8 A:4 | G:12 | -:12 |",
     "G G C G G Em D D7 G G C G G D7 G G"},
    {"GREENSLEEVES", "traditional, 1580", 96, 12, 6,
     "A4:2 | C5:4 D:2 E:3 F#:1 E:2 | D:4 B4:2 G:3 A:1 B:2 | C5:4 A4:2 A:3 G#:1 A:2 | B:4 G#:2 E:4 A:2 |"
     "C5:4 D:2 E:3 F#:1 E:2 | D:4 B4:2 G:3 A:1 B:2 | C5:3 B4:1 A:2 G#:3 F#:1 G#:2 | A:6 -:6 |"
     "G5:6 G:3 F#:1 E:2 | D:4 B4:2 G:3 A:1 B:2 | C5:4 A4:2 A:3 G#:1 A:2 | B:4 G#:2 E:6 |"
     "G5:6 G:3 F#:1 E:2 | D:4 B4:2 G:3 A:1 B:2 | C5:3 B4:1 A:2 G#:3 F#:1 G#:2 | A:12 |",
     "Am G Am E Am G Am,E Am C G Am E C G Am,E Am"},
    {"SILENT NIGHT", "Gruber, 1818", 66, 12, 6,
     "G4:3 A:1 G:2 E:6 | G:3 A:1 G:2 E:6 | D5:4 D:2 B4:6 | C5:4 C:2 G4:6 | A:4 A:2 C5:3 B4:1 A:2 | G:3 A:1 G:2 E:6 |"
     "A:4 A:2 C5:3 B4:1 A:2 | G:3 A:1 G:2 E:6 | D5:4 D:2 F:3 D:1 B4:2 | C5:6 E:6 | C:3 G4:1 E:2 G:3 F:1 D:2 | C:12 |",
     "C C G7 C F C F C G7 C C,G7 C"},
    {"LULLABY", "Brahms, 1868", 76, 12, 4,
     "E4:2 E | G:8 E:2 E | G:8 E:2 G | C5:4 B4:6 A:2 | A:4 G D:2 E | F:4 D D:2 E | F:8 D:2 F | B:2 A G:4 B | C5:8 C4:2 C |"
     "C5:8 A4:2 F | G:8 E:2 C | F:4 G A | G:8 C:2 C | C5:8 A4:2 F | G:8 E:2 C | F:4 E D | C:12 |",
     "C C C G7 G7 G7 G7 C F C F C F C G7 C"},
    {"MOUNTAIN KING", "Grieg, 1875", 110, 16, 4,
     "D4:2 E F G A F A:4 | G#:2 E G#:4 G:2 Eb G:4 | D:2 E F G A F A D5 | C A4 F A C5:8 | D4:2 E F G A F A:4 | G#:2 E G#:4 G:2 Eb G:4 | D:2 E F G A F A D5 | C A4 F A C5:8 |"
     "A4:2 B C#5 D E C# E:4 | F:2 C# F:4 E:2 C# E:4 | A4:2 B C#5 D E C# E:4 | F:2 C# F:4 E:8 |"
     "D4:2 E F G A F A:4 | G#:2 E G#:4 G:2 Eb G:4 | D:2 E F G A F A D5 | A4 F A D5 D:8 |",
     "D5 D5 D5 F D5 D5 D5 F A5 A5 A5 A5 D5 D5 D5 Dm"},
    {"FUR ELISE", "Beethoven, 1810", 66, 6, 2,
     "E5:1 D# | E D# E B4 D5 C | A4:3 C:1 E A | B:3 E:1 G# B | C5:3 E4:1 E5 D# | E D# E B4 D5 C | A4:3 C:1 E A | B:3 E:1 C5 B4 | A:3 B:1 C5 D |"
     "E:3 G4:1 F5 E | D:3 F4:1 E5 D | C:3 E4:1 D5 C | B4:4 E5:1 D# | E D# E B4 D5 C | A4:3 C:1 E A | B:3 E:1 G# B | C5:3 E4:1 E5 D# | E D# E B4 D5 C | A4:3 C:1 E A | B:3 E:1 C5 B4 | A:6 |",
     "- Am E Am - Am E Am C G Am E - Am E Am - Am E Am"},
    {"DRUNKEN SAILOR", "traditional, 1839", 126, 16, 4,
     "A4:4 A:2 A A:4 A:2 A | A:4 D F A | G G:2 G G:4 G:2 G | G:4 C E G | A A:2 A A:4 A:2 A | A:4 B C5 D | C A4 G E | D:8 D |"
     "A:8 A:6 A:2 | A:4 D F A | G:8 G:6 G:2 | G:4 C E G | A:8 A:6 A:2 | A:4 B C5 D | C A4 G E | D:8 D |",
     "Dm Dm C C Dm Dm C,Am Dm Dm Dm C C Dm Dm C,Am Dm"},
    {"BIRTHDAY", "Hill, 1893", 104, 12, 4,
     "G4:3 G:1 | A:4 G C5 | B4:8 G:3 G:1 | A:4 G D5 | C:8 G4:3 G:1 | G5:4 E C | B4 A F5:3 F:1 | E:4 C D | C:12 |",
     "C G7 G7 C C F C,C,G7 C"},
};
#define NSONGS ((int32_t)(sizeof SONG / sizeof *SONG))
#endif
