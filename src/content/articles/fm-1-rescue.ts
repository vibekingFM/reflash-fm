import type { Article } from "@/lib/articles";

// Facts from the projects' own READMEs (m-bootloader 3.x, M-Flasher, flipper-fm1-recovery), 2026-12-12.
export const fm1Rescue: Article = {
  slug: "fm-1-backup-bootloader-rescue",
  kind: "guide",
  title: "Back up, recover and unbrick the M-VAVE FM-1",
  seoTitle: "FM-1 bootloader, backup and unbrick: rescue an M-VAVE FM-1",
  summary:
    "Before you try custom firmware, make a backup and install m-bootloader. If an FM-1 no longer starts, here is what to do, from the recovery menu to a full restore over USB.",
  date: "2026-12-12",
  cover: "m-vave/fm-1/m-bootloader",
  body: [
    {
      type: "p",
      text: "Custom firmware on the FM-1 rarely goes wrong, but an install that stops halfway, a firmware that does not start or a bad update can leave a unit dark. All of that can be undone without opening the FM-1, as long as you prepared two things first: a backup of its whole flash, and a bootloader that gives you a way back in. This guide is for the FM-1; most of it works the same on the SMK-37 Pro and Elite.",
    },
    { type: "h", text: "Before your first custom firmware" },
    {
      type: "p",
      text: "[M-Flasher](https://github.com/jvitkauskas/m-flasher) is a free desktop app for Windows, macOS and Linux that backs up and restores the whole flash, installs M-VAVE's .fwsc packages and installs m-bootloader. It talks to the chip's own USB download mode, so it still works when the firmware is broken, and it saves a backup before it writes anything. With M-VAVE's firmware running, its Download mode button switches the FM-1 over by itself. Start with a backup and keep the file somewhere safe.",
    },
    {
      type: "firmware",
      id: "m-vave/fm-1/m-bootloader",
      text: "An open replacement for the bootloader M-VAVE ships. It checks every firmware before starting it, and it adds keys for the moments when nothing else answers: hold REC while switching on for download mode (for M-Flasher), hold PLAY for the recovery menu. Install it with M-Flasher. One thing to know: an official M-VAVE update puts the stock bootloader back, so install m-bootloader again after one.",
    },
    { type: "h", text: "When a firmware does not start" },
    {
      type: "p",
      text: "With m-bootloader, a damaged firmware does not start: the FM-1 opens the recovery menu by itself, in MIDI mode, and shows why (for example APP BAD CRC after an interrupted install). In MIDI mode you can simply install a firmware again from its browser installer, from a computer and even from a phone, with no firmware running. Any install button on this site works, including Back to the official firmware on the [FM-1 page](/m-vave/fm-1). Keep the installer's tab in front while it runs.",
    },
    {
      type: "p",
      text: "Without m-bootloader, hold OCT- and OCT+ for five seconds while Felucca, SLOOP or Snoop37 is running to reach download mode, or use the Download mode button in M-Flasher while M-VAVE's firmware runs. Then M-Flasher can restore your backup or install a firmware package.",
    },
    { type: "h", text: "When nothing answers any more" },
    {
      type: "firmware",
      id: "m-vave/fm-1/flipper-fm1-recovery",
      text: "If the FM-1 reaches neither its firmware nor a bootloader, the chip itself still has a recovery mode in its ROM. This tool uses a Flipper Zero to put the FM-1 into it, with no wiring and no extra board, and then backs up and restores the flash from a Windows PC. That is where your backup from the first step brings the unit back exactly as it was.",
    },
    { type: "h", text: "For the curious" },
    {
      type: "firmware",
      id: "m-vave/fm-1/fm1-bootloader",
      text: "A readable C version of the stock bootloader, rebuilt from a byte-identical reconstruction. Nothing to install for players, but the place to read how the FM-1 starts.",
    },
    {
      type: "p",
      text: "Ready to try something? Our guide picks [the best FM-1 firmware to start with](/guides/which-fm-1-firmware-to-start-with), and many can be [played in your browser](/play) before anything is written to your FM-1.",
    },
  ],
  sources: [
    { label: "m-bootloader on GitHub", url: "https://github.com/jvitkauskas/m-bootloader" },
    { label: "M-Flasher on GitHub", url: "https://github.com/jvitkauskas/m-flasher" },
    { label: "flipper-fm1-recovery on GitHub", url: "https://github.com/merthsoft/flipper-fm1-recovery" },
  ],
};
