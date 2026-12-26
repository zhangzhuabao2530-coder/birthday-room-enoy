import { getFilmRolls } from './film-rolls-data.js';
import { createDarkroom3D } from './film-darkroom-3d.js';
import {
  playCanisterPick,
  playCanisterReturn,
  playFilmTick,
  playDevelopWash,
} from './film-sfx.js';

const DEVELOP_FILTERS = [
  { id: 'original', label: 'Original', css: 'none' },
  { id: 'portra', label: 'Warm Portra', css: 'sepia(0.18) saturate(1.16) contrast(1.04) brightness(1.03)' },
  { id: 'fuji', label: 'Fuji Green', css: 'hue-rotate(-8deg) saturate(1.12) contrast(1.06) brightness(0.98)' },
  { id: 'ilford', label: 'Darkroom B&W', css: 'grayscale(1) contrast(1.22) brightness(1.02)' },
  { id: 'dream', label: 'Soft Dream', css: 'sepia(0.14) contrast(0.94) brightness(1.08) saturate(1.15)' },
];

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function formatNowStamp() {
  const d = new Date();
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${months[d.getMonth()]} ${String(d.getDate()).padStart(2, '0')} · ${hh}:${mm}`;
}

export function createAlbumApp({ container, sharedState }) {
  let darkroomState = 'table'; // 'table' | 'inspect'
  let activeRollId = null;
  let developRollId = null;
  let activeFrameIndex = 0;
  let developOpen = false;
  let activeFilterId = 'original';
  let developTimer = 0;
  let developFrame = 0;
  const developedSources = new Map();

  // Per-roll user uploads & per-frame replacements
  const customUploadsByRoll = {};
  const frameOverrides = {};

  container.innerHTML = `
    <div class="dk-app" id="dk-app">
      <!-- 1. IMMERSIVE 3D DARKROOM VIEW -->
      <div class="dk-stage" id="dk-stage">
        <canvas class="dk-canvas" id="dk-canvas" aria-label="3D Darkroom Film Rolls"></canvas>
        <div class="dk-vignette" aria-hidden="true"></div>
        <div class="dk-grain" aria-hidden="true"></div>

        <!-- Top Minimalist Editorial HUD -->
        <header class="dk-hud-top">
          <div class="dk-meta-left" id="dk-meta-left">SCENE 04 — THE ROLLS</div>

          <div class="dk-hero-title" id="dk-hero-title">
            <h2>Four rolls, <em>one us</em></h2>
            <p>four rolls of film · every season we kept, wound up and waiting</p>
          </div>

          <div class="dk-hud-right">
            <span class="dk-meta-count" id="dk-meta-count">4 ROLLS · 20 FRAMES</span>
            <div class="dk-ghost-actions">
              <label class="dk-ghost-btn" title="Load local photos into this roll">
                <span>＋ Load Photos</span>
                <input type="file" id="dk-upload-input" accept="image/*" multiple hidden>
              </label>
              <button type="button" class="dk-ghost-btn dk-ghost-icon" id="dk-fullscreen-btn" title="Toggle Fullscreen Darkroom" aria-label="Toggle Fullscreen">⛶</button>
            </div>
          </div>
        </header>

        <!-- Bottom Minimalist Editorial HUD -->
        <div class="dk-hud-bottom">
          <button type="button" class="dk-back-btn" id="dk-back-table" hidden>← Return Roll · Pick Another</button>

          <div class="dk-prompt-wrap">
            <div class="dk-hover-pill" id="dk-hover-pill" hidden></div>
            <p class="dk-script-prompt" id="dk-script-prompt">pick a roll · tap to inspect</p>
          </div>

          <div class="dk-pull-micro" id="dk-pull-micro" hidden>
            <button type="button" class="dk-ghost-btn" id="dk-nudge-rewind" title="Rewind Film">◂ Rewind</button>
            <button type="button" class="dk-ghost-btn" id="dk-nudge-pull" title="Pull More Film">Pull ▸</button>
          </div>
        </div>

      </div>
        <!-- The developing tray is accessible from both camera and darkroom. -->
        <div class="dk-develop-overlay" id="dk-develop-overlay" hidden role="dialog" aria-modal="true" aria-label="Darkroom Film Developing">
          <div class="dk-develop-card">
            <div class="dk-develop-head">
              <span class="dk-dev-badge" id="dk-dev-badge">ROLL 01 · FRAME 01A</span>
              <span class="dk-dev-status" id="dk-dev-status">DEVELOPING…</span>
              <button type="button" class="dk-dev-close" id="dk-dev-close" aria-label="Close Developing Tray">×</button>
            </div>

            <div class="dk-develop-tray">
              <button type="button" class="dk-nav-arrow prev" id="dk-dev-prev" aria-label="Previous Frame">‹</button>

              <div class="dk-print-frame" id="dk-print-frame">
                <div class="dk-print-photo-box">
                  <img id="dk-dev-img" alt="Developed Print">
                  <div class="dk-safelight-veil" aria-hidden="true"></div>
                </div>
                <div class="dk-print-caption-bar">
                  <span class="dk-print-caption" id="dk-dev-caption"></span>
                  <span class="dk-print-date" id="dk-dev-date"></span>
                </div>
              </div>

              <button type="button" class="dk-nav-arrow next" id="dk-dev-next" aria-label="Next Frame">›</button>
            </div>

            <div class="dk-develop-controls">
              <div class="dk-filter-row" id="dk-filter-row" role="radiogroup" aria-label="Film Print Tones"></div>
              <div class="dk-dev-actions">
                <button type="button" class="dk-action-btn" id="dk-redevelop">🔄 Replay Develop</button>
                <label class="dk-action-btn">
                  <span>🖼️ Replace Frame</span>
                  <input type="file" id="dk-replace-input" accept="image/*" hidden>
                </label>
                <button type="button" class="dk-action-btn primary" id="dk-download-print">💾 Save Print</button>
              </div>
            </div>
          </div>
        </div>
    </div>
  `;

  const appRoot = container.querySelector('#dk-app');
  const dkCanvas = container.querySelector('#dk-canvas');
  const metaLeft = container.querySelector('#dk-meta-left');
  const heroTitle = container.querySelector('#dk-hero-title');
  const metaCount = container.querySelector('#dk-meta-count');
  const uploadInput = container.querySelector('#dk-upload-input');
  const fullscreenBtn = container.querySelector('#dk-fullscreen-btn');
  const backTableBtn = container.querySelector('#dk-back-table');
  const hoverPill = container.querySelector('#dk-hover-pill');
  const scriptPrompt = container.querySelector('#dk-script-prompt');
  const pullMicro = container.querySelector('#dk-pull-micro');
  const nudgeRewind = container.querySelector('#dk-nudge-rewind');
  const nudgePull = container.querySelector('#dk-nudge-pull');

  // Develop overlay elements
  const devOverlay = container.querySelector('#dk-develop-overlay');
  const devBadge = container.querySelector('#dk-dev-badge');
  const devStatus = container.querySelector('#dk-dev-status');
  const devClose = container.querySelector('#dk-dev-close');
  const devPrev = container.querySelector('#dk-dev-prev');
  const devNext = container.querySelector('#dk-dev-next');
  const printFrame = container.querySelector('#dk-print-frame');
  const devImg = container.querySelector('#dk-dev-img');
  const devCaption = container.querySelector('#dk-dev-caption');
  const devDate = container.querySelector('#dk-dev-date');
  const filterRow = container.querySelector('#dk-filter-row');
  const redevelopBtn = container.querySelector('#dk-redevelop');
  const replaceInput = container.querySelector('#dk-replace-input');
  const downloadPrintBtn = container.querySelector('#dk-download-print');

  let currentRolls = [];

  function applyDevelopedFlagsToRolls(rolls) {
    for (const roll of rolls) {
      const rollPrints = developedSources.get(roll.id);
      for (const photo of roll.photos) {
        const saved = rollPrints?.get(photo.id);
        const isDev = Boolean(saved && saved.src === photo.src);
        photo.developed = isDev;
        photo.developedFilterCss = isDev ? saved.filterCss : 'none';
      }
    }
    return rolls;
  }

  function syncRollsData() {
    currentRolls = applyDevelopedFlagsToRolls(
      getFilmRolls(sharedState, customUploadsByRoll, frameOverrides)
    );
    const totalFrames = currentRolls.reduce((sum, r) => sum + r.photos.length, 0);
    metaCount.textContent = `${currentRolls.length} ROLLS · ${totalFrames} FRAMES`;
    darkroom3D.setRolls(currentRolls);
    updateHudText();
  }

  function getActiveRoll() {
    return currentRolls.find(r => r.id === activeRollId) || null;
  }

  function updateHudText() {
    if (darkroomState === 'inspect') {
      const roll = getActiveRoll();
      metaLeft.textContent = roll
        ? `${roll.rollNo} · ${roll.title.toUpperCase()} · ${roll.cnTitle}`
        : 'SCENE 04 — THE ROLLS';
      heroTitle.classList.add('hidden');
      backTableBtn.hidden = false;
      pullMicro.hidden = false;
      scriptPrompt.textContent = 'drag to pull the strip out · tap a frame to develop';
    } else {
      metaLeft.textContent = 'SCENE 04 — THE ROLLS';
      heroTitle.classList.remove('hidden');
      backTableBtn.hidden = true;
      pullMicro.hidden = true;
      hoverPill.hidden = true;
      scriptPrompt.textContent = 'pick a roll · tap to inspect';
    }
  }

  function enterRollView(rollId) {
    activeRollId = rollId;
    darkroomState = 'inspect';
    playCanisterPick();
    darkroom3D.enterRoll(rollId);
    updateHudText();
  }

  function exitToTable() {
    if (darkroomState !== 'inspect') return;
    darkroomState = 'table';
    activeRollId = null;
    playCanisterReturn();
    darkroom3D.returnToTable();
    updateHudText();
  }

  // Darkroom developing modal
  function renderFilterPills() {
    filterRow.innerHTML = '';
    DEVELOP_FILTERS.forEach(f => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dk-filter-pill' + (f.id === activeFilterId ? ' active' : '');
      btn.textContent = f.label;
      btn.setAttribute('aria-checked', String(f.id === activeFilterId));
      btn.addEventListener('click', () => {
        activeFilterId = f.id;
        applyPrintFilter();
        renderFilterPills();
        // Keep the developed strip frame in sync with the chosen print filter
        const photo = getDevelopRoll()?.photos[activeFrameIndex];
        const saved = photo && developedSources.get(developRollId)?.get(photo.id);
        if (saved && saved.src === photo.src) {
          saved.filterCss = f.css;
          photo.developedFilterCss = f.css;
          darkroom3D.refreshActiveRoll();
        }
      });
      filterRow.appendChild(btn);
    });
  }

  function applyPrintFilter() {
    const f = DEVELOP_FILTERS.find(x => x.id === activeFilterId) || DEVELOP_FILTERS[0];
    devImg.style.setProperty('--print-filter', f.css);
  }

  function getDevelopRoll() {
    return currentRolls.find(roll => roll.id === developRollId);
  }

  function finishDevelopment() {
    printFrame.classList.add('developed');
    printFrame.classList.remove('developing');
    devStatus.textContent = 'DEVELOPED · READY';
  }

  function runDevelopAnimation() {
    const photo = getDevelopRoll()?.photos[activeFrameIndex];
    if (!photo) return;
    const rollId = developRollId;
    const f = DEVELOP_FILTERS.find(x => x.id === activeFilterId) || DEVELOP_FILTERS[0];
    let rollPrints = developedSources.get(rollId);
    if (!rollPrints) {
      rollPrints = new Map();
      developedSources.set(rollId, rollPrints);
    }
    rollPrints.set(photo.id, { src: photo.src, filterCss: f.css });
    photo.developed = true;
    photo.developedFilterCss = f.css;
    darkroom3D.refreshActiveRoll();
    clearTimeout(developTimer);
    cancelAnimationFrame(developFrame);
    printFrame.classList.remove('developed');
    printFrame.classList.add('developing');
    devStatus.textContent = 'DEVELOPING…';
    playDevelopWash();

    // Force reflow so animation restarts cleanly
    void printFrame.offsetWidth;
    developFrame = requestAnimationFrame(() => {
      printFrame.classList.add('developed');
    });
    developTimer = setTimeout(finishDevelopment, 1550);
  }

  function syncPrintOrientation() {
    if (!devImg.naturalWidth || !devImg.naturalHeight) return;
    printFrame.classList.toggle('is-portrait', devImg.naturalHeight > devImg.naturalWidth);
  }
  devImg.addEventListener('load', syncPrintOrientation);

  function openDevelopModal(rollId, frameIndex) {
    const roll = currentRolls.find(item => item.id === rollId);
    if (!roll || !roll.photos.length) return;
    developRollId = rollId;
    activeFrameIndex = ((frameIndex % roll.photos.length) + roll.photos.length) % roll.photos.length;
    const photo = roll.photos[activeFrameIndex];

    developOpen = true;
    devOverlay.hidden = false;
    devBadge.textContent = `${roll.rollNo} · ${roll.title} · ${photo.frameLabel || `${String(activeFrameIndex + 1).padStart(2, '0')}A`}`;
    devImg.src = photo.src;
    devImg.alt = photo.caption || 'Developed Photo';
    devCaption.textContent = photo.caption || '';
    devDate.textContent = photo.date || '';
    if (devImg.complete && devImg.naturalWidth > 0) syncPrintOrientation();

    applyPrintFilter();
    renderFilterPills();
    clearTimeout(developTimer);
    cancelAnimationFrame(developFrame);
    const saved = developedSources.get(rollId)?.get(photo.id);
    if (saved && saved.src === photo.src) finishDevelopment();
    else runDevelopAnimation();
  }

  function closeDevelopModal() {
    clearTimeout(developTimer);
    cancelAnimationFrame(developFrame);
    developOpen = false;
    devOverlay.hidden = true;
    darkroom3D.refreshActiveRoll();
  }

  devClose.addEventListener('click', closeDevelopModal);
  devOverlay.addEventListener('click', e => {
    if (e.target === devOverlay) closeDevelopModal();
  });
  devPrev.addEventListener('click', () => {
    openDevelopModal(developRollId, activeFrameIndex - 1);
  });
  devNext.addEventListener('click', () => {
    openDevelopModal(developRollId, activeFrameIndex + 1);
  });
  redevelopBtn.addEventListener('click', runDevelopAnimation);

  // Replace current frame with local image
  replaceInput.addEventListener('change', async () => {
    const file = replaceInput.files?.[0];
    replaceInput.value = '';
    if (!file) return;
    const roll = getDevelopRoll();
    const index = activeFrameIndex;
    const photo = roll?.photos[index];
    if (!photo) return;

    try {
      const dataUrl = await readFileAsDataUrl(file);
      const cleanName = file.name.replace(/\.[^.]+$/, '').slice(0, 24) || 'My Film Moment';
      frameOverrides[`${roll.id}:${photo.id}`] = {
        src: dataUrl,
        caption: cleanName,
        date: formatNowStamp(),
      };
      syncRollsData();
      const replacedIndex = getDevelopRoll()?.photos.findIndex(item => item.id === photo.id);
      if (developOpen && developRollId === roll.id && replacedIndex === activeFrameIndex) {
        openDevelopModal(roll.id, replacedIndex);
      }
    } catch {
      // Ignore read errors
    }
  });

  // Download framed print with active filter baked in
  downloadPrintBtn.addEventListener('click', () => {
    const roll = getDevelopRoll();
    const photo = roll?.photos?.[activeFrameIndex];
    if (!photo || !devImg.complete) return;

    const out = document.createElement('canvas');
    const pad = 44;
    const bottomExtra = 92;
    const imgW = Math.min(1200, Math.max(640, devImg.naturalWidth || 640));
    const imgH = Math.round(imgW * ((devImg.naturalHeight || 480) / Math.max(1, devImg.naturalWidth || 640)));
    out.width = imgW + pad * 2;
    out.height = imgH + pad + bottomExtra;
    const ctx = out.getContext('2d');

    // Warm archival photo paper background
    ctx.fillStyle = '#faf5eb';
    ctx.fillRect(0, 0, out.width, out.height);

    const f = DEVELOP_FILTERS.find(x => x.id === activeFilterId) || DEVELOP_FILTERS[0];
    ctx.save();
    ctx.filter = f.css === 'none' ? 'none' : f.css;
    ctx.drawImage(devImg, pad, pad, imgW, imgH);
    ctx.restore();

    // Subtle paper inner border
    ctx.strokeStyle = 'rgba(60, 42, 32, 0.14)';
    ctx.lineWidth = 2;
    ctx.strokeRect(pad, pad, imgW, imgH);

    // Caption & metadata footer
    ctx.fillStyle = '#3c2a22';
    ctx.font = '600 24px Georgia, "Songti SC", serif';
    ctx.fillText(photo.caption || '', pad, imgH + pad + 44);
    ctx.fillStyle = '#8b7364';
    ctx.font = '500 17px "Courier New", monospace';
    ctx.textAlign = 'right';
    ctx.fillText([roll.rollNo, photo.frameLabel, photo.date].filter(Boolean).join(' · '), out.width - pad, imgH + pad + 44);

    const link = document.createElement('a');
    link.download = `film-${roll.id}-${photo.frameLabel || activeFrameIndex + 1}.png`;
    link.href = out.toDataURL('image/png');
    link.click();
  });

  // Upload new local photo(s) into active roll (or Roll 04 'still-us' when on table)
  uploadInput.addEventListener('change', async () => {
    const files = Array.from(uploadInput.files || []);
    uploadInput.value = '';
    if (!files.length) return;
    const targetRollId = activeRollId || 'still-us';
    if (!customUploadsByRoll[targetRollId]) customUploadsByRoll[targetRollId] = [];

    for (const file of files) {
      try {
        const dataUrl = await readFileAsDataUrl(file);
        const cleanName = file.name.replace(/\.[^.]+$/, '').slice(0, 24) || 'My Film Moment';
        customUploadsByRoll[targetRollId].unshift({
          id: `upload-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          src: dataUrl,
          caption: cleanName,
          date: formatNowStamp(),
        });
      } catch {
        // Ignore individual file failure
      }
    }
    syncRollsData();
    if (darkroomState === 'table') {
      enterRollView(targetRollId);
    }
  });

  // Instantiate 3D Darkroom Engine
  const darkroom3D = createDarkroom3D({
    canvas: dkCanvas,
    onSelectRoll: rollId => enterRollView(rollId),
    onExitRoll: () => exitToTable(),
    onTapFrame: (rollId, frameIdx) => openDevelopModal(rollId, frameIdx),
    onHoverRoll: rollId => {
      if (darkroomState !== 'table') return;
      if (!rollId) {
        hoverPill.hidden = true;
        return;
      }
      const r = currentRolls.find(x => x.id === rollId);
      if (r) {
        hoverPill.textContent = `${r.rollNo} · ${r.title} · ${r.photos.length} frames`;
        hoverPill.hidden = false;
      }
    },
    onHoverFrame: frameIdx => {
      if (darkroomState !== 'inspect') return;
      const roll = getActiveRoll();
      if (frameIdx < 0 || !roll?.photos?.[frameIdx]) {
        hoverPill.hidden = true;
        return;
      }
      const p = roll.photos[frameIdx];
      hoverPill.textContent = p.caption
        ? `${p.frameLabel} · ${p.caption} (tap to develop)`
        : `${p.frameLabel} (tap to develop)`;
      hoverPill.hidden = false;
    },
    onFilmTick: speed => playFilmTick(speed),
  });

  backTableBtn.addEventListener('click', exitToTable);
  nudgeRewind.addEventListener('click', () => darkroom3D.nudgePull(-0.95));
  nudgePull.addEventListener('click', () => darkroom3D.nudgePull(0.95));

  // Fullscreen toggle (native Fullscreen API with CSS fallback)
  let cssFullscreen = false;
  function updateFullscreenBtn() {
    const active = Boolean(document.fullscreenElement === appRoot) || cssFullscreen;
    fullscreenBtn.textContent = active ? '⤢' : '⛶';
    fullscreenBtn.title = active ? 'Exit Fullscreen' : 'Toggle Fullscreen Darkroom';
    appRoot.classList.toggle('is-fullscreen', active);
    setTimeout(() => darkroom3D.resize(), 60);
  }

  fullscreenBtn.addEventListener('click', async () => {
    if (document.fullscreenElement === appRoot) {
      await document.exitFullscreen().catch(() => {});
      cssFullscreen = false;
      updateFullscreenBtn();
      return;
    }
    if (appRoot.requestFullscreen) {
      try {
        await appRoot.requestFullscreen();
        cssFullscreen = false;
        updateFullscreenBtn();
        return;
      } catch {
        // Fall through to CSS fullscreen
      }
    }
    cssFullscreen = !cssFullscreen;
    updateFullscreenBtn();
  });
  document.addEventListener('fullscreenchange', updateFullscreenBtn);

  // Initial sync
  syncRollsData();

  return {
    onOpen() {
      syncRollsData();
      darkroom3D.start();
      requestAnimationFrame(() => darkroom3D.resize());
    },
    onClose() {
      closeDevelopModal();
      darkroom3D.stop();
      if (document.fullscreenElement === appRoot) {
        document.exitFullscreen().catch(() => {});
      }
      cssFullscreen = false;
      appRoot.classList.remove('is-fullscreen');
    },
    handleEscape() {
      if (developOpen) {
        closeDevelopModal();
        return true;
      }
      if (cssFullscreen) {
        cssFullscreen = false;
        updateFullscreenBtn();
        return true;
      }
      if (darkroomState === 'inspect') {
        exitToTable();
        return true;
      }
      return false;
    },
  };
}
