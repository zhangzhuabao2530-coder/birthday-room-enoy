import { isRetroMuted } from './retro-sfx.js';

let audioCtx = null;
let lastTickAt = 0;

function getCtx() {
  if (isRetroMuted()) return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function makeNoiseBuffer(ctx, durationSec) {
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

/**
 * Tactile metal-and-table thud when picking up a film canister.
 */
export function playCanisterPick() {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const t = ctx.currentTime;
    // Soft low tabletop resonance
    const body = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(165, t);
    body.frequency.exponentialRampToValueAtTime(68, t + 0.11);
    bodyGain.gain.setValueAtTime(0.14, t);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
    body.connect(bodyGain);
    bodyGain.connect(ctx.destination);
    body.start(t);
    body.stop(t + 0.14);

    // Metallic rim clink
    const clink = ctx.createOscillator();
    const clinkGain = ctx.createGain();
    clink.type = 'sine';
    clink.frequency.setValueAtTime(1480, t + 0.01);
    clink.frequency.exponentialRampToValueAtTime(920, t + 0.06);
    clinkGain.gain.setValueAtTime(0.035, t + 0.01);
    clinkGain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    clink.connect(clinkGain);
    clinkGain.connect(ctx.destination);
    clink.start(t + 0.01);
    clink.stop(t + 0.08);
  } catch {
    // Ignore audio errors
  }
}

/**
 * Soft velvet-table return thump when putting a canister back.
 */
export function playCanisterReturn() {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(125, t);
    osc.frequency.exponentialRampToValueAtTime(52, t + 0.12);
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.15);
  } catch {
    // Ignore audio errors
  }
}

/**
 * Delicate 35mm sprocket ratchet tick while pulling the film strip.
 */
export function playFilmTick(intensity = 1) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = performance.now();
  if (now - lastTickAt < 38) return;
  lastTickAt = now;

  try {
    const t = ctx.currentTime;
    const vol = Math.min(1, Math.max(0.35, intensity));

    // Short filtered noise burst (celluloid brushing felt lip)
    const noise = ctx.createBufferSource();
    noise.buffer = makeNoiseBuffer(ctx, 0.028);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2200 + Math.random() * 500, t);
    filter.Q.setValueAtTime(2.6, t);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.055 * vol, t);
    nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.026);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(t);

    // Subtle mechanical spool detent
    const click = ctx.createOscillator();
    const cGain = ctx.createGain();
    click.type = 'triangle';
    click.frequency.setValueAtTime(640 + Math.random() * 90, t);
    click.frequency.exponentialRampToValueAtTime(260, t + 0.018);
    cGain.gain.setValueAtTime(0.045 * vol, t);
    cGain.gain.exponentialRampToValueAtTime(0.001, t + 0.02);
    click.connect(cGain);
    cGain.connect(ctx.destination);
    click.start(t);
    click.stop(t + 0.022);
  } catch {
    // Ignore audio errors
  }
}

/**
 * Warm darkroom developing shimmer when tapping a frame to develop.
 */
export function playDevelopWash() {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const t = ctx.currentTime;
    // Soft liquid tray swish
    const noise = ctx.createBufferSource();
    noise.buffer = makeNoiseBuffer(ctx, 0.65);
    const lpf = ctx.createBiquadFilter();
    lpf.type = 'bandpass';
    lpf.frequency.setValueAtTime(420, t);
    lpf.frequency.exponentialRampToValueAtTime(1150, t + 0.35);
    lpf.frequency.exponentialRampToValueAtTime(520, t + 0.62);
    lpf.Q.setValueAtTime(1.4, t);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, t);
    nGain.gain.linearRampToValueAtTime(0.045, t + 0.16);
    nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.64);
    noise.connect(lpf);
    lpf.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(t);

    // Gentle warm harmonic swell (C5 + G5)
    [523.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + i * 0.07);
      gain.gain.setValueAtTime(0.001, t + i * 0.07);
      gain.gain.linearRampToValueAtTime(0.026, t + 0.24 + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 1.05 + i * 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t + i * 0.07);
      osc.stop(t + 1.15 + i * 0.08);
    });
  } catch {
    // Ignore audio errors
  }
}
