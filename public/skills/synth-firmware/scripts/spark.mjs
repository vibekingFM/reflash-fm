#!/usr/bin/env node
// Unlikely starting points for an instrument, so that not every one becomes the same dark screen with neon lines.
//   node spark.mjs [--count 4] [--seed 123]
const L = {
  "It is": ["a night train", "a kitchen at six in the morning", "a greenhouse in winter", "an arcade by the sea in the off season", "a post office with pneumatic tubes", "an aquarium after closing time", "a weather station", "a paper theatre", "a workshop for clocks", "a swimming pool in July", "a lighthouse", "a market in the rain", "a school desk with carvings", "a board game from 1974", "a botanical atlas", "a radio nobody has tuned for years", "a row of windows across the street", "a tiny circus", "a map of a city that does not exist", "a petri dish", "a laundromat", "a bird feeder", "a chapel made of ice", "a comic strip", "a fuse box", "a box of dried insects", "a roller rink", "a bakery window", "a chess club", "a volcano, observed politely"],
  "You play it by": ["pressing one key and shaping what it becomes", "feeding it notes that it keeps and rearranges", "answering what it asks", "holding keys: more keys, more trouble", "switching small things on and off until it swings", "pushing it out of balance and catching it", "drawing a line of notes that walks by itself", "tapping a rhythm that it learns", "opening one thing after the other", "leaning on chords while your left hand bends them", "letting it play and steering only the mood", "hitting it; it forgives everything", "building a stack and pulling out the lowest piece", "calling single characters on stage"],
  "The sound is": ["plucked and wooden", "breath and glass", "fat, round and slow", "dry clicks with a very deep floor", "a cheap organ in a very large room", "tape: soft, warm, a little out of tune", "bells that were not cast well", "rubber", "a choir that has only one vowel", "electricity in a cable", "small metal things", "one bass note and what grows on it", "old toys with fresh batteries", "strings played with too much love", "steam and pistons", "sand, paper, brushes"],
  "The picture is made of": ["flat paper shapes with one shadow", "two inks printed slightly off", "chalk on slate", "one big object, very close", "tiles, nothing but tiles", "a single thick line", "big numbers and nothing else", "soft light through coloured glass", "a cross section with labels", "a scene seen from above", "pixels, few and proud", "stamps and ink", "type so large that it does not fit", "a horizon and what crosses it", "embroidery", "a face that shows what it hears"],
  "Its light": ["noon, bleached", "white background, black ink, one red", "the green of old hospital walls", "sodium lamps on wet asphalt", "early morning, pink and grey", "cream, mustard and brown", "a fridge that was left open", "deep red, like a darkroom", "lemon and lilac", "a cloudy day by the sea", "candle", "petrol blue and rust", "mint, coral and a bit of dirt", "moonlight on snow"],
  "And somewhere": ["something happens only every eighth bar", "there is an animal", "the instrument remembers yesterday", "a mistake is rewarded", "it gets tired and has to be woken up", "two things that never meet, once do", "the longest note changes the room", "silence is one of the sounds", "a hidden second melody waits behind the first", "everything can be turned upside down", "one knob goes a little too far", "it hums along"],
};
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? Number(process.argv[i + 1]) : d; };
let s = arg("seed", (Date.now() ^ (process.pid << 8)) >>> 0) >>> 0; const first = s;
const rnd = (n) => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) % n; };
for (let i = 0; i < arg("count", 4); i++) {
  console.log(`${i + 1}.`);
  for (const [k, v] of Object.entries(L)) console.log(`   ${k} ${v.splice(rnd(v.length), 1)[0]}.`);
}
console.log(`
(seed ${first}) These are grit, not orders. Take the one that rubs in an interesting way against what the person said, drop
the lines that do not help, and make it make sense: a stranger has to understand in one look what this is.`);
