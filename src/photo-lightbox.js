import { MEMORY_PHOTOS } from './memory-photos.js';

let paperAudioCtx = null;

function playPaperSound(kind = 'flip') {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!paperAudioCtx) paperAudioCtx = new AudioCtx();
    if (paperAudioCtx.state === 'suspended') paperAudioCtx.resume().catch(() => {});

    const now = paperAudioCtx.currentTime;
    const dur = kind === 'flip' ? 0.11 : 0.07;
    const len = Math.floor(paperAudioCtx.sampleRate * dur);
    const buffer = paperAudioCtx.createBuffer(1, len, paperAudioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.25;
    }

    const src = paperAudioCtx.createBufferSource();
    src.buffer = buffer;

    const filter = paperAudioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = kind === 'flip' ? 1650 : 2100;
    filter.Q.value = 1.2;

    const gain = paperAudioCtx.createGain();
    gain.gain.setValueAtTime(kind === 'flip' ? 0.14 : 0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(paperAudioCtx.destination);
    src.start(now);
  } catch {
    // Ignore audio errors on restricted devices
  }
}

export function createPhotoLightbox({ canvas, rig, onOpen, onClose, onNextStop } = {}) {
  const dialog = document.createElement('dialog');
  dialog.id = 'photo-lightbox';
  dialog.tabIndex = -1;
  dialog.setAttribute('aria-label', '照片墙画廊');

  dialog.innerHTML = `
    <div class="plb-shell">
      <div class="plb-topbar">
        <div class="plb-meta">
          <span class="plb-heading">回忆照片墙</span>
          <span class="plb-counter">01 / ${String(MEMORY_PHOTOS.length).padStart(2, '0')}</span>
        </div>
        <div class="plb-top-actions">
          <button type="button" class="plb-btn plb-close-btn" aria-label="关闭画廊">返回房间</button>
        </div>
      </div>

      <div class="plb-gallery">
        <div class="plb-stage">
          <div class="plb-card-scene">
            <div class="plb-card">
              <figure class="plb-face plb-front">
                <div class="plb-tape" aria-hidden="true"></div>
                <div class="plb-photo-frame">
                  <img class="plb-img" alt="" decoding="async">
                </div>
                <figcaption class="plb-caption-row" hidden>
                  <span class="plb-caption"></span>
                  <span class="plb-date"></span>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>

        <div class="plb-footer">
          <div class="plb-pagination">
            <button type="button" class="plb-nav plb-prev" aria-label="上一张照片">‹</button>
            <div class="plb-dots" role="tablist" aria-label="选择照片"></div>
            <button type="button" class="plb-nav plb-next" aria-label="下一张照片">›</button>
          </div>
          <button type="button" class="plb-next-stop-btn">走向书桌 <span aria-hidden="true">→</span></button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(dialog);

  const counterEl = dialog.querySelector('.plb-counter');
  const imgEl = dialog.querySelector('.plb-img');
  const captionRow = dialog.querySelector('.plb-caption-row');
  const captionEl = dialog.querySelector('.plb-caption');
  const dateEl = dialog.querySelector('.plb-date');
  const closeBtn = dialog.querySelector('.plb-close-btn');
  const prevBtn = dialog.querySelector('.plb-prev');
  const nextBtn = dialog.querySelector('.plb-next');
  const dotsWrap = dialog.querySelector('.plb-dots');
  const nextStopBtn = dialog.querySelector('.plb-next-stop-btn');

  const photos = MEMORY_PHOTOS.map(p => ({ ...p }));
  let currentIndex = 0;
  let closingTimer = 0;
  let swipeStart = null;
  let dotButtons = [];

  function rebuildDots() {
    dotsWrap.innerHTML = '';
    dotButtons = photos.map((photo, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'plb-dot';
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', photo.caption ? `照片 ${idx + 1}：${photo.caption}` : `照片 ${idx + 1}`);
      dot.addEventListener('click', () => showIndex(idx, true));
      dotsWrap.appendChild(dot);
      return dot;
    });
  }
  rebuildDots();

  function showIndex(idx, withSound = false) {
    const total = photos.length;
    currentIndex = ((idx % total) + total) % total;
    const item = photos[currentIndex];

    imgEl.src = item.src;
    imgEl.alt = item.caption || `照片 ${currentIndex + 1}`;
    const hasCaption = Boolean(item.caption);
    const hasDate = Boolean(item.date);
    captionEl.textContent = item.caption ?? '';
    dateEl.textContent = item.date ?? '';
    captionRow.hidden = !hasCaption && !hasDate;
    counterEl.textContent = `${String(currentIndex + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;

    dotButtons.forEach((btn, i) => {
      const active = i === currentIndex;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    if (withSound) playPaperSound('slide');
  }

  function requestClose(goNextStop = false) {
    if (!dialog.open || closingTimer) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const finish = () => {
      closingTimer = 0;
      dialog.classList.remove('is-closing');
      if (dialog.open) dialog.close();
      if (goNextStop) onNextStop?.();
    };
    if (reduced) {
      finish();
      return;
    }
    dialog.classList.add('is-closing');
    closingTimer = window.setTimeout(finish, 220);
  }

  prevBtn.addEventListener('click', () => showIndex(currentIndex - 1, true));
  nextBtn.addEventListener('click', () => showIndex(currentIndex + 1, true));
  closeBtn.addEventListener('click', () => requestClose(false));
  nextStopBtn.addEventListener('click', () => requestClose(true));

  dialog.addEventListener('click', e => {
    if (e.target === dialog) requestClose(false);
  });

  // Touch swipe left/right to browse photos
  dialog.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch') return;
    swipeStart = { x: e.clientX, y: e.clientY };
  });
  dialog.addEventListener('pointerup', e => {
    if (!swipeStart) return;
    const dx = e.clientX - swipeStart.x;
    const dy = e.clientY - swipeStart.y;
    swipeStart = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      showIndex(currentIndex + (dx < 0 ? 1 : -1), true);
    }
  });

  dialog.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Escape') {
      e.preventDefault();
      requestClose(false);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      showIndex(currentIndex - 1, true);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      showIndex(currentIndex + 1, true);
    }
  });

  dialog.addEventListener('close', () => {
    if (closingTimer) {
      clearTimeout(closingTimer);
      closingTimer = 0;
    }
    dialog.classList.remove('is-closing');
    rig?.keys?.clear();
    canvas?.focus?.({ preventScroll: true });
    onClose?.();
  });

  return {
    open(index = 0) {
      if (dialog.open) {
        showIndex(index, true);
        return;
      }
      rig?.keys?.clear();
      showIndex(index, false);
      playPaperSound('slide');
      dialog.showModal();
      dialog.focus({ preventScroll: true });
      onOpen?.(currentIndex);
    },
    close() {
      requestClose(false);
    },
    addPhoto(entry) {
      if (!entry?.src || photos.some(p => p.id === entry.id)) return -1;
      photos.push(entry);
      rebuildDots();
      return photos.length - 1;
    },
    get isOpen() {
      return dialog.open;
    },
  };
}
