// Editors' words on the device pages: a short introduction under the title and the questions people ask before
// they install (shown under the list, and given to search engines as FAQPage data). Written by hand for the
// devices people search for most (docs/SEO.md); every other device page gets a line made from the catalog.
// Text may hold links written as [label](/path). Name a firmware by its page, so a link breaks visibly in review
// rather than pointing nowhere; keep claims to what the catalog entries and the makers' pages say.

export type DeviceGuide = {
  /** One or two short paragraphs: what custom firmware does on this device, what is safe, where to start. */
  intro: string[];
  faq: { q: string; a: string }[];
  /** Where newcomers go first, as links under the title. */
  start?: [label: string, href: string][];
};

export const deviceGuides: Record<string, DeviceGuide> = {
  "m-vave/fm-1": {
    start: [
      ["Which one to start with", "/guides/which-fm-1-firmware-to-start-with"],
      ["My FM-1 does not start any more", "/guides/fm-1-backup-bootloader-rescue"],
    ],
    intro: [
      "The M-VAVE FM-1 is a pocket synth that can become many other instruments: a groovebox, a drum machine, a sampler, a chord harp or a game. It has more custom firmware than all other synths on this site together.",
      "You can [play most of it in your browser](/play) first and then install it over USB. New to this? Read [which one to start with](/guides/which-fm-1-firmware-to-start-with).",
    ],
    faq: [
      {
        q: "How do I install custom firmware on the FM-1?",
        a: "Open the firmware's page in Chrome or Edge on a computer, connect the FM-1 over USB and press Install. Some makers have their own installer, then the button takes you there.",
      },
      {
        q: "Can I try a firmware before I install it?",
        a: "Yes. The [browser player](/play) runs the real firmware on an emulated FM-1. Nothing changes on your own.",
      },
      {
        q: "Can custom firmware brick my FM-1?",
        a: "It is rare, but back up first. [m-bootloader](/m-vave/fm-1/m-bootloader) adds a recovery menu, and [M-Flasher](https://github.com/jvitkauskas/m-flasher) can restore an FM-1 over USB even when its firmware is broken. If neither helps, there is [flipper-fm1-recovery](/m-vave/fm-1/flipper-fm1-recovery), which needs a Flipper Zero. The [rescue guide](/guides/fm-1-backup-bootloader-rescue) shows each step.",
      },
      {
        q: "How do I go back to the official firmware?",
        a: "Use [Back to the official firmware](/m-vave/fm-1#official) on this page, or M-VAVE's own tool [FM1 Workbench](/m-vave/fm-1/fm1-workbench). More in the [update guide](/guides/update-m-vave-fm-1-official-firmware).",
      },
      {
        q: "What is fm1-dock?",
        a: "[fm1-dock](/m-vave/fm-1/fm1-dock) is a firmware you install once. After that you add synths to it over USB and pick one on the HOME screen. The [fm1-dock guide](/guides/fm1-dock-many-synths-one-firmware) shows what to add first.",
      },
      {
        q: "Do FM-1 firmwares run on the SMK-37?",
        a: "Not as they are, but many have been ported. They are on the [SMK-37 page](/m-vave/smk-37).",
      },
      {
        q: "Is there an FM-2?",
        a: "Synth press reported in October 2026 that one is on its way. Nothing is confirmed yet, and nobody knows whether FM-1 firmware will run on it.",
      },
    ],
  },

  "m-vave/smk-37": {
    intro: [
      "The M-VAVE SMK-37 Pro and Elite are MIDI keyboards built like the FM-1, so much of the FM-1's firmware has been ported to them. Try [Snoop37](/m-vave/smk-37/snoop37), a groovebox on the pads, or the drone synth [Makkuro37](/m-vave/smk-37/makkuro37).",
      "You can [play them in your browser](/play#m-vave-smk-37) first and install several of them from here over USB.",
    ],
    faq: [
      {
        q: "Which SMK-37 models does custom firmware run on?",
        a: "The SMK-37 Pro and Elite, and some also run on the MKE. Each firmware's page names its models.",
      },
      {
        q: "How do I install it?",
        a: "Open the firmware's page in Chrome or Edge on a computer, connect the keyboard over USB and press Install.",
      },
      {
        q: "How do I get back to the stock firmware or recover a keyboard?",
        a: "Back up first. [M-Flasher](https://github.com/jvitkauskas/m-flasher) can back up and restore the SMK-37 Pro and Elite over USB, even when the firmware is broken. [m-bootloader](/m-vave/fm-1/m-bootloader) adds a recovery menu.",
      },
      {
        q: "Can I port an FM-1 firmware myself?",
        a: "Yes. [fm1-to-smk37](/m-vave/smk-37/fm1-to-smk37) is a guide with the tools for it.",
      },
    ],
  },

  "m-vave/pocket-amp": {
    intro: [
      "The M-VAVE Pocket AMP is a headphone amp that plugs straight into a guitar. Donner and other brands sell the same hardware. [Pendel](/m-vave/pocket-amp/pendel) gives it more effects, amp models, a looper and a tuner. [Icarus](/m-vave/pocket-amp/icarus) adds a guitar synth.",
    ],
    faq: [
      {
        q: "Does this firmware work on the Donner Pocket AMP?",
        a: "Several do. [pocket-amp-tools](/m-vave/pocket-amp/pocket-amp-tools) works with the M-VAVE, Donner, Coolmusic PIXIE1 and New Bee SK17. Check the firmware's page for your model before you install.",
      },
      {
        q: "How do I back up my Pocket AMP first?",
        a: "With [pocket-amp-tools](/m-vave/pocket-amp/pocket-amp-tools), for macOS, Linux, Windows and Android.",
      },
      {
        q: "Which firmware should I try first?",
        a: "For an effects unit with a looper, [Pendel](/m-vave/pocket-amp/pendel). For guitar synth sounds, [Icarus](/m-vave/pocket-amp/icarus). For a scratchable wobble looper played from a MIDI controller, [SKRATCH // WOB](/m-vave/pocket-amp/wobblelooperpocketamp).",
      },
    ],
  },

  "elektron/syntakt": {
    intro: [
      "These mods add things to Elektron's own OS: a master compressor and beat repeat in [SyntHack OS](/elektron/syntakt/synthack-os), 31 chord waves in [Syntakt MAX](/elektron/syntakt/syntakt-max), a DJ filter in [SyntaktPerformanceMods](/elektron/syntakt/syntaktperformancemods). You build the modded OS yourself from your own copy of the official file, usually OS 1.41.",
      "To test a mod first, [analog-emu](/elektron/analog-rytm/analog-emu) runs your OS file on an emulated Syntakt.",
    ],
    faq: [
      {
        q: "Why do I need my own Syntakt OS file?",
        a: "Elektron's OS may not be passed around. You download it from Elektron, and the mod's tool changes it, often right in the browser.",
      },
      {
        q: "Which OS version do the mods need?",
        a: "Most need OS 1.41, some 1.40A. Use exactly the version on the mod's page.",
      },
      {
        q: "How do I go back to the official OS?",
        a: "Install Elektron's OS file again, like a normal update. Back up your projects and sounds before you install a mod.",
      },
      {
        q: "Are these mods official?",
        a: "No. Syntakt owners make them, and Elektron does not support them. Most are experimental.",
      },
    ],
  },

  "elektron/digitone": {
    intro: [
      "These mods add to Elektron's own OS: ring mod, EQ, lo-fi and a wavefolder in [Tone+FX](/elektron/digitone/tone-plusfx), effects for the inputs in [DigiCosm](/elektron/digitone/digicosm) and [DigiChroma](/elektron/digitone/digichroma), and pitch tables in [digitables](/elektron/digitone/digitables).",
      "Most are for the first Digitone. The Digitone II has mods of its own.",
    ],
    faq: [
      {
        q: "Do Digitone mods work on the Digitone II?",
        a: "No, the hardware is different. Mods for the Digitone II, such as [digiglide](/elektron/digitone/digiglide) and [digirust](/elektron/digitone/digirust), say so on their pages.",
      },
      {
        q: "Can a Digitone run Digitakt firmware?",
        a: "[taktone](/elektron/digitone/taktone) can put Digitakt 1 firmware on a Digitone 1. It is made for developers.",
      },
      {
        q: "Are these mods official, and can I go back?",
        a: "They are made by owners, and Elektron does not support them. Back up your projects first. You can install Elektron's OS again like any update.",
      },
    ],
  },

  "polyend/play": {
    intro: [
      "[freeplay](/polyend/play/freeplay) gives the Play a new interface, a slicer and four LFOs. [play-envyu](/polyend/play/play-envyu) adds USB audio, MIDI effects and an arpeggiator. [moth](/polyend/play/moth) turns it into a 16-track synth.",
    ],
    faq: [
      {
        q: "Does freeplay run on the Play+?",
        a: "Yes, [freeplay](/polyend/play/freeplay) is made for the Polyend Play and Play+.",
      },
      {
        q: "Is it official firmware?",
        a: "No, and Polyend does not support it. Back up your SD card and projects first, and follow the steps on the project's page.",
      },
      {
        q: "Can I write my own firmware for the Play?",
        a: "Yes. [moth-sdk](/polyend/play/moth-sdk) has a simulator and the tools for it.",
      },
    ],
  },
};
