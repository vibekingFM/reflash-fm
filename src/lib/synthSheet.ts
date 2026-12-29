/** Opens the window "Which synth do you have?" (SynthSheet, in the header of every page) from anywhere. */
export const OPEN_SYNTHS = "synthcoders:open-synths";
export const openSynths = () => window.dispatchEvent(new Event(OPEN_SYNTHS));
