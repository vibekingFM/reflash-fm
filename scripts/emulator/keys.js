// Added to the emulator's main.js (scripts/sync-emulator.mjs).
// (synthcoders: a key by its place on the keyboard, so a German or French one plays the same notes)
const PLACES = { Semicolon: ";", Quote: "'" };
const placeOf = (e) => PLACES[e.code] ?? (/^(Key|Digit)\w$/.test(e.code) ? e.code.at(-1).toLowerCase() : e.key);
// (synthcoders: where the panel's keys, buttons and pads are, for the letters the page writes on them)
window.synthcodersKeys = () => {
  const boxes = new Map();
  for (let y = 0; y < H; y += 2)
    for (let x = 0; x < W; x += 2) {
      const h = ui.panel_hit(x, y), b = boxes.get(h);
      if (h < 100 || h >= 300) continue;
      if (b) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); }
      else boxes.set(h, [x, y, x, y]);
    }
  return [...PIANO, ..."1234567890zx "].flatMap((k) => {
    const id = keyId(k), pad = padKey(k), box = boxes.get(pad >= 0 ? 200 + pad : 100 + id);
    return box ? [{ key: k, note: PIANO.includes(k), x: box[0] / W, y: box[1] / H, w: (box[2] - box[0]) / W, h: (box[3] - box[1]) / H }] : [];
  });
};
