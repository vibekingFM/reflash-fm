import type { Article } from "@/lib/articles";

export const makerCharlesVestal: Article = {
  slug: "maker-charles-vestal",
  kind: "maker",
  title: "Charles Vestal: one idea per firmware",
  summary:
    "Charles Vestal builds for two very different boxes, the Ableton Move and the M-VAVE FM-1. Each of his firmwares does one thing, and many other makers build on his work.",
  date: "2026-12-07",
  cover: "m-vave/fm-1/loom-8",
  maker: { github: "charlesvestal", name: "Charles Vestal" },
  body: [
    {
      type: "p",
      text: "On the Ableton Move, Charles Vestal started Schwung, a framework that runs custom synths, effects and tools next to the Move's own software. It is the most starred Move project in this directory, and he has written modules for it himself, among them an emulation of the Roland JV-880 and a TB-303 voice on Open303.",
    },
    {
      type: "p",
      text: "In October 2026 he turned to the FM-1 and published a run of firmwares within a few weeks, each built around one idea: a drum machine with acid lines, a self-playing ambient piece, a chord harp, a pocket arranger, a groovebox after the OP-XY. He also published fm1-base, a template for new FM-1 firmwares, and other makers now start from it.",
    },
    {
      type: "firmware",
      id: "ableton/move/schwung",
      text: "The framework that opened the Move to custom instruments. It runs next to the stock software rather than replacing it, and has its own installer and a catalog of modules.",
    },
    {
      type: "firmware",
      id: "m-vave/fm-1/x0x",
      text: "A 909, an 808, two 303s and a breakbeat player at once. The 303s come from his schwung-303 module for the Move, so the same voice now lives on two devices.",
    },
    {
      type: "firmware",
      id: "m-vave/fm-1/amb-1",
      text: "Generative ambient music after Brian Eno. It became a starting point for others: DUB-1, a dub techno machine by another maker, is a fork of it.",
    },
    {
      type: "firmware",
      id: "m-vave/fm-1/loom-8",
      text: "His largest FM-1 firmware: eight colour-coded tracks on fourteen engines, 169 presets, a 64-step sequencer and a conductor track that moves the song through a progression. Its workflow owes much to teenage engineering's OP-XY.",
    },
    {
      type: "firmware",
      id: "m-vave/fm-1/fm1-base",
      text: "The template: Bluetooth MIDI, WiFi, USB audio, a simulator for the computer and a browser emulator, ready for a new firmware on top. Polly, AMB-1 and LOOM-8 are built on it, and so is Erik37, a grand piano by genkigenki.",
    },
    {
      type: "firmware",
      id: "m-vave/fm-1/fm-1-screen-reader",
      text: "A web page that speaks the FM-1's screen or hands its text to VoiceOver, NVDA, JAWS or TalkBack, so blind and partially sighted musicians can use the firmwares that support it. X0X, FoMni, AMB-1 and Polly do.",
    },
    {
      type: "p",
      text: "His FM-1 work builds on Felucca by Leo Kuroshita (Hügelton Instruments), as most FM-1 firmware does. Everything of his that is listed here is on his [GitHub profile](https://github.com/charlesvestal).",
    },
  ],
};
