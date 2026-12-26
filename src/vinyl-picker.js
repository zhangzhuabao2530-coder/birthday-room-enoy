import * as T from 'three';
import { createVinylSynth } from './vinyl-synth.js';

// Audio files are relative to dist/index.html, for example ./assets/music/birthday.mp3.
export const RECORDS = [
  {
    code: 'NO. 01',
    title: '写给黄淮',
    side: 'SIDE A · 33⅓ RPM',
    mood: '解忧邵帅 · 民谣吉他',
    quote: '“你是我患得患失的梦，我是你可有可无的人。”',
    label: './assets/furniture/vinyl-xie-gei-huang-huai.jpg',
    audio: './assets/music/xie-gei-huang-huai.m4a',
  },
  {
    code: 'NO. 02',
    title: '和不开心打架',
    side: 'SIDE A · 33⅓ RPM',
    mood: '蜜蜂 · Demo',
    quote: '“把所有的不开心都赶走，今天只要快乐。”',
    label: './assets/furniture/vinyl-he-bu-kai-xin-da-jia.jpg',
    audio: './assets/music/he-bu-kai-xin-da-jia.mp3',
  },
  {
    code: 'NO. 03',
    title: '和你',
    side: 'SIDE A · 33⅓ RPM',
    mood: '余佳运 · 温柔情歌',
    quote: '“想和你一起走过每一个晴朗的日子。”',
    label: './assets/furniture/vinyl-he-ni.jpg',
    audio: './assets/music/he-ni.m4a',
  },
  {
    code: 'NO. 04',
    title: '晴天',
    side: 'SIDE A · 33⅓ RPM',
    mood: '周杰伦 · 叶惠美',
    quote: '“故事的小黄花，从出生那年就飘着。”',
    label: './assets/furniture/vinyl-qing-tian.jpg',
    audio: './assets/music/qing-tian.m4a',
  },
  {
    code: 'NO. 05',
    title: '等你下课',
    side: 'SIDE B · 33⅓ RPM',
    mood: '周杰伦 · 青春旋律',
    quote: '“躺在你学校的操场看星空，教室里的灯还亮着你没走。”',
    label: './assets/furniture/vinyl-deng-ni-xia-ke.jpg',
    audio: './assets/music/deng-ni-xia-ke.m4a',
  },
];

const SLOT_COUNT = 7;

function mod(n, m) {
  return ((n % m) + m) % m;
}

export function createRecordPlayer(audio, report) {
  let request = 0;
  const fail = () => report('播放失败，请重试');
  audio.addEventListener('error', () => {
    if (audio.getAttribute('src') && audio.error) fail();
  });
  audio.addEventListener('ended', () => report('播放结束'));

  return function playRecord(source) {
    const current = ++request;
    audio.pause();
    if (!source) {
      audio.removeAttribute('src');
      audio.load();
      report('已就绪（可导入本地音频）');
      return;
    }
    audio.src = source;
    report('正在加载音频…');
    audio.play().then(
      () => { if (current === request && !audio.error) report('正在播放'); },
      () => { if (current === request) fail(); },
    );
  };
}

export function createVinylPicker({ shelf, canvas, rig, onOpen, onClose, onEquip }) {
  const recordMesh = shelf.getObjectByName('turntable-record');
  const fullDiscOverlay = new T.Mesh(
    new T.CircleGeometry(0.100, 64),
    new T.MeshStandardMaterial({ roughness: 0.44, metalness: 0.06 }),
  );
  fullDiscOverlay.name = 'turntable-record-label';
  fullDiscOverlay.rotation.x = -Math.PI / 2;
  fullDiscOverlay.position.y = 0.0016;
  fullDiscOverlay.visible = false;
  fullDiscOverlay.raycast = () => {};
  recordMesh.add(fullDiscOverlay);

  const dialog = document.createElement('dialog');
  dialog.id = 'vinyl-picker';
  dialog.tabIndex = -1;
  dialog.setAttribute('aria-labelledby', 'vinyl-heading');
  dialog.innerHTML = `
    <div class="vinyl-shell">
      <div class="vinyl-ambient-glow" aria-hidden="true"></div>

      <header class="vinyl-editorial" data-mounted="false">
        <div class="vinyl-eyebrow">
          <span class="vinyl-live-dot" aria-hidden="true"></span>
          <span class="vinyl-eyebrow-text">黑胶唱片馆 · 01 / 05</span>
        </div>
        <h2 id="vinyl-heading" class="vinyl-title"></h2>
        <div class="vinyl-rule" aria-hidden="true"></div>
        <dl class="vinyl-meta-grid">
          <dt>氛围</dt><dd class="vinyl-meta-mood"></dd>
          <dt>规格</dt><dd class="vinyl-meta-side"></dd>
          <dt>状态</dt><dd class="vinyl-meta-audio" role="status"></dd>
        </dl>
      </header>

      <div class="vinyl-top-actions">
        <button type="button" class="vinyl-pill-btn vinyl-import-btn">导入音频</button>
        <button type="button" class="vinyl-pill-btn vinyl-mute-btn" aria-pressed="false">声音</button>
        <button type="button" class="vinyl-pill-btn vinyl-close" aria-label="关闭唱片选择器">×</button>
        <input type="file" class="vinyl-file-input" accept="audio/*" hidden aria-label="为这张唱片导入本地音频">
      </div>

      <div class="vinyl-stage" role="group" aria-label="黑胶唱片轮播">
        <div class="vinyl-sketch-wrap" aria-hidden="true">
          <svg class="vinyl-sketch-svg" viewBox="0 0 420 420" fill="none">
            <path class="vinyl-sketch-path vinyl-sketch-path--outer"
              d="M 212 16 C 324 14, 405 98, 404 208 C 403 319, 317 404, 208 403 C 96 402, 16 322, 18 209 C 20 99, 104 20, 218 19" />
            <path class="vinyl-sketch-path vinyl-sketch-path--inner"
              d="M 206 25 C 314 23, 396 105, 395 212 C 394 316, 312 396, 204 395 C 101 394, 24 314, 25 210 C 26 104, 108 26, 211 26" />
          </svg>
        </div>
      </div>

      <footer class="vinyl-bottom">
        <p class="vinyl-quote"></p>
        <div class="vinyl-controls-row">
          <button type="button" class="vinyl-pill-btn vinyl-step-btn" data-step="-1" aria-label="上一张唱片">←</button>
          <button type="button" class="vinyl-pill-btn vinyl-confirm">播放唱片</button>
          <button type="button" class="vinyl-pill-btn vinyl-step-btn" data-step="1" aria-label="下一张唱片">→</button>
        </div>
        <p class="vinyl-hint">拖拽或滚动切换 · 点击中间唱片开始播放</p>
      </footer>
    </div>
  `;
  document.body.append(dialog);

  const stage = dialog.querySelector('.vinyl-stage');
  const sketchWrap = dialog.querySelector('.vinyl-sketch-wrap');
  const editorial = dialog.querySelector('.vinyl-editorial');
  const eyebrowText = dialog.querySelector('.vinyl-eyebrow-text');
  const titleEl = dialog.querySelector('.vinyl-title');
  const moodEl = dialog.querySelector('.vinyl-meta-mood');
  const sideEl = dialog.querySelector('.vinyl-meta-side');
  const audioEl = dialog.querySelector('.vinyl-meta-audio');
  const quoteEl = dialog.querySelector('.vinyl-quote');
  const closeBtn = dialog.querySelector('.vinyl-close');
  const confirmBtn = dialog.querySelector('.vinyl-confirm');
  const importBtn = dialog.querySelector('.vinyl-import-btn');
  const muteBtn = dialog.querySelector('.vinyl-mute-btn');
  const fileInput = dialog.querySelector('.vinyl-file-input');
  const stepBtns = [...dialog.querySelectorAll('[data-step]')];

  const audio = new Audio();
  audio.preload = 'none';
  audio.loop = true;
  const synth = createVinylSynth();
  let usingSynth = false;

  const customAudioUrls = new Array(RECORDS.length).fill(null);
  const customAudioNames = new Array(RECORDS.length).fill(null);
  const textureLoader = new T.TextureLoader();

  let installed = 0;
  let playback = '已就绪（可导入本地音频）';
  let pos = 0;
  let targetPos = 0;
  let springVel = 0;
  let activeAbsIndex = 0;
  let lastEditorialRecord = -1;
  let rafId = 0;
  let lastTime = 0;
  let discSizePx = 320;
  let pointer = null;
  let dragging = false;
  let dragVelocity = 0;
  let wheelCarry = 0;
  let wheelCooldown = 0;
  let sketchNeedsRedraw = true;
  let closingTimer = 0;
  let reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  let equippedThisSession = false;
  let pausedByProjection = false;
  let ducked = false;
  let fadeRaf = 0;

  function fadeVolume(target, durationMs, onDone) {
    if (fadeRaf) {
      cancelAnimationFrame(fadeRaf);
      fadeRaf = 0;
    }
    const clampedTarget = Math.max(0, Math.min(1, target));
    const startVol = audio.volume;
    if (durationMs <= 0 || Math.abs(startVol - clampedTarget) < 0.01) {
      audio.volume = clampedTarget;
      onDone?.();
      return;
    }
    const startTime = performance.now();
    function step(now) {
      const t = Math.min(1, (now - startTime) / durationMs);
      audio.volume = startVol + (clampedTarget - startVol) * t;
      if (t < 1) {
        fadeRaf = requestAnimationFrame(step);
      } else {
        fadeRaf = 0;
        onDone?.();
      }
    }
    fadeRaf = requestAnimationFrame(step);
  }

  const playRecord = createRecordPlayer(audio, message => {
    playback = message;
    updateEditorial(false);
  });

  function getAudioSource(index) {
    return customAudioUrls[index] || RECORDS[index].audio;
  }

  // Lazy-load 3D textures for full-bleed picture discs so they don't slow down initial room boot
  const textures = new Array(RECORDS.length).fill(null);
  function ensureTexture(index) {
    if (textures[index] || !RECORDS[index]?.label) return textures[index];
    textures[index] = textureLoader.load(RECORDS[index].label, loaded => {
      loaded.colorSpace = T.SRGBColorSpace;
      loaded.anisotropy = 4;
      if (installed === index) mountRecord();
    });
    return textures[index];
  }
  function ensureTexturesLoaded() {
    for (let i = 0; i < RECORDS.length; i++) ensureTexture(i);
  }

  function mountRecord() {
    const tex = ensureTexture(installed);
    fullDiscOverlay.visible = Boolean(tex?.image);
    fullDiscOverlay.material.map = tex?.image ? tex : null;
    fullDiscOverlay.material.needsUpdate = true;
  }

  // Create 7 virtual disc slots for seamless infinite diagonal looping
  const slots = Array.from({ length: SLOT_COUNT }, () => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'vinyl-disc';
    button.innerHTML = `
      <span class="vinyl-disc-body">
        <span class="vinyl-art"></span>
        <span class="vinyl-grooves" aria-hidden="true"></span>
        <span class="vinyl-sheen" aria-hidden="true"></span>
        <span class="vinyl-hub-ring" aria-hidden="true"></span>
        <span class="vinyl-spindle-hole" aria-hidden="true"></span>
      </span>
    `;
    const art = button.querySelector('.vinyl-art');
    const sheen = button.querySelector('.vinyl-sheen');
    stage.append(button);

    const slot = {
      button,
      art,
      sheen,
      absIndex: null,
      recordIndex: -1,
      spinDeg: 0,
    };

    button.addEventListener('click', event => {
      if (dragging && event.detail !== 0) return;
      if (slot.absIndex === null) return;
      const dist = Math.abs(slot.absIndex - pos);
      if (dist < 0.25) {
        equipAndClose(slot.recordIndex);
      } else {
        goTo(slot.absIndex);
      }
    });

    return slot;
  });

  function measureStage() {
    const w = slots[0]?.button.offsetWidth;
    discSizePx = w > 40 ? w : 320;
  }

  function updateEditorial(animate = true) {
    const recIdx = mod(Math.round(targetPos), RECORDS.length);
    const rec = RECORDS[recIdx];
    const isMounted = recIdx === installed;

    editorial.dataset.mounted = String(isMounted);
    const indexLabel = String(recIdx + 1).padStart(2, '0');
    const totalLabel = String(RECORDS.length).padStart(2, '0');
    eyebrowText.textContent = isMounted
      ? `正在播放 · ${indexLabel} / ${totalLabel}`
      : `黑胶唱片馆 · ${indexLabel} / ${totalLabel}`;

    if (animate && lastEditorialRecord !== recIdx && !reducedMotion) {
      titleEl.classList.add('is-changing');
      quoteEl.classList.add('is-changing');
      requestAnimationFrame(() => {
        titleEl.textContent = rec.title;
        quoteEl.textContent = rec.quote;
        requestAnimationFrame(() => {
          titleEl.classList.remove('is-changing');
          quoteEl.classList.remove('is-changing');
        });
      });
    } else {
      titleEl.textContent = rec.title;
      quoteEl.textContent = rec.quote;
    }
    lastEditorialRecord = recIdx;

    moodEl.textContent = rec.mood;
    sideEl.textContent = rec.side;

    if (isMounted) {
      audioEl.textContent = audio.muted ? '已静音' : `正在播放 · ${playback}`;
    } else if (customAudioNames[recIdx]) {
      audioEl.textContent = `已导入 · ${customAudioNames[recIdx]}`;
    } else if (rec.audio) {
      audioEl.textContent = '已就绪 · 点击播放';
    } else {
      audioEl.textContent = '内置温暖黑胶 · 可导入本地音频';
    }

    confirmBtn.textContent = isMounted ? '正在播放 · 返回房间' : '播放唱片';
  }

  function triggerSketchDraw() {
    sketchWrap.classList.remove('is-drawn');
    if (reducedMotion) {
      sketchWrap.classList.add('is-drawn');
      sketchNeedsRedraw = false;
      return;
    }
    // Force SVG stroke-dashoffset restart cleanly
    void sketchWrap.offsetWidth;
    sketchWrap.classList.add('is-drawn');
    sketchNeedsRedraw = false;
  }

  function selectAndPlay(recIdx) {
    if (installed === recIdx) return;
    installed = recIdx;
    equippedThisSession = true;
    pausedByProjection = false;
    mountRecord();
    startPlaybackFor(installed, true);
    updateEditorial(true);
    onEquip?.(RECORDS[installed]);
  }

  function goTo(absIdx) {
    targetPos = Math.round(absIdx);
    if (reducedMotion) pos = targetPos;
    sketchNeedsRedraw = true;
    sketchWrap.classList.remove('is-drawn');
    const recIdx = mod(targetPos, RECORDS.length);
    if (recIdx !== installed) {
      selectAndPlay(recIdx);
    } else {
      updateEditorial(true);
    }
  }

  function stepBy(delta) {
    goTo(Math.round(targetPos) + delta);
  }

  function requestClose(equipping = false) {
    if (!dialog.open || closingTimer) return;
    if (reducedMotion) {
      dialog.close();
      return;
    }
    dialog.classList.add('is-closing');
    if (equipping) dialog.classList.add('is-equipping');
    closingTimer = window.setTimeout(() => {
      closingTimer = 0;
      dialog.classList.remove('is-closing', 'is-equipping');
      if (dialog.open) dialog.close();
    }, equipping ? 330 : 280);
  }

  function startPlaybackFor(recIdx, forceRestart = false) {
    const src = getAudioSource(recIdx);
    const vol = ducked ? 0.35 : 1;
    if (src) {
      usingSynth = false;
      synth.pause(0.2);
      if (forceRestart || !audio.src) {
        audio.volume = vol;
        playRecord(src);
      } else if (audio.paused) {
        audio.volume = vol;
        audio.play().catch(() => {});
      }
    } else {
      usingSynth = true;
      audio.pause();
      audio.removeAttribute('src');
      synth.setMuted(audio.muted);
      synth.setVolume(vol, 0.45);
      synth.play(recIdx);
      playback = '正在播放 · 内置黑胶';
    }
  }

  function equipAndClose(recIdx) {
    const changed = installed !== recIdx;
    installed = recIdx;
    equippedThisSession = true;
    pausedByProjection = false;
    mountRecord();
    startPlaybackFor(installed, changed);
    updateEditorial(false);
    onEquip?.(RECORDS[installed]);
    requestClose(true);
  }

  function layoutSlots(dt) {
    const centerIdx = Math.round(pos);
    if (centerIdx !== activeAbsIndex) {
      activeAbsIndex = centerIdx;
      sketchNeedsRedraw = true;
      sketchWrap.classList.remove('is-drawn');
      if (pointer) {
        targetPos = centerIdx;
        updateEditorial(true);
      }
    }

    const stepX = discSizePx * 0.84;
    const stepY = discSizePx * 0.285;
    const curveY = discSizePx * 0.032;

    for (let k = -3; k <= 3; k++) {
      const absIdx = centerIdx + k;
      const slotIdx = mod(absIdx, SLOT_COUNT);
      const recIdx = mod(absIdx, RECORDS.length);
      const slot = slots[slotIdx];
      const offset = absIdx - pos;
      const absOff = Math.abs(offset);

      slot.absIndex = absIdx;

      if (slot.recordIndex !== recIdx) {
        slot.recordIndex = recIdx;
        const rec = RECORDS[recIdx];
        slot.art.style.backgroundImage = `url("${rec.label}")`;
        slot.button.setAttribute('aria-label', `${rec.title}（${rec.mood}）`);
        slot.spinDeg = 0;
      }

      const isMounted = recIdx === installed;
      const isCenter = absOff < 0.25;
      slot.button.dataset.mounted = String(isMounted);
      slot.button.setAttribute('aria-pressed', String(isCenter));
      slot.button.tabIndex = isCenter ? 0 : -1;

      const tx = offset * stepX;
      const ty = -offset * stepY + offset * offset * curveY;
      const tz = -absOff * 135;
      const scale = Math.max(0.46, 1 - absOff * 0.185);
      const rx = 16 + absOff * 3.5;
      const ry = -12 - offset * 10.5;
      const rz = -6 + offset * 5.5;

      slot.button.style.transform =
        `translate3d(calc(-50% + ${tx.toFixed(2)}px), calc(-50% + ${ty.toFixed(2)}px), 0px) ` +
        `perspective(1200px) translateZ(${tz.toFixed(1)}px) ` +
        `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) ` +
        `scale(${scale.toFixed(4)})`;

      const fade = absOff > 2.05 ? Math.max(0, 1 - (absOff - 2.05) * 1.15) : 1;
      slot.button.style.opacity = fade.toFixed(3);
      slot.button.style.zIndex = String(Math.round(50 - absOff * 10));
      slot.button.style.pointerEvents = fade < 0.08 ? 'none' : 'auto';

      // Subtle parallax light reflection shift with carousel offset
      slot.sheen.style.transform = `rotate(${(-offset * 14).toFixed(1)}deg)`;

      // Slow vinyl spin for the centered active disc
      if (!reducedMotion && isCenter && !pointer) {
        slot.spinDeg = (slot.spinDeg + dt * 15) % 360;
      }
      slot.art.style.transform = `rotate(${slot.spinDeg.toFixed(2)}deg)`;
    }

    // Organic hand-drawn sketch ring tracks centered settle state
    const distToNearest = Math.abs(pos - centerIdx);
    const sketchAlpha = Math.max(0, 1 - distToNearest * 4.2);
    sketchWrap.style.opacity = sketchAlpha.toFixed(3);
    if (sketchNeedsRedraw && !pointer && distToNearest < 0.14) {
      triggerSketchDraw();
    }
  }

  function tick(now) {
    if (!dialog.open) {
      rafId = 0;
      return;
    }
    const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 1 / 60;
    lastTime = now;

    if (wheelCooldown > 0) wheelCooldown = Math.max(0, wheelCooldown - dt);

    if (!pointer) {
      const diff = targetPos - pos;
      if ((Math.abs(diff) < 0.0008 && Math.abs(springVel) < 0.004) || reducedMotion) {
        pos = targetPos;
        springVel = 0;
      } else {
        // Critically damped 2nd-order spring for organic ease-in-out glide
        const stiffness = 115;
        const damping = 21.5;
        const accel = diff * stiffness - springVel * damping;
        springVel += accel * dt;
        pos += springVel * dt;
      }
    }

    layoutSlots(dt);
    rafId = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (rafId) return;
    lastTime = 0;
    rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (!rafId) return;
    cancelAnimationFrame(rafId);
    rafId = 0;
  }

  // Pointer drag along the diagonal axis with inertia & spring snap
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    pointer = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      lastTime: performance.now(),
      startPos: pos,
    };
    dragging = false;
    dragVelocity = 0;
  });

  window.addEventListener('pointermove', event => {
    if (!pointer || event.pointerId !== pointer.id || !dialog.open) return;
    const dxTotal = event.clientX - pointer.startX;
    const dyTotal = event.clientY - pointer.startY;
    if (!dragging && Math.hypot(dxTotal, dyTotal) > 7) {
      dragging = true;
      stage.classList.add('is-dragging');
      sketchWrap.classList.remove('is-drawn');
      sketchNeedsRedraw = true;
    }
    if (!dragging) return;

    const now = performance.now();
    const dt = Math.max(0.004, (now - pointer.lastTime) / 1000);
    const step = Math.max(120, discSizePx * 0.84);
    // Project drag onto the diagonal axis (bottom-left to top-right)
    const projTotal = dxTotal * 0.92 - dyTotal * 0.36;
    const projDelta = (event.clientX - pointer.lastX) * 0.92 - (event.clientY - pointer.lastY) * 0.36;

    pos = pointer.startPos - projTotal / step;
    const instVel = -(projDelta / step) / dt;
    dragVelocity = dragVelocity * 0.65 + instVel * 0.35;

    pointer.lastX = event.clientX;
    pointer.lastY = event.clientY;
    pointer.lastTime = now;
  });

  function finishPointer(event) {
    if (!pointer || event.pointerId !== pointer.id) return;
    const wasDragging = dragging;
    pointer = null;
    stage.classList.remove('is-dragging');

    if (wasDragging) {
      const clampedVel = Math.max(-9, Math.min(9, dragVelocity));
      springVel = clampedVel * 0.45;
      const projected = pos + clampedVel * 0.16;
      targetPos = Math.round(projected);
      sketchNeedsRedraw = true;
      const recIdx = mod(targetPos, RECORDS.length);
      if (recIdx !== installed) {
        selectAndPlay(recIdx);
      } else {
        updateEditorial(true);
      }
      // Clear dragging flag after click event bubble phase
      setTimeout(() => { dragging = false; }, 0);
    }
  }

  window.addEventListener('pointerup', finishPointer);
  window.addEventListener('pointercancel', finishPointer);

  // Mouse wheel & trackpad horizontal/vertical scroll
  stage.addEventListener('wheel', event => {
    event.preventDefault();
    const raw = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (Math.abs(raw) < 1) return;

    wheelCarry += raw;
    if (Math.abs(wheelCarry) >= 42 && wheelCooldown <= 0) {
      stepBy(Math.sign(wheelCarry));
      wheelCarry = 0;
      wheelCooldown = 0.16;
    }
  }, { passive: false });

  // Button controls
  for (const btn of stepBtns) {
    btn.addEventListener('click', () => stepBy(Number(btn.dataset.step)));
  }

  confirmBtn.addEventListener('click', () => {
    const recIdx = mod(Math.round(targetPos), RECORDS.length);
    equipAndClose(recIdx);
  });

  importBtn.addEventListener('click', () => fileInput.click());

  fileInput.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    fileInput.value = '';
    if (!file) return;
    const recIdx = mod(Math.round(targetPos), RECORDS.length);
    if (customAudioUrls[recIdx]) URL.revokeObjectURL(customAudioUrls[recIdx]);
    customAudioUrls[recIdx] = URL.createObjectURL(file);
    customAudioNames[recIdx] = file.name.replace(/\.[^.]+$/, '').slice(0, 18);
    if (installed === recIdx) {
      startPlaybackFor(recIdx, true);
    }
    updateEditorial(false);
  });

  muteBtn.addEventListener('click', () => {
    audio.muted = !audio.muted;
    synth.setMuted(audio.muted);
    muteBtn.setAttribute('aria-pressed', String(audio.muted));
    muteBtn.textContent = audio.muted ? '已静音' : '声音';
    updateEditorial(false);
  });

  closeBtn.addEventListener('click', () => requestClose(false));

  // Click empty backdrop space (outside discs/controls) to close
  dialog.addEventListener('click', event => {
    if (event.target === dialog) requestClose(false);
  });

  dialog.addEventListener('close', () => {
    if (closingTimer) {
      clearTimeout(closingTimer);
      closingTimer = 0;
    }
    dialog.classList.remove('is-closing', 'is-equipping');
    pointer = null;
    dragging = false;
    springVel = 0;
    stage.classList.remove('is-dragging');
    stopLoop();
    rig.keys.clear();
    canvas.focus({ preventScroll: true });
    onClose?.({ equipped: equippedThisSession, record: RECORDS[installed] });
    equippedThisSession = false;
  });

  dialog.addEventListener('keydown', event => {
    const { key } = event;
    event.stopPropagation();
    if (key === 'ArrowLeft') {
      event.preventDefault();
      stepBy(-1);
    } else if (key === 'ArrowRight') {
      event.preventDefault();
      stepBy(1);
    } else if (key === 'Enter' && !event.target.closest('.vinyl-top-actions, .vinyl-step-btn')) {
      event.preventDefault();
      if (!event.repeat) confirmBtn.click();
    } else if (key === 'Escape') {
      event.preventDefault();
      requestClose(false);
    }
  });

  window.addEventListener('resize', () => {
    if (dialog.open) measureStage();
  });

  return {
    open() {
      if (dialog.open) return;
      ensureTexturesLoaded();
      reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
      rig.keys.clear();
      equippedThisSession = false;
      dialog.classList.remove('is-closing', 'is-equipping');
      // Subtle diagonal glide-in on open for fluid spatial continuity
      pos = reducedMotion ? installed : installed - 0.28;
      targetPos = installed;
      springVel = 0;
      activeAbsIndex = installed;
      lastEditorialRecord = -1;
      sketchNeedsRedraw = true;
      sketchWrap.classList.remove('is-drawn');
      dialog.showModal();
      measureStage();
      updateEditorial(false);
      layoutSlots(0);
      startLoop();
      dialog.focus({ preventScroll: true });
      onOpen?.();
    },
    startDefaultMusic() {
      pausedByProjection = false;
      mountRecord();
      startPlaybackFor(installed, false);
      updateEditorial(false);
    },
    pauseForProjection() {
      if (usingSynth) {
        if (!synth.isPlaying) {
          pausedByProjection = false;
          return;
        }
        pausedByProjection = true;
        synth.pause(0.35);
        return;
      }
      if (!audio.src || audio.paused) {
        pausedByProjection = false;
        return;
      }
      pausedByProjection = true;
      fadeVolume(0, 320, () => {
        if (pausedByProjection) audio.pause();
      });
    },
    resumeFromProjection() {
      if (!pausedByProjection) return;
      pausedByProjection = false;
      if (usingSynth) {
        synth.setVolume(ducked ? 0.35 : 1, 0.55);
        synth.play(installed);
        return;
      }
      if (!audio.src) return;
      audio.volume = 0;
      audio.play().then(() => {
        fadeVolume(ducked ? 0.35 : 1, 520);
      }).catch(() => {});
    },
    setDucking(isDucked) {
      ducked = Boolean(isDucked);
      if (pausedByProjection) return;
      if (usingSynth) {
        if (synth.isPlaying) synth.setVolume(ducked ? 0.65 : 1, 0.36);
        return;
      }
      if (!audio.src || audio.paused) return;
      fadeVolume(ducked ? 0.65 : 1, 360);
    },
    resumeAudio() {
      if (pausedByProjection) return;
      if (usingSynth) {
        if (synth.isPlaying) {
          synth.resume();
        } else {
          startPlaybackFor(installed, false);
        }
        return;
      }
      if (audio.src) {
        if (audio.paused && !audio.muted) {
          audio.play().catch(() => {});
        }
      } else {
        startPlaybackFor(installed, false);
      }
    },
    get isOpen() {
      return dialog.open;
    },
  };
}
