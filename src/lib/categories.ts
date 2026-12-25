/** What a category is called where it stands for a group: filters and the start page's rows, with a word on what it is. */
const GROUPS: Record<string, [string, string]> = {
  Synth: ["Synths", "instruments you play"],
  Groovebox: ["Grooveboxes", "several tracks, for whole songs"],
  Drums: ["Drum machines", "beats and percussion"],
  Generative: ["Self-playing", "music that mostly plays by itself"],
  "Game & toy": ["Games and toys", "something to play around with"],
  Sampler: ["Samplers", "record, chop and play sounds"],
  Sequencer: ["Sequencers", "patterns and arpeggios"],
  "OS mod": ["Mods of the original", "the maker's own firmware, changed"],
  Effects: ["Effects", "for sound you send in"],
  Other: ["Other", "everything else"],
};

/** One firmware's kind, in the same words as its group. */
const ONE: Record<string, string> = { Generative: "Self-playing", "OS mod": "Mod of the original", "Game & toy": "Game or toy", Drums: "Drum machine" };

export const kindName = (category: string) => ONE[category] ?? category;
export const groupName = (category: string) => GROUPS[category]?.[0] ?? category;
export const groupNote = (category: string) => GROUPS[category]?.[1] ?? "";
