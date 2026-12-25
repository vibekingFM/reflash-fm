/**
 * Dresses our copy of the emulator (public/emu, same origin) in the site's colours and type, so the player is part
 * of the page instead of a dark box inside it. Nothing in the copy is changed: the page adds one <style> to the
 * frame's document and rewrites it when the visitor switches light or dark. fm1-emu keeps its colours in CSS
 * variables (--room, --ink, ... in public/emu/style.css), so most of the work is mapping those to ours.
 */

const STYLE_ID = "synthcoders-skin";

/** The site's @font-face rules, with their font URLs made absolute (the stylesheet may name them relative to itself). */
function fontFaces(): string {
  const out: string[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      continue;
    }
    const base = sheet.href ?? location.href;
    for (const rule of Array.from(rules)) {
      if (!(rule instanceof CSSFontFaceRule)) continue;
      out.push(rule.cssText.replace(/url\((["']?)([^"')]+)\1\)/g, (_, q, u) => `url(${q}${new URL(u, base).href}${q})`));
    }
  }
  return out.join("\n");
}

/** The colours are those of the place the frame stands in: on the stage they are dark in both schemes. */
function skin(place: Element): string {
  const cs = getComputedStyle(place);
  const v = (name: string) => cs.getPropertyValue(name).trim();
  const dark = cs.colorScheme.includes("dark");
  return `${fontFaces()}
:root {
  --room: transparent; --bar: transparent; --ink: ${v("--text")}; --text: ${v("--text-2")}; --dim: ${v("--text-3")};
  --faint: ${v("--border-strong")}; --well: ${v("--raised")}; --card: ${v("--raised")}; --line: ${v("--border")};
  --rule: ${v("--border")}; --amber: ${v("--accent")}; --amber-hi: ${v("--accent-ink")}; --green: ${v("--accent")};
  color-scheme: ${dark ? "dark" : "light"};
}
html, body { background: transparent; font-family: ${v("--font-sans")}; }
/* the page sizes the frame to its content: no scrollbar of its own */
html { overflow: hidden; }
code, kbd, #status { font-family: ${v("--font-mono")}; }
/* the page has its own link to the full emulator */
header.site { display: none; }
[data-embed] main, main { padding: 0; max-width: none; }
.player { gap: 14px; }
.deck { gap: 10px; }
/* the panel art has its own dark ground (#18191b): the stage is that colour, so the synth sits on one dark mat,
   as pictures and screens do on this site */
.stage { border: 0; border-radius: 28px; background: #18191b; box-shadow: none; }
html[data-sc-compact] .stage { border-radius: 20px; }
/* the whole synth in view in the page's window (the frame grows with its content, so its own height says nothing) */
canvas { max-width: max(480px, calc((var(--site-vh, 100svh) - 330px) * var(--aspect, 1.56))); }
#perfwarn button { border: 0 !important; border-radius: 999px; background: ${v("--fill")}; color: ${v("--text")}; font-weight: 500; }
#perfwarn { border: 0; border-radius: 16px; background: ${v("--fill")}; color: ${v("--text-2")}; font-size: 14px; }
#perfwarn button.primary { background: ${v("--accent")}; color: ${v("--on-accent")}; box-shadow: none; }
#perfwarn :is(#perfwarn-copy, a) { display: none; }
/* the whole synth is the button (EmulatorFrame) */
#start { display: none !important; }
::selection { background: ${v("--accent-bg")}; }
/* fm1-emu sizes the panel to its own window's height on a phone held sideways; in our frame, which grows with its
   content, that window grows with the panel and the two kept pushing each other (the picture jumped). Here the
   panel follows the page's width and height instead. */
@media (orientation: landscape) and (max-height: 560px) {
  html:not([data-sc-full]) main { padding-block: 0; }
  html:not([data-sc-full]) canvas { width: 100%; height: auto; }
}
/* only the synth (owner, 2026-12-13: "entschlacken", "weniger Informationen"): the page works the emulator's settings from
   its own panel (PlayerSettings). Its warning when the sound breaks up (#perfwarn) stays, for what the player cannot mend by itself. */
html:not([data-sc-full]) :is(#status, .deck-head, .view, .rotate, .hint, .side) { display: none !important; }
html[data-sc-compact] #big { display: none !important; }
html[data-sc-compact] .deck { gap: 0; }
html[data-sc-compact] .player { gap: 10px; }
/* the letters of the computer's keyboard on the keys (src/lib/emulatorKeys.ts) */
#synthcoders-keys { position: absolute; pointer-events: none; container-type: size; }
#synthcoders-keys kbd { position: absolute; translate: -50% -50%; display: grid; place-items: center; min-width: 2.9cqw; height: 2.9cqw; padding: 0 0.6cqw; border: 0; border-radius: 0.85cqw;
  background: rgba(17, 20, 22, 0.78); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.2); color: #fff; font: 600 1.55cqw/1 ${v("--font-sans")}; transition: background-color 90ms ease, color 90ms ease; animation: sc-key 180ms ease-out; }
#synthcoders-keys .on-button { min-width: 1.95cqw; height: 1.95cqw; padding: 0 0.5cqw; border-radius: 0.6cqw; background: rgba(17, 20, 22, 0.92); font-size: 1.1cqw; }
#synthcoders-keys kbd[data-on] { background: #7fd6cc; box-shadow: none; color: #06211e; transition: none; }
@keyframes sc-key { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { #synthcoders-keys kbd { animation: none; } }
/* fullscreen (EmulatorFrame): only the synth, as large as the screen allows, centred on its dark mat */
html[data-sc-full], html[data-sc-full] body { height: 100%; overflow: hidden; background: #18191b; }
html[data-sc-full] body { display: flex; align-items: center; justify-content: center; }
html[data-sc-full] body > :not(main) { display: none !important; }
html[data-sc-full] main { width: 100%; padding: 0 !important; }
html[data-sc-full] .player, html[data-sc-full] .deck { display: block; }
html[data-sc-full] .player > :not(.deck), html[data-sc-full] .deck > :not(.stage) { display: none !important; }
html[data-sc-full] .stage { padding: 0; border-radius: 0; background: #18191b; }
html[data-sc-full] canvas#panel { width: min(100vw, calc(100vh * var(--aspect, 1.56))) !important; height: auto !important;
  max-width: none !important; margin: 0 auto; }
`;
}

/** Puts the skin into the frame's document (again, after a theme switch). False while the frame has no page yet. */
export function applySkin(frame: HTMLIFrameElement): boolean {
  const doc = frame.contentDocument;
  if (!doc?.head || doc.URL === "about:blank") return false;
  let style = doc.getElementById(STYLE_ID);
  if (!style) {
    style = doc.createElement("style");
    style.id = STYLE_ID;
    doc.head.append(style);
  }
  style.textContent = skin(frame.parentElement ?? document.documentElement);
  if (window.innerWidth <= 720) doc.documentElement.setAttribute("data-sc-compact", "");
  else doc.documentElement.removeAttribute("data-sc-compact");
  // The page's height, kept while only the height changes: a phone's address bar comes and goes while scrolling,
  // and resizing the synth each time made the page jump under the finger.
  if (frame.dataset.vw !== String(window.innerWidth) || !doc.documentElement.style.getPropertyValue("--site-vh")) {
    frame.dataset.vw = String(window.innerWidth);
    doc.documentElement.style.setProperty("--site-vh", `${window.innerHeight}px`);
  }
  return true;
}

/** Switches the frame's page between the normal player and the fullscreen view (only the synth). */
export function setFullView(frame: HTMLIFrameElement, on: boolean) {
  frame.dataset.full = on ? "1" : "0";
  const root = frame.contentDocument?.documentElement;
  if (!root) return;
  if (on) root.setAttribute("data-sc-full", "");
  else root.removeAttribute("data-sc-full");
  // fm1-emu measures what sits above the panel on resize; tell it the layout changed
  frame.contentWindow?.dispatchEvent(new Event("resize"));
}

/** Where the synth is: still loading, waiting for a press (the browser wants one before it plays sound), or running. */
export type PlayerState = "loading" | "waiting" | "failed" | "running";

export function playerState(frame: HTMLIFrameElement): PlayerState {
  const doc = frame.contentDocument;
  const start = doc?.getElementById("start") as HTMLButtonElement | null | undefined;
  if (!start) return "loading";
  if (start.hidden) return "running";
  if (start.disabled) return "loading";
  const says = doc?.getElementById("status")?.textContent ?? "";
  if (/did not start|failed|error/i.test(says)) return "failed";
  return /click Start to play/i.test(says) ? "waiting" : "loading";
}

/** Presses the emulator's Start. Call it within the visitor's own press, or the browser lets no sound through. */
export function pressStart(frame: HTMLIFrameElement) {
  frame.contentDocument?.getElementById("start")?.click();
}
