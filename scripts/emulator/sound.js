// Added to the emulator's main.js (scripts/sync-emulator.mjs): the player mends its own sound.
// When the sound breaks up although there is time to spare, this device needs a larger audio buffer. fm1-emu offers one
// and starts the synth anew for it. Here the running synth moves over instead, so nothing that was played is lost.
// A synth too fast or too slow for this device gets another speed, by itself only in its first seconds, as that does
// start it anew. All of it can be switched off (the page's settings); then the box with the button shows as before.
const MEND = "synthcoders:mend-sound";
const LARGER = { interactive: "playback", balanced: "playback", playback: 0.1 };
const FIRST_SECONDS = 25_000;
let moving = false, largest = false;

/** True: taken care of, no warning needed. */
function mendSound(over, hungry) {
  if (moving) return true;
  if (stored(MEND) === "0") return false;
  if (!over && !hungry) return !largest && latency in LARGER && (moveSound(LARGER[latency]), true);
  const other = frame?.ms < FIRST_SECONDS ? otherSpeed(over, hungry) : null;
  if (other) setClock(other);
  return Boolean(other);
}

function otherSpeed(over, hungry) {
  if (!hungry) return perf.lowerClock(perf.load());
  return over ? null : CLOCKS.find((c) => c > Math.max(mhz, outOfTime.get(fwKey()) ?? 0) && c >= catalogMin());
}

/** What the box says, in a few words. */
function soundTrouble(over, hungry, fix) {
  if (over || hungry) {
    return !fix.hidden ? "The sound breaks up. Another speed helps, but it restarts the synth."
      : hungry && !over ? "This firmware is too heavy for the emulator, so its sound breaks up."
      : "This firmware is too heavy for your device, so its sound breaks up.";
  }
  fix.hidden = largest || !(latency in LARGER);
  if (fix.hidden) return "The sound still breaks up. Closing other tabs and programs can help.";
  fix.textContent = "Fix the sound";
  fix.onclick = () => { warnBox.hidden = true; moveSound(LARGER[latency]); };
  return "The sound breaks up. The fix delays the keys a little.";
}

/** Resolves once the browser lets it play: at once, or (Safari) with the next press on the synth. */
const allowed = (sound) => new Promise((resolve) => {
  const presses = ["pointerdown", "pointerup", "touchend", "click", "keydown"];
  const ask = () => { sound.resume().then(look, () => {}); };
  const look = () => {
    if (sound.state !== "running") return;
    for (const p of presses) removeEventListener(p, ask, true);
    resolve();
  };
  for (const p of presses) addEventListener(p, ask, true);
  sound.addEventListener("statechange", look);
  ask();
});

const answer = (port, type) => new Promise((resolve, reject) => {
  port.onmessage = (e) => {
    if (e.data.type === type) resolve(e.data);
    else if (e.data.type === "error") reject(new Error(e.data.message));
  };
});

/** The running synth goes on in a new sound with this buffer, from the very sample it was at. */
async function moveSound(buffer) {
  if (moving || !node || !running) return;
  moving = true;
  let read = false, sound = null;
  try {
    sound = new AudioContext({ sampleRate: 44100, get latencyHint() { read = true; return buffer; } });
    if (!read) { largest = true; return; }          // (a browser without buffer sizes)
    await allowed(sound);
    await sound.audioWorklet.addModule(WORKLET);
    const next = new AudioWorkletNode(sound, "fm1", { numberOfInputs: 0, outputChannelCount: [2] });
    const ready = answer(next.port, "ready");
    next.port.postMessage({ type: "prepare", wasm: wasm.slice(0) });
    await ready;
    next.connect(sound.destination);
    // (in line with the starts of other firmwares: never two at once)
    const hand = async () => {
      if (!node || !running) return false;
      const old = node, before = ac, waiting = [];
      const given = new Promise((resolve) => {
        old.port.onmessage = (e) => (e.data.type === "given" ? resolve(e.data.state) : onWorklet(e));
      });
      node = { port: { postMessage: (m) => waiting.push(m) } };   // (keys pressed meanwhile)
      old.port.postMessage({ type: "give" });
      const state = await given;
      if (!state) { node = old; old.port.onmessage = onWorklet; for (const m of waiting) old.port.postMessage(m); return false; }
      next.port.onmessage = onWorklet;
      next.port.postMessage({ type: "take", state }, [state.memory]);
      for (const m of waiting) next.port.postMessage(m);
      node = next;
      ac = sound;
      latency = buffer;
      bufferRead = true;
      // (the largest one only for this visit: it is felt on the keys)
      store("fm1.latency", buffer === 0.1 ? "playback" : buffer);
      perf.reset();
      old.disconnect();
      before.close().catch(() => {});
      return true;
    };
    const handed = bootQueue.then(hand, hand);
    bootQueue = handed;
    if (await handed) sound = null;
  } catch (error) {
    largest = true;                                   // (not again and again: the box says what is left to do)
    console.warn("the sound could not be moved", error);
  } finally {
    sound?.close().catch(() => {});
    moving = false;
  }
}

/** The page's switch. Off goes back to the small buffer, with the shortest way from a key to its sound. */
window.synthcodersMend = (on) => {
  store(MEND, on ? null : "0");
  perf.reset();
  if (!on && latency !== "interactive") moveSound("interactive");
};

