/**
 * The start page's cover story, chosen by hand. Without one (or after `until`), the cover is picked
 * automatically from the week's updates. Shown on "All devices" and on the firmware's own device.
 */
export type Feature = {
  /** Catalog id of the firmware. */
  id: string;
  /** Small line above the headline. */
  kicker: string;
  /** The short article, one string per paragraph. */
  article: string[];
  /** Last day (catalog date) the feature stays on the cover. */
  until: string;
};

export const FEATURE: Feature | null = {
  id: "akai/mpc-sample/melodee-for-the-mpc-sample",
  kicker: "Brand new · Akai MPC Sample",
  article: [
    "Melodee does not tweak Akai's app, it takes its place while it runs. Every pad is a track, and every track can be a drum kit, a sampled instrument, a plug-in synth, a MIDI track for outboard gear or an audio track.",
    "The surprise is the plug-in host. VST3, LV2, CLAP and VST2 builds for ARM Linux load from the SD card, next to three synths of Melodee's own. On top come stem separation on the device, chopping into up to 128 slices, a looper with four loops, and a song mode that exports a mixdown, stems, MIDI or an Ableton Live Set.",
    "Nothing on the MPC is overwritten. Melodee starts from the microSD card instead of the stock app, and taking its autorun folder off the card brings the stock app back. It needs firmware 1.3.0.12, 1.4.0.7 or 1.4.0.8, with Developer Mode on for 1.4. Back up your card first.",
    "The repository is not four weeks old and already at version 0.12. Its maker, keremimo, also wrote Melodee for the M-VAVE FM-1. Open source under AGPL-3.0.",
  ],
  until: "2026-12-18",
};
