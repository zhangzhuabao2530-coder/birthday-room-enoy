// Warm, airy, soothing felt-piano & Rhodes procedural vinyl music engine (Web Audio API)
// Plays gentle curated compositions for each of the 5 vinyl records when no external MP3 is attached.

function midiToFreq(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

// 5 distinct warm, light, soothing compositions (MIDI notes)
const TRACKS = [
  {
    // NO. 01 玫瑰色序曲 — Warm, light, sunlit café waltz (C major / Fmaj7)
    bpm: 76,
    chords: [
      [53, 60, 64, 69], // Fmaj7
      [52, 59, 62, 67], // Em7
      [50, 57, 60, 64], // Dm9
      [48, 55, 59, 64], // Cmaj7
    ],
    melody: [
      [0, 76, 1.5], [1.5, 74, 0.5], [2, 72, 1.0], [3, 69, 1.0],
      [4, 74, 1.5], [5.5, 72, 0.5], [6, 71, 1.5], [7.5, 67, 0.5],
      [8, 72, 1.5], [9.5, 69, 0.5], [10, 67, 1.0], [11, 69, 1.0],
      [12, 71, 1.5], [13.5, 72, 0.5], [14, 76, 2.0],
    ],
  },
  {
    // NO. 02 燭光圓舞曲 — Gentle glowing birthday lullaby (G major)
    bpm: 72,
    chords: [
      [55, 62, 66, 71], // Gmaj7
      [52, 59, 62, 67], // Em7
      [48, 55, 59, 64], // Cmaj7
      [50, 57, 62, 66], // Dmaj7
    ],
    melody: [
      [0, 74, 1.5], [1.5, 76, 0.5], [2, 78, 1.5], [3.5, 74, 0.5],
      [4, 71, 1.5], [5.5, 74, 0.5], [6, 76, 2.0],
      [8, 76, 1.0], [9, 74, 1.0], [10, 71, 1.0], [11, 69, 1.0],
      [12, 71, 1.5], [13.5, 74, 0.5], [14, 74, 2.0],
    ],
  },
  {
    // NO. 03 月光來信 — Dreamy starry night felt piano (Eb major / C minor)
    bpm: 68,
    chords: [
      [51, 58, 62, 67], // Ebmaj7
      [48, 55, 58, 62], // Cm9
      [53, 60, 63, 67], // Fm9
      [46, 53, 58, 62], // Bb6
    ],
    melody: [
      [0, 74, 2.0], [2, 75, 1.0], [3, 79, 1.0],
      [4, 77, 1.5], [5.5, 75, 0.5], [6, 74, 2.0],
      [8, 72, 1.5], [9.5, 74, 0.5], [10, 75, 1.5], [11.5, 72, 0.5],
      [12, 74, 2.0], [14, 70, 2.0],
    ],
  },
  {
    // NO. 04 午後紅茶與雲 — Breezy floating afternoon chords (D major)
    bpm: 80,
    chords: [
      [50, 57, 61, 66], // Dmaj7
      [47, 54, 57, 61], // Bm9
      [55, 62, 66, 69], // Gmaj9
      [57, 61, 64, 67], // A7sus
    ],
    melody: [
      [0, 78, 1.0], [1, 76, 1.0], [2, 73, 1.5], [3.5, 74, 0.5],
      [4, 76, 1.5], [5.5, 73, 0.5], [6, 71, 2.0],
      [8, 74, 1.0], [9, 76, 1.0], [10, 78, 1.5], [11.5, 76, 0.5],
      [12, 74, 1.5], [13.5, 73, 0.5], [14, 73, 2.0],
    ],
  },
  {
    // NO. 05 星屑放映室 — Nostalgic cinema epilogue (F major)
    bpm: 70,
    chords: [
      [53, 60, 64, 67], // Fmaj9
      [50, 57, 60, 65], // Dm7
      [46, 53, 57, 62], // Bbmaj7
      [48, 55, 60, 64], // C6
    ],
    melody: [
      [0, 77, 1.5], [1.5, 76, 0.5], [2, 72, 2.0],
      [4, 74, 1.5], [5.5, 72, 0.5], [6, 69, 2.0],
      [8, 70, 1.5], [9.5, 72, 0.5], [10, 74, 1.5], [11.5, 77, 0.5],
      [12, 76, 2.0], [14, 72, 2.0],
    ],
  },
];

export function createVinylSynth() {
  let ctx = null;
  let masterGain = null;
  let lowpass = null;
  let delayNode = null;
  let delayFeedback = null;
  let crackleNode = null;
  let crackleGain = null;

  let playing = false;
  let muted = false;
  let targetVolume = 1.0;
  let trackIndex = 0;
  let stepTimer = 0;
  let nextBeatTime = 0;
  let currentBeat = 0;

  function ensureAudio() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();

    masterGain = ctx.createGain();
    masterGain.gain.value = 0;

    // Warm felt-piano lowpass filter
    lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 2600;
    lowpass.Q.value = 0.5;

    // Subtle dreamy tape delay for airy space
    delayNode = ctx.createDelay(1.0);
    delayNode.delayTime.value = 0.36;
    delayFeedback = ctx.createGain();
    delayFeedback.gain.value = 0.24;
    const delayWet = ctx.createGain();
    delayWet.gain.value = 0.22;
    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.value = 1600;

    lowpass.connect(masterGain);
    lowpass.connect(delayNode);
    delayNode.connect(delayFilter);
    delayFilter.connect(delayFeedback);
    delayFeedback.connect(delayNode);
    delayFilter.connect(delayWet);
    delayWet.connect(masterGain);

    masterGain.connect(ctx.destination);

    // Ultra-gentle warm vinyl surface texture
    const len = Math.floor(ctx.sampleRate * 3.0);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const pop = Math.random() < 0.00055 ? (Math.random() * 2 - 1) * 0.22 : 0;
      ch[i] = (Math.random() * 2 - 1) * 0.008 + pop;
    }
    crackleNode = ctx.createBufferSource();
    crackleNode.buffer = buf;
    crackleNode.loop = true;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 2200;
    hp.Q.value = 0.9;
    crackleGain = ctx.createGain();
    crackleGain.gain.value = 0.12;
    crackleNode.connect(hp);
    hp.connect(crackleGain);
    crackleGain.connect(masterGain);
    crackleNode.start();

    return ctx;
  }

  function playWarmNote(freq, startTime, duration, velocity = 0.14, isMelody = false) {
    if (!ctx || !lowpass) return;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * (isMelody ? 2.0 : 1.0015), startTime);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = isMelody ? 0.12 : 0.16;

    // Gentle felt hammer attack & smooth natural decay
    const peak = velocity * (0.92 + Math.random() * 0.16);
    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(peak, startTime + (isMelody ? 0.025 : 0.06));
    g.gain.exponentialRampToValueAtTime(peak * 0.42, startTime + duration * 0.55);
    g.gain.exponentialRampToValueAtTime(0.0006, startTime + duration + 0.45);

    osc1.connect(g);
    osc2.connect(osc2Gain);
    osc2Gain.connect(g);
    g.connect(lowpass);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.52);
    osc2.stop(startTime + duration + 0.52);
  }

  function scheduleAhead() {
    if (!playing || !ctx) return;
    if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
      ctx.resume().catch(() => {});
    }
    const track = TRACKS[trackIndex % TRACKS.length];
    const secPerBeat = 60 / track.bpm;
    const loopBeats = 16;

    while (nextBeatTime < ctx.currentTime + 0.35) {
      const beatInLoop = currentBeat % loopBeats;

      // Play lush arpeggiated warm chord at start of every 4-beat bar
      if (beatInLoop % 4 === 0) {
        const chordIdx = Math.floor(beatInLoop / 4) % track.chords.length;
        const chord = track.chords[chordIdx];
        chord.forEach((midi, idx) => {
          const strum = idx * 0.055;
          playWarmNote(midiToFreq(midi), nextBeatTime + strum, secPerBeat * 3.7, idx === 0 ? 0.11 : 0.072, false);
        });
      }

      // Soft pulsing bass/mid accompaniment on beat 2.5 for light buoyancy
      if (beatInLoop % 4 === 2) {
        const chordIdx = Math.floor(beatInLoop / 4) % track.chords.length;
        const chord = track.chords[chordIdx];
        playWarmNote(midiToFreq(chord[2]), nextBeatTime + secPerBeat * 0.5, secPerBeat * 1.4, 0.045, false);
      }

      // Trigger melody notes falling within this beat
      for (const [mBeat, midi, durBeats] of track.melody) {
        if (mBeat >= beatInLoop && mBeat < beatInLoop + 1) {
          const offset = (mBeat - beatInLoop) * secPerBeat;
          playWarmNote(midiToFreq(midi), nextBeatTime + offset, durBeats * secPerBeat * 1.15, 0.095, true);
        }
      }

      nextBeatTime += secPerBeat;
      currentBeat += 1;
    }
  }

  function applyGain(rampSec = 0.45) {
    if (!ctx || !masterGain) return;
    if (playing && !muted && (ctx.state === 'suspended' || ctx.state === 'interrupted')) {
      ctx.resume().catch(() => {});
    }
    const val = playing && !muted ? Math.max(0, Math.min(1, targetVolume)) * 0.55 : 0;
    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(masterGain.gain.value, now);
    masterGain.gain.linearRampToValueAtTime(val, now + rampSec);
  }

  return {
    play(index = 0) {
      const c = ensureAudio();
      if (!c) return;
      const changed = trackIndex !== index;
      trackIndex = ((index % TRACKS.length) + TRACKS.length) % TRACKS.length;
      if (!playing || changed) {
        playing = true;
        currentBeat = 0;
        nextBeatTime = c.currentTime + 0.08;
        if (!stepTimer) {
          stepTimer = window.setInterval(scheduleAhead, 140);
        }
        scheduleAhead();
      }
      applyGain(0.6);
    },
    pause(fadeSec = 0.35) {
      if (!playing) return;
      playing = false;
      if (stepTimer) {
        clearInterval(stepTimer);
        stepTimer = 0;
      }
      applyGain(fadeSec);
    },
    setVolume(vol, fadeSec = 0.38) {
      targetVolume = Math.max(0, Math.min(1, vol));
      applyGain(fadeSec);
    },
    setMuted(isMuted) {
      muted = Boolean(isMuted);
      applyGain(0.2);
    },
    resume() {
      if (!ctx || !playing) return;
      if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
        ctx.resume().catch(() => {});
      }
      applyGain(0.25);
    },
    get isPlaying() {
      return playing;
    },
  };
}
