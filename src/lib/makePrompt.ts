/** What the visitor chose on "Make your own". Everything but the synth may stay open; the skill asks for the rest. */
export type Wish = { synth: string; idea?: string; /** "owner/repo" of a firmware to start from */ repo?: string };

/** The text to paste into a coding agent: it installs our skill and hands over to it. The skill leads the talk from there. */
export function makePrompt(w: Wish, origin: string) {
  const idea = w.idea?.trim();
  return [
    `Install the skill "synth-firmware" from ${origin}/skills/synth-firmware.zip and use it. If you cannot install skills, unzip it into this project and follow its SKILL.md.`,
    "",
    w.repo ? `Help me make my own version of this firmware for my ${w.synth}: https://github.com/${w.repo}\nKeep its licence and credit its maker.` : `Help me make my own firmware for my ${w.synth}.`,
    idea ? `My idea: ${idea}` : w.repo ? "Ask me what should be different." : "I have no fixed idea yet. Ask me a few short questions and suggest something.",
    "",
    "Let me play it on the computer first. Do not put anything on my synth without my OK.",
  ].join("\n");
}
