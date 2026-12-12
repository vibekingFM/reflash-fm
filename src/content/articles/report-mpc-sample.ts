import type { Article } from "@/lib/articles";

export const reportMpcSample: Article = {
  slug: "mpc-sample-custom-firmware",
  kind: "report",
  title: "The MPC Sample opens up: the first custom firmware for Akai's portable sampler",
  seoTitle: "Akai MPC Sample custom firmware: SampQOL, Melodee and more",
  summary:
    "Seven months after its launch, Akai's battery-powered MPC Sample has become the newest playground for custom firmware. How the first mods appeared in October, what Akai opened with firmware 1.4 on 24 November 2026, and which projects are worth a look.",
  date: "2026-12-07",
  cover: "akai/mpc-sample/melodee-for-the-mpc-sample",
  body: [
    {
      type: "p",
      text: "Akai announced the MPC Sample on 24 March 2026: a battery-powered sampler with 16 pressure-sensitive pads, a small screen and a design that nods to the MPC60 and MPC3000, priced at 399 dollars or euros. For seven months it was what it said on the box, a compact sampler with the features Akai gave it. Then, in the last week of October, the first community projects appeared on GitHub. Six weeks later there are more than a dozen, from small quality-of-life patches to complete replacement operating systems, and Akai itself has opened a door for developers.",
    },
    { type: "h", text: "How it started: mods from the memory card" },
    {
      type: "p",
      text: "The first public project we know of is mpc-sample-lab, published on 23 October 2026: research notes on how the MPC Sample talks to its pads and buttons, its audio and its display, plus an experimental sample mode that runs from memory. Three days later came SampQOL OS, and with it the pattern that most MPC Sample mods still follow. Nothing is flashed. The mod lives on the microSD card and starts from there, while the firmware inside the MPC Sample stays exactly as Akai shipped it. Take the card out, and you have a stock MPC Sample again.",
    },
    {
      type: "p",
      text: "That made the MPC Sample unusually friendly to experiments. On the FM-1 or a Digitakt, a custom firmware replaces or patches the operating system, and a failed update can leave the device unable to start. On the MPC Sample, the worst a card-based mod could do on firmware 1.3 was crash the app or damage a project, which is bad enough, but not a bricked device. All early mods were built for firmware 1.3.0.12, the version that was current in October.",
    },
    { type: "h", text: "What Akai opened, and when" },
    {
      type: "p",
      text: "Akai reacted in two steps. At the end of October it previewed SampleKey, a keyboard sibling of the MPC Sample, and showed community-made apps running on it and on the MPC Sample: synths and chord tools that turn the hardware into other instruments. Its parent company inMusic said its approach would include community access to the hardware, open-sourcing some of its software and a software development kit. SampleKey has been teased, not formally released, and the exact scope of the opening was left open.",
    },
    {
      type: "p",
      text: "The concrete step followed on 24 November 2026 with MPC Sample firmware 1.4, a free update. Hidden in the MIDI Config menu (SHIFT and pad 8) is a new entry, Dev Enhancements (Beta). After a warning on screen it offers four switches. Custom Plug-In Support lets the MPC Sample load effects built with Akai's MPC Plugin Builder SDK, published in beta on inMusic's GitHub; they appear at the end of the Knob FX list. Developer Mode starts an SSH server, so a computer can reach the device over a USB network connection, and it can offer to run a script from an attached drive. Screenshots saves the display as an image with STOP and ERASE. Remote Screen shows the display on a computer, with its audio if you like.",
    },
    {
      type: "p",
      text: "So the short answer to the question when Akai opened the MPC Sample is 24 November 2026, with firmware 1.4. The longer answer is that the community was already running its own software from the card a month earlier, and Akai turned that into an official, if unsupported, path. Akai is clear about the limits: only effects are loadable through the official plug-in route, ordinary desktop VST2 plug-ins do not work, custom plug-ins are not tested or supported by inMusic, its support team will not help with any of it, and developer access can change or delete system and project data. Firmware 1.4 also brought ordinary improvements for everyone, among them a Resample Pad that bakes a pad and its effect into a new sample, scales for 16 Levels and a usage monitor.",
    },
    {
      type: "p",
      text: "For mod makers, 1.4 changed the rules a little. Card-based mods now need Developer Mode switched on and a confirmation before they start, and some projects ship separate builds for 1.3 and 1.4. Always check which firmware a mod was made for.",
    },
    { type: "h", text: "The first firmwares worth knowing" },
    {
      type: "firmware",
      id: "akai/mpc-sample/sampqol-os",
      text: "The project that set the pattern, and still the most starred one here. It extends Akai's own app with features from bigger MPCs: up to 16 drum tracks, a step editor, recorded mutes and automation, inserts on pads and tracks, sidechain, 16 USB outputs, stem export, 128-slice chopping and 16 Levels with scales, chords and arpeggios. It is a beta, and a failed project load can delete samples, so back up.",
    },
    {
      type: "firmware",
      id: "akai/mpc-sample/melodee-for-the-mpc-sample",
      text: "The biggest step away from the stock app: a 16-track groovebox that starts from the card in its place. Every pad is a track, from drum kits and sampled instruments to MIDI tracks and audio tracks, and it hosts plug-in instruments next to three synths of its own. Patterns with parameter locks, a song arrangement that exports to an MPC or Ableton Live project, a looper and 41 effects. Its maker, keremimo, also wrote Melodee for the FM-1.",
    },
    {
      type: "firmware",
      id: "akai/mpc-sample/mpc-sample-rhythmer-os",
      text: "Built on Melodee, and a sign of how fast a scene forms: a groovebox with wavetable and physical-modelling synths, a kit that mixes sixteen sounds from different drum engines, an acid engine with a bassline generator and a break slicer. An early beta that has not yet been confirmed on a device.",
    },
    {
      type: "firmware",
      id: "akai/mpc-sample/gridzilla",
      text: "Turns the MPC Sample into a place to finish a whole track: chords from one pad, a piano roll, an arranger and a mixer with inserts and automation. It comes as a ready install package without source code, with separate builds for firmware 1.3 and 1.4.",
    },
    {
      type: "firmware",
      id: "akai/mpc-sample/henryskillz-mpc-sample-mod-kit",
      text: "Nine insert effects, from a saturator and channel strips to the compressors Pump and Crush, plus meters and a mixing-desk view of the sequencer. Built on top of SampQOL OS, which shows that the mods have started to build on each other.",
    },
    {
      type: "firmware",
      id: "akai/mpc-sample/minimod",
      text: "The small and careful option: a few additions to Akai's app, such as automatic trimming, spectral chopping, a live looper and MIDI keyboard playback in 16 Levels, without replacing anything.",
    },
    {
      type: "firmware",
      id: "akai/mpc-sample/mpc-plaits",
      text: "The Mutable Instruments Plaits oscillator as an instrument plug-in, with all 24 models, for Akai's standalone MPCs and for Melodee on the MPC Sample. Note that the official 1.4 route takes effects only, so instruments like this one run inside Melodee or on modded units.",
    },
    { type: "h", text: "The tools around them" },
    {
      type: "p",
      text: "A sign that a platform is maturing: people build tools for the people who build mods. Within weeks the MPC Sample got boot menus, an SDK and even an emulator.",
    },
    {
      type: "firmware",
      id: "akai/mpc-sample/sampleboot",
      text: "A boot selector: keep Akai's app and any number of custom systems on one card and pick one with the encoder at power-on. If a system does not start within 60 seconds, the stock app starts instead. MP Selector by Phil Woolley does a similar job with a cover-flow menu.",
    },
    {
      type: "firmware",
      id: "akai/mpc-sample/mpc-sample-sdk",
      text: "A community SDK in Rust for writing mods against firmware 1.3, independent of Akai's own plug-in SDK.",
    },
    {
      type: "firmware",
      id: "akai/mpc-sample/virtual-mpc-sample",
      text: "Akai's own firmware running in an emulator in the browser, so you can test without the device. No firmware is included; you bring your own.",
    },
    { type: "h", text: "Before you try one" },
    {
      type: "p",
      text: "Copy your card and your projects to a computer first. Check which firmware the mod expects, 1.3.0.12 or 1.4, and install that version. Read the mod's own notes: several of these projects are early betas, some have not been confirmed on a real device, and at least one ships without source code. With Developer Mode on, a script from the card runs with full access to the system, so only use files from makers you trust. Nothing here is supported by Akai.",
    },
    { type: "h", text: "What comes next" },
    {
      type: "p",
      text: "The MPC Sample is the first instrument from a large, established maker where community firmware and an official developer path grew up side by side within weeks. If SampleKey arrives with the open approach Akai has previewed, there will be a second device on the same platform, and the mods written now may run on both. We keep every MPC Sample project in the [MPC Sample list](/akai/mpc-sample), and you can read about the wider movement in our report on [vibe-coded firmware](/guides/vibe-coding-synth-firmware).",
    },
  ],
  sources: [
    { label: "Akai Professional: MPC Sample 1.4 Dev Enhancements (Beta), frequently asked questions", url: "https://support.akaipro.com/en/support/solutions/articles/69000885361-mpc-sample-1-4-dev-enhancements-beta-frequently-asked-questions" },
    { label: "The FADER: Akai's MPC Sample firmware 1.4 opens the sampler to community-built effects (24 November 2026)", url: "https://www.thefader.com/2026/11/24/akais-mpc-sample-firmware-14-opens-the-sampler-to-community-built-effects" },
    { label: "inMusic press release: MPC Sample", url: "https://www.inmusicbrands.com/press/mpc-sample/" },
    { label: "Synthtopia: Will open firmware become the next big trend in electronic music gear? (28 October 2026)", url: "https://www.synthtopia.com/content/2026/10/28/will-open-firmware-become-the-next-big-trend-in-electronic-music-gear/" },
    { label: "Synth Anatomy: Akai SampleKey, the keyboard sampler sibling of the MPC Sample", url: "https://synthanatomy.com/2026/10/akai-samplekey-the-keyboard-sampler-sibling-of-the-mpc-sample-with-open-firmware.html" },
    { label: "The projects' own GitHub repositories, linked from each card above", url: "https://synthcoders.com/akai/mpc-sample" },
  ],
};
