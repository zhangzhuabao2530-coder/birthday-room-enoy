import { getSamplePhotos } from './sample-photos.js';
import { CAMERA_PORTRAITS } from '../memory-photos.js';
import {
  playClick,
  playCurtainSwish,
  playCountdownBeep,
  playShutterSnap,
  playPrinterWhir,
  playPopDecor,
  playCelebrate,
} from './retro-sfx.js';
import {
  CURTAIN_THEMES,
  LAYOUTS,
  FILTERS,
  FRAME_STYLES,
  STICKER_PACKS,
  FREE_STICKERS,
  PRESET_TEMPLATES,
  getLayoutById,
  getFilterById,
  composePhotoStrip,
} from './photobooth-templates.js';

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export function createPhotoBoothApp({ container, sharedState, onPhotoAdded }) {
  let stream = null;
  let cameraRequest = 0;
  let cameraReady = false;
  let selectedDeviceId = '';
  let isShooting = false;
  let shootRequest = 0;
  let restoreCancelledBurst = null;
  let burstOpen = false;
  let printShowcaseOpen = false;
  let printShowcaseTimer = null;
  let curtainOpen = false;
  let stage = 'template'; // 'template' | 'shoot' | 'customize' | 'dispense'
  let studioTab = 'presets'; // 'presets' | 'frame' | 'stickers' | 'caption'

  // Active creative state
  let curtainThemeId = CURTAIN_THEMES[0].id;
  let layoutId = 'strip-3';
  let activePresetId = 'pink-hearts';
  let frameId = 'white';
  let stickerPackId = 'pink-hearts';
  let filterId = 'soft';
  let captionText = 'Birthday Photo Booth';
  let showDate = true;

  // Captured raw frames (HTMLImageElement | null) & dataUrls for thumbnails
  let rawFrames = [null, null, null];
  let thumbUrls = [null, null, null];
  let freeStickers = [];
  let selectedFreeId = null;
  let draggingStickerId = null;
  let dragOffset = { x: 0, y: 0 };
  let lastExportedDataUrl = '';
  let lastExportedPhoto = null;
  let sampleCursor = 0;

  container.innerHTML = `
    <div class="pb-app">
      <div class="pb-booth" id="pb-booth" data-curtain="burgundy">
        <div class="pb-marquee">
          <div class="pb-marquee-left">
            <span class="pb-bulb"></span>
            <span class="pb-title">PHOTO BOOTH · 4-Cut Studio</span>
            <span class="pb-bulb"></span>
          </div>
          <div class="pb-marquee-right">
            <div class="pb-curtain-picker" id="pb-curtain-picker" title="Switch curtain color"></div>
            <button type="button" class="os-btn os-btn-sm pb-top-burst" id="pb-burst-btn">
              ✨ Eject Prints (<span id="pb-count">0</span>)
            </button>
          </div>
        </div>

        <div class="pb-curtain-theater" id="pb-theater">
          <div class="pb-curtain-rod"></div>
          <div class="pb-curtain-valance"></div>
          <div class="pb-curtain-panel pb-curtain-left" id="pb-curtain-left" aria-hidden="true"></div>
          <div class="pb-curtain-panel pb-curtain-right" id="pb-curtain-right" aria-hidden="true"></div>

          <!-- Entrance Curtain Overlay -->
          <div class="pb-entrance" id="pb-entrance">
            <div class="pb-entrance-card">
              <div class="pb-entrance-badge">INSTANT 4-CUT STUDIO</div>
              <h3>Pull the Curtain · Enter Retro Photo Booth</h3>
              <p>Photo strips &amp; 2×2 grids · live filters · curated &amp; free stickers · darkroom print</p>
              <div class="pb-entrance-themes" id="pb-entrance-themes"></div>
              <button type="button" class="pb-enter-btn" id="pb-enter-btn">🎭 Pull Curtain &amp; Start</button>
            </div>
          </div>

          <!-- Interior Stage -->
          <div class="pb-interior" id="pb-interior">
            <div class="pb-stepper" id="pb-stepper">
              <button type="button" class="pb-step-btn active" data-step="template">1. Frame</button>
              <button type="button" class="pb-step-btn" data-step="shoot">2. Shoot</button>
              <button type="button" class="pb-step-btn" data-step="customize">3. Decorate</button>
              <button type="button" class="pb-step-btn" data-step="dispense">4. Print</button>
            </div>

            <!-- STAGE 1: FRAME TEMPLATE PICKER -->
            <div class="pb-stage-panel" id="pb-stage-template">
              <div class="pb-tpl-grid">
                <div class="pb-tpl-preview-col">
                  <div class="pb-tpl-preview-wrap">
                    <canvas id="pb-tpl-preview-canvas"></canvas>
                  </div>
                  <div class="pb-tpl-summary" id="pb-tpl-summary">3-Cut · Classic White</div>
                </div>

                <div class="pb-tpl-controls">
                  <div class="pb-tpl-scroll">
                    <div class="pb-ctrl-group">
                      <div class="pb-ctrl-label">
                        <span>Photo Layout</span>
                        <span class="pb-ctrl-sub">Pick strip or grid first</span>
                      </div>
                      <div class="pb-grid-2" id="pb-tpl-layout-row"></div>
                    </div>

                    <div class="pb-ctrl-group">
                      <div class="pb-ctrl-label">
                        <span>Curated Style Presets</span>
                        <span class="pb-ctrl-sub">One-tap frame + stickers + filter</span>
                      </div>
                      <div class="pb-preset-grid" id="pb-tpl-preset-grid"></div>
                    </div>

                    <div class="pb-ctrl-group">
                      <div class="pb-ctrl-label">Paper &amp; Pattern</div>
                      <div class="pb-grid-4" id="pb-tpl-frame-row"></div>
                    </div>
                  </div>

                  <div class="pb-studio-footer-actions">
                    <button type="button" class="pb-shutter pb-print-btn" id="pb-to-shoot">📸 Next: Shoot →</button>
                  </div>
                </div>
              </div>
            </div>

            <!-- STAGE 2: SHOOT -->
            <div class="pb-stage-panel" id="pb-stage-shoot" hidden>
              <div class="pb-shoot-grid">
                <div class="pb-camera-col">
                  <div class="pb-viewfinder" id="pb-viewfinder" data-aspect="landscape">
                    <video id="pb-video" autoplay playsinline muted></video>
                    <div class="pb-shot-badge" id="pb-shot-badge">Ready · 3-Shot</div>
                    <div class="pb-fallback" id="pb-fallback" hidden>
                      <div class="pb-fallback-icon">📷</div>
                      <p id="pb-fallback-text">Starting camera…</p>
                      <div class="pb-fallback-actions">
                        <button type="button" class="os-btn os-btn-sm" id="pb-retry-cam">Retry Camera</button>
                      </div>
                    </div>
                    <div class="pb-countdown" id="pb-countdown" hidden>5</div>
                    <div class="pb-flash" id="pb-flash"></div>
                  </div>

                  <div class="pb-cam-bar">
                    <select id="pb-cam-select" class="pb-cam-select" aria-label="Switch Camera">
                      <option value="">Default Camera</option>
                    </select>
                    <button type="button" class="os-btn os-btn-sm" id="pb-reconnect-cam">🔄 Retry</button>
                    <label class="os-btn os-btn-sm">
                      🖼️ Upload Photo
                      <input type="file" id="pb-upload" accept="image/*" hidden>
                    </label>
                    <button type="button" class="os-btn os-btn-sm" id="pb-use-portraits">🎞️ Fill Samples</button>
                  </div>
                </div>

                <div class="pb-shoot-controls">
                  <div class="pb-shoot-tpl-bar">
                    <span class="pb-shoot-tpl-pill" id="pb-shoot-tpl-pill">🎞️ 3-Cut · Classic White</span>
                    <button type="button" class="os-btn os-btn-sm" id="pb-back-template">← Change Frame</button>
                  </div>

                  <div class="pb-ctrl-group">
                    <div class="pb-ctrl-label">Live Filter</div>
                    <div class="pb-grid-3" id="pb-shoot-filters"></div>
                  </div>

                  <div class="pb-ctrl-group">
                    <div class="pb-ctrl-label">
                      <span>Progress</span>
                      <span class="pb-ctrl-sub">Tap a slot to retake</span>
                    </div>
                    <div class="pb-shot-strip" id="pb-shot-strip"></div>
                  </div>

                  <div class="pb-action-row">
                    <button type="button" class="pb-shutter" id="pb-shutter">📸 Start 3-Shot</button>
                    <button type="button" class="os-btn pb-next-btn" id="pb-to-customize" disabled>🎨 Decorate →</button>
                  </div>
                  <p class="pb-hint" id="pb-shoot-hint">Press shutter for 5-second countdown; without a camera you can simulate, upload, or fill samples.</p>
                </div>
              </div>
            </div>

            <!-- STAGE 2: CUSTOMIZE STUDIO -->
            <div class="pb-stage-panel" id="pb-stage-customize" hidden>
              <div class="pb-studio-grid">
                <div class="pb-studio-preview-col">
                  <div class="pb-studio-preview-wrap" id="pb-preview-wrap">
                    <canvas id="pb-preview-canvas"></canvas>
                  </div>
                  <div class="pb-sticker-tools" id="pb-sticker-tools" hidden>
                    <span>Selected:</span>
                    <button type="button" class="os-btn os-btn-sm" id="pb-st-smaller">Smaller</button>
                    <button type="button" class="os-btn os-btn-sm" id="pb-st-bigger">Larger</button>
                    <button type="button" class="os-btn os-btn-sm" id="pb-st-rotl">↺</button>
                    <button type="button" class="os-btn os-btn-sm" id="pb-st-rotr">↻</button>
                    <button type="button" class="os-btn os-btn-sm pb-danger-btn" id="pb-st-del">Delete</button>
                  </div>
                  <p class="pb-preview-tip">Tip: Drag free stickers directly on the photo strip to reposition.</p>
                </div>

                <div class="pb-studio-controls">
                  <div class="pb-studio-tabs" role="tablist" aria-label="Decoration Tabs">
                    <button type="button" role="tab" class="pb-studio-tab active" aria-selected="true" data-studio-tab="presets">✨ Presets</button>
                    <button type="button" role="tab" class="pb-studio-tab" aria-selected="false" data-studio-tab="frame">🖼️ Frame</button>
                    <button type="button" role="tab" class="pb-studio-tab" aria-selected="false" data-studio-tab="stickers">🎀 Stickers</button>
                    <button type="button" role="tab" class="pb-studio-tab" aria-selected="false" data-studio-tab="caption">✍️ Caption</button>
                  </div>

                  <div class="pb-tab-pane" role="tabpanel" data-studio-pane="presets">
                    <div class="pb-ctrl-group">
                      <div class="pb-ctrl-label">
                        <span>Curated Style Presets</span>
                        <span class="pb-ctrl-sub">One-tap frame + stickers + filter</span>
                      </div>
                      <div class="pb-preset-grid" id="pb-preset-grid"></div>
                    </div>
                  </div>

                  <div class="pb-tab-pane" role="tabpanel" data-studio-pane="frame" hidden>
                    <div class="pb-ctrl-group">
                      <div class="pb-ctrl-label">Paper &amp; Pattern</div>
                      <div class="pb-grid-4" id="pb-frame-row"></div>
                    </div>

                    <div class="pb-ctrl-group">
                      <div class="pb-ctrl-label">Print Filter</div>
                      <div class="pb-grid-3" id="pb-studio-filters"></div>
                    </div>
                  </div>

                  <div class="pb-tab-pane" role="tabpanel" data-studio-pane="stickers" hidden>
                    <div class="pb-ctrl-group">
                      <div class="pb-ctrl-label">Curated Border Pack</div>
                      <div class="pb-grid-3" id="pb-pack-row"></div>
                    </div>

                    <div class="pb-ctrl-group">
                      <div class="pb-ctrl-label">
                        <span>Free Stickers (tap to add)</span>
                        <button type="button" class="pb-link-btn" id="pb-clear-stickers">Clear All</button>
                      </div>
                      <div class="pb-free-sticker-row" id="pb-free-stickers"></div>
                    </div>
                  </div>

                  <div class="pb-tab-pane" role="tabpanel" data-studio-pane="caption" hidden>
                    <div class="pb-ctrl-group">
                      <div class="pb-ctrl-label">Footer Caption &amp; Date</div>
                      <div class="pb-caption-row">
                        <input type="text" id="pb-caption-input" class="pb-caption-input" maxlength="28" value="Birthday Photo Booth" placeholder="Enter footer caption…">
                        <label class="pb-date-check">
                          <input type="checkbox" id="pb-date-toggle" checked>
                          <span>Date Stamp</span>
                        </label>
                      </div>
                    </div>

                    <div class="pb-ctrl-group">
                      <div class="pb-ctrl-label">Quick Phrases</div>
                      <div class="pb-grid-2" id="pb-quick-captions">
                        <button type="button" class="pb-chip" data-quick-caption="Birthday Photo Booth">Birthday Photo Booth</button>
                        <button type="button" class="pb-chip" data-quick-caption="Happy Birthday · 4-Cut">Happy Birthday · 4-Cut</button>
                        <button type="button" class="pb-chip" data-quick-caption="Sweet Moment Booth">Sweet Moment Booth</button>
                        <button type="button" class="pb-chip" data-quick-caption="KODAK 400 · MEMORY">KODAK 400 · MEMORY</button>
                      </div>
                    </div>
                  </div>

                  <div class="pb-studio-footer-actions">
                    <button type="button" class="os-btn" id="pb-back-shoot">← Retake</button>
                    <button type="button" class="pb-shutter pb-print-btn" id="pb-print-btn">🖨️ Develop &amp; Print</button>
                  </div>
                </div>
              </div>
            </div>

            <!-- STAGE 3: DARKROOM DISPENSE -->
            <div class="pb-stage-panel" id="pb-stage-dispense" hidden>
              <div class="pb-dispense-stage">
                <div class="pb-slot-label">
                  <span class="pb-dev-lamp" id="pb-dev-lamp"></span>
                  <span id="pb-slot-status">Darkroom printer ready…</span>
                </div>
                <div class="pb-slot-mouth"></div>
                <div class="pb-dispense-tray" id="pb-tray"></div>
                <div class="pb-dispense-actions" id="pb-dispense-actions" hidden>
                  <button type="button" class="pb-shutter pb-download-btn" id="pb-reopen-fs">🔍 Fullscreen View</button>
                  <button type="button" class="os-btn" id="pb-download-btn">⬇️ Save HD PNG</button>
                  <button type="button" class="os-btn" id="pb-edit-again">🎨 Edit Again</button>
                  <button type="button" class="os-btn" id="pb-shoot-again">📸 Shoot Another</button>
                  <button type="button" class="os-btn" id="pb-dispense-burst">✨ Eject All</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Burst Fan Overlay -->
      <div class="pb-burst-overlay" id="pb-burst-overlay" hidden>
        <div class="pb-burst-header">
          <span>✨ Ejected Photo Booth Prints</span>
          <button type="button" class="os-btn os-btn-sm" id="pb-burst-close">Close</button>
        </div>
        <div class="pb-burst-fan" id="pb-burst-fan"></div>
      </div>
    </div>
  `;

  // Element refs
  const boothEl = container.querySelector('#pb-booth');
  const theaterEl = container.querySelector('#pb-theater');
  const curtainPickerEl = container.querySelector('#pb-curtain-picker');
  const entranceEl = container.querySelector('#pb-entrance');
  const entranceThemesEl = container.querySelector('#pb-entrance-themes');
  const enterBtn = container.querySelector('#pb-enter-btn');
  const stepperEl = container.querySelector('#pb-stepper');

  const stageTemplateEl = container.querySelector('#pb-stage-template');
  const stageShootEl = container.querySelector('#pb-stage-shoot');
  const stageCustomizeEl = container.querySelector('#pb-stage-customize');
  const stageDispenseEl = container.querySelector('#pb-stage-dispense');

  const tplPreviewCanvas = container.querySelector('#pb-tpl-preview-canvas');
  const tplSummaryEl = container.querySelector('#pb-tpl-summary');
  const tplLayoutRowEl = container.querySelector('#pb-tpl-layout-row');
  const tplPresetGridEl = container.querySelector('#pb-tpl-preset-grid');
  const tplFrameRowEl = container.querySelector('#pb-tpl-frame-row');
  const toShootBtn = container.querySelector('#pb-to-shoot');

  const viewfinderEl = container.querySelector('#pb-viewfinder');
  const videoEl = container.querySelector('#pb-video');
  const shotBadgeEl = container.querySelector('#pb-shot-badge');
  const fallbackEl = container.querySelector('#pb-fallback');
  const fallbackText = container.querySelector('#pb-fallback-text');
  const retryBtn = container.querySelector('#pb-retry-cam');
  const reconnectBtn = container.querySelector('#pb-reconnect-cam');
  const camSelect = container.querySelector('#pb-cam-select');
  const uploadInput = container.querySelector('#pb-upload');
  const countdownEl = container.querySelector('#pb-countdown');
  const flashEl = container.querySelector('#pb-flash');

  const shootTplPillEl = container.querySelector('#pb-shoot-tpl-pill');
  const backTemplateBtn = container.querySelector('#pb-back-template');
  const shootFiltersEl = container.querySelector('#pb-shoot-filters');
  const shotStripEl = container.querySelector('#pb-shot-strip');
  const shutterBtn = container.querySelector('#pb-shutter');
  const toCustomizeBtn = container.querySelector('#pb-to-customize');
  const shootHintEl = container.querySelector('#pb-shoot-hint');

  const previewCanvas = container.querySelector('#pb-preview-canvas');
  const stickerToolsEl = container.querySelector('#pb-sticker-tools');
  const stSmallerBtn = container.querySelector('#pb-st-smaller');
  const stBiggerBtn = container.querySelector('#pb-st-bigger');
  const stRotLBtn = container.querySelector('#pb-st-rotl');
  const stRotRBtn = container.querySelector('#pb-st-rotr');
  const stDelBtn = container.querySelector('#pb-st-del');

  const studioTabBtns = container.querySelectorAll('[data-studio-tab]');
  const studioTabPanes = container.querySelectorAll('[data-studio-pane]');
  const presetGridEl = container.querySelector('#pb-preset-grid');
  const frameRowEl = container.querySelector('#pb-frame-row');
  const packRowEl = container.querySelector('#pb-pack-row');
  const freeStickersEl = container.querySelector('#pb-free-stickers');
  const clearStickersBtn = container.querySelector('#pb-clear-stickers');
  const studioFiltersEl = container.querySelector('#pb-studio-filters');
  const captionInput = container.querySelector('#pb-caption-input');
  const dateToggle = container.querySelector('#pb-date-toggle');
  const backShootBtn = container.querySelector('#pb-back-shoot');
  const printBtn = container.querySelector('#pb-print-btn');

  function setStudioTab(nextTab) {
    studioTab = nextTab;
    studioTabBtns.forEach(btn => {
      const active = btn.dataset.studioTab === studioTab;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    studioTabPanes.forEach(pane => {
      pane.hidden = pane.dataset.studioPane !== studioTab;
    });
  }

  studioTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      playClick();
      setStudioTab(btn.dataset.studioTab);
    });
  });

  container.querySelectorAll('[data-quick-caption]').forEach(btn => {
    btn.addEventListener('click', () => {
      playClick();
      captionText = btn.dataset.quickCaption;
      captionInput.value = captionText;
      renderPreviewCanvas();
    });
  });

  const devLamp = container.querySelector('#pb-dev-lamp');
  const slotStatus = container.querySelector('#pb-slot-status');
  const trayEl = container.querySelector('#pb-tray');
  const dispenseActionsEl = container.querySelector('#pb-dispense-actions');
  const reopenFsBtn = container.querySelector('#pb-reopen-fs');
  const downloadBtn = container.querySelector('#pb-download-btn');
  const editAgainBtn = container.querySelector('#pb-edit-again');
  const shootAgainBtn = container.querySelector('#pb-shoot-again');
  const dispenseBurstBtn = container.querySelector('#pb-dispense-burst');

  // Full-Screen Print Showcase Overlay mounted on the entire computer screen (.os-screen)
  const fsMountTarget = container.closest('.os-screen') || document.body;
  const fsOverlay = document.createElement('div');
  fsOverlay.className = 'pb-print-fullscreen';
  fsOverlay.id = 'pb-print-fullscreen';
  fsOverlay.hidden = true;
  fsOverlay.innerHTML = `
    <div class="pb-fs-top">
      <span class="pb-fs-meta" id="pb-fs-meta">Photo Booth Print</span>
      <button type="button" class="pb-fs-icon-close" id="pb-fs-x" title="Close Fullscreen (Esc)">✕</button>
    </div>
    <div class="pb-fs-stage" id="pb-fs-stage">
      <img id="pb-fs-img" alt="Printed Photo Strip">
    </div>
    <div class="pb-fs-bar">
      <button type="button" class="pb-shutter pb-fs-primary" id="pb-fs-download">⬇️ Save HD PNG</button>
      <button type="button" class="os-btn" id="pb-fs-edit">🎨 Edit Again</button>
      <button type="button" class="os-btn" id="pb-fs-shoot">📸 Shoot Another</button>
      <button type="button" class="os-btn" id="pb-fs-burst">✨ Eject All</button>
      <button type="button" class="os-btn" id="pb-fs-close">✕ Close</button>
    </div>
  `;
  fsMountTarget.appendChild(fsOverlay);
  const fsMetaEl = fsOverlay.querySelector('#pb-fs-meta');
  const fsImgEl = fsOverlay.querySelector('#pb-fs-img');
  const fsStageEl = fsOverlay.querySelector('#pb-fs-stage');
  const fsXBtn = fsOverlay.querySelector('#pb-fs-x');
  const fsDownloadBtn = fsOverlay.querySelector('#pb-fs-download');
  const fsEditBtn = fsOverlay.querySelector('#pb-fs-edit');
  const fsShootBtn = fsOverlay.querySelector('#pb-fs-shoot');
  const fsBurstBtn = fsOverlay.querySelector('#pb-fs-burst');
  const fsCloseBtn = fsOverlay.querySelector('#pb-fs-close');

  const burstBtn = container.querySelector('#pb-burst-btn');
  const countEl = container.querySelector('#pb-count');
  const burstOverlay = container.querySelector('#pb-burst-overlay');
  const burstFan = container.querySelector('#pb-burst-fan');
  const burstClose = container.querySelector('#pb-burst-close');

  function updateCount() {
    countEl.textContent = String(sharedState.boothPhotos.length);
  }

  function applyCurtainTheme(id) {
    curtainThemeId = id;
    boothEl.dataset.curtain = id;
    renderCurtainPickers();
  }

  function renderCurtainPickers() {
    const buildDots = target => {
      target.innerHTML = '';
      for (const theme of CURTAIN_THEMES) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pb-curtain-dot' + (theme.id === curtainThemeId ? ' active' : '');
        btn.title = `Curtain: ${theme.label}`;
        btn.setAttribute('aria-label', `Switch to ${theme.label} curtain`);
        btn.style.setProperty('--swatch', theme.swatch);
        btn.style.setProperty('--accent', theme.accent);
        btn.addEventListener('click', e => {
          e.stopPropagation();
          playClick();
          applyCurtainTheme(theme.id);
        });
        target.appendChild(btn);
      }
    };
    buildDots(curtainPickerEl);
    buildDots(entranceThemesEl);
  }

  function openCurtains() {
    if (curtainOpen) return;
    curtainOpen = true;
    playCurtainSwish();
    theaterEl.classList.add('open');
    entranceEl.classList.add('hidden');
    setTimeout(() => {
      if (curtainOpen) entranceEl.hidden = true;
    }, 520);
  }

  function frameTileCss(f) {
    if (f.pattern === 'polka') {
      return `background-color:${f.bg};background-image:radial-gradient(#f2a6c2 2px, transparent 2px);background-size:8px 8px;`;
    }
    if (f.pattern === 'gingham') {
      return `background-color:${f.bg};background-image:linear-gradient(90deg,rgba(218,184,132,.35) 50%,transparent 50%),linear-gradient(rgba(218,184,132,.35) 50%,transparent 50%);background-size:8px 8px;`;
    }
    if (f.pattern === 'stripe') {
      return `background-color:${f.bg};background-image:repeating-linear-gradient(90deg,rgba(220,190,120,.38) 0 4px,transparent 4px 8px);`;
    }
    if (f.pattern === 'film') {
      return `background-color:${f.bg};border-style:dashed;border-color:#d4b47c;`;
    }
    return `background-color:${f.bg};`;
  }

  function renderTemplatePreview() {
    const layout = getLayoutById(layoutId);
    const frame = FRAME_STYLES.find(f => f.id === frameId) || FRAME_STYLES[0];
    const preset = PRESET_TEMPLATES.find(p => p.id === activePresetId);
    tplSummaryEl.textContent = preset
      ? `${layout.shortLabel} · ${preset.name}`
      : `${layout.shortLabel} · ${frame.label}`;

    composePhotoStrip({
      layoutId,
      frameId,
      filterId,
      stickerPackId,
      frames: rawFrames,
      freeStickers,
      caption: captionText,
      showDate,
      selectedFreeId: null,
      targetCanvas: tplPreviewCanvas,
    });
  }

  function renderTemplateControls() {
    const layoutIcons = {
      'strip-3': '🎞️',
      'strip-4': '🎬',
      'grid-2x2': '⊞',
      polaroid: '📷',
    };
    tplLayoutRowEl.innerHTML = '';
    for (const l of LAYOUTS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pb-chip pb-layout-card' + (l.id === layoutId ? ' active' : '');
      btn.innerHTML = `<span class="pb-layout-icon">${layoutIcons[l.id] || '🖼️'}</span><span>${l.label}</span>`;
      btn.disabled = isShooting;
      btn.addEventListener('click', () => {
        playClick();
        resetFramesForLayout(l.id);
      });
      tplLayoutRowEl.appendChild(btn);
    }

    tplPresetGridEl.innerHTML = '';
    for (const p of PRESET_TEMPLATES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pb-preset-card' + (p.id === activePresetId ? ' active' : '');
      btn.innerHTML = `
        <span class="pb-preset-top">
          <span class="pb-preset-swatches">
            ${p.previewColors.map(c => `<i style="background:${c}"></i>`).join('')}
          </span>
          <span class="pb-preset-tag">${p.tag}</span>
        </span>
        <span class="pb-preset-name">${p.name}</span>
      `;
      btn.addEventListener('click', () => {
        playClick();
        applyPreset(p);
      });
      tplPresetGridEl.appendChild(btn);
    }

    tplFrameRowEl.innerHTML = '';
    for (const f of FRAME_STYLES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pb-swatch-card' + (f.id === frameId ? ' active' : '');
      btn.title = f.label;
      btn.innerHTML = `<span class="pb-swatch-tile" style="${frameTileCss(f)}"></span><span class="pb-swatch-label">${f.label}</span>`;
      btn.addEventListener('click', () => {
        playClick();
        frameId = f.id;
        activePresetId = '';
        renderTemplateControls();
        renderTemplatePreview();
      });
      tplFrameRowEl.appendChild(btn);
    }

    renderTemplatePreview();
  }

  function setStage(nextStage) {
    stage = nextStage;
    stageTemplateEl.hidden = stage !== 'template';
    stageShootEl.hidden = stage !== 'shoot';
    stageCustomizeEl.hidden = stage !== 'customize';
    stageDispenseEl.hidden = stage !== 'dispense';

    if (stage !== 'dispense' && printShowcaseOpen) {
      closePrintShowcase();
    }

    stepperEl.querySelectorAll('.pb-step-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.step === stage);
    });

    if (stage === 'template') {
      renderTemplateControls();
    } else if (stage === 'shoot') {
      renderShootControls();
    } else if (stage === 'customize') {
      renderCustomizeControls();
      renderPreviewCanvas();
    }
  }

  function resetFramesForLayout(nextLayoutId) {
    const layout = getLayoutById(nextLayoutId);
    layoutId = layout.id;
    const prevFrames = rawFrames;
    const prevThumbs = thumbUrls;
    rawFrames = Array.from({ length: layout.shots }, (_, i) => prevFrames[i] || null);
    thumbUrls = Array.from({ length: layout.shots }, (_, i) => prevThumbs[i] || null);

    viewfinderEl.style.aspectRatio = String(layout.slotAspect);
    if (layout.slotAspect > 1.05) {
      viewfinderEl.dataset.aspect = 'landscape';
    } else if (layout.slotAspect < 0.95) {
      viewfinderEl.dataset.aspect = 'portrait';
    } else {
      viewfinderEl.dataset.aspect = 'square';
    }
    renderTemplateControls();
    renderShootControls();
  }

  function filledFrameCount() {
    return rawFrames.filter(Boolean).length;
  }

  function renderShootControls() {
    const layout = getLayoutById(layoutId);
    const frame = FRAME_STYLES.find(f => f.id === frameId) || FRAME_STYLES[0];
    const preset = PRESET_TEMPLATES.find(p => p.id === activePresetId);
    const activeFilter = getFilterById(filterId);
    videoEl.style.filter = activeFilter.css;

    const layoutIcons = {
      'strip-3': '🎞️',
      'strip-4': '🎬',
      'grid-2x2': '⊞',
      polaroid: '📷',
    };
    shootTplPillEl.textContent = `${layoutIcons[layout.id] || '🖼️'} ${layout.shortLabel} · ${preset ? preset.name : frame.label}`;
    backTemplateBtn.disabled = isShooting;

    // Filter chips
    shootFiltersEl.innerHTML = '';
    for (const f of FILTERS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pb-chip' + (f.id === filterId ? ' active' : '');
      btn.textContent = f.label;
      btn.addEventListener('click', () => {
        playClick();
        filterId = f.id;
        videoEl.style.filter = f.css;
        renderShootControls();
      });
      shootFiltersEl.appendChild(btn);
    }

    // Shot progress thumbnails
    shotStripEl.innerHTML = '';
    rawFrames.forEach((img, idx) => {
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = 'pb-shot-slot' + (img ? ' filled' : '');
      slot.disabled = isShooting;
      if (img && thumbUrls[idx]) {
        slot.innerHTML = `
          <img src="${thumbUrls[idx]}" alt="Shot ${idx + 1}" style="filter:${activeFilter.css}">
          <span class="pb-slot-num">#${idx + 1}</span>
          <span class="pb-slot-retake">↻ Retake</span>
        `;
        slot.title = `Tap to retake shot #${idx + 1}`;
      } else {
        slot.innerHTML = `<span class="pb-slot-empty">+ #${idx + 1}</span>`;
        slot.title = `Tap to capture shot #${idx + 1}`;
      }
      slot.addEventListener('click', () => {
        if (isShooting) return;
        shootSingleSlot(idx);
      });
      shotStripEl.appendChild(slot);
    });

    const taken = filledFrameCount();
    shotBadgeEl.textContent =
      taken === 0
        ? `Ready · ${layout.shortLabel} (${layout.shots} shots)`
        : `${taken} / ${layout.shots} captured`;

    shutterBtn.disabled = isShooting;
    if (taken === 0) {
      shutterBtn.textContent = `📸 Start ${layout.shots}-Shot`;
    } else if (taken < layout.shots) {
      shutterBtn.textContent = `📸 Shoot Remaining (${layout.shots - taken})`;
    } else {
      shutterBtn.textContent = `📸 Retake All (${layout.shots} shots)`;
    }

    toCustomizeBtn.disabled = isShooting || taken === 0;
  }

  async function refreshCameraDevices(request) {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      if (request !== cameraRequest) return;
      const cams = devices.filter(d => d.kind === 'videoinput');
      camSelect.innerHTML = '';
      if (!cams.length) {
        const opt = document.createElement('option');
        opt.value = '';
        opt.textContent = 'No camera detected';
        camSelect.appendChild(opt);
        return;
      }
      cams.forEach((cam, idx) => {
        const opt = document.createElement('option');
        opt.value = cam.deviceId;
        opt.textContent = cam.label || `Camera #${idx + 1}`;
        if (cam.deviceId === selectedDeviceId) opt.selected = true;
        camSelect.appendChild(opt);
      });
      if (!selectedDeviceId && stream) {
        const activeId = stream.getVideoTracks()[0]?.getSettings?.().deviceId;
        if (activeId) {
          selectedDeviceId = activeId;
          camSelect.value = activeId;
        }
      }
    } catch {
      // Ignore device enumeration errors
    }
  }

  async function startCamera(deviceId = selectedDeviceId) {
    stopCamera();
    const request = cameraRequest;
    cameraReady = false;
    fallbackEl.hidden = false;
    fallbackText.textContent = 'Requesting camera access…';

    if (!navigator.mediaDevices?.getUserMedia) {
      fallbackText.textContent = !window.isSecureContext
        ? 'Camera requires HTTPS or localhost. Press Shutter to simulate or upload photos.'
        : 'Live camera not supported — press Shutter to simulate or upload photos.';
      return;
    }

    try {
      let incoming;
      const primaryConstraint = deviceId
        ? { video: { deviceId: { exact: deviceId }, width: { ideal: 960 }, height: { ideal: 720 } }, audio: false }
        : { video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 720 } }, audio: false };
      try {
        incoming = await navigator.mediaDevices.getUserMedia(primaryConstraint);
      } catch (firstErr) {
        if (request !== cameraRequest) return;
        if (firstErr?.name === 'OverconstrainedError' || firstErr?.name === 'NotFoundError' || firstErr?.name === 'TypeError') {
          incoming = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        } else {
          throw firstErr;
        }
      }
      if (request !== cameraRequest) {
        incoming.getTracks().forEach(track => track.stop());
        return;
      }
      stream = incoming;
      videoEl.srcObject = stream;
      videoEl.style.filter = getFilterById(filterId).css;
      await videoEl.play();
      if (request !== cameraRequest) return;
      cameraReady = true;
      fallbackEl.hidden = true;
      await refreshCameraDevices(request);
    } catch (err) {
      if (request !== cameraRequest) return;
      stopCamera();
      const failedRequest = cameraRequest;
      await refreshCameraDevices(failedRequest);
      if (failedRequest !== cameraRequest) return;
      const name = err?.name || '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        fallbackText.textContent = 'Camera permission denied — allow in address bar & click Retry Camera, or simulate / upload.';
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        fallbackText.textContent = 'No camera detected — press Shutter for sample shots, or upload your own.';
      } else if (name === 'NotReadableError' || name === 'TrackStartError') {
        fallbackText.textContent = 'Camera is in use by another app — close it & retry, or upload photos.';
      } else {
        fallbackText.textContent = `Could not open camera (${name || 'unknown'}) — simulate or upload local photos.`;
      }
    }
  }

  function stopCamera() {
    cameraRequest++;
    if (stream) {
      stream.getTracks().forEach(t => t.stop());
      stream = null;
    }
    videoEl.srcObject = null;
    cameraReady = false;
  }

  async function captureRawFrame(customImg = null) {
    if (customImg) {
      const c = document.createElement('canvas');
      const maxDim = 960;
      const ratio = Math.min(1, maxDim / Math.max(customImg.width, customImg.height));
      c.width = Math.max(1, Math.round(customImg.width * ratio));
      c.height = Math.max(1, Math.round(customImg.height * ratio));
      c.getContext('2d').drawImage(customImg, 0, 0, c.width, c.height);
      const url = c.toDataURL('image/jpeg', 0.92);
      const img = await loadImage(url);
      return { img, url };
    }

    if (cameraReady && videoEl.videoWidth > 0) {
      const c = document.createElement('canvas');
      c.width = videoEl.videoWidth;
      c.height = videoEl.videoHeight;
      const ctx = c.getContext('2d');
      // Natural selfie mirror
      ctx.translate(c.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(videoEl, 0, 0, c.width, c.height);
      const url = c.toDataURL('image/jpeg', 0.92);
      const img = await loadImage(url);
      return { img, url };
    }

    // Graceful demo sample when no webcam is present
    const samples = getSamplePhotos();
    const pick = samples[sampleCursor % samples.length];
    sampleCursor += 1;
    const img = await loadImage(pick.src);
    return { img, url: pick.src };
  }

  function triggerFlash() {
    playShutterSnap();
    flashEl.classList.add('active');
    theaterEl.classList.add('flashing');
    setTimeout(() => {
      flashEl.classList.remove('active');
      theaterEl.classList.remove('flashing');
    }, 240);
  }

  async function runCountdown(labelText, request) {
    shotBadgeEl.textContent = labelText;
    countdownEl.hidden = false;
    const nums = ['5', '4', '3', '2', '1'];
    for (let i = 0; i < nums.length; i++) {
      countdownEl.textContent = nums[i];
      playCountdownBeep(i === nums.length - 1);
      await new Promise(r => setTimeout(r, 1000));
      if (request !== shootRequest) return false;
    }
    countdownEl.hidden = true;
    return true;
  }

  async function shootSingleSlot(slotIdx) {
    if (isShooting) return;
    const request = ++shootRequest;
    isShooting = true;
    renderShootControls();

    try {
      if (!await runCountdown(`Retaking shot #${slotIdx + 1}…`, request)) return;
      triggerFlash();
      const { img, url } = await captureRawFrame();
      if (request !== shootRequest) return;
      rawFrames[slotIdx] = img;
      thumbUrls[slotIdx] = url;
      shootHintEl.textContent = `Shot #${slotIdx + 1} updated! Keep shooting or click Decorate.`;
    } catch {
      if (request === shootRequest) shootHintEl.textContent = 'Could not take this photo. Please try again.';
    } finally {
      finishShooting(request);
    }
  }

  function finishShooting(request) {
    if (request !== shootRequest) return;
    countdownEl.hidden = true;
    isShooting = false;
    renderShootControls();
  }

  async function startBurstShoot() {
    if (isShooting) return;
    const layout = getLayoutById(layoutId);
    const allFull = filledFrameCount() >= layout.shots;
    const request = ++shootRequest;
    // Keep a full strip available until each replacement is captured.
    const previousFrames = allFull ? rawFrames.slice() : null;
    const previousThumbs = allFull ? thumbUrls.slice() : null;
    if (allFull) {
      rawFrames = Array.from({ length: layout.shots }, () => null);
      thumbUrls = Array.from({ length: layout.shots }, () => null);
    }
    isShooting = true;
    renderShootControls();

    const restoreUnreplaced = () => {
      if (!previousFrames) return;
      for (let i = 0; i < layout.shots; i++) {
        if (rawFrames[i]) continue;
        rawFrames[i] = previousFrames[i];
        thumbUrls[i] = previousThumbs[i];
      }
    };
    restoreCancelledBurst = restoreUnreplaced;
    try {
      for (let i = 0; i < layout.shots; i++) {
        if (rawFrames[i]) continue;
        if (!await runCountdown(`Shooting · ${i + 1} / ${layout.shots}`, request)) return;
        triggerFlash();
        const { img, url } = await captureRawFrame();
        if (request !== shootRequest) return;
        rawFrames[i] = img;
        thumbUrls[i] = url;
        renderShootControls();
        if (i < layout.shots - 1) {
          await new Promise(r => setTimeout(r, 340));
          if (request !== shootRequest) return;
        }
      }
    } catch {
      if (request === shootRequest) {
        restoreUnreplaced();
        shootHintEl.textContent = 'Could not take this photo. Please try again.';
      }
      return;
    } finally {
      if (request === shootRequest) restoreCancelledBurst = null;
      finishShooting(request);
    }

    // Smoothly transition to Customize Studio
    setTimeout(() => {
      if (request === shootRequest && stage === 'shoot' && filledFrameCount() >= layout.shots) {
        setStage('customize');
      }
    }, 260);
  }

  // ================= STAGE 2: CUSTOMIZE STUDIO =================

  function applyPreset(preset) {
    activePresetId = preset.id;
    frameId = preset.frameId;
    stickerPackId = preset.stickerPackId;
    filterId = preset.filterId;
    captionText = preset.caption;
    showDate = preset.showDate;
    captionInput.value = captionText;
    dateToggle.checked = showDate;
    if (stage === 'template') {
      renderTemplateControls();
    } else if (stage === 'customize') {
      renderCustomizeControls();
      renderPreviewCanvas();
    } else {
      renderShootControls();
    }
  }

  function renderCustomizeControls() {
    // Curated presets
    presetGridEl.innerHTML = '';
    for (const p of PRESET_TEMPLATES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pb-preset-card' + (p.id === activePresetId ? ' active' : '');
      btn.innerHTML = `
        <span class="pb-preset-top">
          <span class="pb-preset-swatches">
            ${p.previewColors.map(c => `<i style="background:${c}"></i>`).join('')}
          </span>
          <span class="pb-preset-tag">${p.tag}</span>
        </span>
        <span class="pb-preset-name">${p.name}</span>
      `;
      btn.addEventListener('click', () => {
        playClick();
        applyPreset(p);
      });
      presetGridEl.appendChild(btn);
    }

    // Frame styles as visual swatch tiles
    frameRowEl.innerHTML = '';
    for (const f of FRAME_STYLES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pb-swatch-card' + (f.id === frameId ? ' active' : '');
      btn.title = f.label;
      btn.innerHTML = `<span class="pb-swatch-tile" style="${frameTileCss(f)}"></span><span class="pb-swatch-label">${f.label}</span>`;
      btn.addEventListener('click', () => {
        playClick();
        frameId = f.id;
        activePresetId = '';
        renderCustomizeControls();
        renderPreviewCanvas();
      });
      frameRowEl.appendChild(btn);
    }

    // Auto sticker packs
    packRowEl.innerHTML = '';
    for (const pk of STICKER_PACKS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pb-chip' + (pk.id === stickerPackId ? ' active' : '');
      btn.textContent = pk.label;
      btn.addEventListener('click', () => {
        playClick();
        stickerPackId = pk.id;
        activePresetId = '';
        renderCustomizeControls();
        renderPreviewCanvas();
      });
      packRowEl.appendChild(btn);
    }

    // Free draggable stickers palette
    freeStickersEl.innerHTML = '';
    for (const st of FREE_STICKERS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pb-free-btn';
      btn.title = `Add ${st.label} to strip`;
      btn.innerHTML = `<span>${st.icon}</span><small>${st.label}</small>`;
      btn.addEventListener('click', () => {
        playPopDecor();
        const newSt = {
          id: `st-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          type: st.id,
          x: 0.25 + Math.random() * 0.5,
          y: 0.2 + Math.random() * 0.55,
          scale: 1,
          rot: (Math.random() - 0.5) * 0.35,
        };
        freeStickers.push(newSt);
        selectedFreeId = newSt.id;
        updateStickerToolsVisibility();
        renderPreviewCanvas();
      });
      freeStickersEl.appendChild(btn);
    }

    // Studio filter chips
    studioFiltersEl.innerHTML = '';
    for (const f of FILTERS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pb-chip' + (f.id === filterId ? ' active' : '');
      btn.textContent = f.label;
      btn.addEventListener('click', () => {
        playClick();
        filterId = f.id;
        renderCustomizeControls();
        renderPreviewCanvas();
      });
      studioFiltersEl.appendChild(btn);
    }

    updateStickerToolsVisibility();
  }

  function updateStickerToolsVisibility() {
    const hasSel = freeStickers.some(s => s.id === selectedFreeId);
    stickerToolsEl.hidden = !hasSel;
  }

  function renderPreviewCanvas(includeSelection = true) {
    composePhotoStrip({
      layoutId,
      frameId,
      filterId,
      stickerPackId,
      frames: rawFrames,
      freeStickers,
      caption: captionText,
      showDate,
      selectedFreeId: includeSelection ? selectedFreeId : null,
      targetCanvas: previewCanvas,
    });
  }

  function getCanvasNormalizedPoint(e) {
    const rect = previewCanvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: 0.5, y: 0.5 };
    return {
      x: Math.max(0.03, Math.min(0.97, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0.02, Math.min(0.98, (e.clientY - rect.top) / rect.height)),
    };
  }

  function hitTestFreeSticker(nx, ny) {
    const layout = getLayoutById(layoutId);
    const px = nx * layout.width;
    const py = ny * layout.height;
    for (let i = freeStickers.length - 1; i >= 0; i--) {
      const st = freeStickers[i];
      const sx = st.x * layout.width;
      const sy = st.y * layout.height;
      const radius = 50 * (st.scale || 1);
      if (Math.hypot(px - sx, py - sy) <= radius) {
        return st;
      }
    }
    return null;
  }

  previewCanvas.addEventListener('pointerdown', e => {
    const pt = getCanvasNormalizedPoint(e);
    const hit = hitTestFreeSticker(pt.x, pt.y);
    if (hit) {
      selectedFreeId = hit.id;
      draggingStickerId = hit.id;
      dragOffset = { x: hit.x - pt.x, y: hit.y - pt.y };
      previewCanvas.setPointerCapture?.(e.pointerId);
      updateStickerToolsVisibility();
      renderPreviewCanvas();
    } else if (selectedFreeId) {
      selectedFreeId = null;
      updateStickerToolsVisibility();
      renderPreviewCanvas();
    }
  });

  previewCanvas.addEventListener('pointermove', e => {
    if (!draggingStickerId) return;
    const st = freeStickers.find(s => s.id === draggingStickerId);
    if (!st) return;
    const pt = getCanvasNormalizedPoint(e);
    st.x = Math.max(0.04, Math.min(0.96, pt.x + dragOffset.x));
    st.y = Math.max(0.03, Math.min(0.97, pt.y + dragOffset.y));
    renderPreviewCanvas();
  });

  const endStickerDrag = e => {
    if (!draggingStickerId) return;
    draggingStickerId = null;
    if (previewCanvas.hasPointerCapture?.(e.pointerId)) {
      previewCanvas.releasePointerCapture(e.pointerId);
    }
  };
  previewCanvas.addEventListener('pointerup', endStickerDrag);
  previewCanvas.addEventListener('pointercancel', endStickerDrag);

  function mutateSelectedSticker(fn) {
    const st = freeStickers.find(s => s.id === selectedFreeId);
    if (!st) return;
    playClick();
    fn(st);
    renderPreviewCanvas();
  }

  stSmallerBtn.addEventListener('click', () => mutateSelectedSticker(st => { st.scale = Math.max(0.55, (st.scale || 1) - 0.15); }));
  stBiggerBtn.addEventListener('click', () => mutateSelectedSticker(st => { st.scale = Math.min(2.0, (st.scale || 1) + 0.15); }));
  stRotLBtn.addEventListener('click', () => mutateSelectedSticker(st => { st.rot = (st.rot || 0) - 0.22; }));
  stRotRBtn.addEventListener('click', () => mutateSelectedSticker(st => { st.rot = (st.rot || 0) + 0.22; }));
  stDelBtn.addEventListener('click', () => {
    if (!selectedFreeId) return;
    playClick();
    freeStickers = freeStickers.filter(s => s.id !== selectedFreeId);
    selectedFreeId = null;
    updateStickerToolsVisibility();
    renderPreviewCanvas();
  });

  clearStickersBtn.addEventListener('click', () => {
    playClick();
    freeStickers = [];
    selectedFreeId = null;
    updateStickerToolsVisibility();
    renderPreviewCanvas();
  });

  // ================= STAGE 4: DARKROOM DISPENSE & FULL-SCREEN SHOWCASE =================

  function openPrintShowcase(photo = lastExportedPhoto) {
    if (!photo) return;
    clearTimeout(printShowcaseTimer);
    printShowcaseOpen = true;
    fsImgEl.src = photo.src;
    fsImgEl.alt = photo.caption;
    fsMetaEl.textContent = `${photo.caption} · ${photo.date}`;
    fsOverlay.hidden = false;
    requestAnimationFrame(() => fsOverlay.classList.add('open'));
  }

  function closePrintShowcase() {
    clearTimeout(printShowcaseTimer);
    printShowcaseOpen = false;
    fsOverlay.classList.remove('open');
    setTimeout(() => {
      if (!printShowcaseOpen) fsOverlay.hidden = true;
    }, 220);
  }

  async function printAndDispense() {
    clearTimeout(printShowcaseTimer);
    setStage('dispense');
    dispenseActionsEl.hidden = true;
    trayEl.innerHTML = '';
    devLamp.classList.add('developing');
    slotStatus.textContent = 'Developing & printing in darkroom…';
    playPrinterWhir();

    // Render clean high-res PNG without selection outlines
    const { canvas } = composePhotoStrip({
      layoutId,
      frameId,
      filterId,
      stickerPackId,
      frames: rawFrames,
      freeStickers,
      caption: captionText,
      showDate,
      selectedFreeId: null,
    });
    const dataUrl = canvas.toDataURL('image/png');
    lastExportedDataUrl = dataUrl;

    await new Promise(r => setTimeout(r, 780));

    const layout = getLayoutById(layoutId);
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const photo = {
      id: `booth-${Date.now()}`,
      src: dataUrl,
      caption: `${(captionText || 'Photo Booth').trim()} · ${layout.shortLabel}`,
      date: `TODAY · ${timeStr}`,
      isStrip: true,
    };
    lastExportedPhoto = photo;

    sharedState.boothPhotos.unshift(photo);
    updateCount();
    onPhotoAdded?.(photo);

    devLamp.classList.remove('developing');
    slotStatus.textContent = 'Printed! Saved to Film Album — click print to view fullscreen ✨';
    playCelebrate();

    const card = document.createElement('div');
    card.className = 'pb-dropped-photo';
    card.title = 'Click to view fullscreen';
    const frame = document.createElement('div');
    frame.className = 'pb-photo-frame pb-strip-frame';
    const image = document.createElement('img');
    image.src = photo.src;
    image.alt = photo.caption;
    frame.appendChild(image);
    card.appendChild(frame);
    card.addEventListener('click', () => {
      playClick();
      openPrintShowcase(photo);
    });
    trayEl.appendChild(card);

    requestAnimationFrame(() => {
      card.classList.add('dropped');
      setTimeout(() => card.classList.add('developed'), 180);
      dispenseActionsEl.hidden = false;
    });

    // Automatically expand into full-screen print showcase after the print slides out
    printShowcaseTimer = setTimeout(() => {
      if (stage === 'dispense' && lastExportedPhoto === photo) {
        openPrintShowcase(photo);
      }
    }, 680);
  }

  function downloadLastPng() {
    if (!lastExportedDataUrl) return;
    playClick();
    const a = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    a.href = lastExportedDataUrl;
    a.download = `photo-booth-${layoutId}-${stamp}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  // ================= BURST FAN OVERLAY =================

  function showBurstPhotos() {
    playClick();
    burstOpen = true;
    const pool = [...sharedState.boothPhotos];
    if (pool.length < 4) {
      for (const s of getSamplePhotos()) {
        if (pool.length >= 4) break;
        pool.push(s);
      }
    }
    burstFan.innerHTML = '';
    pool.slice(0, 6).forEach((photo, idx) => {
      const card = document.createElement('div');
      card.className = 'pb-burst-card' + (photo.isStrip ? ' is-strip' : '');
      const angle = (idx - (Math.min(pool.length, 6) - 1) / 2) * 7;
      card.style.setProperty('--rot', `${angle}deg`);
      card.style.setProperty('--delay', `${idx * 70}ms`);
      const image = document.createElement('img');
      image.src = photo.src;
      image.alt = photo.caption;
      const meta = document.createElement('div');
      meta.className = 'pb-photo-meta';
      const caption = document.createElement('span');
      caption.textContent = photo.caption;
      const date = document.createElement('span');
      date.textContent = photo.date;
      meta.append(caption, date);
      card.append(image, meta);
      burstFan.appendChild(card);
    });
    burstOverlay.hidden = false;
    requestAnimationFrame(() => burstOverlay.classList.add('open'));
  }

  function closeBurst() {
    burstOpen = false;
    burstOverlay.classList.remove('open');
    setTimeout(() => {
      if (!burstOpen) burstOverlay.hidden = true;
    }, 240);
  }

  // ================= EVENT BINDINGS =================

  enterBtn.addEventListener('click', e => {
    e.stopPropagation();
    openCurtains();
  });
  entranceEl.addEventListener('click', e => {
    if (e.target.closest('button')) return;
    openCurtains();
  });

  stepperEl.querySelectorAll('.pb-step-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.step;
      if (isShooting) return;
      if (target === 'customize' && filledFrameCount() === 0) return;
      if (target === 'dispense' && !lastExportedPhoto) return;
      playClick();
      setStage(target);
    });
  });

  toShootBtn.addEventListener('click', () => {
    playClick();
    setStage('shoot');
  });
  backTemplateBtn.addEventListener('click', () => {
    if (isShooting) return;
    playClick();
    setStage('template');
  });

  shutterBtn.addEventListener('click', () => startBurstShoot());
  const portraitsBtn = container.querySelector('#pb-use-portraits');
  portraitsBtn.addEventListener('click', async () => {
    if (isShooting || portraitsBtn.disabled) return;
    const frames = rawFrames;
    const thumbs = thumbUrls;
    const slots = frames.flatMap((frame, index) => frame ? [] : [index]);
    if (!slots.length) {
      shootHintEl.textContent = 'Strip is full. Choose an empty layout to fill sample portraits.';
      return;
    }
    portraitsBtn.disabled = true;
    try {
      const photos = await Promise.all(slots.map(async (slot, index) => {
        const { src } = CAMERA_PORTRAITS[index];
        return { slot, src, image: await loadImage(src) };
      }));
      if (frames !== rawFrames || isShooting || stage !== 'shoot') return;
      for (const { slot, src, image } of photos) {
        if (frames[slot]) continue;
        frames[slot] = image;
        thumbs[slot] = src;
      }
      renderShootControls();
      shootHintEl.textContent = 'Sample portraits filled! Continue to Decorate & Print.';
    } catch {
      shootHintEl.textContent = 'Failed to load portraits — please try again.';
    } finally {
      portraitsBtn.disabled = false;
    }
  });
  toCustomizeBtn.addEventListener('click', () => {
    if (filledFrameCount() === 0) return;
    playClick();
    setStage('customize');
  });

  backShootBtn.addEventListener('click', () => {
    playClick();
    setStage('shoot');
  });
  printBtn.addEventListener('click', () => printAndDispense());

  function startFreshSession() {
    playClick();
    closePrintShowcase();
    const layout = getLayoutById(layoutId);
    rawFrames = Array.from({ length: layout.shots }, () => null);
    thumbUrls = Array.from({ length: layout.shots }, () => null);
    freeStickers = [];
    selectedFreeId = null;
    setStage('template');
  }

  reopenFsBtn.addEventListener('click', () => {
    playClick();
    openPrintShowcase();
  });
  downloadBtn.addEventListener('click', () => downloadLastPng());
  editAgainBtn.addEventListener('click', () => {
    playClick();
    closePrintShowcase();
    setStage('customize');
  });
  shootAgainBtn.addEventListener('click', () => startFreshSession());
  dispenseBurstBtn.addEventListener('click', () => {
    closePrintShowcase();
    showBurstPhotos();
  });

  // Fullscreen showcase controls
  fsDownloadBtn.addEventListener('click', () => downloadLastPng());
  fsEditBtn.addEventListener('click', () => {
    playClick();
    closePrintShowcase();
    setStage('customize');
  });
  fsShootBtn.addEventListener('click', () => startFreshSession());
  fsBurstBtn.addEventListener('click', () => {
    closePrintShowcase();
    showBurstPhotos();
  });
  fsCloseBtn.addEventListener('click', () => {
    playClick();
    closePrintShowcase();
  });
  fsXBtn.addEventListener('click', () => {
    playClick();
    closePrintShowcase();
  });
  fsStageEl.addEventListener('click', e => {
    if (e.target === fsStageEl) {
      playClick();
      closePrintShowcase();
    }
  });

  captionInput.addEventListener('input', () => {
    captionText = captionInput.value;
    renderPreviewCanvas();
  });
  dateToggle.addEventListener('change', () => {
    showDate = dateToggle.checked;
    renderPreviewCanvas();
  });

  burstBtn.addEventListener('click', e => {
    e.stopPropagation();
    showBurstPhotos();
  });
  burstClose.addEventListener('click', e => {
    e.stopPropagation();
    closeBurst();
  });

  retryBtn.addEventListener('click', () => startCamera());
  reconnectBtn.addEventListener('click', () => startCamera(selectedDeviceId));
  camSelect.addEventListener('change', () => {
    selectedDeviceId = camSelect.value;
    startCamera(selectedDeviceId);
  });

  uploadInput.addEventListener('change', e => {
    const file = e.target.files?.[0];
    if (!file) return;
    const img = new Image();
    img.onload = async () => {
      const targetIdx = rawFrames.findIndex(f => !f);
      const slotIdx = targetIdx >= 0 ? targetIdx : rawFrames.length - 1;
      const captured = await captureRawFrame(img);
      rawFrames[slotIdx] = captured.img;
      thumbUrls[slotIdx] = captured.url;
      URL.revokeObjectURL(img.src);
      playPopDecor();
      renderShootControls();
      shootHintEl.textContent = `Uploaded photo placed in slot #${slotIdx + 1}!`;
    };
    img.src = URL.createObjectURL(file);
    uploadInput.value = '';
  });

  // Initial render
  renderCurtainPickers();
  resetFramesForLayout(layoutId);
  setStage('template');
  updateCount();

  return {
    onOpen() {
      updateCount();
      startCamera();
      if (stage === 'template') {
        renderTemplateControls();
      }
    },
    onClose() {
      stopCamera();
      shootRequest++;
      restoreCancelledBurst?.();
      restoreCancelledBurst = null;
      if (isShooting) finishShooting(shootRequest);
      closePrintShowcase();
      closeBurst();
    },
    handleEscape() {
      if (printShowcaseOpen) {
        closePrintShowcase();
        return true;
      }
      if (burstOpen) {
        closeBurst();
        return true;
      }
      return false;
    },
  };
}
