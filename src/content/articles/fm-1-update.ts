import type { Article } from "@/lib/articles";

export const fm1Update: Article = {
  slug: "update-m-vave-fm-1-official-firmware",
  kind: "guide",
  title: "How to update the M-VAVE FM-1, or go back to its official firmware",
  seoTitle: "M-VAVE FM-1 firmware update: M-UPGRADE, browser, way back",
  summary:
    "Three ways to put M-VAVE's own firmware on an FM-1: from a browser in one click, with M-VAVE's browser tool, or with the M-UPGRADE app. Which one to use, and what to know first.",
  date: "2026-12-12",
  cover: "m-vave/fm-1/fm1-workbench",
  body: [
    {
      type: "p",
      text: "M-VAVE keeps improving the FM-1's own firmware: version 15 arrived in July 2026, and 016 is the current one. The same steps that update a stock FM-1 also bring one back from custom firmware, so this is the guide for both. Installing the official firmware replaces whatever firmware is on the FM-1 now; sounds and patterns of a custom firmware may not survive, so save what you want to keep first.",
    },
    { type: "h", text: "The quickest way: from this site" },
    {
      type: "p",
      text: "On the [FM-1 page](/m-vave/fm-1), Back to the official firmware installs M-VAVE's firmware 016 from Chrome or Edge over USB. It is the file M-VAVE publishes, checked against its known checksum before anything is written. Nothing to download or install on your computer.",
    },
    { type: "h", text: "M-VAVE's own browser tool" },
    {
      type: "firmware",
      id: "m-vave/fm-1/fm1-workbench",
      text: "M-VAVE's official editor and flasher in the browser, over USB MIDI, with a simulator of the FM-1 and a way back to the stock firmware. Synth Anatomy reported that some units identify themselves as miniFM rather than FM-1 and are then not recognised by other flashing tools; M-VAVE's tool can force the update on them.",
    },
    { type: "h", text: "The M-UPGRADE app" },
    {
      type: "firmware",
      id: "m-vave/fm-1/how-to-update-the-firmware",
      text: "M-UPGRADE is M-VAVE's own updater for the computer, and the route M-VAVE's earlier updates came with. This walkthrough shows the process step by step. If you use m-bootloader: an official update puts the stock bootloader back, so install m-bootloader again afterwards with M-Flasher.",
    },
    { type: "h", text: "If the update does not go through" },
    {
      type: "p",
      text: "An update that stops halfway can almost always be repeated. If the FM-1 no longer starts, our [backup and rescue guide](/guides/fm-1-backup-bootloader-rescue) goes from the recovery menu to a full restore over USB.",
    },
  ],
  sources: [
    { label: "M-VAVE FM-1 product page", url: "https://www.m-vave.com/product?id=fm-1" },
    { label: "Synth Anatomy: M-VAVE FM-1 Open", url: "https://synthanatomy.com/2026/10/m-vave-fm-1-open-the-green-light-for-custom-firmware-and-community-hacks.html" },
    { label: "Matrixsynth: FM-1 V15 firmware update", url: "https://www.matrixsynth.com/2026/07/m-vave-fm-1-v15-firmware-update-new.html" },
  ],
};
