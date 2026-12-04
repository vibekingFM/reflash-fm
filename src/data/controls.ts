/**
 * What each control does, per firmware, written from the maker's own cheat sheet or manual.
 * Short, in our own words; the link goes to the original. Control ids are those of src/lib/layouts.ts.
 *
 * To add a firmware: its catalog id, the page the controls come from, and one line per control.
 */

export type ControlEntry = { ids: string[]; name: string; does: string };
export type ControlSheet = { source: string; entries: ControlEntry[] };

const KNOBS = ["knob1", "knob2", "knob3", "knob4"];

export const CONTROLS: Record<string, ControlSheet> = {
  "m-vave/fm-1/polly": {
    source: "https://github.com/charlesvestal/fm1-polly/blob/HEAD/MANUAL.md#the-buttons",
    entries: [
      { ids: ["play"], name: "PLAY", does: "Start and stop. On the Song page it plays the song." },
      { ids: ["rec"], name: "REC", does: "Record what the keys play on this page: chords, a part, a melody or sections." },
      { ids: ["home"], name: "HOME", does: "Home. Press again for the Song page. Hold it for shortcuts. Means no when Polly asks." },
      { ids: ["sel"], name: "SEL", does: "The page's settings and actions. Means yes when Polly asks." },
      { ids: ["arp"], name: "ARP", does: "Progression page, to edit chords." },
      { ids: ["seq"], name: "SEQ", does: "Band page with each instrument's notes. Again for Notes, to fix single notes." },
      { ids: ["edit"], name: "EDIT", does: "Sound page: the instrument's sound and range." },
      { ids: ["env"], name: "ENV", does: "Style page: which style plays each groove." },
      { ids: ["lfo"], name: "LFO", does: "Mixer." },
      { ids: ["fx"], name: "FX", does: "Effects: reverb and chorus." },
      { ids: ["glo"], name: "GLO", does: "Setup. Its second page is Status." },
      { ids: ["save"], name: "SAVE", does: "Save. Hold it and press a white key to make a copy." },
      { ids: ["oct_down", "oct_up"], name: "OCT- / OCT+", does: "Keys an octave down or up." },
      { ids: ["select"], name: "SELECT", does: "Next page of the open button. Moves up and down in lists." },
      { ids: ["algorithm"], name: "ALGORITHM", does: "Pick the instrument or a melody." },
      { ids: ["presets"], name: "PRESETS", does: "Next item of whatever the page shows." },
      { ids: KNOBS, name: "KNOB1 to 4", does: "The four values at the bottom of the screen." },
    ],
  },
  "m-vave/fm-1/loom-8": {
    source: "https://github.com/charlesvestal/fm1-loom/blob/HEAD/docs/MANUAL.md",
    entries: [
      { ids: ["play"], name: "PLAY", does: "Start and stop, every track from step 1. Hold REC and press PLAY to record live." },
      { ids: ["rec"], name: "REC", does: "Hold while it plays to record. Tap while stopped for step recording." },
      { ids: ["home"], name: "HOME", does: "Arrange, then the Song page. Held as a shift key: with REC undo, with PLAY redo." },
      { ids: ["sel"], name: "SEL", does: "The page's settings and actions. Means yes when LOOM-8 asks." },
      { ids: ["seq"], name: "SEQ", does: "Steps. Hold it to play the track on the keys." },
      { ids: ["edit"], name: "EDIT", does: "Engine: the track's sound, then how it plays." },
      { ids: ["env"], name: "ENV", does: "Envelope, then Filter and the filter's envelope." },
      { ids: ["fx"], name: "FX", does: "The track's two effects, then its sends." },
      { ids: ["lfo"], name: "LFO", does: "The track's LFO." },
      { ids: ["arp"], name: "ARP", does: "Players: arpeggiator and random." },
      { ids: ["glo"], name: "GLO", does: "Mix, the two send effects, master and setup." },
      { ids: ["save"], name: "SAVE", does: "Save. Hold it and press a white key to save to a slot." },
      { ids: ["oct_down", "oct_up"], name: "OCT- / OCT+", does: "Keys an octave down or up. On Steps, the bar before or after." },
      { ids: ["select"], name: "SELECT", does: "Next page of the open button. Moves up and down in lists." },
      { ids: ["algorithm"], name: "ALGORITHM", does: "Choose the track." },
      { ids: ["presets"], name: "PRESETS", does: "Next preset, drum key, pattern or scene." },
      { ids: KNOBS, name: "KNOB1 to 4", does: "The four values at the bottom of the screen. Hold HOME and turn one to reset it." },
    ],
  },
};

export function controlsFor(id: string): ControlSheet | undefined {
  return CONTROLS[id];
}
