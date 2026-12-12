import type { Article } from "@/lib/articles";

export const reportFm1Story: Article = {
  slug: "fm-1-story",
  kind: "report",
  title: "How a pocket FM synth started the vibe-coding wave: the story of the FM-1",
  seoTitle: "The M-VAVE FM-1 story: the pocket synth behind vibe-coded firmware",
  summary:
    "In summer 2026 the M-VAVE FM-1 was an inexpensive DX7-style toy. By December more than 300 projects had been written for it, its maker had opened its firmware, and synth companies were rethinking how open their instruments should be. A timeline.",
  date: "2026-12-07",
  cover: "m-vave/fm-1/sloop",
  body: [
    {
      type: "p",
      text: "Few music devices have changed as much after their release as the M-VAVE FM-1. It came out at the start of summer 2026: a small, battery-powered FM synthesizer with a 240 by 240 pixel colour screen, 27 keys, four knobs and a speaker, sold for well under a hundred dollars. Reviews were friendly and brief. It sounded like a DX7, it was fun, and that seemed to be all.",
    },
    {
      type: "p",
      text: "Six months later the FM-1 is a platform. This directory lists more than 340 FM-1 projects: grooveboxes, polysynths, a chord harp, a grand piano, Doom, a Game Boy player, toys for toddlers and a machine that plays fart sounds. Most of them were written with the help of AI coding agents by people who had never written firmware before. This is how that happened.",
    },
    { type: "h", text: "July: someone opens the box" },
    {
      type: "p",
      text: "The FM-1 runs on a JieLi chip, a family of inexpensive Chinese microcontrollers that hobbyists had poked at for years; tools for reading and analysing JieLi chips by kagaimiq date back to 2022. On 19 July 2026, a developer called AL-255 published FM-1-RE, a thorough reverse engineering of the FM-1, together with a script that sends firmware updates to it. It mapped the stock firmware's architecture and memory, recorded how updates travel to the device and examined how it can be recovered. It also confirmed what many had suspected: the FM-1's sound engine carries traces of the music synthesizer for Android, the open-source code that Dexed, the well-known DX7 emulation, grew from.",
    },
    {
      type: "p",
      text: "Hackaday later pointed out the decisive detail: the reverse engineering itself was very likely written and documented with the help of AI, and because it was public, everyone who came after could point their own AI tools at it. A week later the first community list of FM-1 projects appeared on GitHub.",
    },
    {
      type: "firmware",
      id: "m-vave/fm-1/fm-1-re",
      text: "The reverse engineering that started it all: the stock firmware's architecture, memory map and update protocol, with tools to study them. Almost every later project builds, directly or indirectly, on what it documented.",
    },
    { type: "h", text: "September: the first new firmware" },
    {
      type: "p",
      text: "About two months after the reverse engineering, a developer working as Baud Girl showed one of the first complete reworks of the FM-1 firmware: some virtual-analog sound next to the FM tones, wrapped in a far nicer interface than the original. It stayed closed source, but it proved the point. The FM-1 could run something its maker never planned for, and it could look good doing it.",
    },
    { type: "h", text: "October: Felucca, SLOOP and the flood" },
    {
      type: "p",
      text: "On 2 October 2026 Leo Kuroshita of Hügelton Instruments published Felucca: open source, with a sequencer, several instruments, drums and effects, a web installer that worked in Chrome or Edge and could put the original firmware back, and a hardware layer others could build on. Two days later isod89 published SLOOP, built on Felucca, which turned the FM-1 into a live groovebox and became the most starred FM-1 project in this directory.",
    },
    {
      type: "firmware",
      id: "m-vave/fm-1/felucca",
      text: "The open base most FM-1 firmware still descends from. Its maker has since moved on to a successor called Fune, but Felucca's hardware layer and engines live on in hundreds of forks.",
    },
    {
      type: "firmware",
      id: "m-vave/fm-1/sloop",
      text: "The firmware that made people buy an FM-1: three synth tracks and a drum track with twelve engines, played by hand. It became a base in turn, for ports to the SMK-37 keyboard and for projects as different as a space game and a DX7 groovebox.",
    },
    {
      type: "p",
      text: "What followed is visible in the numbers. Of the FM-1 projects in our catalog with a known start date, 3 were created in July, 9 in September and 270 in October alone. People forked Felucca and SLOOP, described to an AI coding agent what they wanted, tested the result in an emulator or on their device, and published it. Some projects took an evening. A few, like Skiff, LOOM-8 or OberVave, grew into large instruments over weeks of steady work.",
    },
    { type: "h", text: "17 October: the maker joins in" },
    {
      type: "p",
      text: "M-VAVE could have fought this. Instead, on 17 October 2026, it launched FM-1 Open: the source code of its own application under GPLv3 with an exception for its SDK, a software development kit, and a browser workbench in English and Chinese for exploring instruments, editing projects, managing samples and flashing firmware. It even released a second official firmware of its own, with the kind of engines the community firmwares had made popular. One part stayed closed: the sound engine itself ships as a binary library. Observers noted that M-VAVE did not say where some of its new engines came from, which sat oddly with a project built on openness.",
    },
    {
      type: "p",
      text: "Still, the effect was large. With an official blessing, musicians who had never flashed anything began replacing the software on their device. Community tools made it safer: m-bootloader adds a recovery menu you reach by holding PLAY at power-on, many web installers back up the device before they write, and browser emulators let you play a firmware before it touches your FM-1.",
    },
    {
      type: "firmware",
      id: "m-vave/fm-1/m-bootloader",
      text: "A safety net that more or less every FM-1 owner should install before experimenting: a recovery menu at power-on, so a failed update does not mean a dead device.",
    },
    { type: "h", text: "Why the FM-1, of all devices?" },
    {
      type: "p",
      text: "Several things came together. The FM-1 is cheap, so a mistake costs little and many people own one. It has a real screen, which makes every firmware look different and makes screenshots shareable. It updates over USB from a browser, so installing needs no tools. Its chip is simple enough for an AI agent to work with once the reverse engineering and the open bases existed. And it was new and fashionable at exactly the moment when AI coding agents became good enough for people without programming experience. Hackaday called it the perfect storm of inexpensive hardware, vibe-coded software and easy tooling. The popularity had a price: Hackaday reported in November that the FM-1 had become about half as expensive again within a month.",
    },
    { type: "h", text: "November: beyond the FM-1" },
    {
      type: "p",
      text: "The FM-1's sibling, the SMK-37 MIDI keyboard, runs on the same chip, and in October GenkiGenki began porting FM-1 firmware to it, with a guide that lets anyone do the same. By December the SMK-37 had its own catalog of firmware. More importantly, the FM-1 had shown other manufacturers and other communities what was possible. Within weeks there were mods for the Elektron Digitakt, the Polyend Tracker and the Akai MPC Sample, and manufacturers from Erica Synths to Akai announced open firmware or developer kits. Our report on [vibe-coded firmware](/guides/vibe-coding-synth-firmware) follows that wider story.",
    },
    {
      type: "firmware",
      id: "m-vave/fm-1/fart-machine-one",
      text: "Yes, this exists, and it belongs in the story: ten recorded fart sounds, reverb and a loop recorder. It stands for the other side of the boom, firmware made because it was possible and fun, and it is part of why the FM-1 scene never took itself too seriously.",
    },
    { type: "h", text: "The wild west, honestly" },
    {
      type: "p",
      text: "Not everything that came out of this is good. Many FM-1 firmwares are unfinished, some have audio glitches, broken USB or features that were never quite done, and some are near copies of each other. Reviewers on video platforms have called the FM-1 everything from a game changer to robot slop. Both are exaggerations. Nothing the FM-1 does is new in itself: open synth code, from Mutable Instruments' modules to Korg's programmable oscillators, existed long before. What is new is the speed, the number of people taking part, and that a manufacturer answered being hacked by opening the door wider.",
    },
    {
      type: "p",
      text: "For anyone starting today, the best advice is to pick from the finished, well-documented projects, try them in the browser first, and back up before installing. Our guide [Which FM-1 firmware should you start with?](/guides/which-fm-1-firmware-to-start-with) does exactly that, and the [full FM-1 list](/m-vave/fm-1) holds everything else.",
    },
  ],
  sources: [
    { label: "Hackaday: The FM-1, open source hacked open, vibe coding and farting synthesizers (17 November 2026)", url: "https://hackaday.com/2026/11/17/the-fm-1-open-source-hacked-open-vibe-coding-and-farting-synthesizers/" },
    { label: "Synth Anatomy: M-VAVE FM-1 Open, the green light for custom firmware and community hacks (17 October 2026)", url: "https://synthanatomy.com/2026/10/m-vave-fm-1-open-the-green-light-for-custom-firmware-and-community-hacks.html" },
    { label: "Synthtopia: M-VAVE officially opens FM-1 firmware to developers with new workbench and SDK", url: "https://synthtopia.com/content/2026/10/20/m-vave-officially-opens-fm-1-firmware-to-developers-with-new-workbench-sdk" },
    { label: "AL-255: FM-1-RE on GitHub", url: "https://github.com/AL-255/FM-1-RE" },
    { label: "Hügelton Instruments: Felucca on GitHub", url: "https://github.com/hugelton/Felucca" },
    { label: "Project start dates: the GitHub repositories in the synthcoders catalog", url: "https://synthcoders.com/m-vave/fm-1" },
  ],
};
