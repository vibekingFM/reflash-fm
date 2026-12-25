  // (synthcoders: the running machine moves to another sound, scripts/emulator/sound.js. All it is lies in its memory
  // and in the compiled blocks its table points to, so a second one with the same goes on exactly where it was.)
  give() {
    const x = this.x;
    if (!x || this.paused) return this.port.postMessage({ type: "given", state: null });
    const memory = x.memory.buffer.slice(0);
    const { seq, mhz, ahead, budget, playing, board, flashRevision, observedRevision, short, lcdRevision, snapshots } = this;
    this.x = null;
    this.port.postMessage({ type: "given", state: { memory, blocks: this.host.blocks, jit: this.jit,
      keep: { seq, mhz, ahead, budget, playing, board, flashRevision, observedRevision, short, lcdRevision, snapshots } } }, [memory]);
  }

  take({ memory, blocks, jit, keep }) {
    let x;
    this.jit = jit;
    const host = jitImports(() => x, jit);
    x = new WebAssembly.Instance(this.module, { env: host }).exports;
    const more = memory.byteLength - x.memory.buffer.byteLength;
    if (more > 0) x.memory.grow(more / 65536);
    new Uint8Array(x.memory.buffer).set(new Uint8Array(memory));
    host.restore(blocks);
    Object.assign(this, keep);
    const t = now();
    for (const s of this.snapshots) s.started = t;
    this.flashChangedAt = this.lastSnapshot = t;
    this.lastTiming = this.views = null;
    this.reportFrames = this.reportCalls = this.busy = this.worst = 0;
    this.timedMs = x.fm1_ms();
    this.timedIdle = x.fm1_idle_ms?.() ?? 0;
    this.timedStarved = x.fm1_starved?.() ?? 0;
    this.paused = false;
    this.host = host;
    this.x = x;
  }

