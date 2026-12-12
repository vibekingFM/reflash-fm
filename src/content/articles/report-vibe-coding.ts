import type { Article } from "@/lib/articles";

export const reportVibeCoding: Article = {
  slug: "vibe-coding-synth-firmware",
  kind: "report",
  title: "Vibe-coded firmware: how AI turned synth owners into firmware makers, and what comes next",
  seoTitle: "Vibe-coded synth firmware: how AI made owners into makers",
  summary:
    "In a few months, musicians with AI coding agents have written hundreds of firmwares for synths, samplers and grooveboxes, and manufacturers have started to open their instruments in response. What happened, what it means, and what hardware is coming.",
  date: "2026-12-07",
  cover: "m-vave/fm-1/loom-8",
  body: [
    {
      type: "p",
      text: "For forty years, a hardware synthesizer did what its maker built it to do. You could program sounds and patterns, and once in a while an official update added a feature. Changing what the instrument fundamentally was required a soldering iron, a lot of knowledge, or a new instrument. In the second half of 2026 that changed, faster than anyone in the industry expected. The reason has a slightly silly name: vibe coding.",
    },
    { type: "h", text: "What vibe coding means here" },
    {
      type: "p",
      text: "Vibe coding describes a way of making software in which you mainly describe what you want, and an AI coding agent writes, builds and fixes the code. You test the result, say what is wrong, and repeat. The term was coined in early 2025 and was meant half as a joke. For music hardware, it means that a musician with an idea, say a drum machine with eight sounds on the white keys, or a chord instrument after an old Omnichord, can now get a working firmware without being a firmware developer. Our [build page](/build) shows how such a request can look.",
    },
    {
      type: "p",
      text: "That does not mean anyone can build anything. Firmware runs on small chips with tight memory and hard real-time limits for audio, and a mistake can stop a device from starting. What made the difference in 2026 was not the AI alone, but the things around it: published reverse engineering, open base projects that an agent can read and extend, emulators that run a firmware on a computer before it touches the device, and web installers with a way back.",
    },
    { type: "h", text: "The numbers" },
    {
      type: "p",
      text: "Our own catalog shows the speed. Counting the projects it lists by the day their repository was created, 15 started in July 2026, 26 in August, 74 in September, 390 in October and 94 in November. Most of the October wave was written for one device, the M-VAVE FM-1, after open bases for it appeared at the start of the month. We tell that story in detail in [How a pocket FM synth started the vibe-coding wave](/guides/fm-1-story).",
    },
    { type: "h", text: "Device by device" },
    {
      type: "p",
      text: "The FM-1 came first and is still the largest scene, with its keyboard sibling, the SMK-37, close behind thanks to a porting guide by GenkiGenki. On the Ableton Move, Charles Vestal's Schwung framework had been running custom instruments next to the stock software since 2025, long before the wave, and it found a much larger audience in 2026. On the Elektron Digitakt, a tool called elekloader builds custom operating systems from the owner's own official file, and since September new sound machines, filters and effects have appeared for it; our [Digitakt guide](/guides/digitakt-custom-firmware) lists them. The Polyend Tracker has OpenTracker and even Doom. And since late October, the Akai MPC Sample has had its own fast-growing scene, covered in our report on [the MPC Sample](/guides/mpc-sample-custom-firmware).",
    },
    {
      type: "firmware",
      id: "ableton/move/schwung",
      text: "The quiet forerunner: a framework that runs custom synths, effects and tools next to the Move's own software, started in 2025. It shows a model many newer projects follow, adding to the instrument instead of replacing it.",
    },
    {
      type: "firmware",
      id: "m-vave/fm-1/fm1-dock",
      text: "Where the FM-1 scene is heading: install a host once, then swap synths as modules without flashing again. The same idea appears on the Digitakt II with digikit and on the MPC Sample with boot menus that hold several systems on one card.",
    },
    { type: "h", text: "How manufacturers responded" },
    {
      type: "p",
      text: "The responses so far fall into three groups. The first opened up. M-VAVE launched FM-1 Open on 17 October 2026, with the source of its application, an SDK and a browser workbench, while keeping its sound engine closed. Erica Synths published the firmware of its LXR-02 drum machine as open source on 23 October. Behringer published the software of KICK, a planned standalone production device, on GitHub before the product reached shops, and invited developers to build on it. Akai previewed SampleKey, a keyboard sibling of the MPC Sample, with community-made apps, opened its larger MPC and Force devices to custom plug-ins built with an SDK, and on 24 November gave the MPC Sample developer tools with firmware 1.4.",
    },
    {
      type: "p",
      text: "The second group drew a line. Elektron said on 16 September 2026 that its Elektronauts forum is not the place to share firmware modifications, citing the risk that untested firmware could damage devices and that posts on its own forum could look like an endorsement. General discussion remains allowed. Within weeks, owners set up an independent forum for Elektron mods. The third group, most of the industry, has said nothing yet.",
    },
    { type: "h", text: "The problems nobody should ignore" },
    {
      type: "p",
      text: "Speed has a cost. Many vibe-coded firmwares are unfinished: pitch bend that was never wired up, USB that misbehaves, audio that glitches under load. Some projects are near copies of each other with a new name. A failed update can leave a device unable to start, and not every device has an easy way back. On some platforms, developer access means full control of the system, so a script from a stranger can do real damage. And credit matters: most of this work stands on open code by others, from Émilie Gillet's Mutable Instruments modules to Dexed and Felucca, and licences such as the GPL require that the source stays open and the makers stay named. A directory like this one exists partly to keep that visible.",
    },
    {
      type: "p",
      text: "There is also a fair question about value. Skeptics ask what problem vibe coding solves for musicians who already have more instruments than time. The best answer we have seen is in the firmware itself: an accessibility tool that reads the FM-1's screen aloud, a keyboard course for beginners, a toy for toddlers that grows into a real synthesizer, a drone instrument nobody would have built commercially. The long tail of instruments that are too small for a company and too odd for a product is now open.",
    },
    {
      type: "firmware",
      id: "m-vave/fm-1/fm-1-screen-reader",
      text: "An example of what a commercial roadmap rarely makes room for: a web page that speaks the FM-1's screen or passes it to VoiceOver, NVDA, JAWS or TalkBack, so blind and partially sighted musicians can use the firmwares that support it.",
    },
    { type: "h", text: "What hardware is coming" },
    {
      type: "p",
      text: "Some of it has been announced. M-VAVE has said a successor called FM-2 is on the way; details and a date are not confirmed. Akai has teased SampleKey with an open approach to its software but has not formally launched it. Behringer's KICK is still in development, with its code already public. None of these should be treated as final until they ship.",
    },
    {
      type: "p",
      text: "Beyond that, here is what we expect, clearly as our view and not as news. More instruments will ship with a developer mode, an SDK and an emulator from day one, because the FM-1 showed that an active community sells hardware. Firmware will become modular: instead of replacing everything, you will install a host and add instruments, effects and tools as modules, as fm1-dock, digikit and the MPC Sample boot menus already do. Safe recovery, a way back to the factory firmware that cannot be broken, will become a basic feature, because manufacturers will not want support calls about bricked units. Some makers will keep their sound engines closed while opening everything around them, as M-VAVE did. And the hard part will move from writing firmware to finding the good ones, which is why ratings, emulators that let you play before you install, and honest editorial picks will matter more, not less.",
    },
    {
      type: "p",
      text: "The bigger picture reaches past music. If a pocket synth can get hundreds of new firmwares in a few months, so can other devices with a screen, a chip and a USB port. Music gear happens to be where it started, because musicians always wanted their instruments to do one more thing.",
    },
    {
      type: "p",
      text: "Want to take part? Our [build page](/build) has prompts to copy, open bases to start from and a short guide to porting firmware to new devices. And when your firmware is ready, [submit it](/submit).",
    },
  ],
  sources: [
    { label: "Hackaday: The FM-1, open source hacked open, vibe coding and farting synthesizers (17 November 2026)", url: "https://hackaday.com/2026/11/17/the-fm-1-open-source-hacked-open-vibe-coding-and-farting-synthesizers/" },
    { label: "Synthtopia: Will open firmware become the next big trend in electronic music gear? (28 October 2026)", url: "https://www.synthtopia.com/content/2026/10/28/will-open-firmware-become-the-next-big-trend-in-electronic-music-gear/" },
    { label: "Synth Anatomy: M-VAVE FM-1 Open, the green light for custom firmware (17 October 2026)", url: "https://synthanatomy.com/2026/10/m-vave-fm-1-open-the-green-light-for-custom-firmware-and-community-hacks.html" },
    { label: "Synth Anatomy: M-VAVE FM-2 is coming later this year", url: "https://synthanatomy.com/2026/10/m-vave-fm-2-is-coming-later-this-year.html" },
    { label: "Synthtopia: Elektron bans discussion of firmware mods from its forum (23 September 2026)", url: "https://www.synthtopia.com/content/2026/09/23/elektron-bans-discussion-of-firmware-mods-from-its-forum-elektronauts/" },
    { label: "Synthtopia: New forum, Elektronmods, for unofficial Elektron firmware mods (3 October 2026)", url: "https://www.synthtopia.com/content/2026/10/03/new-forum-elektronmods-for-unofficial-elektron-firmware-mods/" },
    { label: "MusicRadar: You can now vibe code plugins for your MPC with the help of Akai's official SDK", url: "https://www.musicradar.com/music-tech/you-can-now-vibe-code-plugins-for-your-mpc-with-the-help-of-akais-official-sdk" },
    { label: "Akai Professional: MPC Sample 1.4 Dev Enhancements (Beta), frequently asked questions", url: "https://support.akaipro.com/en/support/solutions/articles/69000885361-mpc-sample-1-4-dev-enhancements-beta-frequently-asked-questions" },
    { label: "Wikipedia: Vibe coding", url: "https://en.wikipedia.org/wiki/Vibe_coding" },
  ],
};
