import type { Article } from "@/lib/articles";

export const pick20261210Shrub: Article = {
  slug: "shrub-serum-on-the-fm-1",
  kind: "pick",
  title: "SHRUB: the maker of Serum shrinks his synth for the FM-1",
  summary:
    "Steve Duda, who created the Serum wavetable synth at Xfer Records, has put a small Serum on M-VAVE's pocket synth. SHRUB is free, installs from the browser and has grown a drum machine within weeks.",
  date: "2026-12-10",
  cover: "m-vave/fm-1/shrub",
  body: [
    {
      type: "p",
      text: "Most FM-1 firmwares come from hobbyists and first-time hardware coders. SHRUB comes from the person behind one of the most used software synths of the last decade: Steve Duda, who created Serum at Xfer Records. In November 2026 he looked for beta testers on Reddit, warning that a test build could brick the FM-1, and released SHRUB for free the same month. It is not on GitHub and not open source; it lives on its own website, shrub.audio, which is why it reached this catalog by hand.",
    },
    {
      type: "firmware",
      id: "m-vave/fm-1/shrub",
      text: "Two wavetable oscillators that use Serum's tables and warp modes, a sub and a noise source, and one shared filter with 76 Serum-style types. A seven-slot effect rack with Serum's effects, a 16-slot mod matrix, four LFOs, three envelopes and four macros. It plays eight notes at a time from a pool of 16 voices.",
    },
    { type: "h", text: "What it does" },
    {
      type: "p",
      text: "SHRUB began as what Xfer calls a stripped-down Serum: a synth and nothing else. Around it came an arpeggiator with 19 patterns, 51 scales, motion-sequencer lanes and 100 factory presets. It reads Serum 1 presets, with some limits where the FM-1 cannot do what Serum does, and can export to Serum 2, so a sound can travel between desk and pocket.",
    },
    {
      type: "p",
      text: "The updates since have been quick. At the start of December a 12-voice synthesized drum machine arrived, with eight patterns of up to 64 steps in the classic x0x style, running beside the synth without taking its voices. SHRUB also has a monophonic 303-style bass voice, and the FM-1's USB port can now host a class-compliant MIDI keyboard through a powered hub. MIDI works over USB, the TRS jack and Bluetooth, with MPE and clock sync. The current version is V2.02 from 9 December 2026.",
    },
    { type: "h", text: "Installing and trying it" },
    {
      type: "p",
      text: "SHRUB installs from its own website over USB, in Chrome or Edge on a computer; Safari and Firefox lack the Web MIDI it needs. The install takes about two minutes, and later updates keep your own presets and wavetables. The browser editor plays SHRUB without any hardware, so you can hear it before you flash, and with an FM-1 connected it edits the device live. A separate build runs on the SMK-37 Elite and Pro.",
    },
    {
      type: "p",
      text: "SHRUB is a beta, and Xfer is clear that installing it is at your own risk; M-VAVE neither makes nor supports it. The installer does not touch the FM-1's boot code, and the way back is M-VAVE's own updater with the official firmware. Questions and bug reports go to Steve Duda by email, through the Feedback button in the editor, or to the Shrub Club on Discord. New to custom firmware? Read [which FM-1 firmware to start with](/guides/which-fm-1-firmware-to-start-with) first.",
    },
    { type: "h", text: "Why we picked it" },
    {
      type: "p",
      text: "Our view: SHRUB is the most complete single synth on the FM-1 so far. It does not try to be a groovebox first; it makes one instrument sound and feel finished, with the sound design depth Serum users know, and then adds just enough sequencing to make music on the go. That it comes free from the maker of Serum, with a working browser editor and fast updates, makes it the firmware we would show anyone who asks what the FM-1 can do.",
    },
  ],
  sources: [
    { label: "SHRUB website, operation guide and release notes (Xfer Records)", url: "https://shrub.audio/" },
    { label: "Synthtopia: Steve Duda's free Shrub brings Serum to the M-VAVE FM-1 (15 November 2026)", url: "https://www.synthtopia.com/content/2026/11/15/steve-dudas-shrub-brings-serum-wavetable-synthesizer-to-the-m-vave-fm-1/" },
    { label: "Attack Magazine: how Serum ended up running on a cheap Chinese synth", url: "https://www.attackmagazine.com/features/long-read/not-afraid-to-brick-how-serum-ended-up-running-on-a-cheap-chinese-synth/" },
    { label: "Mixdown: Xfer Records expands Shrub with a drum machine, USB host and more voices (4 December 2026)", url: "https://mixdownmag.com.au/news/xfer-records-expands-shrub-with-a-drum-machine-usb-host-and-more-voices/" },
  ],
};
