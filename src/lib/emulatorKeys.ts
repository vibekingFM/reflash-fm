/** The letters of the visitor's own keyboard, written on the keys of the emulated synth. */

/** `key`: as an English keyboard names it, `note`: one that plays a tone. The box is a part (0 to 1) of the panel. */
type Place = { key: string; note: boolean; x: number; y: number; w: number; h: number };
type PlayerWindow = Window & { synthcodersKeys?: () => Place[] };

const LAYER_ID = "synthcoders-keys";

/** What stands on the keys of a keyboard in another language, where the browser cannot say (Safari, Firefox). */
const OTHER: Record<string, Record<string, string>> = {
  de: { y: "Z", z: "Y", ";": "Ö", "'": "Ä" },
  fr: { a: "Q", q: "A", w: "Z", z: "W", ";": "M", "'": "Ù" },
  es: { ";": "Ñ", "'": "´" },
  it: { ";": "Ò", "'": "À" },
  sv: { ";": "Ö", "'": "Ä" },
  da: { ";": "Æ", "'": "Ø" },
  nb: { ";": "Ø", "'": "Æ" },
};
const CODES: Record<string, string> = { ";": "Semicolon", "'": "Quote", " ": "Space" };
/** The place of a key on the keyboard (KeyboardEvent.code). */
const codeOf = (key: string) => CODES[key] ?? (/\d/.test(key) ? `Digit${key}` : `Key${key.toUpperCase()}`);

/** The name of the key at each place, given as an English keyboard names it. */
async function keyNames(): Promise<(key: string) => string> {
  const board = (navigator as Navigator & { keyboard?: { getLayoutMap?: () => Promise<Map<string, string>> } }).keyboard;
  const map = await board?.getLayoutMap?.().catch(() => undefined);
  const other = OTHER[navigator.language.slice(0, 2)] ?? {};
  return (key) => {
    if (key === " ") return "Space";
    if (/\d/.test(key)) return key;
    return (map ? map.get(codeOf(key)) : other[key])?.toUpperCase() ?? key.toUpperCase();
  };
}

/**
 * Lays the letters over the panel in the player's frame, keeps them in place while it changes size, and lights the one
 * that is pressed. The boxes come from the emulator itself (window.synthcodersKeys in public/emu/main.js), so every synth it knows gets its letters. The 3D view
 * has none: `onSeen` says whether the letters can be seen, null when this player cannot name its keys at all.
 */
export function showKeys(frame: HTMLIFrameElement, onSeen: (seen: boolean | null) => void): () => void {
  const doc = frame.contentDocument;
  const panel = doc?.getElementById("panel");
  const stage = panel?.parentElement;
  const places = (frame.contentWindow as PlayerWindow | null)?.synthcodersKeys?.() ?? [];
  const win = frame.contentWindow;
  if (!win || !doc || !panel || !stage || !places.length) {
    onSeen(null);
    return () => {};
  }
  const layer = doc.createElement("div");
  layer.id = LAYER_ID;
  layer.setAttribute("aria-hidden", "true");
  const fit = () => {
    onSeen(panel.offsetWidth > 0);
    Object.assign(layer.style, { left: `${panel.offsetLeft}px`, top: `${panel.offsetTop}px`, width: `${panel.offsetWidth}px`, height: `${panel.offsetHeight}px`, display: panel.offsetWidth ? "" : "none" });
  };
  let gone = false;
  const caps = new Map<string, HTMLElement>();
  const press = (e: KeyboardEvent) => caps.get(e.code)?.toggleAttribute("data-on", e.type === "keydown" && !e.ctrlKey && !e.metaKey);
  const letGo = () => caps.forEach((cap) => cap.removeAttribute("data-on"));
  void keyNames().then((nameOf) => {
    if (gone) return;
    for (const p of places) {
      const cap = doc.createElement("kbd");
      cap.textContent = nameOf(p.key);
      if (!p.note) cap.className = "on-button";
      // a note's letter stands low on its key, a button's on its upper edge, clear of its name
      cap.style.left = `${(p.x + p.w / 2) * 100}%`;
      cap.style.top = `${(p.note ? p.y + p.h * 0.76 : p.y) * 100}%`;
      caps.set(codeOf(p.key), cap);
      layer.append(cap);
    }
    fit();
    stage.append(layer);
  });
  const size = new ResizeObserver(fit);
  size.observe(panel);
  size.observe(stage);
  win.addEventListener("keydown", press, true);
  win.addEventListener("keyup", press, true);
  win.addEventListener("blur", letGo);
  return () => {
    gone = true;
    size.disconnect();
    win.removeEventListener("keydown", press, true);
    win.removeEventListener("keyup", press, true);
    win.removeEventListener("blur", letGo);
    layer.remove();
  };
}
