/** The build flow's choices and the prompt they become. Nothing is built here: the visitor's own coding agent does that. */
export const SKILL_NAME = "synth-firmware";
/** Where the skill lives; the one place to change if it moves. */
export const SKILL_URL = `https://github.com/vibekingFM/reflash-fm/tree/main/public/skills/${SKILL_NAME}`;

/** A firmware someone can start from (served by /build/remix.json). */
export type Remix = { id: string; name: string; owner: string; repo: string; licence: string | null; device: string; stars: number; image: string | null; player: string | null };

export type Tool = "claude" | "codex" | "other";
export type Draft = {
  start: "new" | "remix" | "own";
  /** Id of the firmware to remix. */
  remix: string;
  /** Repository or folder of the visitor's own project. */
  own: string;
  device: string;
  idea: string;
  hands: string;
  mood: string;
  tool: Tool;
};

export const EMPTY: Draft = { start: "new", remix: "", own: "", device: "M-VAVE FM-1", idea: "", hands: "", mood: "", tool: "claude" };

export const TOOLS: Record<Tool, { name: string; by: string; hint: string; agent: string; start: string }> = {
  claude: { name: "Claude Code", by: "Anthropic", hint: "Take this one if you are unsure.", agent: "claude-code", start: "https://code.claude.com/docs/en/quickstart" },
  codex: { name: "Codex", by: "OpenAI", hint: "Good if you already pay for ChatGPT.", agent: "codex", start: "https://developers.openai.com/codex/quickstart/" },
  other: { name: "Another coding agent", by: "", hint: "Anything that can run commands on your computer.", agent: "", start: "" },
};

export const installLine = (tool: Tool) => `npx skills add ${SKILL_URL} -g${TOOLS[tool].agent ? ` -a ${TOOLS[tool].agent}` : ""}`;

/** Short on purpose: how to build, test and flash is in the skill, the prompt says only what this person wants. */
export function buildPrompt(d: Draft, remix: Remix | null): string {
  const device = remix && d.start === "remix" ? remix.device : d.device.trim() || "synth";
  const idea = d.idea.trim();
  const out = [`Use the ${SKILL_NAME} skill to build a firmware for my ${device}.`, ""];
  if (idea) out.push("My idea, in my own words:", idea);
  else out.push(d.start === "new" ? "I have no clear idea yet. Suggest three and let me pick one." : "I do not know yet what to change. Suggest three things and let me pick one.");
  out.push("");
  if (d.start === "remix" && remix) {
    out.push(`Start from ${remix.name} by ${remix.owner}: ${remix.repo}`);
    out.push(
      remix.licence
        ? `Credit ${remix.owner} and keep the ${remix.licence} licence.`
        : `Credit ${remix.owner}. The repository states no licence, so tell me to ask ${remix.owner} before I publish anything.`,
    );
  } else if (d.start === "own") out.push(`Start from my own project: ${d.own.trim() || "ask me where it is."}`);
  else out.push("This is a new firmware. Pick a fitting base and tell me why.");
  if (d.hands) out.push(`I want to: ${d.hands.toLowerCase()}.`);
  if (d.mood) out.push(`It should feel: ${d.mood.toLowerCase()}.`);
  out.push("", "Ask me up to three short questions, then start.", `If you do not have the skill, get it here: ${SKILL_URL}`);
  return out.join("\n");
}

/** Adds a tapped suggestion to what is already written. */
export const addIdea = (idea: string, more: string) => (idea.trim() ? `${idea.trim().replace(/[.,;]?$/, ".")} ${more}` : more);
