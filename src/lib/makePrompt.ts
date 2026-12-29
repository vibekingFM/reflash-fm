/** What the visitor chose on "Make your own". The idea may stay open: the skill asks. */
export type Wish = { synth: string; idea?: string; /** "owner/repo" of a firmware to change */ repo?: string };

/** The text to paste into a coding agent, in the pieces the page shows it in (MakeCard). It ends where the visitor writes on. */
export function makeWords(w: Wish, origin: string) {
  return {
    skill: `Get this skill and follow its SKILL.md: ${origin}/skills/synth-firmware.zip`,
    ask: w.repo ? "What I want to change:" : "My idea:",
  };
}

/** The same as one text. The skill leads the talk from there, and puts nothing on the synth without a clear yes. */
export function makePrompt(w: Wish, origin: string) {
  const { skill, ask } = makeWords(w, origin);
  const wish = w.repo ? `Change the firmware https://github.com/${w.repo} for my ${w.synth}.` : `Make a new firmware for my ${w.synth}.`;
  return `${skill}\n\n${wish}\n\n${ask} ${w.idea?.trim() ?? ""}`;
}
