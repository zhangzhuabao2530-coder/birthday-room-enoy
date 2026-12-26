import {
  playClick,
  playDropIngredient,
  playWhiskTick,
  playOvenTick,
  playOvenDing,
  playSpreadCream,
  playPopDecor,
  playCelebrate,
} from './retro-sfx.js';

const SPONGES = [
  { id: 'vanilla', label: 'Vanilla Sponge', color: '#f7e5be', raw: '#faf1d8', baked: '#e7be7c', toasty: '#b57b47', crumb: '#c99754' },
  { id: 'strawberry', label: 'Strawberry', color: '#f3c0cb', raw: '#fae0e6', baked: '#e7a4b3', toasty: '#b36b75', crumb: '#c97b8c' },
  { id: 'matcha', label: 'Uji Matcha', color: '#bdd1a2', raw: '#dce8cb', baked: '#9fb87e', toasty: '#77885a', crumb: '#7c9460' },
  { id: 'chocolate', label: 'Velvet Cocoa', color: '#825845', raw: '#a57c68', baked: '#6c4635', toasty: '#492d22', crumb: '#4d2f22' },
];

const FROSTINGS = [
  { id: 'cream', label: 'Fresh Cream', color: '#fffaf0', highlight: '#ffffff', shadow: '#e4d5be', deep: '#cbb89e' },
  { id: 'peach', label: 'Peach Blush', color: '#fad7d2', highlight: '#fff1ef', shadow: '#dfafa8', deep: '#c58c84' },
  { id: 'caramel', label: 'Caramel', color: '#e8bf8a', highlight: '#f9e1be', shadow: '#c8985e', deep: '#a8763e' },
  { id: 'lemon', label: 'Lemon Zest', color: '#faecb3', highlight: '#fff9dc', shadow: '#decb83', deep: '#bfa95c' },
  { id: 'matcha', label: 'Mint Matcha', color: '#d8ecd0', highlight: '#f0f9ec', shadow: '#b3cfa8', deep: '#8ead82' },
];

const DRIP_STYLES = [
  { id: 'none', label: 'None', color: null, highlight: null },
  { id: 'cream', label: 'Matching', color: 'auto', highlight: '#ffffff' },
  { id: 'chocolate', label: 'Dark Choco', color: '#503025', highlight: '#855948' },
  { id: 'strawberry', label: 'Strawberry', color: '#e16a82', highlight: '#f9a8b8' },
  { id: 'caramel', label: 'Salted Caramel', color: '#cb833e', highlight: '#efc085' },
];

const PIPING_STYLES = [
  { id: 'none', label: 'None' },
  { id: 'rosette', label: 'Rosette' },
  { id: 'shell', label: 'Shell Wave' },
  { id: 'pearl', label: 'Pearl Dots' },
];

const DECORS = [
  { id: 'rosette', label: '🧁 Rosette' },
  { id: 'strawberry', label: '🍓 Berry' },
  { id: 'blueberry', label: '🫐 Blueberry' },
  { id: 'cherry', label: '🍒 Cherry' },
  { id: 'macaron', label: '🍬 Macaron' },
  { id: 'bow', label: '🎀 Ribbon' },
  { id: 'sprinkles', label: '✨ Sprinkles' },
];

const CANDLES = [
  { id: 'triple', label: '🕯️ Triple Candles' },
  { id: 'single', label: '🎂 Vintage Single' },
  { id: 'heart', label: '💖 Heart Candle' },
];

const STEP_LABELS = [
  '1. Mix',
  '2. Bake',
  '3. Frost',
  '4. Decorate',
  '5. Serve',
];

const STAGE_W = 520;
const STAGE_H = 380;

const TOP_TEX_SIZE = 512;
const SIDE_TEX_W = 1024;
const SIDE_TEX_H = 384;

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function parseRgb(col) {
  if (typeof col !== 'string') return [240, 220, 190];
  if (col.startsWith('#')) {
    const n = parseInt(col.slice(1), 16);
    if (!Number.isNaN(n)) return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const m = col.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (m) return [Number(m[1]), Number(m[2]), Number(m[3])];
  return [240, 220, 190];
}

function lerpHex(hexA, hexB, t) {
  const c = clamp(t, 0, 1);
  const [ar, ag, ab] = parseRgb(hexA);
  const [br, bg, bb] = parseRgb(hexB);
  const r = Math.round(ar + (br - ar) * c);
  const g = Math.round(ag + (bg - ag) * c);
  const bl = Math.round(ab + (bb - ab) * c);
  return '#' + [r, g, bl].map(v => clamp(v, 0, 255).toString(16).padStart(2, '0')).join('');
}

function setupHiDPICanvas(canvas, logicalW = STAGE_W, logicalH = STAGE_H) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(logicalW * dpr);
  canvas.height = Math.round(logicalH * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

export function createCakeMakerApp({ container, sharedState, onCakeFinished, onExitToCake, onBackToDesktop }) {
  // High-resolution offscreen frosting color + bump canvases (mapped directly to 3D cake!)
  const topFrostCanvas = document.createElement('canvas');
  topFrostCanvas.width = TOP_TEX_SIZE;
  topFrostCanvas.height = TOP_TEX_SIZE;
  const topFrostCtx = topFrostCanvas.getContext('2d', { willReadFrequently: true });

  const topBumpCanvas = document.createElement('canvas');
  topBumpCanvas.width = TOP_TEX_SIZE;
  topBumpCanvas.height = TOP_TEX_SIZE;
  const topBumpCtx = topBumpCanvas.getContext('2d');

  const sideFrostCanvas = document.createElement('canvas');
  sideFrostCanvas.width = SIDE_TEX_W;
  sideFrostCanvas.height = SIDE_TEX_H;
  const sideFrostCtx = sideFrostCanvas.getContext('2d', { willReadFrequently: true });

  const sideBumpCanvas = document.createElement('canvas');
  sideBumpCanvas.width = SIDE_TEX_W;
  sideBumpCanvas.height = SIDE_TEX_H;
  const sideBumpCtx = sideBumpCanvas.getContext('2d');

  // Pre-baked sponge crumb noise pattern so sponge looks warm and organic
  const crumbPatternCanvas = document.createElement('canvas');
  crumbPatternCanvas.width = 96;
  crumbPatternCanvas.height = 96;
  {
    const cctx = crumbPatternCanvas.getContext('2d');
    for (let i = 0; i < 160; i++) {
      const x = (i * 53 + 17) % 96;
      const y = (i * 37 + 11) % 96;
      const r = (i % 3) === 0 ? 1.6 : 1.0;
      cctx.fillStyle = i % 2 === 0 ? 'rgba(92, 58, 32, 0.09)' : 'rgba(255, 248, 232, 0.11)';
      cctx.beginPath();
      cctx.arc(x, y, r, 0, Math.PI * 2);
      cctx.fill();
    }
  }

  const state = {
    step: 1,
    maxStep: 1,
    sponge: sharedState.cakeConfig?.sponge ?? 'vanilla',
    ingredients: { egg: false, flour: false, milk: false },
    mixProgress: 0,
    whiskAngle: 0,
    whiskPointer: null,
    whiskVel: { x: 0, y: 0 },
    mixParticles: [],

    ovenRunning: false,
    ovenProgress: 0,
    bakeLevel: 'perfect',
    bakeDone: false,
    bakeFeedback: 'Click Start Baking and pull the cake out in the golden sweet spot!',
    bakeFeedbackWarn: false,
    ovenParticles: [],

    frosting: sharedState.cakeConfig?.frosting ?? 'cream',
    frostView: 'top', // 'top' | 'side'
    tool: 'piping',   // 'piping' | 'spatula' | 'smoother'
    turntableSpin: true,
    turntableAngle: 0,
    topCoverage: 0,
    sideCoverage: 0,
    frostingCoverage: 0,
    frostPointer: null,
    frostPainting: false,
    frostMoveAngle: 0,
    frostHovering: false,

    pipingStyle: 'rosette', // 'none' | 'rosette' | 'shell' | 'pearl'
    dripStyle: 'cream',     // 'none' | 'cream' | 'chocolate' | 'strawberry' | 'caramel'
    decorTab: 'toppings',   // 'toppings' | 'frosting' | 'candle'
    selectedDecor: 'strawberry',
    placedDecorations: [],
    draggingDecorIdx: -1,
    decorPointer: null,
    candle: sharedState.cakeConfig?.candle ?? 'triple',
    message: sharedState.cakeConfig?.message ?? 'Happy Birthday!',
    polaroidDataUrl: null,
  };

  container.innerHTML = `
    <div class="bakery-app">
      <div class="bakery-steps" id="bakery-steps"></div>
      <div id="bakery-view-root"></div>
    </div>
  `;

  const stepsEl = container.querySelector('#bakery-steps');
  const viewRoot = container.querySelector('#bakery-view-root');

  let rafId = 0;
  let lastFrameMs = 0;
  let lastOvenTickBucket = -1;
  let activeCanvas = null;
  let activeCtx = null;
  let frostHoldAccum = 0;
  let frostStrokeCounter = 0;
  let onFrostCoverageUpdate = null;

  function getSpongeSpec() {
    return SPONGES.find(s => s.id === state.sponge) ?? SPONGES[0];
  }

  function getFrostingSpec(id = state.frosting) {
    return FROSTINGS.find(f => f.id === id) ?? FROSTINGS[0];
  }

  function getDripColorSpec() {
    const d = DRIP_STYLES.find(x => x.id === state.dripStyle) ?? DRIP_STYLES[0];
    if (!d.color) return null;
    if (d.color === 'auto') {
      const f = getFrostingSpec();
      return { color: f.color, highlight: f.highlight, shadow: f.shadow };
    }
    return { color: d.color, highlight: d.highlight, shadow: 'rgba(40, 22, 16, 0.25)' };
  }

  function getBakedSpongeColor() {
    const sp = getSpongeSpec();
    if (state.bakeLevel === 'light') return lerpHex(sp.raw, sp.baked, 0.52);
    if (state.bakeLevel === 'toasty') return sp.toasty;
    return sp.baked;
  }

  function resetBumpCanvases() {
    topBumpCtx.fillStyle = '#505050';
    topBumpCtx.fillRect(0, 0, TOP_TEX_SIZE, TOP_TEX_SIZE);
    sideBumpCtx.fillStyle = '#505050';
    sideBumpCtx.fillRect(0, 0, SIDE_TEX_W, SIDE_TEX_H);
  }

  function clearFrostingCanvases() {
    topFrostCtx.clearRect(0, 0, TOP_TEX_SIZE, TOP_TEX_SIZE);
    sideFrostCtx.clearRect(0, 0, SIDE_TEX_W, SIDE_TEX_H);
    resetBumpCanvases();
    state.topCoverage = 0;
    state.sideCoverage = 0;
    state.frostingCoverage = 0;
  }

  resetBumpCanvases();

  function computeFrostingCoverage() {
    const topData = topFrostCtx.getImageData(0, 0, TOP_TEX_SIZE, TOP_TEX_SIZE).data;
    let topTotal = 0;
    let topPainted = 0;
    const half = TOP_TEX_SIZE / 2;
    const radSq = (half - 16) * (half - 16);
    for (let y = 16; y < TOP_TEX_SIZE - 16; y += 16) {
      for (let x = 16; x < TOP_TEX_SIZE - 16; x += 16) {
        const dx = x - half;
        const dy = y - half;
        if (dx * dx + dy * dy <= radSq) {
          topTotal++;
          if (topData[(y * TOP_TEX_SIZE + x) * 4 + 3] > 75) topPainted++;
        }
      }
    }

    const sideData = sideFrostCtx.getImageData(0, 0, SIDE_TEX_W, SIDE_TEX_H).data;
    let sideTotal = 0;
    let sidePainted = 0;
    for (let y = 16; y < SIDE_TEX_H - 16; y += 16) {
      for (let x = 0; x < SIDE_TEX_W; x += 24) {
        sideTotal++;
        if (sideData[(y * SIDE_TEX_W + x) * 4 + 3] > 75) sidePainted++;
      }
    }

    state.topCoverage = topTotal ? clamp(topPainted / topTotal, 0, 1) : 0;
    state.sideCoverage = sideTotal ? clamp(sidePainted / sideTotal, 0, 1) : 0;
    state.frostingCoverage = clamp(state.topCoverage * 0.48 + state.sideCoverage * 0.52, 0, 1);
    return state.frostingCoverage;
  }

  // ==================== TACTILE CREAM BRUSH ENGINE ====================

  function stampCreamOnTop(u, v, tool, strokeAngle = 0) {
    const x = u * TOP_TEX_SIZE;
    const y = v * TOP_TEX_SIZE;
    const frost = getFrostingSpec();
    const half = TOP_TEX_SIZE / 2;

    topFrostCtx.save();
    topFrostCtx.beginPath();
    topFrostCtx.arc(half, half, half - 6, 0, Math.PI * 2);
    topFrostCtx.clip();

    topBumpCtx.save();
    topBumpCtx.beginPath();
    topBumpCtx.arc(half, half, half - 6, 0, Math.PI * 2);
    topBumpCtx.clip();

    if (tool === 'piping') {
      // Pillowy, cloud-like whipped cream dollop that merges smoothly along strokes
      const r = 34;
      const shGrad = topFrostCtx.createRadialGradient(x + 3, y + 5, r * 0.25, x + 3, y + 5, r * 1.04);
      shGrad.addColorStop(0, frost.shadow);
      shGrad.addColorStop(0.65, frost.shadow);
      shGrad.addColorStop(1, 'rgba(200,180,155,0)');
      topFrostCtx.globalAlpha = 0.22;
      topFrostCtx.fillStyle = shGrad;
      topFrostCtx.beginPath();
      topFrostCtx.arc(x + 3, y + 5, r * 1.04, 0, Math.PI * 2);
      topFrostCtx.fill();

      const bodyGrad = topFrostCtx.createRadialGradient(x - r * 0.25, y - r * 0.25, r * 0.1, x, y, r);
      bodyGrad.addColorStop(0, frost.highlight);
      bodyGrad.addColorStop(0.62, frost.color);
      bodyGrad.addColorStop(0.88, frost.color);
      bodyGrad.addColorStop(1, 'rgba(255,250,240,0)');
      topFrostCtx.globalAlpha = 0.94;
      topFrostCtx.fillStyle = bodyGrad;
      topFrostCtx.beginPath();
      topFrostCtx.arc(x, y, r, 0, Math.PI * 2);
      topFrostCtx.fill();

      topFrostCtx.globalAlpha = 0.38;
      topFrostCtx.strokeStyle = frost.highlight;
      topFrostCtx.lineWidth = 2.6;
      topFrostCtx.lineCap = 'round';
      topFrostCtx.beginPath();
      topFrostCtx.arc(x - 2, y - 2, r * 0.38, Math.PI * 0.9, Math.PI * 1.8);
      topFrostCtx.stroke();

      const bGrad = topBumpCtx.createRadialGradient(x, y, 2, x, y, r);
      bGrad.addColorStop(0, 'rgba(235,235,235,0.55)');
      bGrad.addColorStop(0.7, 'rgba(180,180,180,0.35)');
      bGrad.addColorStop(1, 'rgba(120,120,120,0)');
      topBumpCtx.fillStyle = bGrad;
      topBumpCtx.beginPath();
      topBumpCtx.arc(x, y, r, 0, Math.PI * 2);
      topBumpCtx.fill();
    } else if (tool === 'spatula') {
      // Smooth buttery offset-spatula: levels & erases prior piping bumps into seamless uniform cream (no stacked rings!)
      const len = 54;
      const wid = 34;
      topFrostCtx.translate(x, y);
      topFrostCtx.rotate(strokeAngle);

      const grad = topFrostCtx.createRadialGradient(0, 0, 6, 0, 0, len);
      grad.addColorStop(0, frost.color);
      grad.addColorStop(0.68, frost.color);
      grad.addColorStop(1, 'rgba(255,250,240,0)');
      topFrostCtx.globalAlpha = 0.96;
      topFrostCtx.fillStyle = grad;
      topFrostCtx.beginPath();
      topFrostCtx.ellipse(0, 0, len, wid, 0, 0, Math.PI * 2);
      topFrostCtx.fill();

      // Flatten 3D bump height smoothly toward uniform level
      topBumpCtx.translate(x, y);
      topBumpCtx.rotate(strokeAngle);
      topBumpCtx.fillStyle = 'rgba(168,168,168,0.68)';
      topBumpCtx.beginPath();
      topBumpCtx.ellipse(0, 0, len, wid, 0, 0, Math.PI * 2);
      topBumpCtx.fill();
    } else {
      // Smoother / Pastry Scraper: wide seamless mirror-leveling pass with zero step-edges or stacked ridges
      const dx = x - half;
      const dy = y - half;
      const dist = Math.hypot(dx, dy);
      const tangentAngle = dist > 6 ? Math.atan2(dy, dx) + Math.PI / 2 : strokeAngle;
      const rx = 64;
      const ry = 36;

      topFrostCtx.translate(x, y);
      topFrostCtx.rotate(tangentAngle);
      const grad = topFrostCtx.createRadialGradient(0, 0, 10, 0, 0, rx);
      grad.addColorStop(0, frost.color);
      grad.addColorStop(0.76, frost.color);
      grad.addColorStop(1, 'rgba(255,250,240,0)');
      topFrostCtx.globalAlpha = 0.98;
      topFrostCtx.fillStyle = grad;
      topFrostCtx.beginPath();
      topFrostCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      topFrostCtx.fill();

      topBumpCtx.translate(x, y);
      topBumpCtx.rotate(tangentAngle);
      topBumpCtx.fillStyle = 'rgba(166,166,166,0.85)';
      topBumpCtx.beginPath();
      topBumpCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      topBumpCtx.fill();
    }

    topFrostCtx.restore();
    topBumpCtx.restore();
  }

  function stampCreamOnSide(u, v, tool, strokeAngle = 0) {
    const frost = getFrostingSpec();
    const wrappedU = ((u % 1) + 1) % 1;
    const cx = wrappedU * SIDE_TEX_W;
    const cy = clamp(v * SIDE_TEX_H, 0, SIDE_TEX_H);

    const drawAt = ox => {
      sideFrostCtx.save();
      sideBumpCtx.save();

      if (tool === 'piping') {
        const r = 44;
        const shGrad = sideFrostCtx.createRadialGradient(ox + 3, cy + 5, r * 0.25, ox + 3, cy + 5, r * 1.04);
        shGrad.addColorStop(0, frost.shadow);
        shGrad.addColorStop(0.65, frost.shadow);
        shGrad.addColorStop(1, 'rgba(200,180,155,0)');
        sideFrostCtx.globalAlpha = 0.20;
        sideFrostCtx.fillStyle = shGrad;
        sideFrostCtx.beginPath();
        sideFrostCtx.arc(ox + 3, cy + 5, r * 1.04, 0, Math.PI * 2);
        sideFrostCtx.fill();

        const grad = sideFrostCtx.createRadialGradient(ox - r * 0.24, cy - r * 0.24, r * 0.1, ox, cy, r);
        grad.addColorStop(0, frost.highlight);
        grad.addColorStop(0.62, frost.color);
        grad.addColorStop(0.88, frost.color);
        grad.addColorStop(1, 'rgba(255,250,240,0)');
        sideFrostCtx.globalAlpha = 0.94;
        sideFrostCtx.fillStyle = grad;
        sideFrostCtx.beginPath();
        sideFrostCtx.arc(ox, cy, r, 0, Math.PI * 2);
        sideFrostCtx.fill();

        const bGrad = sideBumpCtx.createRadialGradient(ox, cy, 2, ox, cy, r);
        bGrad.addColorStop(0, 'rgba(235,235,235,0.52)');
        bGrad.addColorStop(0.7, 'rgba(180,180,180,0.34)');
        bGrad.addColorStop(1, 'rgba(120,120,120,0)');
        sideBumpCtx.fillStyle = bGrad;
        sideBumpCtx.beginPath();
        sideBumpCtx.arc(ox, cy, r, 0, Math.PI * 2);
        sideBumpCtx.fill();
      } else if (tool === 'spatula') {
        const rx = 68;
        const ry = 46;
        sideFrostCtx.translate(ox, cy);
        sideFrostCtx.rotate(clamp(strokeAngle * 0.22, -0.32, 0.32));
        const grad = sideFrostCtx.createRadialGradient(0, 0, 8, 0, 0, rx);
        grad.addColorStop(0, frost.color);
        grad.addColorStop(0.70, frost.color);
        grad.addColorStop(1, 'rgba(255,250,240,0)');
        sideFrostCtx.globalAlpha = 0.96;
        sideFrostCtx.fillStyle = grad;
        sideFrostCtx.beginPath();
        sideFrostCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        sideFrostCtx.fill();

        sideBumpCtx.translate(ox, cy);
        sideBumpCtx.fillStyle = 'rgba(168,168,168,0.68)';
        sideBumpCtx.beginPath();
        sideBumpCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        sideBumpCtx.fill();
      } else {
        // Smoother / Horizontal Bakery Scraper Band: levels side cream into a sleek uniform finish
        const rx = 86;
        const ry = 56;
        const grad = sideFrostCtx.createRadialGradient(ox, cy, 12, ox, cy, rx);
        grad.addColorStop(0, frost.color);
        grad.addColorStop(0.78, frost.color);
        grad.addColorStop(1, 'rgba(255,250,240,0)');
        sideFrostCtx.globalAlpha = 0.98;
        sideFrostCtx.fillStyle = grad;
        sideFrostCtx.beginPath();
        sideFrostCtx.ellipse(ox, cy, rx, ry, 0, 0, Math.PI * 2);
        sideFrostCtx.fill();

        sideBumpCtx.fillStyle = 'rgba(166,166,166,0.85)';
        sideBumpCtx.beginPath();
        sideBumpCtx.ellipse(ox, cy, rx, ry, 0, 0, Math.PI * 2);
        sideBumpCtx.fill();
      }

      sideFrostCtx.restore();
      sideBumpCtx.restore();
    };

    drawAt(cx);
    if (cx < 90) drawAt(cx + SIDE_TEX_W);
    if (cx > SIDE_TEX_W - 90) drawAt(cx - SIDE_TEX_W);
  }

  function autoFillFrostingCorners() {
    const frost = getFrostingSpec();
    const half = TOP_TEX_SIZE / 2;

    // Preserve hand-painted strokes on top while softly filling sparse bare corners underneath
    topFrostCtx.save();
    topFrostCtx.globalCompositeOperation = 'destination-over';
    const topGrad = topFrostCtx.createRadialGradient(half - 40, half - 40, 20, half, half, half);
    topGrad.addColorStop(0, frost.highlight);
    topGrad.addColorStop(0.55, frost.color);
    topGrad.addColorStop(1, frost.shadow);
    topFrostCtx.fillStyle = topGrad;
    topFrostCtx.beginPath();
    topFrostCtx.arc(half, half, half - 6, 0, Math.PI * 2);
    topFrostCtx.fill();
    topFrostCtx.restore();

    sideFrostCtx.save();
    sideFrostCtx.globalCompositeOperation = 'destination-over';
    const sideGrad = sideFrostCtx.createLinearGradient(0, 0, 0, SIDE_TEX_H);
    sideGrad.addColorStop(0, frost.highlight);
    sideGrad.addColorStop(0.4, frost.color);
    sideGrad.addColorStop(1, frost.shadow);
    sideFrostCtx.fillStyle = sideGrad;
    sideFrostCtx.fillRect(0, 0, SIDE_TEX_W, SIDE_TEX_H);
    sideFrostCtx.restore();

    computeFrostingCoverage();
  }

  // ==================== STORYBOOK 2D ART RENDERERS ====================

  function drawBakeryBackdrop(ctx, w, h, tableY = h * 0.72) {
    // Sunlit cream bakery wall
    const wallGrad = ctx.createLinearGradient(0, 0, 0, tableY);
    wallGrad.addColorStop(0, '#fdf6e9');
    wallGrad.addColorStop(1, '#f3e3ca');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, w, tableY);

    // Subtle pastel vertical wallpaper stripes
    ctx.fillStyle = 'rgba(214, 184, 148, 0.11)';
    for (let x = 18; x < w; x += 36) {
      ctx.fillRect(x, 0, 12, tableY);
    }

    // Soft sunlit window glow from upper left
    const sun = ctx.createRadialGradient(w * 0.22, h * 0.14, 12, w * 0.22, h * 0.14, w * 0.58);
    sun.addColorStop(0, 'rgba(255, 252, 238, 0.65)');
    sun.addColorStop(1, 'rgba(255, 252, 238, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);

    // Wooden countertop / linen tablecloth
    const tableGrad = ctx.createLinearGradient(0, tableY, 0, h);
    tableGrad.addColorStop(0, '#e8d2b4');
    tableGrad.addColorStop(1, '#d7bc99');
    ctx.fillStyle = tableGrad;
    ctx.fillRect(0, tableY, w, h - tableY);

    // Delicate gingham lines on tablecloth
    ctx.strokeStyle = 'rgba(255, 250, 240, 0.28)';
    ctx.lineWidth = 6;
    for (let y = tableY + 18; y < h; y += 28) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(138, 104, 76, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, tableY);
    ctx.lineTo(w, tableY);
    ctx.stroke();
  }

  function drawPipedRosette2D(ctx, x, y, r, frostSpec) {
    ctx.save();
    // Soft contact shadow
    ctx.fillStyle = 'rgba(92, 62, 42, 0.16)';
    ctx.beginPath();
    ctx.ellipse(x + 1.5, y + r * 0.45, r * 0.95, r * 0.58, 0, 0, Math.PI * 2);
    ctx.fill();

    // Scalloped star-tip petals
    const petals = 6;
    ctx.fillStyle = frostSpec.color;
    ctx.strokeStyle = frostSpec.shadow;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i <= petals * 2; i++) {
      const a = (i / (petals * 2)) * Math.PI * 2 - Math.PI / 2;
      const rad = i % 2 === 0 ? r : r * 0.72;
      const px = x + Math.cos(a) * rad;
      const py = y + Math.sin(a) * rad * 0.85;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner swirl highlight
    const g = ctx.createRadialGradient(x - r * 0.22, y - r * 0.25, 1, x, y, r * 0.82);
    g.addColorStop(0, frostSpec.highlight);
    g.addColorStop(0.65, frostSpec.color);
    g.addColorStop(1, frostSpec.shadow);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y - r * 0.08, r * 0.62, 0, Math.PI * 2);
    ctx.fill();

    // Little whipped tip curl
    ctx.strokeStyle = frostSpec.highlight;
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x - r * 0.06, y - r * 0.16, r * 0.26, Math.PI * 0.9, Math.PI * 2.1);
    ctx.stroke();
    ctx.restore();
  }

  function drawDecorItem2D(ctx, item, x, y, isHovered = false) {
    const type = item.type;
    ctx.save();
    if (isHovered) {
      ctx.strokeStyle = 'rgba(196, 109, 94, 0.85)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(x, y - 4, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (type === 'rosette') {
      const frost = getFrostingSpec(item.color || state.frosting);
      drawPipedRosette2D(ctx, x, y - 2, 12.5, frost);
      ctx.restore();
      return;
    }

    // Contact shadow on cake top
    ctx.fillStyle = 'rgba(78, 52, 38, 0.17)';
    ctx.beginPath();
    ctx.ellipse(x + 1.5, y + 3.5, 13.5, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();

    if (type === 'strawberry') {
      const g = ctx.createRadialGradient(x - 5, y - 12, 2, x, y - 6, 18);
      g.addColorStop(0, '#ff8e94');
      g.addColorStop(0.45, '#e24452');
      g.addColorStop(0.85, '#b82532');
      g.addColorStop(1, '#8c1a25');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x, y - 24);
      ctx.bezierCurveTo(x + 14.5, y - 13, x + 15, y + 3.5, x, y + 5);
      ctx.bezierCurveTo(x - 15, y + 3.5, x - 14.5, y - 13, x, y - 24);
      ctx.fill();
      // Crisp curved wet glaze highlight
      ctx.fillStyle = 'rgba(255, 245, 245, 0.58)';
      ctx.beginPath();
      ctx.ellipse(x - 5, y - 11, 2.6, 5.8, -0.34, 0, Math.PI * 2);
      ctx.fill();
      // Recessed golden seeds with micro-shadow
      const seeds = [[-5, -4], [0, -9], [5, -5], [-3, 0.5], [3.5, 0.5], [-1, -15], [3, -12], [-5.5, -10]];
      for (const [sx, sy] of seeds) {
        ctx.fillStyle = 'rgba(120, 22, 30, 0.35)';
        ctx.beginPath();
        ctx.ellipse(x + sx + 0.5, y + sy + 0.6, 1.3, 1.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffe9a8';
        ctx.beginPath();
        ctx.ellipse(x + sx, y + sy, 1.1, 1.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // Sculpted 5-leaf calyx crown at base
      for (let i = -2; i <= 2; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#5b924e' : '#467a3c';
        ctx.beginPath();
        ctx.ellipse(x + i * 4.2, y + 3.8 - Math.abs(i) * 0.4, 5.2, 2.6, i * 0.28, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (type === 'blueberry') {
      const g = ctx.createRadialGradient(x - 3.5, y - 8, 1.5, x, y - 5, 11.5);
      g.addColorStop(0, '#9cb4e8');
      g.addColorStop(0.45, '#4e629c');
      g.addColorStop(0.85, '#303d6a');
      g.addColorStop(1, '#20294a');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y - 5, 10.2, 0, Math.PI * 2);
      ctx.fill();
      // Powdery dusty-blue bloom sheen
      ctx.fillStyle = 'rgba(224, 236, 255, 0.60)';
      ctx.beginPath();
      ctx.ellipse(x - 3.6, y - 8.5, 3.4, 2.1, -0.5, 0, Math.PI * 2);
      ctx.fill();
      // Tiny 5-point calyx star indentation
      ctx.strokeStyle = '#1f2747';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        ctx.moveTo(x + 2.5, y - 7.5);
        ctx.lineTo(x + 2.5 + Math.cos(a) * 3.0, y - 7.5 + Math.sin(a) * 2.4);
      }
      ctx.stroke();
    } else if (type === 'cherry') {
      ctx.strokeStyle = '#634836';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y - 14);
      ctx.quadraticCurveTo(x + 7, y - 30, x + 15, y - 26);
      ctx.stroke();
      // Veined green leaf
      ctx.fillStyle = '#6ba05a';
      ctx.beginPath();
      ctx.ellipse(x + 12, y - 24, 6.2, 3.0, 0.35, 0, Math.PI * 2);
      ctx.fill();
      const g = ctx.createRadialGradient(x - 4, y - 10, 1.5, x, y - 6, 12.5);
      g.addColorStop(0, '#ff8e99');
      g.addColorStop(0.38, '#cc2238');
      g.addColorStop(0.82, '#8b1426');
      g.addColorStop(1, '#5e0c18');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y - 6, 11.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 248, 248, 0.84)';
      ctx.beginPath();
      ctx.ellipse(x - 4.2, y - 10, 3.2, 2.0, -0.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'macaron') {
      // Authentic French pastel macaron with ruffled pied ("裙邊") & plump cream ganache!
      // Bottom shell
      ctx.fillStyle = '#df8ea2';
      ctx.beginPath();
      ctx.ellipse(x, y + 1.5, 14, 6.0, 0, 0, Math.PI * 2);
      ctx.fill();
      // Bottom pied (ruffled feet dots)
      ctx.fillStyle = '#f2b8c6';
      for (let i = -4; i <= 4; i++) {
        ctx.beginPath();
        ctx.arc(x + i * 2.9, y - 0.8 + Math.abs(i) * 0.25, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      // Plump vanilla cream ganache filling
      ctx.fillStyle = '#fff9ee';
      ctx.beginPath();
      ctx.ellipse(x, y - 3.2, 13.6, 5.0, 0, 0, Math.PI * 2);
      ctx.fill();
      // Top pied (ruffled feet dots)
      ctx.fillStyle = '#f4becb';
      for (let i = -4; i <= 4; i++) {
        ctx.beginPath();
        ctx.arc(x + i * 2.9, y - 5.2 + Math.abs(i) * 0.22, 1.9, 0, Math.PI * 2);
        ctx.fill();
      }
      // Glossy domed top shell
      const mg = ctx.createRadialGradient(x - 4, y - 11, 2, x, y - 7.5, 15);
      mg.addColorStop(0, '#ffe0e8');
      mg.addColorStop(0.55, '#f5aec0');
      mg.addColorStop(1, '#d47c93');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.ellipse(x, y - 7.5, 14.2, 6.8, 0, 0, Math.PI * 2);
      ctx.fill();
      // Crisp bakery dome specular
      ctx.fillStyle = 'rgba(255,255,255,0.62)';
      ctx.beginPath();
      ctx.ellipse(x - 4.5, y - 10.5, 5.2, 1.9, -0.15, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'bow') {
      // Delicate Korean satin cake-topper ribbon bow with swallowtail ends
      ctx.fillStyle = '#d6738c';
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(x + s * 2, y - 3);
        ctx.lineTo(x + s * 11, y + 7.5);
        ctx.lineTo(x + s * 7.5, y + 5.5);
        ctx.lineTo(x + s * 5, y + 8.5);
        ctx.closePath();
        ctx.fill();
      }
      const bg = ctx.createLinearGradient(x, y - 12, x, y + 2);
      bg.addColorStop(0, '#fcc0cf');
      bg.addColorStop(0.55, '#eb92a8');
      bg.addColorStop(1, '#cd6b84');
      ctx.fillStyle = bg;
      ctx.strokeStyle = '#b4546d';
      ctx.lineWidth = 1.1;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(x, y - 4);
        ctx.bezierCurveTo(x + s * 9, y - 14, x + s * 18, y - 8, x + s * 15, y - 1);
        ctx.bezierCurveTo(x + s * 13, y + 3, x + s * 5, y + 1, x, y - 4);
        ctx.fill();
        ctx.stroke();
      }
      // Wrapped silk center knot
      ctx.fillStyle = '#df7c96';
      ctx.beginPath();
      ctx.roundRect(x - 3.6, y - 7.6, 7.2, 7.2, 2.8);
      ctx.fill();
      ctx.stroke();
    } else {
      // Richer pastel sprinkles + metallic gold & pearl dragées
      const cols = ['#f29cb0', '#f7d688', '#89c4b0', '#b8a8e3', '#f5a97f', '#fffaf0', '#e5c172'];
      const pts = [[-11, -7, 0.4], [-3, -11, -0.5], [8, -6, 0.8], [-6, 1, -0.2], [5, 2, 0.3], [0, -4, 0], [9, 0, 0], [-1, 3, 0]];
      pts.forEach(([px, py, rot], idx) => {
        ctx.save();
        ctx.translate(x + px, y + py);
        ctx.rotate(rot);
        if (idx >= 5) {
          const pg = ctx.createRadialGradient(-1, -1, 0.5, 0, 0, 3.4);
          pg.addColorStop(0, '#ffffff');
          pg.addColorStop(0.6, cols[idx % cols.length]);
          pg.addColorStop(1, '#bfa472');
          ctx.fillStyle = pg;
          ctx.beginPath();
          ctx.arc(0, 0, 3.1, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = cols[idx % cols.length];
          ctx.beginPath();
          ctx.roundRect(-4.0, -1.7, 8.0, 3.4, 1.7);
          ctx.fill();
        }
        ctx.restore();
      });
    }
    ctx.restore();
  }

  function drawHeroCake25D(ctx, w, h, opts = {}) {
    const {
      angle = state.turntableAngle,
      showTurntable = false,
      showDecorations = false,
      showCandles = false,
      showMessage = false,
      hoveredDecorIdx = -1,
      compact = false,
      nowMs = performance.now(),
    } = opts;

    if (!compact) {
      drawBakeryBackdrop(ctx, w, h, h * 0.69);
    } else {
      ctx.clearRect(0, 0, w, h);
      const bg = ctx.createRadialGradient(w / 2, h * 0.45, 8, w / 2, h * 0.5, w * 0.7);
      bg.addColorStop(0, '#fffaf0');
      bg.addColorStop(1, '#ecdcc4');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
    }

    const cx = w / 2;
    const rx = Math.round(w * (compact ? 0.32 : 0.29));
    const ry = Math.round(rx * 0.36);
    const topY = Math.round(h * (compact ? 0.40 : 0.39));
    const bodyH = Math.round(h * (compact ? 0.30 : 0.28));
    const botY = topY + bodyH;

    // Plate or Turntable
    if (showTurntable) {
      ctx.fillStyle = 'rgba(72, 50, 36, 0.14)';
      ctx.beginPath();
      ctx.ellipse(cx, botY + 34, rx + 36, ry * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#c9b39a';
      ctx.fillRect(cx - 24, botY + 14, 48, 22);
      ctx.fillStyle = '#f8f0e2';
      ctx.strokeStyle = '#a48c74';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(cx, botY + 6, rx + 28, ry + 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      // Soft plate shadow
      ctx.fillStyle = 'rgba(72, 50, 36, 0.17)';
      ctx.beginPath();
      ctx.ellipse(cx + 3, botY + 20, rx + (compact ? 18 : 42), ry + (compact ? 6 : 12), 0, 0, Math.PI * 2);
      ctx.fill();

      // Ceramic scalloped birthday plate
      const plateGrad = ctx.createLinearGradient(cx - rx - 36, botY, cx + rx + 36, botY + 22);
      plateGrad.addColorStop(0, '#fffdf8');
      plateGrad.addColorStop(0.55, '#f8efe2');
      plateGrad.addColorStop(1, '#e6d6c1');
      ctx.fillStyle = plateGrad;
      ctx.strokeStyle = '#d4b273';
      ctx.lineWidth = compact ? 1.8 : 2.8;
      ctx.beginPath();
      ctx.ellipse(cx, botY + 10, rx + (compact ? 14 : 36), ry + (compact ? 5 : 10), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (!compact) {
        // Inner delicate gold trim ring
        ctx.strokeStyle = 'rgba(212, 178, 115, 0.45)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(cx, botY + 9, rx + 24, ry + 5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Cake sponge base (cylinder side)
    const spongeColor = getBakedSpongeColor();
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, botY, rx, ry, 0, 0, Math.PI);
    ctx.lineTo(cx - rx, topY);
    ctx.ellipse(cx, topY, rx, ry, 0, Math.PI, 0, true);
    ctx.closePath();
    ctx.fillStyle = spongeColor;
    ctx.fill();
    ctx.clip();

    // Organic sponge crumb texture
    const crumbPat = ctx.createPattern(crumbPatternCanvas, 'repeat');
    if (crumbPat) {
      ctx.fillStyle = crumbPat;
      ctx.fillRect(cx - rx, topY - ry, rx * 2, bodyH + ry * 2);
    }

    // Project sideFrostCanvas onto front 180° half of cylinder
    const uStart = (((angle / (Math.PI * 2)) % 1) + 1) % 1;
    const sliceW = SIDE_TEX_W / 2;
    const sx = Math.floor(uStart * SIDE_TEX_W);
    if (sx + sliceW <= SIDE_TEX_W) {
      ctx.drawImage(sideFrostCanvas, sx, 0, sliceW, SIDE_TEX_H, cx - rx, topY, rx * 2, bodyH + ry);
    } else {
      const part1 = SIDE_TEX_W - sx;
      const part2 = sliceW - part1;
      const dest1 = (part1 / sliceW) * (rx * 2);
      ctx.drawImage(sideFrostCanvas, sx, 0, part1, SIDE_TEX_H, cx - rx, topY, dest1, bodyH + ry);
      ctx.drawImage(sideFrostCanvas, 0, 0, part2, SIDE_TEX_H, cx - rx + dest1, topY, rx * 2 - dest1, bodyH + ry);
    }

    // Cylindrical 3D lighting overlay (warm left key light, soft right wrap shadow)
    const cylLight = ctx.createLinearGradient(cx - rx, 0, cx + rx, 0);
    cylLight.addColorStop(0, 'rgba(90, 56, 36, 0.20)');
    cylLight.addColorStop(0.24, 'rgba(255, 252, 244, 0.14)');
    cylLight.addColorStop(0.55, 'rgba(255, 255, 255, 0)');
    cylLight.addColorStop(0.84, 'rgba(80, 50, 32, 0.10)');
    cylLight.addColorStop(1, 'rgba(70, 42, 26, 0.26)');
    ctx.fillStyle = cylLight;
    ctx.fillRect(cx - rx, topY - ry, rx * 2, bodyH + ry * 2);

    // Luscious glossy 3D bakery drip glaze along upper side (with soft drop shadow & meniscus highlight)
    const dripSpec = showDecorations ? getDripColorSpec() : null;
    if (dripSpec) {
      const dripCount = 13;
      const lens = [16, 36, 22, 44, 20, 32, 46, 18, 38, 26, 42, 20, 28];
      const traceDrips = yOff => {
        ctx.beginPath();
        ctx.ellipse(cx, topY + yOff, rx + 1, ry + 1, 0, 0, Math.PI);
        ctx.ellipse(cx, topY + yOff + (compact ? 4.5 : 9), rx + 1, ry + 1, 0, Math.PI, 0, true);
        ctx.closePath();
        ctx.fill();
        for (let i = 0; i < dripCount; i++) {
          const t = (i + 0.5) / dripCount;
          const a = Math.PI * (0.04 + t * 0.92);
          const dx = cx - Math.cos(a) * rx;
          const rimDropY = topY + yOff + Math.sin(a) * ry;
          const dropLen = lens[i % lens.length] * (compact ? 0.52 : 1.0);
          const wTop = (compact ? 6.5 : 11.5) * (0.82 + 0.28 * Math.sin(a));
          const wNeck = wTop * 0.44;
          const wTip = wTop * 0.54;
          const tipY = rimDropY + dropLen;
          ctx.beginPath();
          ctx.moveTo(dx - wTop, rimDropY - 1);
          ctx.bezierCurveTo(dx - wTop * 0.72, rimDropY + dropLen * 0.28, dx - wNeck, tipY - wTip * 1.4, dx - wTip, tipY - wTip * 0.6);
          ctx.arc(dx, tipY - wTip * 0.6, wTip, Math.PI, 0, true);
          ctx.bezierCurveTo(dx + wNeck, tipY - wTip * 1.4, dx + wTop * 0.72, rimDropY + dropLen * 0.28, dx + wTop, rimDropY - 1);
          ctx.closePath();
          ctx.fill();
        }
      };

      // Subtle under-shadow on cake frosting
      ctx.fillStyle = 'rgba(72, 42, 32, 0.16)';
      traceDrips(compact ? 1.5 : 2.8);

      // Rich glossy glaze body gradient
      const glazeGrad = ctx.createLinearGradient(cx, topY, cx, topY + (compact ? 30 : 58));
      glazeGrad.addColorStop(0, dripSpec.color);
      glazeGrad.addColorStop(0.75, dripSpec.color);
      glazeGrad.addColorStop(1, lerpHex(dripSpec.color, '#4a2b20', 0.14));
      ctx.fillStyle = glazeGrad;
      traceDrips(0);

      // Curved glossy meniscus highlights on each drip droplet
      for (let i = 0; i < dripCount; i++) {
        const t = (i + 0.5) / dripCount;
        const a = Math.PI * (0.04 + t * 0.92);
        const dx = cx - Math.cos(a) * rx;
        const rimDropY = topY + Math.sin(a) * ry;
        const dropLen = lens[i % lens.length] * (compact ? 0.52 : 1.0);
        const wTip = (compact ? 3.5 : 6.2) * (0.82 + 0.28 * Math.sin(a));
        const tipY = rimDropY + dropLen;
        ctx.fillStyle = dripSpec.highlight;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.ellipse(dx - wTip * 0.28, tipY - wTip * 0.75, wTip * 0.24, wTip * 0.46, -0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.34;
        ctx.beginPath();
        ctx.ellipse(dx - wTip * 0.18, rimDropY + dropLen * 0.36, wTip * 0.14, dropLen * 0.18, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    // Cake top ellipse (sponge base + player-painted topFrostCanvas rotated by angle)
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, topY, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = spongeColor;
    ctx.fill();
    ctx.clip();

    if (crumbPat) {
      ctx.fillStyle = crumbPat;
      ctx.fillRect(cx - rx, topY - ry, rx * 2, ry * 2);
    }

    ctx.translate(cx, topY);
    ctx.scale(1, ry / rx);
    ctx.rotate(angle);
    ctx.drawImage(topFrostCanvas, -rx, -rx, rx * 2, rx * 2);
    ctx.restore();

    // Soft top rim highlight
    ctx.strokeStyle = 'rgba(255, 250, 240, 0.52)';
    ctx.lineWidth = compact ? 1 : 1.8;
    ctx.beginPath();
    ctx.ellipse(cx, topY, rx - 1, ry - 0.5, 0, Math.PI * 0.9, Math.PI * 2.1);
    ctx.stroke();

    // Lush overlapping piped cream border around top rim
    if (showDecorations && state.pipingStyle !== 'none') {
      const frost = getFrostingSpec();
      const count = state.pipingStyle === 'pearl' ? 28 : state.pipingStyle === 'shell' ? 26 : 18;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const px = cx + Math.cos(a) * (rx - (compact ? 4 : 8));
        const py = topY + Math.sin(a) * (ry - (compact ? 2 : 4));
        if (state.pipingStyle === 'pearl') {
          const r = compact ? 3.8 : 6.8;
          ctx.fillStyle = 'rgba(92, 64, 46, 0.14)';
          ctx.beginPath();
          ctx.ellipse(px + 1, py + 2.2, r * 0.95, r * 0.65, 0, 0, Math.PI * 2);
          ctx.fill();
          const pg = ctx.createRadialGradient(px - r * 0.3, py - r * 0.3, r * 0.1, px, py, r);
          pg.addColorStop(0, frost.highlight);
          pg.addColorStop(0.65, frost.color);
          pg.addColorStop(1, frost.shadow);
          ctx.fillStyle = pg;
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();
        } else if (state.pipingStyle === 'shell') {
          // Interlocking fluted pastry shells (real bakery star-tip shell border!)
          const sx = compact ? 6.2 : 11.2;
          const sy = compact ? 4.2 : 7.6;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(a + Math.PI / 2);
          // Soft contact shadow
          ctx.fillStyle = 'rgba(92, 64, 46, 0.14)';
          ctx.beginPath();
          ctx.ellipse(1, 2.2, sx * 0.95, sy * 0.85, 0, 0, Math.PI * 2);
          ctx.fill();
          // Plump tapered teardrop shell body
          const sg = ctx.createRadialGradient(-sx * 0.25, -sy * 0.25, 1, 0, 0, sx);
          sg.addColorStop(0, frost.highlight);
          sg.addColorStop(0.6, frost.color);
          sg.addColorStop(1, frost.shadow);
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.moveTo(sx, 0);
          ctx.bezierCurveTo(sx * 0.35, -sy, -sx * 0.85, -sy * 1.05, -sx * 0.95, 0);
          ctx.bezierCurveTo(-sx * 0.85, sy * 1.05, sx * 0.35, sy, sx, 0);
          ctx.fill();
          // Fluted star-tip ridges radiating along shell
          ctx.strokeStyle = frost.highlight;
          ctx.lineWidth = compact ? 0.9 : 1.4;
          ctx.globalAlpha = 0.72;
          for (const dy of [-0.45, 0, 0.45]) {
            ctx.beginPath();
            ctx.moveTo(-sx * 0.65, sy * dy);
            ctx.quadraticCurveTo(0, sy * dy * 0.7, sx * 0.72, 0);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
          ctx.restore();
        } else {
          drawPipedRosette2D(ctx, px, py, compact ? 5.6 : 10.6, frost);
        }
      }
    }

    // Placed Decorations (sorted back-to-front by nz)
    if (showDecorations && state.placedDecorations.length) {
      const indexed = state.placedDecorations.map((d, idx) => ({ d, idx }));
      indexed.sort((a, b) => a.d.nz - b.d.nz);
      for (const { d, idx } of indexed) {
        const px = cx + d.nx * (rx * 0.80);
        const py = topY + d.nz * (ry * 0.80);
        drawDecorItem2D(ctx, d, px, py, idx === hoveredDecorIdx);
      }
    }

    // Candles with gentle flickering glow
    if (showCandles) {
      const flicker = Math.sin(nowMs * 0.011) * 1.4;
      const list =
        state.candle === 'single'
          ? [{ x: 0, h: 52, w: 11, col: '#f6a9b6', stripe: '#fff2f4' }]
          : state.candle === 'heart'
            ? [{ x: 0, h: 48, w: 10, col: '#ef7d8f', stripe: '#ffd4dc', heart: true }]
            : [
                { x: -24, h: 42, w: 8, col: '#f7b2be', stripe: '#fff0f3' },
                { x: 0, h: 52, w: 9, col: '#fbe2a2', stripe: '#fff9e6' },
                { x: 24, h: 42, w: 8, col: '#aed4c8', stripe: '#eaf7f3' },
              ];
      for (const c of list) {
        const bx = cx + c.x;
        const by = topY - 2;
        // Candle shadow
        ctx.fillStyle = 'rgba(72, 48, 36, 0.16)';
        ctx.beginPath();
        ctx.ellipse(bx, by + 2, c.w * 0.75, 3, 0, 0, Math.PI * 2);
        ctx.fill();

        // Wax body
        ctx.fillStyle = c.col;
        ctx.beginPath();
        ctx.roundRect(bx - c.w / 2, by - c.h, c.w, c.h, 3);
        ctx.fill();

        // Diagonal candy stripes
        ctx.strokeStyle = c.stripe;
        ctx.lineWidth = 2;
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(bx - c.w / 2, by - c.h, c.w, c.h, 3);
        ctx.clip();
        for (let sy = by - c.h; sy < by + 8; sy += 10) {
          ctx.beginPath();
          ctx.moveTo(bx - c.w, sy);
          ctx.lineTo(bx + c.w, sy - 6);
          ctx.stroke();
        }
        ctx.restore();

        if (c.heart) {
          ctx.fillStyle = '#e75c74';
          ctx.beginPath();
          const hy = by - c.h * 0.55;
          ctx.moveTo(bx, hy + 7);
          ctx.bezierCurveTo(bx - 12, hy - 2, bx - 9, hy - 11, bx, hy - 4);
          ctx.bezierCurveTo(bx + 9, hy - 11, bx + 12, hy - 2, bx, hy + 7);
          ctx.fill();
        }

        // Wick
        ctx.strokeStyle = '#3a2a22';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(bx, by - c.h);
        ctx.lineTo(bx, by - c.h - 5);
        ctx.stroke();

        // Warm glow halo
        const fy = by - c.h - 13;
        const fg = ctx.createRadialGradient(bx + flicker * 0.3, fy, 2, bx, fy, 24);
        fg.addColorStop(0, 'rgba(255, 224, 128, 0.85)');
        fg.addColorStop(0.5, 'rgba(255, 190, 96, 0.32)');
        fg.addColorStop(1, 'rgba(255, 190, 90, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(bx, fy, 24, 0, Math.PI * 2);
        ctx.fill();

        // Outer teardrop flame
        ctx.fillStyle = '#ffa133';
        ctx.beginPath();
        ctx.moveTo(bx + flicker * 0.4, fy - 11);
        ctx.quadraticCurveTo(bx + 6, fy, bx, fy + 6);
        ctx.quadraticCurveTo(bx - 6, fy, bx + flicker * 0.4, fy - 11);
        ctx.fill();

        // Inner bright flame
        ctx.fillStyle = '#fff6c6';
        ctx.beginPath();
        ctx.ellipse(bx + flicker * 0.2, fy + 1, 2.3, 4.8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Chocolate/Cream message plaque at bottom
    if (showMessage && state.message.trim()) {
      const msg = state.message.trim();
      ctx.font = 'bold 14px "Songti SC", "Microsoft YaHei", Georgia, serif';
      const tw = Math.min(w - 56, Math.max(128, ctx.measureText(msg).width + 32));
      const py = h - 38;
      ctx.fillStyle = '#fffaf0';
      ctx.strokeStyle = '#d4b273';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(cx - tw / 2, py, tw, 26, 13);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#5a3f32';
      ctx.textAlign = 'center';
      ctx.fillText(msg, cx, py + 18);
    }

    return { cx, rx, ry, topY, botY, bodyH };
  }

  // ==================== CUSTOM IN-CANVAS TOOL CURSOR ====================

  function drawFrostingToolCursor(ctx, x, y, tool, moveAngle, isDown) {
    const frost = getFrostingSpec();
    ctx.save();
    ctx.translate(x, y);

    if (tool === 'piping') {
      // Illustrated pastry piping bag tilted at 35 deg
      ctx.rotate(-0.55 + (isDown ? 0.08 : 0));
      // Metal star nozzle at origin (0, 0)
      ctx.fillStyle = '#d4d0cb';
      ctx.strokeStyle = '#6f655d';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(12, -16);
      ctx.lineTo(-4, -22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cream peeking from nozzle
      ctx.fillStyle = frost.color;
      ctx.beginPath();
      ctx.arc(0, 1, isDown ? 5.5 : 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Plump cloth piping bag body
      const bagGrad = ctx.createLinearGradient(-12, -45, 28, -28);
      bagGrad.addColorStop(0, '#fffaf2');
      bagGrad.addColorStop(0.55, frost.color);
      bagGrad.addColorStop(1, frost.shadow);
      ctx.fillStyle = bagGrad;
      ctx.strokeStyle = '#8b7362';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(12, -16);
      ctx.quadraticCurveTo(36, -54, 18, -74);
      ctx.quadraticCurveTo(-8, -68, -4, -22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (tool === 'spatula') {
      // Illustrated offset stainless-steel cake spatula with wooden handle & cream dab
      const tilt = -0.45 + clamp(Math.sin(moveAngle) * 0.18, -0.2, 0.2) + (isDown ? 0.1 : 0);
      ctx.rotate(tilt);

      // Blade shadow
      ctx.fillStyle = 'rgba(60, 42, 30, 0.18)';
      ctx.beginPath();
      ctx.roundRect(-24, -4, 48, 12, 6);
      ctx.fill();

      // Brushed metal blade
      const bladeGrad = ctx.createLinearGradient(-26, -8, 22, 6);
      bladeGrad.addColorStop(0, '#f4f2ef');
      bladeGrad.addColorStop(0.5, '#d6d1ca');
      bladeGrad.addColorStop(1, '#b5aea6');
      ctx.fillStyle = bladeGrad;
      ctx.strokeStyle = '#6f645c';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-26, -8, 48, 12, 6);
      ctx.fill();
      ctx.stroke();

      // Creamy frosting dab on the spatula tip!
      ctx.fillStyle = frost.color;
      ctx.strokeStyle = frost.shadow;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(-12, -3, 13, 5.5, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Offset neck + warm wooden handle
      ctx.strokeStyle = '#8a827a';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(22, -2);
      ctx.lineTo(32, -8);
      ctx.stroke();

      const woodGrad = ctx.createLinearGradient(30, -14, 72, -4);
      woodGrad.addColorStop(0, '#c88c5c');
      woodGrad.addColorStop(1, '#8c5834');
      ctx.fillStyle = woodGrad;
      ctx.strokeStyle = '#5a3720';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(30, -15, 42, 13, 6);
      ctx.fill();
      ctx.stroke();
    } else {
      // Illustrated pastel bakery bench scraper / comb smoother
      ctx.rotate(isDown ? -0.18 : -0.28);
      ctx.fillStyle = 'rgba(60, 42, 30, 0.16)';
      ctx.beginPath();
      ctx.roundRect(-22, -36, 46, 38, 6);
      ctx.fill();

      const bodyGrad = ctx.createLinearGradient(-22, -38, 22, 0);
      bodyGrad.addColorStop(0, '#f3c6bd');
      bodyGrad.addColorStop(1, '#d9988c');
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = '#7a4f46';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-22, -38, 44, 38, [8, 8, 2, 2]);
      ctx.fill();
      ctx.stroke();

      // Grip bar at top
      ctx.fillStyle = '#fff7ee';
      ctx.beginPath();
      ctx.roundRect(-14, -31, 28, 7, 3.5);
      ctx.fill();

      // Fine smoothing teeth/edge at bottom + cream swipe
      ctx.fillStyle = frost.color;
      ctx.fillRect(-20, -4, 40, 4);
    }

    ctx.restore();
  }

  // ==================== STEP 3 DUAL-VIEW FROSTING RENDERER ====================

  function getTopViewMetrics() {
    return {
      cx: STAGE_W * 0.45,
      cy: STAGE_H * 0.51,
      cakeR: 122,
      boardR: 152,
    };
  }

  function getSideViewMetrics() {
    const cakeW = 290;
    const cakeH = 148;
    const cx = STAGE_W * 0.46;
    const topY = 122;
    return {
      cx,
      left: cx - cakeW / 2,
      right: cx + cakeW / 2,
      topY,
      botY: topY + cakeH,
      cakeW,
      cakeH,
      rimRy: 22,
    };
  }

  function drawFrostingStageFrame(ctx, w, h) {
    drawBakeryBackdrop(ctx, w, h, h * 0.72);
    const spongeColor = getBakedSpongeColor();
    const crumbPat = ctx.createPattern(crumbPatternCanvas, 'repeat');

    if (state.frostView === 'top') {
      const { cx, cy, cakeR, boardR } = getTopViewMetrics();

      // Turntable drop shadow
      ctx.fillStyle = 'rgba(72, 50, 36, 0.16)';
      ctx.beginPath();
      ctx.arc(cx + 5, cy + 9, boardR + 4, 0, Math.PI * 2);
      ctx.fill();

      // Wooden/ceramic rotating turntable disc
      const boardGrad = ctx.createRadialGradient(cx - 35, cy - 35, 20, cx, cy, boardR);
      boardGrad.addColorStop(0, '#fffcf5');
      boardGrad.addColorStop(0.75, '#f2e5d2');
      boardGrad.addColorStop(1, '#d8c3a8');
      ctx.fillStyle = boardGrad;
      ctx.strokeStyle = '#9e856d';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, boardR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Turntable decorative concentric ring & rotating degree dots
      ctx.strokeStyle = 'rgba(158, 133, 109, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, boardR - 14, 0, Math.PI * 2);
      ctx.stroke();

      for (let i = 0; i < 12; i++) {
        const a = state.turntableAngle + (i / 12) * Math.PI * 2;
        const tx = cx + Math.cos(a) * (boardR - 9);
        const ty = cy + Math.sin(a) * (boardR - 9);
        ctx.fillStyle = i % 3 === 0 ? '#c46d5e' : '#b49c84';
        ctx.beginPath();
        ctx.arc(tx, ty, i % 3 === 0 ? 3.2 : 2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cake shadow on turntable
      ctx.fillStyle = 'rgba(72, 50, 36, 0.18)';
      ctx.beginPath();
      ctx.arc(cx + 4, cy + 6, cakeR + 2, 0, Math.PI * 2);
      ctx.fill();

      // Cake top circle (sponge + player-painted topFrostCanvas rotated by turntableAngle)
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, cakeR, 0, Math.PI * 2);
      ctx.fillStyle = spongeColor;
      ctx.fill();
      ctx.clip();

      if (crumbPat) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(state.turntableAngle);
        ctx.fillStyle = crumbPat;
        ctx.fillRect(-cakeR, -cakeR, cakeR * 2, cakeR * 2);
        ctx.restore();
      }

      // Draw painted top frosting rotated with turntable
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(state.turntableAngle);
      ctx.drawImage(topFrostCanvas, -cakeR, -cakeR, cakeR * 2, cakeR * 2);
      ctx.restore();

      // Soft warm top-down edge vignette
      const edgeGrad = ctx.createRadialGradient(cx - 28, cy - 28, cakeR * 0.35, cx, cy, cakeR);
      edgeGrad.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
      edgeGrad.addColorStop(0.82, 'rgba(0, 0, 0, 0)');
      edgeGrad.addColorStop(1, 'rgba(82, 52, 34, 0.18)');
      ctx.fillStyle = edgeGrad;
      ctx.fillRect(cx - cakeR, cy - cakeR, cakeR * 2, cakeR * 2);
      ctx.restore();

      // Crisp cake rim
      ctx.strokeStyle = 'rgba(110, 82, 62, 0.28)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, cakeR, 0, Math.PI * 2);
      ctx.stroke();

      // View badge label
      ctx.fillStyle = 'rgba(61, 46, 38, 0.72)';
      ctx.font = 'bold 11.5px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Top View · Frost Cake Top', 14, 24);
    } else {
      // Side Elevation Turntable View (super comfortable to frost sides!)
      const { cx, left, topY, botY, cakeW, cakeH, rimRy } = getSideViewMetrics();
      const rx = cakeW / 2;

      // Pedestal shadow
      ctx.fillStyle = 'rgba(72, 50, 36, 0.16)';
      ctx.beginPath();
      ctx.ellipse(cx, botY + 72, 92, 16, 0, 0, Math.PI * 2);
      ctx.fill();

      // Turntable stand & foot
      const pedGrad = ctx.createLinearGradient(cx - 32, botY + 20, cx + 32, botY + 20);
      pedGrad.addColorStop(0, '#bfa890');
      pedGrad.addColorStop(0.4, '#e6d6c2');
      pedGrad.addColorStop(1, '#a99178');
      ctx.fillStyle = pedGrad;
      ctx.fillRect(cx - 28, botY + 20, 56, 46);
      ctx.beginPath();
      ctx.ellipse(cx, botY + 66, 76, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      // Turntable platter
      ctx.fillStyle = '#f8f0e2';
      ctx.strokeStyle = '#9e856d';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(cx, botY + 12, rx + 36, rimRy + 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Rotating tick dots along front of turntable rim
      for (let i = 0; i < 12; i++) {
        const a = state.turntableAngle + (i / 12) * Math.PI * 2;
        if (Math.sin(a) >= -0.15) {
          const tx = cx + Math.cos(a) * (rx + 26);
          const ty = botY + 12 + Math.sin(a) * (rimRy + 8);
          ctx.fillStyle = i % 3 === 0 ? '#c46d5e' : '#b29b83';
          ctx.beginPath();
          ctx.arc(tx, ty, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Cake side cylinder body
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, botY, rx, rimRy, 0, 0, Math.PI);
      ctx.lineTo(left, topY);
      ctx.ellipse(cx, topY, rx, rimRy, 0, Math.PI, 0, true);
      ctx.closePath();
      ctx.fillStyle = spongeColor;
      ctx.fill();
      ctx.clip();

      if (crumbPat) {
        ctx.fillStyle = crumbPat;
        ctx.fillRect(left, topY - rimRy, cakeW, cakeH + rimRy * 2);
      }

      // Project front 180° slice of sideFrostCanvas
      const uStart = (((state.turntableAngle / (Math.PI * 2)) % 1) + 1) % 1;
      const sliceW = SIDE_TEX_W / 2;
      const sx = Math.floor(uStart * SIDE_TEX_W);
      if (sx + sliceW <= SIDE_TEX_W) {
        ctx.drawImage(sideFrostCanvas, sx, 0, sliceW, SIDE_TEX_H, left, topY, cakeW, cakeH + rimRy);
      } else {
        const part1 = SIDE_TEX_W - sx;
        const part2 = sliceW - part1;
        const dest1 = (part1 / sliceW) * cakeW;
        ctx.drawImage(sideFrostCanvas, sx, 0, part1, SIDE_TEX_H, left, topY, dest1, cakeH + rimRy);
        ctx.drawImage(sideFrostCanvas, 0, 0, part2, SIDE_TEX_H, left + dest1, topY, cakeW - dest1, cakeH + rimRy);
      }

      // Cylindrical 3D shading
      const shade = ctx.createLinearGradient(left, 0, left + cakeW, 0);
      shade.addColorStop(0, 'rgba(84, 52, 34, 0.22)');
      shade.addColorStop(0.22, 'rgba(255, 252, 245, 0.14)');
      shade.addColorStop(0.55, 'rgba(255, 255, 255, 0)');
      shade.addColorStop(0.84, 'rgba(80, 50, 32, 0.10)');
      shade.addColorStop(1, 'rgba(72, 42, 26, 0.26)');
      ctx.fillStyle = shade;
      ctx.fillRect(left, topY - rimRy, cakeW, cakeH + rimRy * 2);
      ctx.restore();

      // Slim top ellipse showing player's top frosting for 3D cohesion
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, topY, rx, rimRy, 0, 0, Math.PI * 2);
      ctx.fillStyle = spongeColor;
      ctx.fill();
      ctx.clip();
      ctx.translate(cx, topY);
      ctx.scale(1, rimRy / rx);
      ctx.rotate(state.turntableAngle);
      ctx.drawImage(topFrostCanvas, -rx, -rx, rx * 2, rx * 2);
      ctx.restore();

      ctx.strokeStyle = 'rgba(104, 78, 58, 0.28)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(cx, topY, rx, rimRy, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(61, 46, 38, 0.72)';
      ctx.font = 'bold 11.5px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Side View · Hold still as turntable smooths', 14, 24);
    }

    // Mini Live 2.5D Whole-Cake Preview Card in upper-right corner!
    const pipW = 104;
    const pipH = 88;
    const pipX = w - pipW - 10;
    const pipY = 10;
    ctx.save();
    ctx.fillStyle = 'rgba(255, 250, 240, 0.92)';
    ctx.strokeStyle = '#b49b83';
    ctx.lineWidth = 2;
    ctx.fillRect(pipX, pipY, pipW, pipH);
    ctx.strokeRect(pipX, pipY, pipW, pipH);
    ctx.beginPath();
    ctx.rect(pipX + 2, pipY + 2, pipW - 4, pipH - 18);
    ctx.clip();
    ctx.translate(pipX, pipY - 4);
    drawHeroCake25D(ctx, pipW, pipH, {
      angle: state.turntableAngle,
      showTurntable: false,
      showDecorations: false,
      showCandles: false,
      showMessage: false,
      compact: true,
    });
    ctx.restore();
    ctx.fillStyle = '#6c5648';
    ctx.font = 'bold 10px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Live Preview', pipX + pipW / 2, pipY + pipH - 5);

    // Physical tool cursor following pointer
    if (state.frostHovering && state.frostPointer) {
      drawFrostingToolCursor(
        ctx,
        state.frostPointer.x,
        state.frostPointer.y,
        state.tool,
        state.frostMoveAngle,
        state.frostPainting
      );
    }
  }

  function applyFrostAtPoint(x, y, moveAngle, speed) {
    let hit = false;
    if (state.frostView === 'top') {
      const { cx, cy, cakeR } = getTopViewMetrics();
      const dx = (x - cx) / cakeR;
      const dy = (y - cy) / cakeR;
      if (dx * dx + dy * dy <= 1.15) {
        const cosA = Math.cos(-state.turntableAngle);
        const sinA = Math.sin(-state.turntableAngle);
        const rxNorm = dx * cosA - dy * sinA;
        const ryNorm = dx * sinA + dy * cosA;
        const u = 0.5 + rxNorm * 0.49;
        const v = 0.5 + ryNorm * 0.49;
        stampCreamOnTop(u, v, state.tool, moveAngle - state.turntableAngle);
        hit = true;
      }
    } else {
      const { left, right, topY, botY, cakeW, cakeH, rimRy } = getSideViewMetrics();
      if (x >= left - 12 && x <= right + 12 && y >= topY - 8 && y <= botY + rimRy + 8) {
        const localU = clamp((x - left) / cakeW, 0, 1);
        const uOffset = state.turntableAngle / (Math.PI * 2);
        const u = uOffset + localU * 0.5;
        const v = clamp((y - topY) / (cakeH + rimRy), 0, 1);
        stampCreamOnSide(u, v, state.tool, moveAngle);
        // When spin is off, softly mirror a smooth coat onto the back half so 3D cake back looks finished
        if (!state.turntableSpin) {
          stampCreamOnSide(u + 0.5, v, 'smoother', 0);
        }
        hit = true;
      }
    }

    if (hit) {
      playSpreadCream(speed);
      frostStrokeCounter++;
      if (frostStrokeCounter % 5 === 0) {
        onFrostCoverageUpdate?.();
      }
    }
    return hit;
  }

  function applyFrostSegment(p1, p2) {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const dist = Math.hypot(dx, dy);
    const angle = dist > 0.5 ? Math.atan2(dy, dx) : state.frostMoveAngle;
    if (dist > 1) state.frostMoveAngle = angle;

    const stepPx = state.tool === 'piping' ? 14 : 7;
    const steps = Math.max(1, Math.ceil(dist / stepPx));
    let anyHit = false;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const px = p1.x + dx * t;
      const py = p1.y + dy * t;
      if (applyFrostAtPoint(px, py, angle, dist)) anyHit = true;
    }
    return anyHit;
  }

  // ==================== POLAROID EXPORT ====================

  function generateCakePolaroid() {
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 520;
    pCanvas.height = 600;
    const pCtx = pCanvas.getContext('2d');

    pCtx.fillStyle = '#fffdf8';
    pCtx.fillRect(0, 0, 520, 600);
    pCtx.strokeStyle = '#dfd1be';
    pCtx.lineWidth = 5;
    pCtx.strokeRect(2.5, 2.5, 515, 595);

    const photoCanvas = document.createElement('canvas');
    photoCanvas.width = 468;
    photoCanvas.height = 410;
    drawHeroCake25D(photoCanvas.getContext('2d'), 468, 410, {
      angle: 0,
      showTurntable: false,
      showDecorations: true,
      showCandles: true,
      showMessage: false,
    });
    pCtx.drawImage(photoCanvas, 26, 28);
    pCtx.strokeStyle = '#d3c2ac';
    pCtx.lineWidth = 2.5;
    pCtx.strokeRect(26, 28, 468, 410);

    const now = new Date();
    const dateStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;
    pCtx.fillStyle = '#4c382e';
    pCtx.font = 'bold 24px "Microsoft YaHei", Georgia, serif';
    pCtx.textAlign = 'center';
    pCtx.fillText(state.message.trim() || 'Happy Birthday!', 260, 502);

    pCtx.fillStyle = '#8b7365';
    pCtx.font = '15px "Courier New", monospace';
    pCtx.fillText(`Birthday Bakery · ${dateStr}`, 260, 544);

    return pCanvas.toDataURL('image/png');
  }

  // ==================== STEPPER & NAVIGATION ====================

  function renderStepsBar() {
    stepsEl.innerHTML = '';
    STEP_LABELS.forEach((label, idx) => {
      const num = idx + 1;
      const btn = document.createElement('button');
      btn.type = 'button';
      const isDone = num < state.step || (num === 5 && state.polaroidDataUrl);
      btn.className = 'bakery-step-pill' + (num === state.step ? ' active' : isDone ? ' done' : '');
      btn.textContent = (isDone && num !== state.step ? '✓ ' : '') + label;
      btn.disabled = num > state.maxStep;
      btn.addEventListener('click', () => {
        if (num <= state.maxStep && num !== state.step) {
          playClick();
          goToStep(num);
        }
      });
      stepsEl.appendChild(btn);
    });
  }

  function goToStep(nextStep) {
    state.ovenRunning = false;
    state.frostPainting = false;
    state.frostHovering = false;
    state.draggingDecorIdx = -1;
    onFrostCoverageUpdate = null;
    state.step = nextStep;
    state.maxStep = Math.max(state.maxStep, nextStep);
    renderStepsBar();
    renderCurrentStep();
  }

  function getLogicalCanvasPt(canvas, e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * STAGE_W,
      y: ((e.clientY - rect.top) / rect.height) * STAGE_H,
    };
  }

  // ==================== STEP 1: PREP & MIX ====================

  function spawnIngredientParticles(kind) {
    const cx = STAGE_W / 2;
    const cy = STAGE_H * 0.54;
    const sp = getSpongeSpec();
    const count = kind === 'flour' ? 22 : kind === 'milk' ? 16 : 12;
    for (let i = 0; i < count; i++) {
      const col =
        kind === 'flour'
          ? '#fffdf7'
          : kind === 'milk'
            ? (i % 2 === 0 ? '#fffaf0' : sp.color)
            : (i % 3 === 0 ? '#f8c146' : '#fff4cf');
      state.mixParticles.push({
        x: cx + (Math.random() - 0.5) * 68,
        y: cy - 115 - Math.random() * 45,
        vx: (Math.random() - 0.5) * 35,
        vy: 140 + Math.random() * 110,
        r: kind === 'flour' ? 3 + Math.random() * 5 : 4 + Math.random() * 4.5,
        color: col,
        life: 0.75 + Math.random() * 0.35,
        maxLife: 1.0,
      });
    }
  }

  function renderStep1Mix() {
    const allAdded = state.ingredients.egg && state.ingredients.flour && state.ingredients.milk;
    const ready = state.mixProgress >= 100;

    viewRoot.innerHTML = `
      <div class="bakery-body">
        <div class="bakery-stage-box win-bevel-in">
          <div class="bakery-canvas-wrap">
            <canvas id="bakery-canvas" class="bakery-canvas ${allAdded ? 'custom-tool' : 'interactive'}"></canvas>
          </div>
          <p class="bakery-stage-tip" id="mix-tip">
            ${!allAdded ? 'Pick a sponge flavor, add 🥚 Eggs, 🌾 Flour & 🥛 Milk, then whisk until smooth!' : ready ? '✨ Silky smooth batter! Pour it into the pan and head to the oven!' : 'Hold and swirl inside the bowl to whisk the batter smooth!'}
          </p>
        </div>

        <div class="bakery-panel win-bevel-out">
          <div>
            <p class="bakery-group-title">1. Sponge Flavor</p>
            <div class="bakery-grid-2" id="mix-sponge-row"></div>
          </div>

          <div>
            <p class="bakery-group-title">2. Add Ingredients</p>
            <div class="bakery-grid-3">
              <button type="button" class="bakery-choice-card ${state.ingredients.egg ? 'done' : ''}" data-ing="egg">
                <span class="choice-ico">🥚</span>
                <span class="choice-label">Eggs ${state.ingredients.egg ? '✓' : ''}</span>
              </button>
              <button type="button" class="bakery-choice-card ${state.ingredients.flour ? 'done' : ''}" data-ing="flour">
                <span class="choice-ico">🌾</span>
                <span class="choice-label">Cake Flour ${state.ingredients.flour ? '✓' : ''}</span>
              </button>
              <button type="button" class="bakery-choice-card ${state.ingredients.milk ? 'done' : ''}" data-ing="milk">
                <span class="choice-ico">🥛</span>
                <span class="choice-label">Cream Milk ${state.ingredients.milk ? '✓' : ''}</span>
              </button>
            </div>
          </div>

          <div>
            <p class="bakery-group-title">3. Batter Smoothness <span id="mix-pct">${Math.round(state.mixProgress)}%</span></p>
            <div class="win-progress"><div class="win-progress-fill ${ready ? 'good' : ''}" id="mix-bar" style="width:${state.mixProgress}%"></div></div>
          </div>

          <div class="bakery-footer-actions">
            <button type="button" class="win-btn win-btn-primary" id="mix-next-btn" ${ready ? '' : 'disabled'}>🔥 Pour &amp; Bake ▶</button>
          </div>
        </div>
      </div>
    `;

    const spongeRow = viewRoot.querySelector('#mix-sponge-row');
    for (const sp of SPONGES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bakery-choice-card compact' + (state.sponge === sp.id ? ' active' : '');
      btn.innerHTML = `<span class="bakery-swatch" style="background:${sp.color};width:18px;height:18px;border-radius:3px;"></span><span class="choice-label">${sp.label}</span>`;
      btn.addEventListener('click', () => {
        playClick();
        state.sponge = sp.id;
        spongeRow.querySelectorAll('.bakery-choice-card').forEach((b, i) => {
          b.classList.toggle('active', SPONGES[i].id === state.sponge);
        });
      });
      spongeRow.appendChild(btn);
    }

    activeCanvas = viewRoot.querySelector('#bakery-canvas');
    activeCtx = setupHiDPICanvas(activeCanvas);
    const pctEl = viewRoot.querySelector('#mix-pct');
    const barEl = viewRoot.querySelector('#mix-bar');
    const tipEl = viewRoot.querySelector('#mix-tip');
    const nextBtn = viewRoot.querySelector('#mix-next-btn');

    viewRoot.querySelectorAll('[data-ing]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.ing;
        if (state.ingredients[key]) return;
        state.ingredients[key] = true;
        playDropIngredient();
        spawnIngredientParticles(key);
        btn.classList.add('done');
        const labelEl = btn.querySelector('.choice-label');
        if (labelEl && !labelEl.textContent.includes('✓')) labelEl.textContent += ' ✓';
        if (state.ingredients.egg && state.ingredients.flour && state.ingredients.milk) {
          activeCanvas.classList.remove('interactive');
          activeCanvas.classList.add('custom-tool');
          tipEl.textContent = 'All ingredients in! Swirl inside the bowl to whisk smoothly!';
        }
      });
    });

    nextBtn.addEventListener('click', () => {
      playClick();
      goToStep(2);
    });

    let stirring = false;
    let lastPos = null;

    activeCanvas.addEventListener('pointerdown', e => {
      if (!(state.ingredients.egg && state.ingredients.flour && state.ingredients.milk)) return;
      stirring = true;
      lastPos = getLogicalCanvasPt(activeCanvas, e);
      state.whiskPointer = lastPos;
      activeCanvas.setPointerCapture?.(e.pointerId);
    });
    activeCanvas.addEventListener('pointermove', e => {
      const pos = getLogicalCanvasPt(activeCanvas, e);
      state.whiskPointer = pos;
      if (!stirring) return;
      if (lastPos) {
        const dx = pos.x - lastPos.x;
        const dy = pos.y - lastPos.y;
        const dist = Math.hypot(dx, dy);
        state.whiskVel = { x: dx, y: dy };
        if (dist > 2) {
          state.whiskAngle += dist * 0.028;
          if (state.mixProgress < 100) {
            state.mixProgress = Math.min(100, state.mixProgress + dist * 0.14);
            playWhiskTick();
            pctEl.textContent = `${Math.round(state.mixProgress)}%`;
            barEl.style.width = `${state.mixProgress}%`;
            if (state.mixProgress >= 100) {
              barEl.classList.add('good');
              nextBtn.disabled = false;
              tipEl.textContent = '✨ Silky smooth batter! Click Pour & Bake on the right!';
              playPopDecor();
            }
          }
        }
      }
      lastPos = pos;
    });
    const endStir = () => {
      stirring = false;
      lastPos = null;
    };
    activeCanvas.addEventListener('pointerup', endStir);
    activeCanvas.addEventListener('pointercancel', endStir);
    activeCanvas.addEventListener('pointerleave', () => {
      if (!stirring) state.whiskPointer = null;
    });
  }

  // ==================== STEP 2: OVEN BAKE ====================

  function renderStep2Bake() {
    const canContinue = state.bakeDone;
    viewRoot.innerHTML = `
      <div class="bakery-body">
        <div class="bakery-stage-box win-bevel-in">
          <div class="bakery-canvas-wrap">
            <canvas id="bakery-canvas" class="bakery-canvas"></canvas>
          </div>
          <p class="bakery-stage-tip">Watch the sponge rise in the vintage oven — take it out in the golden sweet spot!</p>
        </div>

        <div class="bakery-panel win-bevel-out">
          <div class="oven-meter-wrap">
            <p class="bakery-group-title">Oven Doneness Meter <span id="oven-pct">${Math.round(state.ovenProgress)}%</span></p>
            <div class="oven-meter-bar">
              <div class="oven-meter-sweet" title="Golden Sweet Spot"></div>
              <div class="oven-meter-needle" id="oven-needle" style="left:${state.ovenProgress}%"></div>
            </div>
            <div class="oven-meter-labels">
              <span>Raw</span>
              <span>Light</span>
              <span>✨ Golden</span>
              <span>Toasty</span>
            </div>
          </div>

          <div class="bakery-feedback ${state.bakeFeedbackWarn ? 'warn' : ''}" id="oven-feedback">${state.bakeFeedback}</div>

          <div class="bakery-grid-2">
            <button type="button" class="win-btn win-btn-primary" id="oven-toggle-btn" style="min-height:42px;">
              ${state.ovenRunning ? '🧤 Take Out of Oven!' : state.ovenProgress > 0 && !state.bakeDone ? '🔥 Keep Baking' : '🔥 Start Baking'}
            </button>
            <button type="button" class="win-btn" id="oven-reset-btn" style="min-height:42px;">🔄 Reset Oven</button>
          </div>

          <div class="bakery-footer-actions">
            <button type="button" class="win-btn" id="bake-back-btn">◂ Back</button>
            <button type="button" class="win-btn win-btn-primary" id="bake-next-btn" ${canContinue ? '' : 'disabled'}>🍰 Frost on Turntable ▶</button>
          </div>
        </div>
      </div>
    `;

    activeCanvas = viewRoot.querySelector('#bakery-canvas');
    activeCtx = setupHiDPICanvas(activeCanvas);
    const toggleBtn = viewRoot.querySelector('#oven-toggle-btn');
    const resetBtn = viewRoot.querySelector('#oven-reset-btn');
    const backBtn = viewRoot.querySelector('#bake-back-btn');
    const nextBtn = viewRoot.querySelector('#bake-next-btn');

    toggleBtn.addEventListener('click', () => {
      if (!state.ovenRunning) {
        if (state.ovenProgress >= 100) state.ovenProgress = 0;
        state.ovenRunning = true;
        state.bakeDone = false;
        state.bakeFeedbackWarn = false;
        state.bakeFeedback = '🔥 Oven warming up… smells sweet! Take it out in the golden zone!';
        lastOvenTickBucket = -1;
        playClick();
        renderStep2Bake();
      } else {
        state.ovenRunning = false;
        playOvenDing();
        if (state.ovenProgress < 35) {
          state.bakeDone = false;
          state.bakeFeedbackWarn = true;
          state.bakeFeedback = '🥣 Still a little gooey inside — click Keep Baking for a bit longer!';
        } else if (state.ovenProgress < 60) {
          state.bakeLevel = 'light';
          state.bakeDone = true;
          state.bakeFeedbackWarn = false;
          state.bakeFeedback = '🌼 Soft & tender light-baked sponge! Ready for frosting, or bake a touch more.';
        } else if (state.ovenProgress <= 85) {
          state.bakeLevel = 'perfect';
          state.bakeDone = true;
          state.bakeFeedbackWarn = false;
          state.bakeFeedback = '✨ Perfect golden bake! Fluffy, fragrant, and ready for cream!';
        } else {
          state.bakeLevel = 'toasty';
          state.bakeDone = true;
          state.bakeFeedbackWarn = true;
          state.bakeFeedback = '🤎 Crispy toasty edges! You can Reset Oven or frost it with caramel notes!';
        }
        renderStep2Bake();
      }
    });

    resetBtn.addEventListener('click', () => {
      playClick();
      state.ovenRunning = false;
      state.ovenProgress = 0;
      state.bakeDone = false;
      state.bakeFeedbackWarn = false;
      state.bakeFeedback = 'Fresh pan ready! Click Start Baking to try again.';
      renderStep2Bake();
    });

    backBtn.addEventListener('click', () => {
      playClick();
      goToStep(1);
    });
    nextBtn.addEventListener('click', () => {
      playClick();
      goToStep(3);
    });
  }

  // ==================== STEP 3: DUAL-VIEW TACTILE FROSTING ====================

  function renderStep3Frost() {
    const pct = Math.round(state.frostingCoverage * 100);
    const topPct = Math.round(state.topCoverage * 100);
    const sidePct = Math.round(state.sideCoverage * 100);
    const unlocked = pct >= 70;

    viewRoot.innerHTML = `
      <div class="bakery-body">
        <div class="bakery-stage-box win-bevel-in">
          <div class="bakery-view-bar">
            <div class="bakery-view-tabs">
              <button type="button" class="bakery-view-tab ${state.frostView === 'top' ? 'active' : ''}" data-view="top">
                🍰 Top View <span class="tab-pct" id="frost-top-pct">${topPct}%</span>
              </button>
              <button type="button" class="bakery-view-tab ${state.frostView === 'side' ? 'active' : ''}" data-view="side">
                🎂 Side View <span class="tab-pct" id="frost-side-pct">${sidePct}%</span>
              </button>
            </div>
            <button type="button" class="bakery-chip ${state.turntableSpin ? 'active' : ''}" id="frost-spin-btn">
              🔄 Spin: ${state.turntableSpin ? 'On' : 'Paused'}
            </button>
          </div>

          <div class="bakery-canvas-wrap">
            <canvas id="bakery-canvas" class="bakery-canvas custom-tool"></canvas>
          </div>

          <p class="bakery-stage-tip" id="frost-tip">
            Tip: Pipe fluffy cream first, spread with the Spatula, then hold the Scraper steady as the turntable spins!
          </p>
        </div>

        <div class="bakery-panel win-bevel-out">
          <div>
            <p class="bakery-group-title">1. Cream Flavor (mix &amp; layer)</p>
            <div class="bakery-grid-5" id="frost-color-row"></div>
          </div>

          <div>
            <p class="bakery-group-title">2. Frosting Tools</p>
            <div class="bakery-tool-grid" id="frost-tool-grid">
              <button type="button" class="bakery-tool-btn ${state.tool === 'piping' ? 'active' : ''}" data-tool="piping">
                <span class="tool-ico">🧁</span>
                <span>Pipe</span>
                <span class="tool-sub">Fluffy</span>
              </button>
              <button type="button" class="bakery-tool-btn ${state.tool === 'spatula' ? 'active' : ''}" data-tool="spatula">
                <span class="tool-ico">🔪</span>
                <span>Spatula</span>
                <span class="tool-sub">Smooth</span>
              </button>
              <button type="button" class="bakery-tool-btn ${state.tool === 'smoother' ? 'active' : ''}" data-tool="smoother">
                <span class="tool-ico">✨</span>
                <span>Scraper</span>
                <span class="tool-sub">Spin Trim</span>
              </button>
            </div>
          </div>

          <div class="turntable-row">
            <span>Angle</span>
            <input type="range" id="frost-angle-slider" min="0" max="360" value="${Math.round((state.turntableAngle / (Math.PI * 2)) * 360)}">
          </div>

          <div>
            <p class="bakery-group-title">Coverage <span id="frost-pct">${pct}% ${unlocked ? '✨ Ready' : '(70% needed)'}</span></p>
            <div class="win-progress"><div class="win-progress-fill ${unlocked ? 'good' : ''}" id="frost-bar" style="width:${pct}%"></div></div>
          </div>

          <div class="bakery-grid-2">
            <button type="button" class="win-btn win-btn-sm" id="frost-clear-btn">🧹 Clear Cream</button>
            <button type="button" class="win-btn win-btn-sm" id="frost-assist-btn">🪄 Auto-Smooth</button>
          </div>

          <div class="bakery-footer-actions">
            <button type="button" class="win-btn" id="frost-back-btn">◂ Back</button>
            <button type="button" class="win-btn win-btn-primary" id="frost-next-btn" ${unlocked ? '' : 'disabled'}>🍓 Decorate Cake ▶</button>
          </div>
        </div>
      </div>
    `;

    const colorRow = viewRoot.querySelector('#frost-color-row');
    for (const f of FROSTINGS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bakery-swatch-card' + (state.frosting === f.id ? ' active' : '');
      btn.title = f.label;
      btn.innerHTML = `<span class="swatch-box" style="background:${f.color}"></span><span class="swatch-name">${f.label.slice(0, 2)}</span>`;
      btn.addEventListener('click', () => {
        playClick();
        state.frosting = f.id;
        colorRow.querySelectorAll('.bakery-swatch-card').forEach((b, i) => {
          b.classList.toggle('active', FROSTINGS[i].id === state.frosting);
        });
      });
      colorRow.appendChild(btn);
    }

    const viewBtns = viewRoot.querySelectorAll('[data-view]');
    viewBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        playClick();
        state.frostView = btn.dataset.view;
        viewBtns.forEach(b => b.classList.toggle('active', b.dataset.view === state.frostView));
      });
    });

    const toolBtns = viewRoot.querySelectorAll('[data-tool]');
    toolBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        playClick();
        state.tool = btn.dataset.tool;
        toolBtns.forEach(b => b.classList.toggle('active', b.dataset.tool === state.tool));
      });
    });

    const spinBtn = viewRoot.querySelector('#frost-spin-btn');
    spinBtn.addEventListener('click', () => {
      playClick();
      state.turntableSpin = !state.turntableSpin;
      spinBtn.classList.toggle('active', state.turntableSpin);
      spinBtn.textContent = `🔄 Spin: ${state.turntableSpin ? 'On' : 'Paused'}`;
    });

    const angleSlider = viewRoot.querySelector('#frost-angle-slider');
    angleSlider.addEventListener('input', () => {
      state.turntableSpin = false;
      spinBtn.classList.remove('active');
      spinBtn.textContent = '🔄 Spin: Paused';
      state.turntableAngle = (Number(angleSlider.value) / 360) * Math.PI * 2;
    });

    const pctEl = viewRoot.querySelector('#frost-pct');
    const topPctEl = viewRoot.querySelector('#frost-top-pct');
    const sidePctEl = viewRoot.querySelector('#frost-side-pct');
    const barEl = viewRoot.querySelector('#frost-bar');
    const nextBtn = viewRoot.querySelector('#frost-next-btn');

    const refreshCoverageUI = () => {
      const p = Math.round(computeFrostingCoverage() * 100);
      const tp = Math.round(state.topCoverage * 100);
      const sp = Math.round(state.sideCoverage * 100);
      const ok = p >= 70;
      pctEl.textContent = `${p}% ${ok ? '✨ Ready' : '(70% needed)'}`;
      topPctEl.textContent = `${tp}%`;
      sidePctEl.textContent = `${sp}%`;
      barEl.style.width = `${p}%`;
      barEl.classList.toggle('good', ok);
      nextBtn.disabled = !ok;
    };
    onFrostCoverageUpdate = refreshCoverageUI;

    viewRoot.querySelector('#frost-clear-btn').addEventListener('click', () => {
      playClick();
      clearFrostingCanvases();
      refreshCoverageUI();
    });

    viewRoot.querySelector('#frost-assist-btn').addEventListener('click', () => {
      playPopDecor();
      autoFillFrostingCorners();
      refreshCoverageUI();
    });

    viewRoot.querySelector('#frost-back-btn').addEventListener('click', () => {
      playClick();
      goToStep(2);
    });
    nextBtn.addEventListener('click', () => {
      playClick();
      goToStep(4);
    });

    activeCanvas = viewRoot.querySelector('#bakery-canvas');
    activeCtx = setupHiDPICanvas(activeCanvas);
    let lastPt = null;
    frostStrokeCounter = 0;

    activeCanvas.addEventListener('pointerenter', () => {
      state.frostHovering = true;
    });
    activeCanvas.addEventListener('pointerleave', () => {
      if (!state.frostPainting) {
        state.frostHovering = false;
        state.frostPointer = null;
      }
    });
    activeCanvas.addEventListener('pointerdown', e => {
      state.frostPainting = true;
      state.frostHovering = true;
      const pt = getLogicalCanvasPt(activeCanvas, e);
      state.frostPointer = pt;
      lastPt = pt;
      applyFrostAtPoint(pt.x, pt.y, state.frostMoveAngle, 2);
      activeCanvas.setPointerCapture?.(e.pointerId);
    });
    activeCanvas.addEventListener('pointermove', e => {
      const pt = getLogicalCanvasPt(activeCanvas, e);
      state.frostHovering = true;
      state.frostPointer = pt;
      if (!state.frostPainting) return;
      if (lastPt) {
        applyFrostSegment(lastPt, pt);
      }
      lastPt = pt;
    });
    const endPaint = () => {
      if (state.frostPainting) {
        state.frostPainting = false;
        lastPt = null;
        refreshCoverageUI();
      }
    };
    activeCanvas.addEventListener('pointerup', endPaint);
    activeCanvas.addEventListener('pointercancel', endPaint);
  }

  // ==================== STEP 4: PIPING & FREE-PLACE DECORATIONS ====================

  function renderStep4Decor() {
    viewRoot.innerHTML = `
      <div class="bakery-body">
        <div class="bakery-stage-box win-bevel-in">
          <div class="bakery-canvas-wrap">
            <canvas id="bakery-canvas" class="bakery-canvas interactive"></canvas>
          </div>
          <p class="bakery-stage-tip">Tap the cake top to place fruit or rosettes; <strong>drag to reposition</strong>, tap an item to remove.</p>
        </div>

        <div class="bakery-panel win-bevel-out">
          <div class="bakery-panel-tabs" role="tablist" aria-label="Decoration Tabs">
            <button type="button" role="tab" class="bakery-panel-tab ${state.decorTab === 'toppings' ? 'active' : ''}" aria-selected="${state.decorTab === 'toppings'}" data-decor-tab="toppings">🍓 Toppings</button>
            <button type="button" role="tab" class="bakery-panel-tab ${state.decorTab === 'frosting' ? 'active' : ''}" aria-selected="${state.decorTab === 'frosting'}" data-decor-tab="frosting">🎨 Drip &amp; Rim</button>
            <button type="button" role="tab" class="bakery-panel-tab ${state.decorTab === 'candle' ? 'active' : ''}" aria-selected="${state.decorTab === 'candle'}" data-decor-tab="candle">🕯️ Candles</button>
          </div>

          <div class="bakery-tab-pane" role="tabpanel" data-decor-pane="toppings" ${state.decorTab === 'toppings' ? '' : 'hidden'}>
            <div>
              <p class="bakery-group-title">
                <span>Choose Toppings (tap cake to place)</span>
                <span id="decor-count">${state.placedDecorations.length} placed</span>
              </p>
              <div class="bakery-grid-3" id="decor-type-row"></div>
            </div>

            <div class="bakery-grid-3" style="margin-top:auto;">
              <button type="button" class="win-btn win-btn-sm" id="decor-auto-btn">✨ Auto-Arrange</button>
              <button type="button" class="win-btn win-btn-sm" id="decor-undo-btn" ${state.placedDecorations.length ? '' : 'disabled'}>↩ Undo</button>
              <button type="button" class="win-btn win-btn-sm" id="decor-clear-btn" ${state.placedDecorations.length ? '' : 'disabled'}>🧹 Clear</button>
            </div>
          </div>

          <div class="bakery-tab-pane" role="tabpanel" data-decor-pane="frosting" ${state.decorTab === 'frosting' ? '' : 'hidden'}>
            <div>
              <p class="bakery-group-title">Piped Border</p>
              <div class="bakery-grid-2" id="decor-piping-row"></div>
            </div>

            <div>
              <p class="bakery-group-title">Drip Glaze</p>
              <div class="bakery-grid-5" id="decor-drip-row"></div>
            </div>
          </div>

          <div class="bakery-tab-pane" role="tabpanel" data-decor-pane="candle" ${state.decorTab === 'candle' ? '' : 'hidden'}>
            <div>
              <p class="bakery-group-title">Birthday Candles</p>
              <div class="bakery-grid-3" id="decor-candle-row"></div>
            </div>

            <div>
              <p class="bakery-group-title">Birthday Message</p>
              <input type="text" class="bakery-input win-bevel-in" id="decor-msg-input" maxlength="24" value="${state.message.replace(/"/g, '&quot;')}" placeholder="Happy Birthday!">
              <div class="bakery-grid-3" style="margin-top:8px;">
                <button type="button" class="bakery-chip" data-quick-msg="Happy Birthday!">Happy Bday</button>
                <button type="button" class="bakery-chip" data-quick-msg="Happy Birthday 🎂">Happy Birthday 🎂</button>
                <button type="button" class="bakery-chip" data-quick-msg="Make a Wish ✨">Make a Wish ✨</button>
              </div>
            </div>
          </div>

          <div class="bakery-footer-actions">
            <button type="button" class="win-btn" id="decor-back-btn">◂ Back</button>
            <button type="button" class="win-btn win-btn-primary" id="decor-finish-btn">🎂 Serve Cake!</button>
          </div>
        </div>
      </div>
    `;

    const tabBtns = viewRoot.querySelectorAll('[data-decor-tab]');
    const tabPanes = viewRoot.querySelectorAll('[data-decor-pane]');
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        playClick();
        state.decorTab = btn.dataset.decorTab;
        tabBtns.forEach(b => {
          const active = b.dataset.decorTab === state.decorTab;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });
        tabPanes.forEach(p => {
          p.hidden = p.dataset.decorPane !== state.decorTab;
        });
      });
    });

    const countEl = viewRoot.querySelector('#decor-count');
    const undoBtn = viewRoot.querySelector('#decor-undo-btn');
    const clearBtn = viewRoot.querySelector('#decor-clear-btn');
    const syncDecorButtons = () => {
      countEl.textContent = `${state.placedDecorations.length} placed`;
      undoBtn.disabled = state.placedDecorations.length === 0;
      clearBtn.disabled = state.placedDecorations.length === 0;
    };

    const pipingRow = viewRoot.querySelector('#decor-piping-row');
    for (const p of PIPING_STYLES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bakery-choice-card compact' + (state.pipingStyle === p.id ? ' active' : '');
      btn.textContent = p.label;
      btn.addEventListener('click', () => {
        playPopDecor();
        state.pipingStyle = p.id;
        pipingRow.querySelectorAll('.bakery-choice-card').forEach((b, i) => {
          b.classList.toggle('active', PIPING_STYLES[i].id === state.pipingStyle);
        });
      });
      pipingRow.appendChild(btn);
    }

    const dripRow = viewRoot.querySelector('#decor-drip-row');
    for (const d of DRIP_STYLES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bakery-swatch-card' + (state.dripStyle === d.id ? ' active' : '');
      btn.title = d.label;
      const swCol = d.color === 'auto' ? getFrostingSpec().color : d.color;
      const shortName = d.id === 'none' ? 'None' : d.id === 'cream' ? 'Match' : d.label;
      btn.innerHTML = `<span class="swatch-box" style="background:${swCol || 'transparent'}">${swCol ? '' : '×'}</span><span class="swatch-name">${shortName}</span>`;
      btn.addEventListener('click', () => {
        playPopDecor();
        state.dripStyle = d.id;
        dripRow.querySelectorAll('.bakery-swatch-card').forEach((b, i) => {
          b.classList.toggle('active', DRIP_STYLES[i].id === state.dripStyle);
        });
      });
      dripRow.appendChild(btn);
    }

    const typeRow = viewRoot.querySelector('#decor-type-row');
    for (const d of DECORS) {
      const [ico, ...rest] = d.label.split(' ');
      const txt = rest.join(' ') || d.label;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bakery-choice-card' + (state.selectedDecor === d.id ? ' active' : '');
      btn.innerHTML = `<span class="choice-ico">${ico}</span><span class="choice-label">${txt}</span>`;
      btn.addEventListener('click', () => {
        playClick();
        state.selectedDecor = d.id;
        typeRow.querySelectorAll('.bakery-choice-card').forEach((b, i) => {
          b.classList.toggle('active', DECORS[i].id === state.selectedDecor);
        });
      });
      typeRow.appendChild(btn);
    }

    const candleRow = viewRoot.querySelector('#decor-candle-row');
    for (const c of CANDLES) {
      const [ico, ...rest] = c.label.split(' ');
      const txt = rest.join(' ') || c.label;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bakery-choice-card' + (state.candle === c.id ? ' active' : '');
      btn.innerHTML = `<span class="choice-ico">${ico}</span><span class="choice-label">${txt}</span>`;
      btn.addEventListener('click', () => {
        playClick();
        state.candle = c.id;
        candleRow.querySelectorAll('.bakery-choice-card').forEach((b, i) => {
          b.classList.toggle('active', CANDLES[i].id === state.candle);
        });
      });
      candleRow.appendChild(btn);
    }

    viewRoot.querySelector('#decor-auto-btn').addEventListener('click', () => {
      playPopDecor();
      const ring = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.25;
        ring.push({
          type: state.selectedDecor,
          nx: Math.cos(a) * 0.64,
          nz: Math.sin(a) * 0.64,
          color: state.frosting,
        });
      }
      if (state.selectedDecor !== 'rosette') {
        for (let i = 0; i < 6; i++) {
          const a = ((i + 0.5) / 6) * Math.PI * 2 + 0.25;
          ring.push({
            type: 'rosette',
            nx: Math.cos(a) * 0.72,
            nz: Math.sin(a) * 0.72,
            color: state.frosting,
          });
        }
      }
      state.placedDecorations = ring;
      syncDecorButtons();
    });

    undoBtn.addEventListener('click', () => {
      playClick();
      state.placedDecorations.pop();
      syncDecorButtons();
    });

    clearBtn.addEventListener('click', () => {
      playClick();
      state.placedDecorations = [];
      syncDecorButtons();
    });

    const msgInput = viewRoot.querySelector('#decor-msg-input');
    msgInput.addEventListener('input', () => {
      state.message = msgInput.value;
    });
    viewRoot.querySelectorAll('[data-quick-msg]').forEach(btn => {
      btn.addEventListener('click', () => {
        playClick();
        state.message = btn.dataset.quickMsg;
        msgInput.value = state.message;
      });
    });

    viewRoot.querySelector('#decor-back-btn').addEventListener('click', () => {
      playClick();
      goToStep(3);
    });

    viewRoot.querySelector('#decor-finish-btn').addEventListener('click', () => {
      playCelebrate();
      state.polaroidDataUrl = generateCakePolaroid();
      const finalCake = {
        sponge: state.sponge,
        bakeLevel: state.bakeLevel,
        frosting: state.frosting,
        frostingCoverage: state.frostingCoverage,
        topFrostingDataUrl: topFrostCanvas.toDataURL('image/png'),
        sideFrostingDataUrl: sideFrostCanvas.toDataURL('image/png'),
        topBumpDataUrl: topBumpCanvas.toDataURL('image/png'),
        sideBumpDataUrl: sideBumpCanvas.toDataURL('image/png'),
        hasPipingRim: state.pipingStyle !== 'none',
        pipingStyle: state.pipingStyle,
        hasDrip: state.dripStyle !== 'none',
        dripStyle: state.dripStyle,
        topping: ['strawberry', 'blueberry', 'cherry', 'bow'].includes(state.selectedDecor) ? state.selectedDecor : 'strawberry',
        placedDecorations: state.placedDecorations.map(d => ({ ...d })),
        candle: state.candle,
        message: state.message.trim() || 'Happy Birthday!',
        polaroidDataUrl: state.polaroidDataUrl,
      };
      onCakeFinished?.(finalCake);
      goToStep(5);
    });

    activeCanvas = viewRoot.querySelector('#bakery-canvas');
    activeCtx = setupHiDPICanvas(activeCanvas);

    const getDecorGeom = () => {
      const cx = STAGE_W / 2;
      const rx = Math.round(STAGE_W * 0.29);
      const ry = Math.round(rx * 0.36);
      const topY = Math.round(STAGE_H * 0.39);
      return { cx, rx, ry, topY };
    };

    const hitTestDecor = (x, y) => {
      const { cx, rx, ry, topY } = getDecorGeom();
      for (let i = state.placedDecorations.length - 1; i >= 0; i--) {
        const d = state.placedDecorations[i];
        const px = cx + d.nx * (rx * 0.80);
        const py = topY + d.nz * (ry * 0.80);
        if (Math.hypot(x - px, y - (py - 4)) <= 18) {
          return i;
        }
      }
      return -1;
    };

    let downPt = null;
    let movedDuringDrag = false;

    activeCanvas.addEventListener('pointerdown', e => {
      const pt = getLogicalCanvasPt(activeCanvas, e);
      downPt = pt;
      movedDuringDrag = false;
      const hitIdx = hitTestDecor(pt.x, pt.y);
      if (hitIdx >= 0) {
        state.draggingDecorIdx = hitIdx;
        activeCanvas.classList.add('dragging');
        activeCanvas.setPointerCapture?.(e.pointerId);
        return;
      }

      // Place new decoration on cake top ellipse
      const { cx, rx, ry, topY } = getDecorGeom();
      const nx = (pt.x - cx) / (rx * 0.80);
      const nz = (pt.y - topY) / (ry * 0.80);
      if (nx * nx + nz * nz <= 1.25) {
        const len = Math.hypot(nx, nz);
        const clampedX = len > 0.90 ? (nx / len) * 0.90 : nx;
        const clampedZ = len > 0.90 ? (nz / len) * 0.90 : nz;
        state.placedDecorations.push({
          type: state.selectedDecor,
          nx: clampedX,
          nz: clampedZ,
          color: state.frosting,
        });
        if (state.placedDecorations.length > 32) state.placedDecorations.shift();
        playPopDecor();
        syncDecorButtons();
      }
    });

    activeCanvas.addEventListener('pointermove', e => {
      const pt = getLogicalCanvasPt(activeCanvas, e);
      state.decorPointer = pt;
      if (state.draggingDecorIdx >= 0) {
        if (downPt && Math.hypot(pt.x - downPt.x, pt.y - downPt.y) > 4) {
          movedDuringDrag = true;
        }
        const { cx, rx, ry, topY } = getDecorGeom();
        const nx = (pt.x - cx) / (rx * 0.80);
        const nz = (pt.y - topY) / (ry * 0.80);
        const len = Math.hypot(nx, nz);
        const clampedX = len > 0.92 ? (nx / len) * 0.92 : nx;
        const clampedZ = len > 0.92 ? (nz / len) * 0.92 : nz;
        const item = state.placedDecorations[state.draggingDecorIdx];
        if (item) {
          item.nx = clampedX;
          item.nz = clampedZ;
        }
      }
    });

    const endDragDecor = () => {
      if (state.draggingDecorIdx >= 0) {
        if (!movedDuringDrag) {
          // Quick tap on existing decoration removes it!
          state.placedDecorations.splice(state.draggingDecorIdx, 1);
          playClick();
          syncDecorButtons();
        }
        state.draggingDecorIdx = -1;
        activeCanvas.classList.remove('dragging');
      }
      downPt = null;
    };
    activeCanvas.addEventListener('pointerup', endDragDecor);
    activeCanvas.addEventListener('pointercancel', endDragDecor);
    activeCanvas.addEventListener('pointerleave', () => {
      state.decorPointer = null;
    });
  }

  // ==================== STEP 5: FINISH ====================

  function renderStep5Finish() {
    activeCanvas = null;
    activeCtx = null;
    viewRoot.innerHTML = `
      <div class="bakery-finish-wrap">
        <div class="bakery-polaroid-preview">
          <img src="${state.polaroidDataUrl || ''}" alt="Cake Polaroid">
        </div>
        <div class="bakery-finish-info win-bevel-out" style="padding:14px;">
          <h3>🎉 Your Birthday Cake is Ready!</h3>
          <p>Your handmade birthday cake has been served on the <strong>ceramic plate beside the 3D desk</strong> with warm glowing candles!</p>
          <p>📸 A Polaroid keepsake has also been saved to <strong>Film Album.exe</strong> and pinned to the room wall.</p>
          <div class="bakery-footer-actions" style="margin-top:8px;">
            <button type="button" class="win-btn win-btn-primary" id="finish-go-blow">🕯️ Leave PC &amp; Blow Candles</button>
            <button type="button" class="win-btn" id="finish-stay-pc">🖥️ Stay on PC · Play Other Apps</button>
            <button type="button" class="win-btn" id="finish-remake">🔄 Bake Another Cake</button>
          </div>
        </div>
      </div>
    `;

    viewRoot.querySelector('#finish-go-blow').addEventListener('click', () => {
      playClick();
      onExitToCake?.();
    });
    viewRoot.querySelector('#finish-stay-pc')?.addEventListener('click', () => {
      playClick();
      onBackToDesktop?.();
    });
    viewRoot.querySelector('#finish-remake').addEventListener('click', () => {
      playClick();
      state.ingredients = { egg: false, flour: false, milk: false };
      state.mixProgress = 0;
      state.mixParticles = [];
      state.ovenProgress = 0;
      state.bakeDone = false;
      state.bakeLevel = 'perfect';
      state.bakeFeedback = 'Click Start Baking and pull the cake out in the golden sweet spot!';
      state.bakeFeedbackWarn = false;
      clearFrostingCanvases();
      state.frostView = 'top';
      state.tool = 'piping';
      state.placedDecorations = [];
      state.polaroidDataUrl = null;
      state.maxStep = 1;
      goToStep(1);
    });
  }

  function renderCurrentStep() {
    if (state.step === 1) renderStep1Mix();
    else if (state.step === 2) renderStep2Bake();
    else if (state.step === 3) renderStep3Frost();
    else if (state.step === 4) renderStep4Decor();
    else renderStep5Finish();
  }

  // ==================== PER-FRAME CANVAS ANIMATIONS ====================

  function drawMixFrame(ctx, w, h, dt) {
    drawBakeryBackdrop(ctx, w, h, h * 0.74);

    const cx = w / 2;
    const cy = h * 0.52;
    const bowlR = 114;

    // Warm bowl drop shadow
    ctx.fillStyle = 'rgba(72, 50, 36, 0.16)';
    ctx.beginPath();
    ctx.ellipse(cx + 4, cy + bowlR * 0.78, bowlR * 0.94, 24, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hand-painted ceramic mixing bowl outer rim
    const rimGrad = ctx.createRadialGradient(cx - 32, cy - 32, 18, cx, cy, bowlR);
    rimGrad.addColorStop(0, '#fffdf9');
    rimGrad.addColorStop(0.78, '#f5ead8');
    rimGrad.addColorStop(1, '#d7c2a8');
    ctx.fillStyle = rimGrad;
    ctx.strokeStyle = '#927964';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(cx, cy, bowlR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner ceramic recess with depth shading
    const innerR = bowlR - 15;
    const innerGrad = ctx.createRadialGradient(cx + 18, cy + 18, 12, cx, cy, innerR);
    innerGrad.addColorStop(0, '#f3e7d5');
    innerGrad.addColorStop(0.8, '#e6d5be');
    innerGrad.addColorStop(1, '#ccb69b');
    ctx.fillStyle = innerGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.fill();

    const sp = getSpongeSpec();
    const mixRatio = state.mixProgress / 100;

    // Batter contents clipped to bowl interior
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, innerR - 3, 0, Math.PI * 2);
    ctx.clip();

    if (state.ingredients.flour || state.ingredients.milk || state.ingredients.egg) {
      // Smoothly emulsifying batter base
      const batterBase = lerpHex('#fbf6ea', sp.raw, Math.max(0.18, mixRatio));
      const batterGrad = ctx.createRadialGradient(cx - 24, cy - 24, 10, cx, cy, innerR);
      batterGrad.addColorStop(0, lerpHex('#fffdf7', sp.raw, mixRatio * 0.75));
      batterGrad.addColorStop(0.75, batterBase);
      batterGrad.addColorStop(1, lerpHex('#e7d8c2', sp.color, Math.max(0.25, mixRatio)));
      ctx.fillStyle = batterGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, innerR - 5, 0, Math.PI * 2);
      ctx.fill();

      // Unmixed ingredients swirling and blending away
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(state.whiskAngle * 0.55);

      if (state.ingredients.flour && mixRatio < 0.88) {
        ctx.globalAlpha = clamp(1 - mixRatio * 1.15, 0, 1);
        ctx.fillStyle = '#fffdf8';
        ctx.beginPath();
        ctx.arc(-34, -22, 32 * (1 - mixRatio * 0.4), 0, Math.PI * 2);
        ctx.arc(-18, -32, 22 * (1 - mixRatio * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }
      if (state.ingredients.milk && mixRatio < 0.88) {
        ctx.globalAlpha = clamp(1 - mixRatio * 1.12, 0, 1);
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.ellipse(32, 22, 34, 24, 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
      if (state.ingredients.egg && mixRatio < 0.85) {
        ctx.globalAlpha = clamp(1 - mixRatio * 1.18, 0, 1);
        ctx.fillStyle = 'rgba(255, 250, 232, 0.7)';
        ctx.beginPath();
        ctx.arc(10, -14, 28, 0, Math.PI * 2);
        ctx.fill();
        const yolkG = ctx.createRadialGradient(6, -18, 2, 10, -14, 18);
        yolkG.addColorStop(0, '#ffe17d');
        yolkG.addColorStop(0.6, '#f6b835');
        yolkG.addColorStop(1, '#d9911c');
        ctx.fillStyle = yolkG;
        ctx.beginPath();
        ctx.arc(10, -14, 17 * (1 - mixRatio * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Silky batter ribbon swirls as player whisks
      if (mixRatio > 0.04) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(state.whiskAngle);
        ctx.lineCap = 'round';
        for (let arm = 0; arm < 2; arm++) {
          ctx.rotate(Math.PI);
          ctx.strokeStyle = arm === 0 ? sp.color : 'rgba(255, 252, 244, 0.65)';
          ctx.globalAlpha = 0.25 + mixRatio * 0.35;
          ctx.lineWidth = 7 - mixRatio * 2;
          ctx.beginPath();
          for (let a = 0; a < Math.PI * 3.2; a += 0.2) {
            const r = 8 + a * 7.6;
            const x = Math.cos(a) * r;
            const y = Math.sin(a) * r;
            if (a === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.restore();
      }

      // Glossy sheen highlight on smooth batter
      ctx.fillStyle = `rgba(255, 255, 255, ${0.15 + mixRatio * 0.25})`;
      ctx.beginPath();
      ctx.ellipse(cx - 34, cy - 36, 28, 12, -0.55, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#9c836e';
      ctx.font = 'bold 13px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Empty Bowl', cx, cy - 6);
      ctx.font = '12px "Microsoft YaHei", sans-serif';
      ctx.fillText('Add ingredients to start', cx, cy + 14);
    }
    ctx.restore();

    // Update & draw falling ingredient particles
    for (let i = state.mixParticles.length - 1; i >= 0; i--) {
      const p = state.mixParticles[i];
      p.life -= dt;
      if (p.life <= 0) {
        state.mixParticles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 320 * dt;
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Illustrated Stainless-Steel Balloon Whisk
    if (state.ingredients.egg && state.ingredients.flour && state.ingredients.milk) {
      const wx = state.whiskPointer ? state.whiskPointer.x : cx + Math.cos(state.whiskAngle) * 32;
      const wy = state.whiskPointer ? state.whiskPointer.y : cy + Math.sin(state.whiskAngle) * 24;
      ctx.save();
      ctx.translate(wx, wy);
      ctx.rotate(-0.52 + clamp(state.whiskVel.x * 0.015, -0.25, 0.25));

      // Wire balloon loops
      ctx.strokeStyle = '#8b837b';
      ctx.lineWidth = 1.8;
      for (const scaleX of [0.45, 0.78, 1.0]) {
        ctx.beginPath();
        ctx.ellipse(0, -10, 14 * scaleX, 22, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Metal collar
      ctx.fillStyle = '#c5beb6';
      ctx.strokeStyle = '#6f665e';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-5, -36, 10, 12, 3);
      ctx.fill();
      ctx.stroke();

      // Warm wooden handle
      const hGrad = ctx.createLinearGradient(-6, -86, 6, -36);
      hGrad.addColorStop(0, '#d29a6a');
      hGrad.addColorStop(1, '#945d36');
      ctx.fillStyle = hGrad;
      ctx.strokeStyle = '#5e3b22';
      ctx.beginPath();
      ctx.roundRect(-6.5, -86, 13, 52, 6);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawOvenFrame(ctx, w, h, nowMs) {
    drawBakeryBackdrop(ctx, w, h, h * 0.78);

    // Vintage cream countertop oven body
    const ox = 66, oy = 32, ow = w - 132, oh = h - 68;
    // Soft oven shadow on table
    ctx.fillStyle = 'rgba(72, 50, 36, 0.18)';
    ctx.beginPath();
    ctx.ellipse(w / 2, oy + oh + 10, ow * 0.48, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Little oven feet
    ctx.fillStyle = '#6b5648';
    ctx.fillRect(ox + 26, oy + oh - 2, 22, 10);
    ctx.fillRect(ox + ow - 48, oy + oh - 2, 22, 10);

    // Rounded cream enamel housing
    const bodyGrad = ctx.createLinearGradient(ox, oy, ox, oy + oh);
    bodyGrad.addColorStop(0, '#fbf4e7');
    bodyGrad.addColorStop(1, '#e3d2bc');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = '#7d6553';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(ox, oy, ow, oh, 14);
    ctx.fill();
    ctx.stroke();

    // Top control strip
    ctx.fillStyle = '#d9c5ac';
    ctx.beginPath();
    ctx.roundRect(ox + 10, oy + 10, ow - 20, 44, 8);
    ctx.fill();

    // Power lamp with warm glow
    const lampX = ox + 36, lampY = oy + 32;
    if (state.ovenRunning) {
      const lg = ctx.createRadialGradient(lampX, lampY, 2, lampX, lampY, 16);
      lg.addColorStop(0, 'rgba(255, 168, 60, 0.85)');
      lg.addColorStop(1, 'rgba(255, 168, 60, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lampX, lampY, 16, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = state.ovenRunning ? '#ff9d3b' : '#9c8b7b';
    ctx.strokeStyle = '#5c483c';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(lampX, lampY, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Brand badge
    ctx.fillStyle = '#6b5344';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('PATISSERIE 98', ox + 56, oy + 36);

    // Two rotary dials
    for (let i = 0; i < 2; i++) {
      const kx = ox + ow - 38 - i * 42;
      const ky = oy + 32;
      ctx.fillStyle = '#6e5748';
      ctx.beginPath();
      ctx.arc(kx, ky, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8b7160';
      ctx.beginPath();
      ctx.arc(kx - 2, ky - 2, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fffaf2';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(kx, ky);
      const a = i === 0
        ? -Math.PI / 2 + (state.ovenProgress / 100) * Math.PI * 1.5
        : state.ovenRunning ? 0.5 : -1.2;
      ctx.lineTo(kx + Math.cos(a) * 10, ky + Math.sin(a) * 10);
      ctx.stroke();
    }

    // Oven glass door frame + brass handle
    const gx = ox + 22, gy = oy + 66, gw = ow - 44, gh = oh - 90;
    const pulse = state.ovenRunning ? 0.08 * Math.sin(nowMs * 0.008) : 0;
    const warmGlow = state.ovenRunning ? 0.92 + pulse : 0.32;
    const gGrad = ctx.createRadialGradient(w / 2, gy + gh * 0.42, 18, w / 2, gy + gh * 0.52, gw * 0.72);
    gGrad.addColorStop(0, `rgba(255, 218, 144, ${warmGlow})`);
    gGrad.addColorStop(0.65, state.ovenRunning ? 'rgba(196, 118, 62, 0.92)' : '#5f4b41');
    gGrad.addColorStop(1, state.ovenRunning ? '#6d3c22' : '#3d302a');
    ctx.fillStyle = gGrad;
    ctx.beginPath();
    ctx.roundRect(gx, gy, gw, gh, 10);
    ctx.fill();
    ctx.strokeStyle = '#5c473b';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Glowing top heating element
    ctx.strokeStyle = state.ovenRunning ? 'rgba(255, 136, 62, 0.9)' : '#4e3f38';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(gx + 22, gy + 14);
    ctx.lineTo(gx + gw - 22, gy + 14);
    ctx.stroke();

    // Wire baking rack
    const rackY = gy + gh - 30;
    ctx.fillStyle = '#3a2d28';
    ctx.fillRect(gx + 10, rackY, gw - 20, 5);

    // Cake rising inside pan
    const p = state.ovenProgress / 100;
    const sp = getSpongeSpec();
    let cakeCol = sp.raw;
    if (p < 0.65) cakeCol = lerpHex(sp.raw, sp.baked, p / 0.65);
    else cakeCol = lerpHex(sp.baked, sp.toasty, (p - 0.65) / 0.35);

    const riseH = 30 + Math.min(1, p / 0.72) * 52;
    const domeH = 6 + Math.min(1, p / 0.72) * 20;
    const panW = 164;
    const panX = w / 2 - panW / 2;

    // Cake body rising above pan with gentle warm golden top caramelization (never black!)
    const cakeGrad = ctx.createLinearGradient(w / 2, rackY - 18 - riseH - domeH, w / 2, rackY - 12);
    const toastMix = Math.max(0, (p - 0.42) * 0.65);
    cakeGrad.addColorStop(0, lerpHex(cakeCol, sp.toasty, toastMix));
    cakeGrad.addColorStop(0.55, cakeCol);
    cakeGrad.addColorStop(1, cakeCol);
    ctx.fillStyle = cakeGrad;
    ctx.beginPath();
    ctx.moveTo(panX + 8, rackY - 12);
    ctx.lineTo(panX + 8, rackY - 12 - riseH);
    ctx.quadraticCurveTo(w / 2, rackY - 12 - riseH - domeH * 2, panX + panW - 8, rackY - 12 - riseH);
    ctx.lineTo(panX + panW - 8, rackY - 12);
    ctx.closePath();
    ctx.fill();

    // Metal fluted baking pan
    const panGrad = ctx.createLinearGradient(panX, 0, panX + panW, 0);
    panGrad.addColorStop(0, '#78716b');
    panGrad.addColorStop(0.35, '#a8a098');
    panGrad.addColorStop(1, '#68615b');
    ctx.fillStyle = panGrad;
    ctx.strokeStyle = '#4e4843';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(panX, rackY - 34, panW, 34, [2, 2, 6, 6]);
    ctx.fill();
    ctx.stroke();

    // Steam wisps, golden sweet-spot sparkles, or overbake smoke
    if (p > 0.5) {
      const t = nowMs * 0.003;
      const isSmoke = p > 0.85;
      ctx.strokeStyle = isSmoke ? 'rgba(84, 58, 48, 0.55)' : 'rgba(255, 250, 236, 0.78)';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      for (let i = -1; i <= 1; i++) {
        const sx = w / 2 + i * 38;
        ctx.beginPath();
        ctx.moveTo(sx, rackY - 22 - riseH);
        ctx.quadraticCurveTo(sx + Math.sin(t + i) * 10, rackY - 46 - riseH, sx - Math.sin(t + i) * 7, rackY - 68 - riseH);
        ctx.stroke();
      }
      if (p >= 0.6 && p <= 0.85) {
        // Golden sparkles in sweet spot!
        ctx.fillStyle = '#fff5b8';
        for (let i = 0; i < 4; i++) {
          const sx = panX + 22 + i * 40 + Math.sin(t * 1.4 + i) * 6;
          const sy = rackY - 36 - riseH - (i % 2) * 18 + Math.cos(t * 1.6 + i) * 5;
          const sr = 4 + Math.sin(t * 3 + i) * 1.8;
          ctx.beginPath();
          ctx.moveTo(sx, sy - sr);
          ctx.lineTo(sx + sr * 0.35, sy - sr * 0.35);
          ctx.lineTo(sx + sr, sy);
          ctx.lineTo(sx + sr * 0.35, sy + sr * 0.35);
          ctx.lineTo(sx, sy + sr);
          ctx.lineTo(sx - sr * 0.35, sy + sr * 0.35);
          ctx.lineTo(sx - sr, sy);
          ctx.lineTo(sx - sr * 0.35, sy - sr * 0.35);
          ctx.closePath();
          ctx.fill();
        }
      }
    }

    // Diagonal glass reflection sheen
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(gx, gy, gw, gh, 10);
    ctx.clip();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
    ctx.beginPath();
    ctx.moveTo(gx + 18, gy);
    ctx.lineTo(gx + 76, gy);
    ctx.lineTo(gx + 22, gy + gh);
    ctx.lineTo(gx - 28, gy + gh);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Brushed brass oven door handle
    ctx.fillStyle = '#d4aa6a';
    ctx.strokeStyle = '#7e5c30';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(w / 2 - 58, gy - 10, 116, 10, 5);
    ctx.fill();
    ctx.stroke();
  }

  function tick(nowMs) {
    rafId = requestAnimationFrame(tick);
    const dt = lastFrameMs ? Math.min(0.05, (nowMs - lastFrameMs) / 1000) : 0.016;
    lastFrameMs = nowMs;

    if (state.step === 2 && state.ovenRunning) {
      state.ovenProgress = Math.min(100, state.ovenProgress + dt * 9.2);
      const needle = viewRoot.querySelector('#oven-needle');
      const pctEl = viewRoot.querySelector('#oven-pct');
      if (needle) needle.style.left = `${state.ovenProgress}%`;
      if (pctEl) pctEl.textContent = `${Math.round(state.ovenProgress)}%`;

      const bucket = Math.floor(state.ovenProgress / 8);
      if (bucket !== lastOvenTickBucket) {
        lastOvenTickBucket = bucket;
        playOvenTick();
      }
      if (state.ovenProgress >= 100) {
        state.ovenRunning = false;
        state.bakeLevel = 'toasty';
        state.bakeDone = true;
        state.bakeFeedbackWarn = true;
        state.bakeFeedback = '🤎 Ding! Slightly toasty — click Reset Oven or frost it with caramel notes!';
        playOvenDing();
        renderStep2Bake();
      }
    }

    if (state.step === 3 && state.turntableSpin) {
      const spinSpeed = 0.85;
      state.turntableAngle = (state.turntableAngle + dt * spinSpeed) % (Math.PI * 2);
      const slider = viewRoot.querySelector('#frost-angle-slider');
      if (slider) slider.value = String(Math.round((state.turntableAngle / (Math.PI * 2)) * 360));

      // Continuous tactile spreading when holding tool still on spinning turntable!
      if (state.frostPainting && state.frostPointer) {
        frostHoldAccum += dt;
        if (frostHoldAccum >= 0.024) {
          frostHoldAccum = 0;
          applyFrostAtPoint(state.frostPointer.x, state.frostPointer.y, 0, 4);
        }
      }
    }

    if (!activeCanvas || !activeCtx) return;
    if (state.step === 1) {
      drawMixFrame(activeCtx, STAGE_W, STAGE_H, dt);
    } else if (state.step === 2) {
      drawOvenFrame(activeCtx, STAGE_W, STAGE_H, nowMs);
    } else if (state.step === 3) {
      drawFrostingStageFrame(activeCtx, STAGE_W, STAGE_H);
    } else if (state.step === 4) {
      // Find hovered decoration for visual highlight
      let hoveredIdx = state.draggingDecorIdx;
      if (hoveredIdx < 0 && state.decorPointer) {
        const cx = STAGE_W / 2;
        const rx = Math.round(STAGE_W * 0.29);
        const ry = Math.round(rx * 0.36);
        const topY = Math.round(STAGE_H * 0.39);
        for (let i = state.placedDecorations.length - 1; i >= 0; i--) {
          const d = state.placedDecorations[i];
          const px = cx + d.nx * (rx * 0.80);
          const py = topY + d.nz * (ry * 0.80);
          if (Math.hypot(state.decorPointer.x - px, state.decorPointer.y - (py - 4)) <= 18) {
            hoveredIdx = i;
            break;
          }
        }
      }
      drawHeroCake25D(activeCtx, STAGE_W, STAGE_H, {
        angle: 0,
        showTurntable: false,
        showDecorations: true,
        showCandles: true,
        showMessage: true,
        hoveredDecorIdx: hoveredIdx,
        nowMs,
      });
    }
  }

  renderStepsBar();
  renderCurrentStep();

  return {
    onOpen() {
      lastFrameMs = 0;
      if (!rafId) rafId = requestAnimationFrame(tick);
      renderStepsBar();
      renderCurrentStep();
    },
    onClose() {
      state.ovenRunning = false;
      state.frostPainting = false;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    },
  };
}
