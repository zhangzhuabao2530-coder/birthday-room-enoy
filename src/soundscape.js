// Pure Web Audio API room soundscape, electric guitar synth & tactile spatial SFX (zero external audio files)
export function createRoomSoundscape() {
  let ctx = null;
  let masterGain = null;
  let ambientGain = null;
  let reverbNode = null;
  let reverbGain = null;
  let ambientRunning = false;
  let ambientMuted = false;
  let ambientDucked = false;
  let projectorNodes = null;

  // Warm dreamy open Gmaj9 tuning so any casual strum sounds like an indie-pop bedroom chord!
  // Strings 0..5 (low to high): G2, D3, G3, B3, D4, F#4
  const GUITAR_FREQS = [98.0, 146.83, 196.0, 246.94, 293.66, 369.99];

  function ensureCtx() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!ctx) {
        ctx = new AudioCtx();
        masterGain = ctx.createGain();
        masterGain.gain.value = 1;
        masterGain.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    } catch {
      return null;
    }
  }

  function ensureReverb(c) {
    if (reverbNode) return reverbGain;
    try {
      const seconds = 1.65;
      const len = Math.floor(c.sampleRate * seconds);
      const ir = c.createBuffer(2, len, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const data = ir.getChannelData(ch);
        let lp = 0;
        for (let i = 0; i < len; i++) {
          const t = i / len;
          const decay = Math.pow(1 - t, 2.8);
          const n = (Math.random() * 2 - 1) * decay;
          lp = lp * 0.62 + n * 0.38;
          data[i] = lp * 0.55;
        }
      }
      reverbNode = c.createConvolver();
      reverbNode.buffer = ir;
      reverbGain = c.createGain();
      reverbGain.gain.value = 0.36;
      reverbGain.connect(reverbNode);
      reverbNode.connect(masterGain);
      return reverbGain;
    } catch {
      return null;
    }
  }

  function makeNoiseBuffer(c, seconds, pink = true) {
    const len = Math.floor(c.sampleRate * seconds);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const out = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      if (!pink) {
        out[i] = white * 0.4;
      } else {
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
        b6 = white * 0.115926;
      }
    }
    return buf;
  }

  function updateAmbientGain(rampSec = 0.6) {
    if (!ctx || !ambientGain) return;
    const target = ambientMuted ? 0 : (ambientDucked ? 0.035 : 0.095);
    const now = ctx.currentTime;
    ambientGain.gain.cancelScheduledValues(now);
    ambientGain.gain.setValueAtTime(ambientGain.gain.value, now);
    ambientGain.gain.linearRampToValueAtTime(target, now + rampSec);
  }

  function startAmbient() {
    const c = ensureCtx();
    if (!c || ambientRunning) return;
    ambientRunning = true;

    ambientGain = c.createGain();
    ambientGain.gain.value = 0;
    ambientGain.connect(masterGain);

    // Soft window night-rain layer
    const rainSrc = c.createBufferSource();
    rainSrc.buffer = makeNoiseBuffer(c, 4.0, true);
    rainSrc.loop = true;

    const rainFilter = c.createBiquadFilter();
    rainFilter.type = 'bandpass';
    rainFilter.frequency.value = 820;
    rainFilter.Q.value = 0.55;

    const rainWarm = c.createBiquadFilter();
    rainWarm.type = 'lowpass';
    rainWarm.frequency.value = 1850;

    rainSrc.connect(rainFilter);
    rainFilter.connect(rainWarm);
    rainWarm.connect(ambientGain);
    rainSrc.start();

    updateAmbientGain(1.8);
  }

  function playDoorOpen() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;

    const latchOsc = c.createOscillator();
    const latchGain = c.createGain();
    latchOsc.type = 'triangle';
    latchOsc.frequency.setValueAtTime(145, now);
    latchOsc.frequency.exponentialRampToValueAtTime(68, now + 0.09);
    latchGain.gain.setValueAtTime(0.11, now);
    latchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    latchOsc.connect(latchGain);
    latchGain.connect(masterGain);
    latchOsc.start(now);
    latchOsc.stop(now + 0.12);

    const freqs = [261.63, 329.63, 392.0, 493.88];
    freqs.forEach((f, idx) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      const t0 = now + 0.16 + idx * 0.09;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.032, t0 + 0.25);
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + 2.1);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(t0);
      osc.stop(t0 + 2.2);
    });
  }

  function playNeedleDrop() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;

    const thump = c.createOscillator();
    const tg = c.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(110, now);
    thump.frequency.exponentialRampToValueAtTime(42, now + 0.07);
    tg.gain.setValueAtTime(0.12, now);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    thump.connect(tg);
    tg.connect(masterGain);
    thump.start(now);
    thump.stop(now + 0.09);

    const len = Math.floor(c.sampleRate * 0.55);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      const pop = Math.random() < 0.0022 ? (Math.random() * 2 - 1) * 0.75 : 0;
      ch[i] = ((Math.random() * 2 - 1) * 0.06 + pop) * env;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const hp = c.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1400;
    const g = c.createGain();
    g.gain.value = 0.22;
    src.connect(hp);
    hp.connect(g);
    g.connect(masterGain);
    src.start(now + 0.05);
  }

  function startProjectorHum() {
    const c = ensureCtx();
    if (!c || projectorNodes) return;
    const now = c.currentTime;

    const humOsc = c.createOscillator();
    humOsc.type = 'sawtooth';
    humOsc.frequency.value = 54;

    const humFilter = c.createBiquadFilter();
    humFilter.type = 'lowpass';
    humFilter.frequency.value = 150;

    const lfo = c.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 18;
    const lfoGain = c.createGain();
    lfoGain.gain.value = 0.008;

    const gain = c.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(ambientMuted ? 0 : 0.018, now + 0.5);

    lfo.connect(lfoGain);
    lfoGain.connect(gain.gain);
    humOsc.connect(humFilter);
    humFilter.connect(gain);
    gain.connect(masterGain);

    humOsc.start(now);
    lfo.start(now);
    projectorNodes = { humOsc, lfo, gain };
  }

  function stopProjectorHum() {
    if (!ctx || !projectorNodes) return;
    const { humOsc, lfo, gain } = projectorNodes;
    projectorNodes = null;
    const now = ctx.currentTime;
    try {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(0.0001, now + 0.25);
      humOsc.stop(now + 0.28);
      lfo.stop(now + 0.28);
    } catch {
      // Ignore stop race
    }
  }

  function playCandleWish() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;

    const notes = [392.0, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((f, idx) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      const t = now + idx * 0.085;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.055, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 1.45);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(t);
      osc.stop(t + 1.5);
    });
  }

  function playNotePencil() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = makeNoiseBuffer(c, 0.16, false);
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2400, now);
    bp.frequency.linearRampToValueAtTime(3200, now + 0.14);
    bp.Q.value = 3.2;
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.075, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    src.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    src.start(now);
  }

  // -------------------------------------------------------------------------
  // 1. Vintage Cream Stratocaster Electric Guitar Synth (Karplus-Strong + Tube Amp)
  // -------------------------------------------------------------------------
  function buildKarplusBuffer(c, freq, durationSec, brightness = 0.5) {
    const sr = c.sampleRate;
    const totalLen = Math.floor(sr * durationSec);
    const period = Math.max(16, Math.round(sr / freq));
    const buf = c.createBuffer(1, totalLen, sr);
    const out = buf.getChannelData(0);

    // Warm pick excitation burst (low-passed white noise + subtle fundamental)
    let prev = 0;
    for (let i = 0; i < period; i++) {
      const white = Math.random() * 2 - 1;
      prev = prev * (0.52 - brightness * 0.25) + white * (0.48 + brightness * 0.25);
      const fund = Math.sin((i / period) * Math.PI * 2) * 0.22;
      out[i] = prev * 0.85 + fund;
    }

    // Karplus-Strong waveguide with gentle frequency-dependent damping
    const damp = 0.9962 - (freq > 260 ? 0.0010 : 0);
    const blend = 0.52 + brightness * 0.12;
    for (let i = period; i < totalLen; i++) {
      const s0 = out[i - period];
      const s1 = out[i - period - 1] ?? s0;
      out[i] = damp * (s0 * blend + s1 * (1 - blend));
    }

    // Smooth 18ms tail fade-out to avoid click
    const fadeLen = Math.min(totalLen, Math.floor(sr * 0.025));
    for (let i = 0; i < fadeLen; i++) {
      out[totalLen - 1 - i] *= i / fadeLen;
    }
    return buf;
  }

  function makeWarmTubeCurve(amount = 2.6) {
    const n = 256;
    const curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = Math.tanh(x * amount) / Math.tanh(amount);
    }
    return curve;
  }

  let tubeCurveClean = null;
  let tubeCurveWarm = null;

  function pluckGuitarString(stringIndex, velocity = 0.85, toneMode = 'clean') {
    const c = ensureCtx();
    if (!c) return;
    const idx = Math.max(0, Math.min(GUITAR_FREQS.length - 1, stringIndex));
    const freq = GUITAR_FREQS[idx];
    const now = c.currentTime;
    const vel = Math.max(0.25, Math.min(1.0, velocity));

    if (!tubeCurveClean) tubeCurveClean = makeWarmTubeCurve(1.9);
    if (!tubeCurveWarm) tubeCurveWarm = makeWarmTubeCurve(3.4);

    const brightness = toneMode === 'chorus' ? 0.68 : (toneMode === 'tremolo' ? 0.44 : 0.56);
    const src = c.createBufferSource();
    src.buffer = buildKarplusBuffer(c, freq, 2.0, brightness);

    // Vintage Strat single-coil pickup resonance + warm cabinet lowpass
    const pickupPeak = c.createBiquadFilter();
    pickupPeak.type = 'peaking';
    pickupPeak.frequency.value = 1850 + idx * 140;
    pickupPeak.Q.value = 1.4;
    pickupPeak.gain.value = 2.8;

    const shaper = c.createWaveShaper();
    shaper.curve = toneMode === 'tremolo' ? tubeCurveWarm : tubeCurveClean;

    const cabLP = c.createBiquadFilter();
    cabLP.type = 'lowpass';
    cabLP.frequency.value = toneMode === 'chorus' ? 3600 : (toneMode === 'tremolo' ? 2500 : 3100);

    const outGain = c.createGain();
    outGain.gain.setValueAtTime(0.001, now);
    outGain.gain.linearRampToValueAtTime(0.22 * vel, now + 0.008);
    outGain.gain.exponentialRampToValueAtTime(0.0008, now + 1.98);

    src.connect(pickupPeak);
    pickupPeak.connect(shaper);
    shaper.connect(cabLP);

    if (toneMode === 'chorus') {
      // Lush dreamy chorus via short modulated delay tap
      const delay = c.createDelay(0.06);
      delay.delayTime.value = 0.018;
      const lfo = c.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 1.35 + idx * 0.08;
      const lfoG = c.createGain();
      lfoG.gain.value = 0.0045;
      lfo.connect(lfoG);
      lfoG.connect(delay.delayTime);
      lfo.start(now);
      lfo.stop(now + 2.05);

      const wet = c.createGain();
      wet.gain.value = 0.62;
      cabLP.connect(outGain);
      cabLP.connect(delay);
      delay.connect(wet);
      wet.connect(outGain);
    } else if (toneMode === 'tremolo') {
      // Vintage tube amp tremolo LFO
      const tremGain = c.createGain();
      tremGain.gain.value = 0.72;
      const lfo = c.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 5.4;
      const lfoG = c.createGain();
      lfoG.gain.value = 0.28;
      lfo.connect(lfoG);
      lfoG.connect(tremGain.gain);
      lfo.start(now);
      lfo.stop(now + 2.05);
      cabLP.connect(tremGain);
      tremGain.connect(outGain);
    } else {
      cabLP.connect(outGain);
    }

    outGain.connect(masterGain);
    const rev = ensureReverb(c);
    if (rev) {
      const send = c.createGain();
      send.gain.value = toneMode === 'chorus' ? 0.55 : 0.36;
      outGain.connect(send);
      send.connect(rev);
    }

    src.start(now);
  }

  function playAmpSwitch() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    // Crisp metallic toggle switch clack + tiny warm tube thump
    const click = c.createBufferSource();
    click.buffer = makeNoiseBuffer(c, 0.035, false);
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2600;
    bp.Q.value = 2.4;
    const cg = c.createGain();
    cg.gain.setValueAtTime(0.18, now);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
    click.connect(bp);
    bp.connect(cg);
    cg.connect(masterGain);
    click.start(now);

    const pop = c.createOscillator();
    const pg = c.createGain();
    pop.type = 'sine';
    pop.frequency.setValueAtTime(140, now + 0.01);
    pop.frequency.exponentialRampToValueAtTime(52, now + 0.07);
    pg.gain.setValueAtTime(0.08, now + 0.01);
    pg.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    pop.connect(pg);
    pg.connect(masterGain);
    pop.start(now + 0.01);
    pop.stop(now + 0.09);
  }

  // -------------------------------------------------------------------------
  // 2. Vintage Lamp Pull-Chain / Brass Switch Click
  // -------------------------------------------------------------------------
  function playLampClick(isOn, style = 'floor') {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const baseFreq = style === 'floor' ? 1650 : 2150;

    // Two-stage pull-chain click (pull tick + release clack)
    [0, 0.048].forEach((offset, stage) => {
      const t = now + offset;
      const noise = c.createBufferSource();
      noise.buffer = makeNoiseBuffer(c, 0.024, false);
      const bp = c.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = baseFreq * (stage === 0 ? 0.92 : (isOn ? 1.24 : 0.84));
      bp.Q.value = 3.6;
      const g = c.createGain();
      g.gain.setValueAtTime(stage === 0 ? 0.11 : 0.16, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.022);
      noise.connect(bp);
      bp.connect(g);
      g.connect(masterGain);
      noise.start(t);

      // Delicate brass ping overtone
      const ping = c.createOscillator();
      const pg = c.createGain();
      ping.type = 'triangle';
      ping.frequency.value = (isOn ? 1320 : 940) * (stage === 0 ? 0.85 : 1.0);
      pg.gain.setValueAtTime(0.032, t);
      pg.gain.exponentialRampToValueAtTime(0.0008, t + 0.045);
      ping.connect(pg);
      pg.connect(masterGain);
      ping.start(t);
      ping.stop(t + 0.05);
    });
  }

  // -------------------------------------------------------------------------
  // 3. Scented Pillar Candle (Match Light & Soft Blow Out)
  // -------------------------------------------------------------------------
  function playCandleLight() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;

    // Crisp match strike
    const strike = c.createBufferSource();
    strike.buffer = makeNoiseBuffer(c, 0.14, false);
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2200, now);
    bp.frequency.exponentialRampToValueAtTime(4200, now + 0.11);
    bp.Q.value = 2.0;
    const sg = c.createGain();
    sg.gain.setValueAtTime(0.001, now);
    sg.gain.linearRampToValueAtTime(0.11, now + 0.025);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    strike.connect(bp);
    bp.connect(sg);
    sg.connect(masterGain);
    strike.start(now);

    // Gentle warm flame whoosh
    const whoosh = c.createBufferSource();
    whoosh.buffer = makeNoiseBuffer(c, 0.28, true);
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(520, now + 0.08);
    lp.frequency.exponentialRampToValueAtTime(180, now + 0.34);
    const wg = c.createGain();
    wg.gain.setValueAtTime(0.001, now + 0.08);
    wg.gain.linearRampToValueAtTime(0.16, now + 0.14);
    wg.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    whoosh.connect(lp);
    lp.connect(wg);
    wg.connect(masterGain);
    whoosh.start(now + 0.08);
  }

  function playCandleBlow() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const breath = c.createBufferSource();
    breath.buffer = makeNoiseBuffer(c, 0.34, true);
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(680, now);
    bp.frequency.exponentialRampToValueAtTime(360, now + 0.30);
    bp.Q.value = 1.2;
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    breath.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    breath.start(now);
  }

  // -------------------------------------------------------------------------
  // 4. Vintage Twin-Bell Alarm Clock Ring
  // -------------------------------------------------------------------------
  function playAlarmClockRing() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const strikes = 12;
    for (let i = 0; i < strikes; i++) {
      const t = now + i * 0.056;
      const f = i % 2 === 0 ? 2480 : 2920;
      const osc = c.createOscillator();
      const overtone = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      overtone.type = 'triangle';
      overtone.frequency.value = f * 1.52;
      const amp = 0.036 * (1 - i / (strikes + 4));
      g.gain.setValueAtTime(0.0005, t);
      g.gain.linearRampToValueAtTime(amp, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 0.11);
      osc.connect(g);
      overtone.connect(g);
      g.connect(masterGain);
      osc.start(t);
      overtone.start(t);
      osc.stop(t + 0.12);
      overtone.stop(t + 0.12);
    }
  }

  // -------------------------------------------------------------------------
  // 5. Ceramic Bear Soft Tap
  // -------------------------------------------------------------------------
  function playCeramicTap() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    [940, 1740].forEach((f, idx) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.96, now + 0.08);
      g.gain.setValueAtTime(idx === 0 ? 0.075 : 0.038, now);
      g.gain.exponentialRampToValueAtTime(0.0006, now + (idx === 0 ? 0.095 : 0.06));
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.11);
    });
  }

  // -------------------------------------------------------------------------
  // 6. Cotton Fabric / Calendar Rustle
  // -------------------------------------------------------------------------
  function playFabricRustle() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = makeNoiseBuffer(c, 0.28, true);
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1450, now);
    bp.frequency.linearRampToValueAtTime(980, now + 0.25);
    bp.Q.value = 1.1;
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.16, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    src.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    src.start(now);
  }

  // -------------------------------------------------------------------------
  // 7. Starry Window Shooting Star Chime
  // -------------------------------------------------------------------------
  function playStarChime() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const rev = ensureReverb(c);
    const notes = [1046.5, 1318.5, 1567.98, 1975.53, 2349.32];
    notes.forEach((f, idx) => {
      const t = now + idx * 0.065;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.036, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 1.15);
      osc.connect(g);
      g.connect(masterGain);
      if (rev) g.connect(rev);
      osc.start(t);
      osc.stop(t + 1.2);
    });
  }

  // -------------------------------------------------------------------------
  // 8. Christmas Birthday Tree Ornament Bells & Pine Rustle
  // -------------------------------------------------------------------------
  function playTreeChime() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const rev = ensureReverb(c);

    // Soft pine needle rustle
    const rustle = c.createBufferSource();
    rustle.buffer = makeNoiseBuffer(c, 0.26, true);
    const hp = c.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 2600;
    hp.Q.value = 0.9;
    const rg = c.createGain();
    rg.gain.setValueAtTime(0.001, now);
    rg.gain.linearRampToValueAtTime(0.11, now + 0.04);
    rg.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    rustle.connect(hp);
    hp.connect(rg);
    rg.connect(masterGain);
    rustle.start(now);

    // Tiny delicate silver ornament bells
    const bellFreqs = [1760, 2217.46, 2637.02];
    bellFreqs.forEach((f, i) => {
      const t = now + 0.03 + i * 0.07;
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.028, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 0.85);
      osc.connect(g);
      g.connect(masterGain);
      if (rev) g.connect(rev);
      osc.start(t);
      osc.stop(t + 0.9);
    });
  }

  // -------------------------------------------------------------------------
  // 9. Balloon Boing / Foil Crinkle
  // -------------------------------------------------------------------------
  function playBalloonTap(isFoil = false) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;

    if (isFoil) {
      const src = c.createBufferSource();
      src.buffer = makeNoiseBuffer(c, 0.16, false);
      const bp = c.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(3400, now);
      bp.frequency.exponentialRampToValueAtTime(5200, now + 0.12);
      bp.Q.value = 1.8;
      const g = c.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.09, now + 0.018);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      src.connect(bp);
      bp.connect(g);
      g.connect(masterGain);
      src.start(now);
    }

    // Hollow rubbery balloon bounce pitch bend
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sine';
    const base = isFoil ? 235 : 155 + Math.random() * 35;
    osc.frequency.setValueAtTime(base * 0.85, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.48, now + 0.045);
    osc.frequency.exponentialRampToValueAtTime(base * 0.72, now + 0.18);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(isFoil ? 0.06 : 0.12, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.19);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.21);
  }

  // -------------------------------------------------------------------------
  // 10. Gift Box Gentle Shake & Ribbon Rustle
  // -------------------------------------------------------------------------
  function playGiftShake() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;

    // Paper & ribbon rustle
    const src = c.createBufferSource();
    src.buffer = makeNoiseBuffer(c, 0.22, false);
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2100;
    bp.Q.value = 1.4;
    const g = c.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.075, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.20);
    src.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    src.start(now);

    // Subtle muffled mystery thumps inside box
    [0.02, 0.10].forEach((off, idx) => {
      const osc = c.createOscillator();
      const og = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(idx === 0 ? 190 : 230, now + off);
      osc.frequency.exponentialRampToValueAtTime(88, now + off + 0.05);
      og.gain.setValueAtTime(0.065, now + off);
      og.gain.exponentialRampToValueAtTime(0.001, now + off + 0.06);
      osc.connect(og);
      og.connect(masterGain);
      osc.start(now + off);
      osc.stop(now + off + 0.07);
    });
  }

  // -------------------------------------------------------------------------
  // 11. Subtle Warm Oak Floorboard Footstep
  // -------------------------------------------------------------------------
  function playFootstep(stepIndex = 0) {
    if (ambientMuted) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const alt = stepIndex % 2 === 0 ? 1.0 : 0.91;

    // Soft cushioned heel thud on wood
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118 * alt, now);
    osc.frequency.exponentialRampToValueAtTime(48 * alt, now + 0.065);
    g.gain.setValueAtTime(0.0005, now);
    g.gain.linearRampToValueAtTime(0.042, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0005, now + 0.075);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.085);

    // Subtle dry oak surface tap
    const tap = c.createBufferSource();
    tap.buffer = makeNoiseBuffer(c, 0.045, true);
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 540 * alt;
    const tg = c.createGain();
    tg.gain.setValueAtTime(0.048, now);
    tg.gain.exponentialRampToValueAtTime(0.0008, now + 0.04);
    tap.connect(lp);
    lp.connect(tg);
    tg.connect(masterGain);
    tap.start(now);
  }

  // -------------------------------------------------------------------------
  // 12. Real Recorded Cat Meow & Soft Purr (lazy-loaded, with synth fallback)
  // -------------------------------------------------------------------------
  const catAudio = {
    blue: null,
    torbie: null,
    purr: null,
    purrTimer: 0,
  };
  function getCatAudio(key, src) {
    if (typeof Audio === 'undefined') return null;
    if (!catAudio[key]) {
      const a = new Audio(src);
      a.preload = 'none';
      catAudio[key] = a;
    }
    return catAudio[key];
  }

  function playSynthCatMeow(catId = 'torbie') {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const isBlue = catId === 'blue';
    const base = isBlue ? 470 : 620;
    const peak = isBlue ? 640 : 880;
    const end = isBlue ? 410 : 515;
    const dur = isBlue ? 0.42 : 0.36;

    const osc = c.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(peak, now + dur * 0.34);
    osc.frequency.exponentialRampToValueAtTime(end, now + dur);

    const osc2 = c.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(base * 2.0, now);
    osc2.frequency.exponentialRampToValueAtTime(peak * 2.0, now + dur * 0.34);
    osc2.frequency.exponentialRampToValueAtTime(end * 1.9, now + dur);

    // Formant bandpass moving "m-ee-ow"
    const formant = c.createBiquadFilter();
    formant.type = 'bandpass';
    formant.Q.value = 3.2;
    formant.frequency.setValueAtTime(isBlue ? 780 : 960, now);
    formant.frequency.exponentialRampToValueAtTime(isBlue ? 1480 : 1850, now + dur * 0.36);
    formant.frequency.exponentialRampToValueAtTime(isBlue ? 880 : 1080, now + dur);

    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2400;

    const g = c.createGain();
    g.gain.setValueAtTime(0.0005, now);
    g.gain.linearRampToValueAtTime(isBlue ? 0.09 : 0.075, now + 0.06);
    g.gain.exponentialRampToValueAtTime(isBlue ? 0.065 : 0.055, now + dur * 0.65);
    g.gain.exponentialRampToValueAtTime(0.0005, now + dur + 0.04);

    // Tiny breathy puff at start
    const breath = c.createBufferSource();
    breath.buffer = makeNoiseBuffer(c, 0.16, true);
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = isBlue ? 1100 : 1400;
    bp.Q.value = 1.6;
    const bg = c.createGain();
    bg.gain.setValueAtTime(0.0005, now);
    bg.gain.linearRampToValueAtTime(0.04, now + 0.04);
    bg.gain.exponentialRampToValueAtTime(0.0005, now + 0.15);

    osc.connect(formant);
    osc2.connect(formant);
    formant.connect(lp);
    lp.connect(g);
    g.connect(masterGain);
    const rev = ensureReverb(c);
    if (rev) g.connect(rev);

    breath.connect(bp);
    bp.connect(bg);
    bg.connect(masterGain);

    osc.start(now);
    osc2.start(now);
    breath.start(now);
    osc.stop(now + dur + 0.06);
    osc2.stop(now + dur + 0.06);
    breath.stop(now + 0.16);
  }

  function playCatMeow(catId = 'torbie') {
    const isBlue = catId === 'blue';
    const src = isBlue ? './assets/music/cat-meow-blue.mp3' : './assets/music/cat-meow-torbie.mp3';
    const audio = getCatAudio(isBlue ? 'blue' : 'torbie', src);
    if (audio) {
      try {
        audio.volume = isBlue ? 0.72 : 0.76;
        audio.playbackRate = (isBlue ? 0.94 : 1.0) + Math.random() * 0.12;
        audio.currentTime = 0;
        audio.play().catch(() => playSynthCatMeow(catId));
        return;
      } catch {
        // fallback below
      }
    }
    playSynthCatMeow(catId);
  }

  function playSynthCatPurr() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    const dur = 1.85;

    const src = c.createBufferSource();
    src.buffer = makeNoiseBuffer(c, dur, true);

    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 165;
    lp.Q.value = 1.8;

    const env = c.createGain();
    env.gain.setValueAtTime(0.0005, now);
    env.gain.linearRampToValueAtTime(0.20, now + 0.25);
    env.gain.setValueAtTime(0.18, now + dur - 0.45);
    env.gain.exponentialRampToValueAtTime(0.0005, now + dur);

    // 26Hz rhythmic purr tremor LFO
    const lfo = c.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 25.5;
    const lfoGain = c.createGain();
    lfoGain.gain.value = 0.085;
    lfo.connect(lfoGain);
    lfoGain.connect(env.gain);

    src.connect(lp);
    lp.connect(env);
    env.connect(masterGain);

    src.start(now);
    lfo.start(now);
    src.stop(now + dur + 0.05);
    lfo.stop(now + dur + 0.05);
  }

  function playCatPurr() {
    const audio = getCatAudio('purr', './assets/music/cat-purr.mp3');
    if (audio) {
      try {
        audio.volume = 0.62;
        audio.loop = true;
        if (audio.paused) {
          audio.currentTime = 0;
          audio.play().catch(() => playSynthCatPurr());
        }
        clearTimeout(catAudio.purrTimer);
        catAudio.purrTimer = setTimeout(() => {
          try { audio.pause(); } catch { /* ignore */ }
        }, 2600);
        return;
      } catch {
        // fallback below
      }
    }
    playSynthCatPurr();
  }

  function playTreatCrunch() {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime;
    [0.42, 0.92, 1.48].forEach((off, idx) => {
      const dur = 0.11;
      const src = c.createBufferSource();
      src.buffer = makeNoiseBuffer(c, dur, false);
      const bp = c.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1650 + idx * 140, now + off);
      bp.Q.value = 1.6;
      const g = c.createGain();
      g.gain.setValueAtTime(0.0005, now + off);
      g.gain.linearRampToValueAtTime(0.085, now + off + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0005, now + off + dur);
      src.connect(bp);
      bp.connect(g);
      g.connect(masterGain);
      src.start(now + off);
      src.stop(now + off + dur + 0.02);
    });
  }

  return {
    startAmbient,
    playDoorOpen,
    playNeedleDrop,
    startProjectorHum,
    stopProjectorHum,
    playCandleWish,
    playNotePencil,
    pluckGuitarString,
    playAmpSwitch,
    playLampClick,
    playCandleLight,
    playCandleBlow,
    playAlarmClockRing,
    playCeramicTap,
    playFabricRustle,
    playStarChime,
    playTreeChime,
    playBalloonTap,
    playGiftShake,
    playFootstep,
    playCatMeow,
    playCatPurr,
    playTreatCrunch,
    setAmbientDucked(ducked) {
      ambientDucked = Boolean(ducked);
      updateAmbientGain(0.45);
    },
    setAmbientMuted(muted) {
      ambientMuted = Boolean(muted);
      updateAmbientGain(0.3);
      if (projectorNodes && ctx) {
        projectorNodes.gain.gain.setTargetAtTime(ambientMuted ? 0 : 0.018, ctx.currentTime, 0.12);
      }
    },
    isAmbientMuted() {
      return ambientMuted;
    },
  };
}
