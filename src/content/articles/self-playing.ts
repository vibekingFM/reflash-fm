import type { Article } from "@/lib/articles";

export const selfPlaying: Article = {
  slug: "self-playing-synth-firmware",
  kind: "guide",
  title: "Synths that play themselves: generative firmware for the FM-1",
  summary:
    "Switch it on and music starts. Ambient, dub techno, random worlds and composing systems: the FM-1 firmwares that play by themselves while you steer.",
  date: "2026-12-07",
  cover: "m-vave/fm-1/amb-1",
  body: [
    {
      type: "p",
      text: "Generative firmware turns the FM-1 into something you tend rather than play: it writes the notes, you decide the mood, the key and what stays in. It is a good way to use a small synth as a sound source for a room, for focus or for sleep, and a good way to find ideas.",
    },
    {
      type: "firmware",
      id: "m-vave/fm-1/amb-1",
      text: "The one most of the others grew from. Pads, bells on tape loops of unequal length, a gliding bass and soft Euclidean percussion through tape echo and a plate reverb, after Brian Eno's Music for Airports and Discreet Music. Choose one of eight pieces and a scale, freeze it or move to the next chord.",
    },
    {
      type: "firmware",
      id: "m-vave/fm-1/dub-1",
      text: "A fork of AMB-1 that plays dub techno: chord stabs into tape echo, a sub bass, a ducking kick and crackle on an eight-bar arrangement with breaks and fills. You steer it like a dub mixer, with filter sweeps, echo throws, mutes and sirens.",
    },
    {
      type: "firmware",
      id: "m-vave/fm-1/maku",
      text: "Made for the breaks between sets at DJ events: every boot starts a new random world in key, with a pulse, a drone, a haze and an arpeggio over surf, rain or vinyl. Only the worlds you like are saved, and new ones grow from them.",
    },
    {
      type: "firmware",
      id: "m-vave/fm-1/mutable-dreams",
      text: "A musical garden with six tracks, 24 sound models and 664 tones. Ready-made worlds called Biomes and composed Dreams play by themselves, and you can swap the sound on any track while its notes keep going.",
    },
    {
      type: "firmware",
      id: "m-vave/fm-1/tessera",
      text: "For composing through systems: four tracks of written steps or thirteen generators that listen to each other, so a bass can follow a melody. Phrases evolve over minutes or hours, and every random choice comes from a seed, so a piece replays exactly. Experimental.",
    },
    { type: "h", text: "And one you shape by hand" },
    {
      type: "firmware",
      id: "m-vave/fm-1/niagara-drift",
      text: "Not generative, but close in spirit: two drones you play by shaping the sound, linked by sync and cross-modulation as on the Lyra-8, with sympathetic strings after Mutable Instruments Rings and microtonal tunings. No sequencer, every part is yours.",
    },
    {
      type: "p",
      text: "All of them are in the Generative category of the [FM-1 list](/m-vave/fm-1), and many can be heard first in the [browser player](/play).",
    },
  ],
};
