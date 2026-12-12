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

function skin(): string {
  const cs = getComputedStyle(document.documentElement);
  const v = (name: string) => cs.getPropertyValue(name).trim();
  const dark = document.documentElement.dataset.theme !== "light";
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
[data-embed] .box { padding: 10px 14px; }
.player { gap: 14px; }
.deck { gap: 10px; }
/* the panel art has its own dark ground (#18191b): the stage is that colour, so the synth sits on one dark mat,
   as pictures and screens do on this site */
.stage { border: 0; border-radius: 10px; background: #18191b; box-shadow: none; }
/* the whole synth in view in the page's window (the frame grows with its content, so its own height says nothing) */
canvas { max-width: max(480px, calc((var(--site-vh, 100svh) - 210px) * var(--aspect, 1.56))); }
.view button { border-radius: 10px; font-size: 14px; }
.view button[aria-pressed="true"] { background: ${v("--accent")}; border-color: ${v("--accent")}; color: ${v("--on-accent")}; }
select { border-radius: 8px; }
.box { border-radius: 10px; }
#start, #perfwarn button.primary { background: ${v("--accent")}; color: ${v("--on-accent")}; box-shadow: none; }
#start:hover { background: ${v("--accent-ink")}; }
::selection { background: ${v("--accent-bg")}; }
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
  style.textContent = skin();
  doc.documentElement.style.setProperty("--site-vh", `${window.innerHeight}px`);
  return true;
}
