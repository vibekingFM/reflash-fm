import type { Article } from "@/lib/articles";

export const makerGenkigenki: Article = {
  slug: "maker-genkigenki",
  kind: "maker",
  title: "GenkiGenki: bringing the FM-1's firmware to the SMK-37",
  summary:
    "GenkiGenki ported a dozen FM-1 firmwares to M-VAVE's SMK-37 keyboard, wrote the guide that lets others do the same, and made new instruments of their own, from a drone synth to a grand piano.",
  date: "2026-12-07",
  cover: "m-vave/smk-37/makkuro37",
  maker: { github: "genkigenki", name: "GenkiGenki" },
  body: [
    {
      type: "p",
      text: "The M-VAVE SMK-37 is a MIDI keyboard with pads, faders and wheels, and it runs on the same chip as the FM-1. That makes it possible to move FM-1 firmware to it, and GenkiGenki made it practical: within a few days in October 2026 they ported SLOOP, X0X, FoMni, AMB-1, GHOULBOX, ChoralRoot, ORBIT, Polly and more to the keyboard, each with the pads, faders and lights put to work.",
    },
    {
      type: "firmware",
      id: "m-vave/smk-37/fm1-to-smk37",
      text: "The guide and tools behind the ports, open for anyone: how to move an FM-1 firmware to the SMK-37, and back.",
    },
    {
      type: "firmware",
      id: "m-vave/smk-37/snoop37",
      text: "SLOOP by isod89 on the keyboard: the full four-track groovebox, with the SMK-37's keys, pads, faders, wheels and lights mapped in, plus pitch bend and a DAW mode. Experimental and unofficial.",
    },
    { type: "h", text: "Instruments of their own" },
    {
      type: "firmware",
      id: "m-vave/smk-37/makkuro37",
      text: "A microtonal drone synth: eight drones in eight columns, each drawn as a small soot creature, with all voices gliding together when you change the key. Inspired by the Moog Subharmonicon, with 96 presets in six themes.",
    },
    {
      type: "firmware",
      id: "m-vave/fm-1/erik37",
      text: "A sampled concert grand with velocity layers, dampers, three pedals, sympathetic string resonance and four rooms. The screen shows the strings light up and the dampers lift as you play. Built on fm1-base by Charles Vestal; the FM-1 build has not been tested on a unit yet.",
    },
    {
      type: "p",
      text: "Every port names the original and its maker, and the originals stay the place to go for their own documentation. All of GenkiGenki's work listed here is on their [GitHub profile](https://github.com/genkigenki), and the [SMK-37 list](/m-vave/smk-37) shows what the keyboard can run today.",
    },
  ],
};
