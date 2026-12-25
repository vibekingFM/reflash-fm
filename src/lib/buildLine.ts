/**
 * The one line people paste into their coding agent (owner, 2026-12-25): it installs the skill and starts the talk.
 * All questions and all knowledge are in the skill, so nothing else belongs in here. The wording and the address are
 * final (agreed with the skill, 2026-12-25); this is the only place to change them.
 */
export const SKILL_ZIP = "https://synthcoders.com/skills/synth-firmware.zip";
export const buildLine = (repo?: string) =>
  repo ? `Install the skill from ${SKILL_ZIP} and use it to remix ${repo} with me.` : `Install the skill from ${SKILL_ZIP} and use it to build a firmware for my synth with me.`;
