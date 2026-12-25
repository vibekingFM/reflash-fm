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
      "The M-VAVE FM-1 is a pocket FM synth whose firmware anyone can replace, and more people do than on any other device: there are more custom firmwares for it than for all others on this site together. Grooveboxes, drum machines, samplers, generative players, chord harps and games.",
      "Most of them install from this page in Chrome or Edge over USB, and many can be [played in your browser](/play) first, on an emulated FM-1 with your computer keyboard. Not sure where to begin? Our guide picks [the best FM-1 firmware to start with](/guides/which-fm-1-firmware-to-start-with).",
    ],
    faq: [
      {
        q: "How do I install custom firmware on the FM-1?",
        a: "Open a firmware's page in Chrome or Edge on a computer, connect the FM-1 with a USB cable and press Install. The page sends the firmware file (a .fwsc package) to the FM-1 over USB MIDI and shows each step. Some makers have their own installer page; then the button takes you there.",
      },
      {
        q: "Can I try a firmware before I install it?",
        a: "Yes, many of them. The [browser player](/play) runs the real firmware package on an emulated FM-1. You play it with your computer keyboard or a MIDI keyboard, and nothing changes on your device.",
      },
      {
        q: "Can custom firmware brick my FM-1?",
        a: "It is rare, but back up first. [m-bootloader](/m-vave/fm-1/m-bootloader) adds a recovery menu you reach by holding PLAY while switching the FM-1 on, and [M-Flasher](https://github.com/jvitkauskas/m-flasher) can back up, restore and install firmware over USB even when the firmware is broken. For a unit nothing else reaches any more, [flipper-fm1-recovery](/m-vave/fm-1/flipper-fm1-recovery) puts the FM-1 into its chip's ROM recovery mode with a Flipper Zero and restores the flash from a Windows PC. Our [backup and rescue guide](/guides/fm-1-backup-bootloader-rescue) goes through it step by step.",
      },
      {
        q: "How do I go back to the official firmware?",
        a: "Further down this page, Back to the official firmware installs M-VAVE's own firmware 016, the file M-VAVE publishes, checked against its known checksum. M-VAVE's own browser tool [FM1 Workbench](/m-vave/fm-1/fm1-workbench) also offers a way back to the stock firmware. More in our guide to [updating the FM-1](/guides/update-m-vave-fm-1-official-firmware).",
      },
      {
        q: "What is fm1-dock?",
        a: "[fm1-dock](/m-vave/fm-1/fm1-dock) is a firmware you install once. After that, synths are modules in flash slots: you pick one from the HOME screen and send new ones over USB MIDI, without installing a whole firmware again. Our [fm1-dock guide](/guides/fm1-dock-many-synths-one-firmware) shows what to add first.",
      },
      {
        q: "Do FM-1 firmwares run on the SMK-37?",
        a: "Not as they are, but the two share their platform, and many FM-1 firmwares have been ported. The [SMK-37 page](/m-vave/smk-37) lists them, including a SLOOP port.",
      },
      {
        q: "Is there an FM-2?",
        a: "Synth press reported in October 2026 that an FM-2 is on its way. There are no confirmed details yet and no custom firmware for it, and it is not known whether FM-1 firmware will run on it. It gets its own page here once there is firmware for it.",
      },
    ],
  },

  "m-vave/smk-37": {
    intro: [
      "The M-VAVE SMK-37 Pro and Elite are MIDI keyboards built on the same platform as the FM-1, so they can run custom firmware too: most of it is FM-1 firmware ported to the keyboard, like [Snoop37](/m-vave/smk-37/snoop37), a SLOOP groovebox on the pads, or the microtonal drone synth [Makkuro37](/m-vave/smk-37/makkuro37).",
      "Several install from this page over USB, and they can be [played in your browser](/play#m-vave-smk-37) first on an emulated SMK-37.",
    ],
    faq: [
      {
        q: "Which SMK-37 models does custom firmware run on?",
        a: "The SMK-37 Pro and Elite, and for some firmwares the MKE. Each firmware page says which models its packages are for, and some installers pick the right package for your model by themselves.",
      },
      {
        q: "How do I install it?",
        a: "In Chrome or Edge on a computer, with the keyboard connected over USB: press Install on the firmware's page. The firmware file goes to the keyboard over USB MIDI.",
      },
      {
        q: "How do I get back to the stock firmware or recover a keyboard?",
        a: "Back up first. [M-Flasher](https://github.com/jvitkauskas/m-flasher) backs up, restores and installs firmware on the SMK-37 Pro and Elite over USB, even when the firmware is broken, and [m-bootloader](/m-vave/fm-1/m-bootloader) adds a recovery menu to them.",
      },
      {
        q: "Can I port an FM-1 firmware myself?",
        a: "[fm1-to-smk37](/m-vave/smk-37/fm1-to-smk37) is a guide with tools for porting FM-1 firmwares to the SMK-37 and back.",
      },
    ],
  },

  "m-vave/pocket-amp": {
    intro: [
      "The M-VAVE Pocket AMP is a headphone guitar amp with effects that plugs straight into the guitar. The same hardware is also sold by Donner and other brands, and open source firmware turns it into something new: [Pendel](/m-vave/pocket-amp/pendel) brings effect slots, amp and cabinet models, a tape looper, a metronome and a tuner, and [Icarus](/m-vave/pocket-amp/icarus) adds a modular DSP engine and a guitar synth.",
    ],
    faq: [
      {
        q: "Does this firmware work on the Donner Pocket AMP?",
        a: "The firmwares here are written for the M-VAVE Pocket AMP and its twins. Several name the Donner Pocket AMP too, and [pocket-amp-tools](/m-vave/pocket-amp/pocket-amp-tools) works with the M-VAVE, Donner, Coolmusic PIXIE1 and New Bee SK17. Check the firmware's page for your model before you install.",
      },
      {
        q: "How do I back up my Pocket AMP first?",
        a: "[pocket-amp-tools](/m-vave/pocket-amp/pocket-amp-tools) is a preset editor with an IR and NAM library, backups and a firmware updater, for macOS, Linux, Windows and Android.",
      },
      {
        q: "Which firmware should I try first?",
        a: "For an effects unit with a looper, [Pendel](/m-vave/pocket-amp/pendel). For guitar synth sounds, [Icarus](/m-vave/pocket-amp/icarus). For a scratchable wobble looper played from a MIDI controller, [SKRATCH // WOB](/m-vave/pocket-amp/wobblelooperpocketamp).",
      },
    ],
  },

  "elektron/syntakt": {
    intro: [
      "Syntakt mods add what Elektron did not: a master compressor and beat repeat in [SyntHack OS](/elektron/syntakt/synthack-os), a 31-wave SY CHORD bank in [Syntakt MAX](/elektron/syntakt/syntakt-max), a DJ filter and a jog page in [SyntaktPerformanceMods](/elektron/syntakt/syntaktperformancemods). None of them ships Elektron's operating system. Each one patches your own copy of the official OS file, so you build the modded OS yourself, usually from OS 1.41.",
      "Want to test a mod before it goes onto your Syntakt? [analog-emu](/elektron/analog-rytm/analog-emu) boots your own OS file on an emulated Syntakt.",
    ],
    faq: [
      {
        q: "Why do I need my own Syntakt OS file?",
        a: "Elektron's operating system may not be passed around, so the mods only contain patches and tools. You download the official OS from Elektron and the mod's tool turns it into the modded one, often in the browser, as [SyntaktPerformanceMods](/elektron/syntakt/syntaktperformancemods) and [Synfact](/elektron/syntakt/synfact) do.",
      },
      {
        q: "Which OS version do the mods need?",
        a: "Most are made for OS 1.41, some for 1.40A. Each mod's page says which version it patches; use exactly that one.",
      },
      {
        q: "How do I go back to the official OS?",
        a: "Install the official OS file from Elektron again, the same way as an official update. Back up your projects and sounds before you install any mod.",
      },
      {
        q: "Are these mods official?",
        a: "No. They are made by Syntakt owners and are not supported by Elektron. Most are marked experimental; read the notes on each page.",
      },
    ],
  },

  "elektron/digitone": {
    intro: [
      "Custom firmware for the Elektron Digitone adds effects and features to Elektron's own OS: master effects such as ring mod, EQ, lo-fi and a wavefolder in [Tone+FX](/elektron/digitone/tone-plusfx), effects for the inputs in [DigiCosm](/elektron/digitone/digicosm) and [DigiChroma](/elektron/digitone/digichroma), and M8-style pitch tables in [digitables](/elektron/digitone/digitables).",
      "Most of them are for the first Digitone; the Digitone II has mods of its own, and the [Digitakt guide](/guides/digitakt-custom-firmware) covers the family's best-known ones.",
    ],
    faq: [
      {
        q: "Do Digitone mods work on the Digitone II?",
        a: "No. The two have different hardware, and a mod is made for one of them. Mods for the Digitone II, such as [digiglide](/elektron/digitone/digiglide) and [digirust](/elektron/digitone/digirust), say so on their pages.",
      },
      {
        q: "Can a Digitone run Digitakt firmware?",
        a: "[taktone](/elektron/digitone/taktone) is a set of patchers and developer tools for running Digitakt 1 firmware on Digitone 1 hardware. It is a developer project; read its notes before you try it.",
      },
      {
        q: "Are these mods official, and can I go back?",
        a: "They are made by owners and are not supported by Elektron. Back up your projects first; the official OS from Elektron can be installed again like any update.",
      },
    ],
  },

  "polyend/play": {
    intro: [
      "The Polyend Play has open source firmware of its own: [freeplay](/polyend/play/freeplay) reworks the whole interface and adds a proper slicer and four assignable LFOs, [play-envyu](/polyend/play/play-envyu) adds USB audio and recording, MIDI effects, an arpeggiator and Note In Scale, and [moth](/polyend/play/moth) turns the Play into a 16-track polyphonic synth composer.",
    ],
    faq: [
      {
        q: "Does freeplay run on the Play+?",
        a: "Yes, [freeplay](/polyend/play/freeplay) is made for the Polyend Play and Play+.",
      },
      {
        q: "Is it official firmware?",
        a: "No. These are community projects, not supported by Polyend. Back up your SD card and projects before you install, and follow the install steps on each project's page.",
      },
      {
        q: "Can I write my own firmware for the Play?",
        a: "[moth-sdk](/polyend/play/moth-sdk) is a board support package with a simulator and flashing tools for the Play, made for moth.",
      },
    ],
  },
};
