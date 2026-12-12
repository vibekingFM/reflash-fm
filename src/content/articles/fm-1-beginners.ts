import type { Article } from "@/lib/articles";

export const fm1Beginners: Article = {
  slug: "which-fm-1-firmware-to-start-with",
  kind: "guide",
  title: "Which FM-1 firmware should you start with?",
  seoTitle: "Best M-VAVE FM-1 firmware: which one to start with",
  summary:
    "The best M-VAVE FM-1 firmware to start with, out of more than 250: our picks for making beats, playing one deep instrument, music that plays itself and learning the keys, each one playable in your browser first.",
  date: "2026-12-07",
  updated: "2026-12-12",
  cover: "m-vave/fm-1/sloop",
  body: [
    {
      type: "p",
      text: "The FM-1 is the busiest device on this site by far. Many of its firmwares are free, open source and install from a web page in Chrome or Edge over USB. That makes it easy to try one, and hard to choose. This guide picks a few that are finished, well documented and good at one thing, so you can start there and explore from it.",
    },
    { type: "h", text: "Before you install anything" },
    {
      type: "p",
      text: "Make a full backup and install m-bootloader if you have not already: it gives the FM-1 a recovery menu you reach by holding PLAY while switching it on. Many firmwares below can be tried first in the [browser player](/play), with your computer keyboard or a MIDI keyboard, which costs nothing and changes nothing on your device.",
    },
    { type: "h", text: "If you want to make beats" },
    {
      type: "firmware",
      id: "m-vave/fm-1/sloop",
      text: "The most starred FM-1 firmware here and the base of many others. Three synth tracks and a drum track, twelve synthesis engines and 37 drum kits, with no factory patterns: you build every sound and every loop by hand. Pick it if you want to play live rather than load presets. It is still a beta, so back up first.",
    },
    {
      type: "firmware",
      id: "m-vave/fm-1/skiff",
      text: "A gentler start into grooveboxes: six tracks, fourteen engines and 148 factory sounds to begin from. Every page draws what its knobs do, and holding HOME explains every control, which helps a lot in the first week. A browser editor shows the screen large on your computer.",
    },
    {
      type: "firmware",
      id: "m-vave/fm-1/x0x",
      text: "For classic drum machines and acid lines: a 909, an 808, two 303s with their own acid line generators and a breakbeat slicer, all playing at once. Patterns chain into songs and knob moves can be recorded. Also a beta.",
    },
    { type: "h", text: "If you want one good instrument" },
    {
      type: "firmware",
      id: "m-vave/fm-1/fomni",
      text: "A chord harp after the Suzuki Omnichord: strum the white keys, pick chords on the black keys, and let the ten rhythms play along. One screen and four knobs per page keep it simple. You can try it in the browser first, and its installer can always put M-VAVE's own firmware back.",
    },
    {
      type: "firmware",
      id: "m-vave/fm-1/fm-lab",
      text: "If you want to understand FM synthesis: one six-operator engine in the style of the DX7, every parameter under a knob while the sound keeps playing, and 20 factory voices that each demonstrate one idea. It also loads whole DX7 banks.",
    },
    { type: "h", text: "If you want music that plays itself" },
    {
      type: "firmware",
      id: "m-vave/fm-1/amb-1",
      text: "Switch it on and it plays: pads, bells on tape loops of unequal length, a gliding bass and soft percussion, after Brian Eno's Music for Airports. You tend it rather than perform it, by choosing a piece and a scale and adding or removing notes. There is more of this kind in our guide to [self-playing firmware](/guides/self-playing-synth-firmware).",
    },
    { type: "h", text: "If you are learning to play" },
    {
      type: "firmware",
      id: "m-vave/fm-1/fm1-keyboard-academy",
      text: "A small keyboard course in eight chapters, from finding middle C to folk songs and classics. Each lesson lights the keys first, then listens, flashes red on a wrong note and moves on at 80 percent. It is a public preview without an easy way back on the hardware, so back up before you install it.",
    },
    { type: "h", text: "If you cannot decide" },
    {
      type: "firmware",
      id: "m-vave/fm-1/fm1-dock",
      text: "Install it once and then swap synths as modules from the HOME screen, without installing again. Its catalog holds thirty synths and eight effects from different makers, and each one can be tried in the browser emulator before it goes onto your FM-1.",
    },
    {
      type: "p",
      text: "When you have found your feet, the [full FM-1 list](/m-vave/fm-1) sorts every firmware by new stars or date and filters by kind, from grooveboxes to games.",
    },
  ],
};
