import type { Article } from "@/lib/articles";

export const games: Article = {
  slug: "games-on-your-synth",
  kind: "guide",
  title: "Games on your synth: Doom, Game Boy, rhythm games and toys",
  summary:
    "Custom firmware is not only about sound. Makers have put Doom on the FM-1 and the Polyend Tracker, written Game Boy and NES players, rhythm games and music toys for small children.",
  date: "2026-12-07",
  cover: "m-vave/fm-1/doom-fm-1-smk",
  body: [
    {
      type: "p",
      text: "Most of these replace the synth firmware while they are installed, so you install your synth again when you are done playing. Back up first, as with any firmware.",
    },
    { type: "h", text: "Doom" },
    {
      type: "firmware",
      id: "m-vave/fm-1/fm1-doom-deadlock",
      text: "The first level of Doom, with its title screen, sound and music, on the FM-1's own screen, keys, knobs and speaker. It fits the engine into 1 MB of flash. No game data ships with it: the browser installer fetches the shareware data or takes your own copy. Experimental.",
    },
    {
      type: "firmware",
      id: "m-vave/fm-1/doom-fm-1-smk",
      text: "A Doom-engine game with nine original levels, 77 enemies and three weapons, for the FM-1 and the SMK-37 Pro and Elite, where you play on the lit drum pads. It keeps no saves; have a recovery adapter for your model ready.",
    },
    {
      type: "firmware",
      id: "polyend/tracker/doom-for-the-polyend-tracker",
      text: "The original Polyend Tracker boots straight into Doom: the pads pick weapons and show health and keys, the sound effects come from the Tracker and the music goes out as MIDI. Bring your own game data, such as the free shareware file or Freedoom. A launcher puts your usual firmware back.",
    },
    { type: "h", text: "Game Boy and NES" },
    {
      type: "firmware",
      id: "m-vave/fm-1/gamedude",
      text: "A Game Boy player for the FM-1 and the SMK-37. You install it once and add games over USB or Bluetooth from a browser page. Nine licensed homebrew games come with it, commercial games do not. Saves are not kept on the device.",
    },
    {
      type: "firmware",
      id: "m-vave/fm-1/nesynth",
      text: "The same idea for NES games, by the same maker, on the InfoNES core. It supports the common cartridge types and comes with homebrew games. Experimental: some games run at full speed, others are still untried.",
    },
    { type: "h", text: "Games that are also music" },
    {
      type: "firmware",
      id: "m-vave/fm-1/fm-1-midi-mania",
      text: "A rhythm game: the backing plays on the FM-1's own sounds while your part falls towards the keys, judged from PERFECT to MISS. Take the keys, drums, guitar or bass part, and turn your own MIDI files into songs in the browser. A beta.",
    },
    {
      type: "firmware",
      id: "m-vave/fm-1/no-man-sky-fm",
      text: "A space adventure where one hand flies the ship with two knobs and the other makes the music: land on planets in 3D, mine, fight and warp between star systems, with the full SLOOP groovebox running underneath as your soundtrack.",
    },
    {
      type: "firmware",
      id: "m-vave/fm-1/retrodash",
      text: "A pixel-art rhythm game where you play the melody of a Super Nintendo song while the other voices accompany you, with lit keys hinting at the next notes. Two songs are built in. A beta.",
    },
    { type: "h", text: "For small children" },
    {
      type: "firmware",
      id: "m-vave/fm-1/rainbow-mode",
      text: "A music toy for little hands: 101 friends, each with a picture, a sound and a favourite beat, and a colour for every note. One knob each for big and small, day and night. You can try it in the browser first, and there is a version for the SMK-37.",
    },
    {
      type: "firmware",
      id: "m-vave/fm-1/bop-1",
      text: "A toy that grows into a real synthesizer: a Play door for ages 3 and up where nothing sounds wrong, then doors for making songs and for learning synthesis with ten lessons. A grown-ups' page sets a volume cap and a sleep timer.",
    },
    {
      type: "firmware",
      id: "m-vave/fm-1/spellbox",
      text: "A talking spelling toy after the 1978 Speak & Spell, with five spelling games, 100 English words, a letter synth you play from the keys and circuit-bending controls. A beta; its README is in French.",
    },
    {
      type: "p",
      text: "There are more in the Game & toy category of the [FM-1 list](/m-vave/fm-1).",
    },
  ],
};
