/**
 * The start page's "What do you want to make?" tiles: each goal is a group of catalog categories.
 * Plain data, used on the server and in the browser.
 */
export type GoalId = "beats" | "synth" | "os" | "sample" | "ambient" | "songs" | "effects" | "games";

export type Goal = {
  id: GoalId;
  title: string;
  /** Short line under the title. */
  sub: string;
  categories: string[];
};

export const GOALS: Goal[] = [
  { id: "beats", title: "Make beats", sub: "Drums and grooveboxes", categories: ["Drums", "Groovebox"] },
  { id: "synth", title: "Play a synth", sub: "Sounds for your fingers", categories: ["Synth"] },
  { id: "os", title: "A better OS", sub: "Your box, more features", categories: ["OS mod"] },
  { id: "sample", title: "Sample and chop", sub: "Loops, slices, stems", categories: ["Sampler"] },
  { id: "ambient", title: "Ambient", sub: "Plays by itself", categories: ["Generative"] },
  { id: "songs", title: "Write songs", sub: "Sequencers and arrangers", categories: ["Sequencer"] },
  { id: "effects", title: "Effects", sub: "For guitar and other gear", categories: ["Effects"] },
  { id: "games", title: "Games and toys", sub: "Play, not produce", categories: ["Game & toy"] },
];
