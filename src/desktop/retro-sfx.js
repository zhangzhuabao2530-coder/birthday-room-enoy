// Pure Web Audio synthesizer for Birthday OS 98 system & baking/frosting SFX.
// Zero external audio assets; respects global mute toggle and browser autoplay policies.

let sharedCtx = null;
let muted = false;
let lastWhiskAt = 0;
let lastSpreadAt = 0;

function getCtx() {
  if (muted) return null;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedCtx || sharedCtx.state === 'closed') {
      sharedCtx = new AudioCtx();
    }
    if (sharedCtx.state === 'suspended') {
      sharedCtx.resume().catch(() => {});
    }
    return sharedCtx;
  } catch {
    return null;
  }
}

function playTone({ type = 'triangle', freq = 440, endFreq = null, duration = 0.08, gain = 0.08, delay = 0 }) {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + duration);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + Math.min(0.012, duration * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.01);
  } catch {
    // Ignore audio errors
  }
}

export function isRetroMuted() {
  return muted;
}

export function setRetroMuted(next) {
  muted = Boolean(next);
}

export function playBootChime() {
  // Warm vintage 90s electric-piano arpeggio (C5 - E5 - G5 - B5)
  const notes = [523.25, 659.25, 783.99, 987.77];
  notes.forEach((n, i) => {
    playTone({ type: 'triangle', freq: n, duration: 0.32, gain: 0.06, delay: i * 0.085 });
  });
}

export function playClick() {
  playTone({ type: 'square', freq: 720, endFreq: 260, duration: 0.028, gain: 0.045 });
}

export function playWindowOpen() {
  playTone({ type: 'triangle', freq: 420, endFreq: 660, duration: 0.075, gain: 0.055 });
  playTone({ type: 'triangle', freq: 660, endFreq: 880, duration: 0.09, gain: 0.045, delay: 0.05 });
}

export function playWindowClose() {
  playTone({ type: 'triangle', freq: 620, endFreq: 340, duration: 0.09, gain: 0.05 });
}

export function playDropIngredient() {
  playTone({ type: 'sine', freq: 340, endFreq: 560, duration: 0.09, gain: 0.075 });
  playTone({ type: 'triangle', freq: 240, endFreq: 160, duration: 0.08, gain: 0.06, delay: 0.045 });
}

export function playWhiskTick() {
  const now = performance.now();
  if (now - lastWhiskAt < 110) return;
  lastWhiskAt = now;
  const jitter = 290 + Math.random() * 140;
  playTone({ type: 'sine', freq: jitter, endFreq: jitter * 1.28, duration: 0.055, gain: 0.04 });
}

export function playOvenTick() {
  playTone({ type: 'square', freq: 920, endFreq: 680, duration: 0.018, gain: 0.022 });
}

export function playOvenDing() {
  playTone({ type: 'sine', freq: 1318.5, duration: 0.55, gain: 0.09 });
  playTone({ type: 'triangle', freq: 2637, duration: 0.35, gain: 0.035, delay: 0.01 });
}

export function playSpreadCream(speed = 1) {
  const now = performance.now();
  if (now - lastSpreadAt < 65) return;
  lastSpreadAt = now;
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const dur = 0.055;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.45;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 650 + Math.min(800, speed * 35);
    filter.Q.value = 1.4;

    const g = ctx.createGain();
    const vol = Math.min(0.055, 0.018 + speed * 0.003);
    g.gain.setValueAtTime(vol, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);

    src.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    src.start();
  } catch {
    // Ignore audio errors
  }
}

export function playPopDecor() {
  playTone({ type: 'sine', freq: 520, endFreq: 860, duration: 0.065, gain: 0.065 });
}

export function playCelebrate() {
  const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  chord.forEach((f, idx) => {
    playTone({ type: 'triangle', freq: f, duration: 0.36, gain: 0.065, delay: idx * 0.075 });
  });
}

export function playCurtainSwish() {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const dur = 0.34;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.45;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(340, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(1150, ctx.currentTime + dur * 0.65);
    filter.frequency.exponentialRampToValueAtTime(420, ctx.currentTime + dur);
    filter.Q.value = 1.2;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.linearRampToValueAtTime(0.07, ctx.currentTime + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);

    src.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    src.start();
  } catch {
    // Ignore audio errors
  }
}

export function playCountdownBeep(isFinal = false) {
  playTone({
    type: 'sine',
    freq: isFinal ? 1046.5 : 740,
    endFreq: isFinal ? 1174.66 : 700,
    duration: isFinal ? 0.14 : 0.085,
    gain: isFinal ? 0.085 : 0.06,
  });
}

export function playShutterSnap() {
  playTone({ type: 'triangle', freq: 580, endFreq: 110, duration: 0.075, gain: 0.14 });
  playTone({ type: 'square', freq: 1450, endFreq: 320, duration: 0.032, gain: 0.065, delay: 0.025 });
}

export function playPrinterWhir() {
  playTone({ type: 'sawtooth', freq: 180, endFreq: 145, duration: 0.48, gain: 0.032 });
  playTone({ type: 'triangle', freq: 360, endFreq: 290, duration: 0.45, gain: 0.024, delay: 0.06 });
}
