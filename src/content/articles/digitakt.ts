import type { Article } from "@/lib/articles";

export const digitakt: Article = {
  slug: "digitakt-custom-firmware",
  kind: "guide",
  title: "Custom firmware for the Digitakt: new drums, synths, filters and mods",
  seoTitle: "Elektron Digitakt custom firmware and mods: the best ones",
  summary:
    "The Elektron Digitakt has a lively modding scene: new percussion and synth machines, extra filters and effects, and builders for the Digitakt II. What is out there and how it works.",
  date: "2026-12-07",
  cover: "elektron/digitakt/digisophie",
  body: [
    {
      type: "p",
      text: "Elektron does not offer custom firmware for the Digitakt, but owners have found ways in. Nearly all of the mods for the original Digitakt work the same way: you do not download a finished operating system, a tool called elekloader builds one from your own official OS file (version 1.53 or 1.54 for most mods), and you flash the result yourself. Keep your stock OS file, so you can always go back. Everything here is unofficial, and you flash at your own risk.",
    },
    { type: "h", text: "New drums and sounds for the original Digitakt" },
    {
      type: "firmware",
      id: "elektron/digitakt/digisophie",
      text: "The pick for drums: a metallic percussion machine with four models, FUSE, BOOM, PIPE and SHARD, shaped by a wavefolder, a pitch sweep, FM and ring modulation and an inharmonic colour knob. It runs through the stock amp, filter and effects, and every control takes parameter locks.",
    },
    {
      type: "firmware",
      id: "elektron/digitakt/dt-fm",
      text: "A four-operator FM synth machine with eight algorithms drawn on screen, built as a fork of digisophie. It is heavy on the processor: four tracks already use most of it, so pair it with digihealth (below) for more.",
    },
    {
      type: "firmware",
      id: "elektron/digitakt/digistring",
      text: "A plucked and bowed string machine using Karplus-Strong synthesis, with bow, mallet, noise and pluck exciters and a stiffness control that goes from a plain string to a bell. A faster variant runs more tracks at once.",
    },
    {
      type: "firmware",
      id: "elektron/digitakt/digislicer",
      text: "The stock slice machine plus a slice editor: slice by hand, on transients or on a grid, time-stretch a slice without changing its pitch, and play slices from the trig keys as on the Octatrack. The stock machine stays untouched.",
    },
    { type: "h", text: "Filters, effects and more headroom" },
    {
      type: "firmware",
      id: "elektron/digitakt/digifilter",
      text: "Six extra filter modes per track: two band-pass filters, a comb, a gritty TRASH mode and two filters in the OB style, each drawing its own curve. Several comb or TRASH filters at once cost a lot of processing power.",
    },
    {
      type: "firmware",
      id: "elektron/digitakt/digineighbor",
      text: "The Octatrack's neighbor machine on the Digitakt: a track plays another track's audio through its own drive, filter, envelope and sends, with a pitch shifter and bit reduction. Still a prototype, so read its notes first.",
    },
    {
      type: "firmware",
      id: "elektron/digitakt/digihealth",
      text: "Makes room for everything above: FAST AUDIO moves the busiest part of the audio code into unused on-chip memory, so the sound stays the same while the load drops. It also shows CPU and memory use on screen.",
    },
    {
      type: "firmware",
      id: "elektron/digitakt/digi1-mods",
      text: "A box of mods you tick and combine: synth and chord machines, eight engines ported from Mutable Instruments Plaits, an SH-101-style monosynth, an LFO matrix, scope and tuner pages and a master EQ. Several are not yet tested on hardware.",
    },
    { type: "h", text: "For the Digitakt II" },
    {
      type: "p",
      text: "The Digitakt II has its own, younger scene. Here too you bring your own official OS file and a builder patches it.",
    },
    {
      type: "firmware",
      id: "elektron/digitakt/digimod",
      text: "A builder that turns the mods you tick into a checked firmware file: up to eight voices per track with chords in the sequencer, a Plaits machine with 25 models, four DX7 banks and new LFO waves. Every build is checked so the bootloader stays untouched.",
    },
    {
      type: "firmware",
      id: "elektron/digitakt-ii/digitakt-ii-all-in-one",
      text: "Eighteen opt-in quality-of-life controls and a sample editing set with waveform zoom, automatic slicing and trimming. It needs Digitakt II OS 1.17 and is a beta.",
    },
    {
      type: "firmware",
      id: "elektron/digitakt/digikit",
      text: "Patches the firmware once with a small runtime, after which machines, effects and tools install as modules from the card, without flashing again. A safe mode starts the device without modules if one misbehaves. Experimental.",
    },
    {
      type: "p",
      text: "All of them, with their status and last update, are in the lists for the [Digitakt](/elektron/digitakt) and the [Digitakt II](/elektron/digitakt-ii).",
    },
  ],
};
