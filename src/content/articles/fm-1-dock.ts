import type { Article } from "@/lib/articles";

// Facts from fm1-dock's README (1.1.2), 2026-12-12.
export const fm1Dock: Article = {
  slug: "fm1-dock-many-synths-one-firmware",
  kind: "guide",
  title: "fm1-dock: thirty synths on one FM-1, without reinstalling",
  seoTitle: "fm1-dock for the M-VAVE FM-1: many synths, one install",
  summary:
    "fm1-dock is installed once. After that, synths from different makers are modules you add from a web page and pick from the HOME screen. How it works, how to install it and what to try first.",
  date: "2026-12-12",
  cover: "m-vave/fm-1/fm1-dock",
  body: [
    {
      type: "p",
      text: "Every FM-1 firmware replaces the one before, so trying ten synths usually means ten installs. fm1-dock turns that around. It is a firmware you install once, and the synths live in its flash as modules: hold HOME, pick another one, play. Its catalog has thirty synths, each its own author's code, and eight effects to put under them. Every module can be tried first in the emulator on fm1-dock's page, without an FM-1.",
    },
    {
      type: "firmware",
      id: "m-vave/fm-1/fm1-dock",
      text: "By Joakim Eriksson, who also wrote the emulator behind our [browser player](/play). Install it from its page in Chrome or Edge: connect the FM-1 over USB, press Install fm1-dock, then add the modules you want from the catalog with one click each, and take them out again the same way. Coming from an older fm1-dock, your modules, settings and presets stay. There are packages for the SMK-37 Pro, Elite and MKE-P37 too; each model has its own, and the installer refuses the wrong one.",
    },
    { type: "h", text: "Three synths it comes with" },
    {
      type: "firmware",
      id: "m-vave/fm-1/obervave",
      text: "An eight-voice analog-style poly synth after the classic American polys of the early eighties, with hard sync, cross-modulation and a morphing filter. Also our [pick of the week](/guides/pick-of-the-week-obervave).",
    },
    {
      type: "firmware",
      id: "m-vave/fm-1/cs-1",
      text: "A CS-80-style synthesizer: eight two-channel voices, ring modulator, delay, phaser and plate reverb.",
    },
    {
      type: "firmware",
      id: "m-vave/fm-1/scintilla",
      text: "The Elka Synthex on the FM-1, with all 80 factory patches and velocity and aftertouch from the keys.",
    },
    { type: "h", text: "Worth adding" },
    {
      type: "p",
      text: "KLINGKLANG is a whole band in one module: a Minimoog, a vocoder that sings English words, a Polymoog and robot drums, played by a tracker with three songs of its own. The FM6 and PROPHET modules save sounds of your own in 32 user slots. Bluetooth is an add-on in the same catalog, so it takes room in the flash only if you want it.",
    },
    { type: "h", text: "Going back" },
    {
      type: "p",
      text: "fm1-dock answers other installers like any FM-1 firmware, so any install button on this site, including Back to the official firmware on the [FM-1 page](/m-vave/fm-1), replaces it. As with every firmware, make a backup before the first install; our [backup and rescue guide](/guides/fm-1-backup-bootloader-rescue) shows how.",
    },
  ],
  sources: [{ label: "fm1-dock on GitHub", url: "https://github.com/joakimeriksson/fm1-dock" }],
};
