// Photo Booth templates, curtain themes, filters, vector sticker packs, and high-res Canvas compositor.
// Pure client-side Canvas 2D — zero external image dependencies, crisp 2x PNG export.

export const CURTAIN_THEMES = [
  {
    id: 'burgundy',
    label: 'Burgundy Velvet',
    swatch: '#7a2030',
    accent: '#f0c987',
  },
  {
    id: 'butter',
    label: 'Butter Cream',
    swatch: '#dfbe86',
    accent: '#7a5230',
  },
  {
    id: 'mist-blue',
    label: 'Mist Blue Stripe',
    swatch: '#5d7c94',
    accent: '#f3e5c8',
  },
  {
    id: 'emerald',
    label: 'Vintage Forest',
    swatch: '#275347',
    accent: '#e8cb8e',
  },
];

export const LAYOUTS = [
  {
    id: 'strip-3',
    label: '3-Shot Strip',
    shortLabel: '3-Shot',
    shots: 3,
    width: 600,
    height: 1560,
    slotAspect: 4 / 3,
    slots: [
      { x: 42, y: 46, w: 516, h: 387 },
      { x: 42, y: 458, w: 516, h: 387 },
      { x: 42, y: 870, w: 516, h: 387 },
    ],
    footerY: 1412,
  },
  {
    id: 'strip-4',
    label: '4-Shot Strip',
    shortLabel: '4-Shot',
    shots: 4,
    width: 600,
    height: 1880,
    slotAspect: 4 / 3,
    slots: [
      { x: 46, y: 44, w: 508, h: 381 },
      { x: 46, y: 448, w: 508, h: 381 },
      { x: 46, y: 852, w: 508, h: 381 },
      { x: 46, y: 1256, w: 508, h: 381 },
    ],
    footerY: 1756,
  },
  {
    id: 'grid-2x2',
    label: '2×2 Grid',
    shortLabel: '2×2 Grid',
    shots: 4,
    width: 920,
    height: 1280,
    slotAspect: 4 / 5,
    slots: [
      { x: 46, y: 46, w: 404, h: 505 },
      { x: 470, y: 46, w: 404, h: 505 },
      { x: 46, y: 571, w: 404, h: 505 },
      { x: 470, y: 571, w: 404, h: 505 },
    ],
    footerY: 1184,
  },
  {
    id: 'polaroid',
    label: 'Single Polaroid',
    shortLabel: 'Polaroid',
    shots: 1,
    width: 720,
    height: 880,
    slotAspect: 1,
    slots: [{ x: 48, y: 52, w: 624, h: 624 }],
    footerY: 780,
  },
];

export const FILTERS = [
  { id: 'none', label: 'Original', css: 'none' },
  { id: 'warm', label: 'Warm Film', css: 'sepia(0.22) saturate(1.16) contrast(1.04) brightness(1.04)' },
  { id: 'soft', label: 'Cream Soft', css: 'contrast(0.95) brightness(1.08) saturate(0.95)' },
  { id: 'mono', label: 'Vintage B&W', css: 'grayscale(1) contrast(1.22) brightness(1.05)' },
  { id: 'clear', label: 'Airy Clear', css: 'contrast(0.96) brightness(1.07) saturate(1.08) hue-rotate(-4deg)' },
  { id: 'peach', label: 'Peach Mist', css: 'sepia(0.14) saturate(1.15) brightness(1.06) hue-rotate(-10deg)' },
];

export const FRAME_STYLES = [
  { id: 'white', label: 'Pure White', bg: '#ffffff', ink: '#2c2422', subInk: '#6f6562', pattern: 'solid' },
  { id: 'cream', label: 'Warm Cream', bg: '#fbf4e6', ink: '#4c382c', subInk: '#8d7564', pattern: 'solid' },
  { id: 'blush', label: 'Blush Pink', bg: '#fdeef2', ink: '#6e3a4a', subInk: '#a56d7f', pattern: 'solid' },
  { id: 'film-black', label: 'Film Black', bg: '#1e1b1d', ink: '#f2dfb8', subInk: '#c7a46c', pattern: 'film' },
  { id: 'mist', label: 'Mist Blue', bg: '#dce6ee', ink: '#2c4154', subInk: '#5f778c', pattern: 'solid' },
  { id: 'polka', label: 'Pink Polka', bg: '#fff2f6', ink: '#783d51', subInk: '#b06d84', pattern: 'polka' },
  { id: 'gingham', label: 'Cream Gingham', bg: '#fcf6e8', ink: '#5a4332', subInk: '#8f745d', pattern: 'gingham' },
  { id: 'stripe', label: 'Butter Stripe', bg: '#faf4df', ink: '#4d3b2c', subInk: '#89735f', pattern: 'stripe' },
];

export const STICKER_PACKS = [
  { id: 'pink-hearts', label: '3D Pink Hearts' },
  { id: 'bw-butterfly', label: 'B&W Butterflies' },
  { id: 'birthday', label: 'Birthday Party' },
  { id: 'sakura', label: 'Cherries & Bows' },
  { id: 'picnic', label: 'Daisies & Washi' },
  { id: 'minimal', label: 'Minimal Sparkles' },
  { id: 'none', label: 'No Border Stickers' },
];

export const FREE_STICKERS = [
  { id: 'glossy-heart', label: 'Pink Heart', icon: '💗' },
  { id: 'bw-butterfly', label: 'Butterfly', icon: '🦋' },
  { id: 'dandelion', label: 'Dandelion', icon: '🌬️' },
  { id: 'sparkle', label: 'Sparkle', icon: '✦' },
  { id: 'cake', label: 'Cake', icon: '🎂' },
  { id: 'bow', label: 'Ribbon Bow', icon: '🎀' },
  { id: 'cherry', label: 'Cherry', icon: '🍒' },
  { id: 'daisy', label: 'Daisy', icon: '🌼' },
  { id: 'crown', label: 'Crown', icon: '👑' },
];

export const PRESET_TEMPLATES = [
  {
    id: 'pink-hearts',
    name: '3D Pink Hearts',
    tag: 'Signature',
    layoutId: 'strip-3',
    frameId: 'white',
    stickerPackId: 'pink-hearts',
    filterId: 'soft',
    caption: 'Birthday Photo Booth',
    showDate: true,
    previewColors: ['#ffffff', '#f7a5c0', '#fce0ea'],
  },
  {
    id: 'bw-butterfly',
    name: 'B&W Butterflies',
    tag: 'Signature',
    layoutId: 'grid-2x2',
    frameId: 'white',
    stickerPackId: 'bw-butterfly',
    filterId: 'mono',
    caption: 'Birthday Photo Booth',
    showDate: true,
    previewColors: ['#ffffff', '#222222', '#999999'],
  },
  {
    id: 'birthday-cream',
    name: 'Cream Birthday Party',
    tag: 'Popular',
    layoutId: 'strip-4',
    frameId: 'cream',
    stickerPackId: 'birthday',
    filterId: 'warm',
    caption: 'Happy Birthday · 4-Cut',
    showDate: true,
    previewColors: ['#fbf4e6', '#e8a25d', '#f29cb0'],
  },
  {
    id: 'retro-film',
    name: 'Darkroom 35mm Film',
    tag: 'Film',
    layoutId: 'strip-4',
    frameId: 'film-black',
    stickerPackId: 'minimal',
    filterId: 'warm',
    caption: 'KODAK 400 · MEMORY',
    showDate: true,
    previewColors: ['#1e1b1d', '#e8c179', '#5a4d47'],
  },
  {
    id: 'sakura-dots',
    name: 'Pink Polka Sweetheart',
    tag: 'Sweet',
    layoutId: 'strip-3',
    frameId: 'polka',
    stickerPackId: 'sakura',
    filterId: 'peach',
    caption: 'Sweet Moment Booth',
    showDate: true,
    previewColors: ['#fff2f6', '#f28eb0', '#d94d66'],
  },
  {
    id: 'gingham-picnic',
    name: 'Vintage Gingham Picnic',
    tag: 'Fresh',
    layoutId: 'grid-2x2',
    frameId: 'gingham',
    stickerPackId: 'picnic',
    filterId: 'clear',
    caption: 'Sunny Day Snap',
    showDate: true,
    previewColors: ['#fcf6e8', '#e5c88c', '#88b38b'],
  },
  {
    id: 'morandi-minimal',
    name: 'Minimalist Editorial',
    tag: 'Polaroid',
    layoutId: 'polaroid',
    frameId: 'mist',
    stickerPackId: 'minimal',
    filterId: 'none',
    caption: 'Quiet Room Polaroid',
    showDate: true,
    previewColors: ['#dce6ee', '#5d7c94', '#2c4154'],
  },
];

export function getLayoutById(id) {
  return LAYOUTS.find(l => l.id === id) || LAYOUTS[0];
}

export function getFilterById(id) {
  return FILTERS.find(f => f.id === id) || FILTERS[0];
}

export function getFrameById(id) {
  return FRAME_STYLES.find(f => f.id === id) || FRAME_STYLES[0];
}

export function getPresetById(id) {
  return PRESET_TEMPLATES.find(p => p.id === id) || PRESET_TEMPLATES[0];
}

// ================= VECTOR STICKER DRAWING PRIMITIVES =================

function drawGlossyHeart(ctx, size, tint = '#f48fb1', rot = 0) {
  ctx.save();
  ctx.rotate(rot);
  const s = size * 0.52;

  ctx.shadowColor = 'rgba(218, 92, 134, 0.28)';
  ctx.shadowBlur = size * 0.16;
  ctx.shadowOffsetY = size * 0.06;

  ctx.beginPath();
  ctx.moveTo(0, s * 0.85);
  ctx.bezierCurveTo(-s * 1.25, s * 0.15, -s * 1.15, -s * 0.92, 0, -s * 0.28);
  ctx.bezierCurveTo(s * 1.15, -s * 0.92, s * 1.25, s * 0.15, 0, s * 0.85);
  ctx.closePath();

  const grad = ctx.createRadialGradient(-s * 0.28, -s * 0.35, s * 0.08, 0, 0, s * 1.25);
  grad.addColorStop(0, '#fff5f8');
  grad.addColorStop(0.26, '#ffd2e2');
  grad.addColorStop(0.65, tint);
  grad.addColorStop(1, '#c95b84');
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.lineWidth = Math.max(1.2, size * 0.025);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.stroke();

  // Specular highlight bubble
  ctx.beginPath();
  ctx.ellipse(-s * 0.38, -s * 0.28, s * 0.24, s * 0.14, -0.55, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(s * 0.34, -s * 0.26, s * 0.09, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.fill();

  ctx.restore();
}

function drawMonochromeButterfly(ctx, size, rot = 0) {
  ctx.save();
  ctx.rotate(rot);
  const s = size * 0.5;

  const drawWingSide = sign => {
    ctx.save();
    ctx.scale(sign, 1);

    // Upper wing
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.08);
    ctx.bezierCurveTo(s * 0.38, -s * 0.95, s * 1.25, -s * 0.82, s * 1.06, -s * 0.05);
    ctx.bezierCurveTo(s * 0.92, s * 0.26, s * 0.36, s * 0.22, 0, s * 0.08);
    ctx.closePath();
    const wg = ctx.createLinearGradient(0, -s * 0.8, s, s * 0.2);
    wg.addColorStop(0, '#181818');
    wg.addColorStop(0.58, '#363636');
    wg.addColorStop(1, '#121212');
    ctx.fillStyle = wg;
    ctx.fill();

    // Inner wing pale markings
    ctx.fillStyle = 'rgba(248, 248, 248, 0.86)';
    ctx.beginPath();
    ctx.ellipse(s * 0.52, -s * 0.26, s * 0.22, s * 0.14, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(s * 0.82, -s * 0.36, s * 0.07, 0, Math.PI * 2);
    ctx.arc(s * 0.88, -s * 0.14, s * 0.055, 0, Math.PI * 2);
    ctx.fill();

    // Lower wing
    ctx.beginPath();
    ctx.moveTo(0, s * 0.08);
    ctx.bezierCurveTo(s * 0.65, s * 0.12, s * 0.88, s * 0.62, s * 0.54, s * 0.85);
    ctx.bezierCurveTo(s * 0.26, s * 0.96, s * 0.08, s * 0.58, 0, s * 0.35);
    ctx.closePath();
    ctx.fillStyle = '#242424';
    ctx.fill();

    ctx.fillStyle = 'rgba(244, 244, 244, 0.8)';
    ctx.beginPath();
    ctx.ellipse(s * 0.36, s * 0.45, s * 0.15, s * 0.11, 0.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  drawWingSide(-1);
  drawWingSide(1);

  // Body & antennae
  ctx.fillStyle = '#111111';
  ctx.beginPath();
  ctx.ellipse(0, s * 0.08, s * 0.08, s * 0.46, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#181818';
  ctx.lineWidth = Math.max(1.2, size * 0.024);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-s * 0.03, -s * 0.32);
  ctx.quadraticCurveTo(-s * 0.22, -s * 0.72, -s * 0.35, -s * 0.76);
  ctx.moveTo(s * 0.03, -s * 0.32);
  ctx.quadraticCurveTo(s * 0.22, -s * 0.72, s * 0.35, -s * 0.76);
  ctx.stroke();

  ctx.restore();
}

function drawDandelion(ctx, size, rot = 0) {
  ctx.save();
  ctx.rotate(rot);
  const r = size * 0.34;

  // Stem
  ctx.strokeStyle = '#2b2b2b';
  ctx.lineWidth = Math.max(1.8, size * 0.025);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, r * 0.15);
  ctx.quadraticCurveTo(size * 0.06, size * 0.42, -size * 0.03, size * 0.85);
  ctx.stroke();

  // Seed spokes
  const spokes = 26;
  for (let i = 0; i < spokes; i++) {
    const angle = (i / spokes) * Math.PI * 2;
    const len = r * (0.78 + (i % 3) * 0.11);
    const ex = Math.cos(angle) * len;
    const ey = Math.sin(angle) * len;
    ctx.strokeStyle = 'rgba(38, 38, 38, 0.76)';
    ctx.lineWidth = Math.max(0.8, size * 0.011);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    // Fluffy pappus tip
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(ex + Math.cos(angle - 0.35) * r * 0.16, ey + Math.sin(angle - 0.35) * r * 0.16);
    ctx.moveTo(ex, ey);
    ctx.lineTo(ex + Math.cos(angle + 0.35) * r * 0.16, ey + Math.sin(angle + 0.35) * r * 0.16);
    ctx.stroke();
  }

  // Center core
  ctx.fillStyle = '#1f1f1f';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
  ctx.fill();

  // Floating drifting seeds
  const drifters = [
    { x: r * 1.35, y: -r * 0.65, a: 0.4 },
    { x: r * 1.75, y: -r * 1.05, a: 0.6 },
  ];
  for (const d of drifters) {
    ctx.save();
    ctx.translate(d.x, d.y);
    ctx.rotate(d.a);
    ctx.strokeStyle = 'rgba(40, 40, 40, 0.65)';
    ctx.lineWidth = Math.max(0.9, size * 0.012);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, r * 0.25);
    ctx.moveTo(0, 0);
    ctx.lineTo(-r * 0.12, -r * 0.12);
    ctx.moveTo(0, 0);
    ctx.lineTo(r * 0.12, -r * 0.12);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function drawSparkle(ctx, size, color = '#f2c166', rot = 0) {
  ctx.save();
  ctx.rotate(rot);
  const r = size * 0.48;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.12, -r * 0.12, r, 0);
  ctx.quadraticCurveTo(r * 0.12, r * 0.12, 0, r);
  ctx.quadraticCurveTo(-r * 0.12, r * 0.12, -r, 0);
  ctx.quadraticCurveTo(-r * 0.12, -r * 0.12, 0, -r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCakeSticker(ctx, size, rot = 0) {
  ctx.save();
  ctx.rotate(rot);
  const s = size * 0.44;
  // Base sponge
  ctx.fillStyle = '#f6d4a7';
  ctx.beginPath();
  ctx.roundRect(-s, -s * 0.1, s * 2, s * 1.05, s * 0.2);
  ctx.fill();
  // Pink jam stripe
  ctx.fillStyle = '#f39bb0';
  ctx.fillRect(-s, s * 0.34, s * 2, s * 0.22);
  // Frosting drips
  ctx.fillStyle = '#fffdf8';
  ctx.beginPath();
  ctx.roundRect(-s * 1.05, -s * 0.34, s * 2.1, s * 0.44, s * 0.22);
  ctx.fill();
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.arc(i * s * 0.42, s * 0.08, s * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Candle
  ctx.fillStyle = '#8ec5d6';
  ctx.fillRect(-s * 0.12, -s * 0.82, s * 0.24, s * 0.5);
  // Flame
  ctx.fillStyle = '#ffb53d';
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.98, s * 0.14, s * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBowSticker(ctx, size, color = '#f48fb1', rot = 0) {
  ctx.save();
  ctx.rotate(rot);
  const s = size * 0.48;
  ctx.fillStyle = color;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1.5, size * 0.03);

  // Left & right loops
  for (const sign of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(sign * s * 0.5, -s * 0.72, sign * s * 1.2, -s * 0.45, sign * s * 0.96, s * 0.1);
    ctx.bezierCurveTo(sign * s * 0.8, s * 0.46, sign * s * 0.32, s * 0.28, 0, s * 0.06);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Ribbon tail
    ctx.beginPath();
    ctx.moveTo(sign * s * 0.08, s * 0.12);
    ctx.lineTo(sign * s * 0.52, s * 0.88);
    ctx.lineTo(sign * s * 0.22, s * 0.76);
    ctx.lineTo(0, s * 0.2);
    ctx.closePath();
    ctx.fill();
  }

  // Center knot
  ctx.beginPath();
  ctx.arc(0, s * 0.04, s * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawCherrySticker(ctx, size, rot = 0) {
  ctx.save();
  ctx.rotate(rot);
  const s = size * 0.44;
  ctx.strokeStyle = '#5a8f5c';
  ctx.lineWidth = Math.max(2, size * 0.045);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-s * 0.42, s * 0.25);
  ctx.quadraticCurveTo(-s * 0.1, -s * 0.62, s * 0.12, -s * 0.85);
  ctx.quadraticCurveTo(s * 0.38, -s * 0.35, s * 0.48, s * 0.32);
  ctx.stroke();

  // Leaf
  ctx.fillStyle = '#6da86f';
  ctx.beginPath();
  ctx.ellipse(s * 0.35, -s * 0.72, s * 0.28, s * 0.14, 0.3, 0, Math.PI * 2);
  ctx.fill();

  for (const [cx, cy] of [[-s * 0.42, s * 0.42], [s * 0.46, s * 0.48]]) {
    const g = ctx.createRadialGradient(cx - s * 0.12, cy - s * 0.12, s * 0.05, cx, cy, s * 0.42);
    g.addColorStop(0, '#ff8aa0');
    g.addColorStop(0.55, '#d93855');
    g.addColorStop(1, '#991b33');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.beginPath();
    ctx.arc(cx - s * 0.12, cy - s * 0.12, s * 0.09, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawDaisySticker(ctx, size, rot = 0) {
  ctx.save();
  ctx.rotate(rot);
  const s = size * 0.44;
  ctx.fillStyle = '#fffdf8';
  ctx.strokeStyle = '#e5d4b6';
  ctx.lineWidth = Math.max(1.2, size * 0.02);
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 4);
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.56, s * 0.22, s * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = '#f5c24c';
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCrownSticker(ctx, size, rot = 0) {
  ctx.save();
  ctx.rotate(rot);
  const s = size * 0.46;
  ctx.fillStyle = '#f2c15a';
  ctx.strokeStyle = '#b98229';
  ctx.lineWidth = Math.max(1.6, size * 0.03);
  ctx.beginPath();
  ctx.moveTo(-s * 0.9, s * 0.55);
  ctx.lineTo(-s * 1.0, -s * 0.38);
  ctx.lineTo(-s * 0.42, s * 0.08);
  ctx.lineTo(0, -s * 0.62);
  ctx.lineTo(s * 0.42, s * 0.08);
  ctx.lineTo(s * 1.0, -s * 0.38);
  ctx.lineTo(s * 0.9, s * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawMaskingTape(ctx, size, color = 'rgba(232, 198, 134, 0.72)', rot = 0) {
  ctx.save();
  ctx.rotate(rot);
  const w = size * 1.45;
  const h = size * 0.44;
  ctx.fillStyle = color;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-w / 2 + 2, -h / 2 + 2, w - 4, h - 4);
  ctx.restore();
}

export function drawStickerByType(ctx, type, x, y, size, rot = 0, tint) {
  ctx.save();
  ctx.translate(x, y);
  switch (type) {
    case 'glossy-heart':
      drawGlossyHeart(ctx, size, tint || '#f48fb1', rot);
      break;
    case 'bw-butterfly':
      drawMonochromeButterfly(ctx, size, rot);
      break;
    case 'dandelion':
      drawDandelion(ctx, size, rot);
      break;
    case 'sparkle':
      drawSparkle(ctx, size, tint || '#f2c166', rot);
      break;
    case 'cake':
      drawCakeSticker(ctx, size, rot);
      break;
    case 'bow':
      drawBowSticker(ctx, size, tint || '#f48fb1', rot);
      break;
    case 'cherry':
      drawCherrySticker(ctx, size, rot);
      break;
    case 'daisy':
      drawDaisySticker(ctx, size, rot);
      break;
    case 'crown':
      drawCrownSticker(ctx, size, rot);
      break;
    case 'tape':
      drawMaskingTape(ctx, size, tint || 'rgba(229, 194, 132, 0.74)', rot);
      break;
    default:
      drawSparkle(ctx, size, '#f2c166', rot);
  }
  ctx.restore();
}

// ================= FRAME BACKGROUND & PATTERN RENDERER =================

function drawFrameBackground(ctx, layout, frame) {
  const { width, height } = layout;
  ctx.fillStyle = frame.bg;
  ctx.fillRect(0, 0, width, height);

  if (frame.pattern === 'polka') {
    ctx.fillStyle = 'rgba(242, 152, 182, 0.34)';
    const step = 46;
    for (let y = 18; y < height; y += step) {
      for (let x = 18; x < width; x += step) {
        const offset = Math.floor(y / step) % 2 === 0 ? 0 : step * 0.5;
        ctx.beginPath();
        ctx.arc(x + offset, y, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (frame.pattern === 'gingham') {
    const band = 36;
    ctx.fillStyle = 'rgba(228, 198, 146, 0.24)';
    for (let x = 0; x < width; x += band * 2) {
      ctx.fillRect(x, 0, band, height);
    }
    ctx.fillStyle = 'rgba(228, 198, 146, 0.2)';
    for (let y = 0; y < height; y += band * 2) {
      ctx.fillRect(0, y, width, band);
    }
  } else if (frame.pattern === 'stripe') {
    const band = 26;
    ctx.fillStyle = 'rgba(218, 194, 138, 0.28)';
    for (let x = 0; x < width; x += band * 2) {
      ctx.fillRect(x, 0, band, height);
    }
  } else if (frame.pattern === 'film') {
    // Classic 35mm film sprocket holes along both vertical edges
    ctx.fillStyle = 'rgba(246, 232, 204, 0.85)';
    const holeW = 14;
    const holeH = 22;
    const step = 48;
    for (let y = 26; y < height - 26; y += step) {
      ctx.beginPath();
      ctx.roundRect(12, y, holeW, holeH, 3);
      ctx.roundRect(width - 12 - holeW, y, holeW, holeH, 3);
      ctx.fill();
    }
  }
}

// ================= AUTO-PLACED BORDER STICKER PACKS =================

function drawAutoStickerPack(ctx, layout, packId) {
  if (!packId || packId === 'none') return;
  const { width: W, height: H, slots, footerY } = layout;

  if (packId === 'pink-hearts') {
    // Faithful to reference image left: glossy pink hearts along outer borders & corners
    const pts = [
      { x: W * 0.08, y: H * 0.032, s: 54, r: -0.18, c: '#f28eb1' },
      { x: W * 0.82, y: H * 0.036, s: 48, r: 0.15, c: '#f6a8c4' },
      { x: W * 0.94, y: H * 0.22, s: 56, r: 0.22, c: '#f9b7d0' },
      { x: W * 0.08, y: H * 0.32, s: 58, r: -0.2, c: '#ef82a7' },
      { x: W * 0.57, y: H * 0.31, s: 44, r: 0.14, c: '#f59fbc' },
      { x: W * 0.95, y: H * 0.42, s: 46, r: 0.18, c: '#f7b2cc' },
      { x: W * 0.05, y: H * 0.53, s: 40, r: -0.15, c: '#f8bdd3' },
      { x: W * 0.31, y: H * 0.59, s: 46, r: -0.1, c: '#f49cb9' },
      { x: W * 0.95, y: H * 0.64, s: 44, r: 0.24, c: '#f398b8' },
      { x: W * 0.06, y: H * 0.75, s: 52, r: -0.22, c: '#f9bed5' },
      { x: W * 0.77, y: H * 0.87, s: 62, r: 0.16, c: '#ee80a6' },
      { x: W * 0.12, y: footerY - 4, s: 46, r: -0.14, c: '#f8b2ca' },
    ];
    for (const p of pts) {
      drawStickerByType(ctx, 'glossy-heart', p.x, p.y, p.s, p.r, p.c);
    }
    return;
  }

  if (packId === 'bw-butterfly') {
    // Faithful to reference image right: monochrome butterflies + botanical dandelion at bottom-left
    drawStickerByType(ctx, 'bw-butterfly', W * 0.56, H * 0.055, 86, -0.22);
    drawStickerByType(ctx, 'bw-butterfly', W * 0.89, H * 0.67, 74, 0.26);
    drawStickerByType(ctx, 'bw-butterfly', W * 0.13, H * 0.84, 78, -0.18);
    drawStickerByType(ctx, 'dandelion', W * 0.14, footerY - 14, W <= 620 ? 104 : 134, 0.06);
    drawStickerByType(ctx, 'dandelion', W * 0.08, footerY + 14, W <= 620 ? 68 : 84, -0.14);
    return;
  }

  if (packId === 'birthday') {
    drawStickerByType(ctx, 'crown', W * 0.11, H * 0.036, 56, -0.18);
    drawStickerByType(ctx, 'sparkle', W * 0.89, H * 0.04, 48, 0.1, '#f2bc57');
    drawStickerByType(ctx, 'cake', W * 0.13, footerY - 8, 64, -0.06);
    drawStickerByType(ctx, 'sparkle', W * 0.87, footerY - 14, 46, 0.2, '#f29cb0');
    if (slots.length >= 2) {
      drawStickerByType(ctx, 'sparkle', W * 0.93, slots[1].y + 12, 42, 0.15, '#8bc2b0');
      drawStickerByType(ctx, 'glossy-heart', W * 0.07, slots[1].y + slots[1].h - 8, 44, -0.16, '#f29cb0');
    }
    return;
  }

  if (packId === 'sakura') {
    drawStickerByType(ctx, 'bow', W * 0.12, H * 0.038, 60, -0.18, '#f48fb1');
    drawStickerByType(ctx, 'cherry', W * 0.89, H * 0.042, 54, 0.14);
    drawStickerByType(ctx, 'sparkle', W * 0.92, H * 0.45, 42, 0.1, '#f48fb1');
    drawStickerByType(ctx, 'cherry', W * 0.1, H * 0.62, 52, -0.18);
    drawStickerByType(ctx, 'bow', W * 0.86, footerY - 8, 56, 0.16, '#f48fb1');
    drawStickerByType(ctx, 'sparkle', W * 0.15, footerY - 10, 42, -0.1, '#f2c166');
    return;
  }

  if (packId === 'picnic') {
    drawStickerByType(ctx, 'tape', W * 0.14, H * 0.035, 62, -0.32, 'rgba(229, 194, 132, 0.78)');
    drawStickerByType(ctx, 'tape', W * 0.86, H * 0.035, 62, 0.28, 'rgba(167, 201, 166, 0.74)');
    drawStickerByType(ctx, 'daisy', W * 0.09, H * 0.48, 52, 0.12);
    drawStickerByType(ctx, 'daisy', W * 0.91, H * 0.68, 56, -0.2);
    drawStickerByType(ctx, 'daisy', W * 0.14, footerY - 6, 54, 0.15);
    return;
  }

  if (packId === 'minimal') {
    drawStickerByType(ctx, 'sparkle', W * 0.1, H * 0.035, 40, 0, '#e3be76');
    drawStickerByType(ctx, 'sparkle', W * 0.9, H * 0.04, 30, 0.2, '#e3be76');
    drawStickerByType(ctx, 'sparkle', W * 0.88, footerY - 12, 38, 0.1, '#e3be76');
  }
}

// ================= HIGH-RES STRIP COMPOSITOR =================

function drawImageCover(ctx, img, x, y, w, h, filterCss) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  if (filterCss && filterCss !== 'none') {
    ctx.filter = filterCss;
  }

  const iw = img.naturalWidth || img.width || 1;
  const ih = img.naturalHeight || img.height || 1;
  const scale = Math.max(w / iw, h / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  ctx.restore();
}

export function composePhotoStrip({
  layoutId,
  frameId,
  filterId,
  stickerPackId,
  frames = [],
  freeStickers = [],
  caption = 'Birthday Photo Booth',
  showDate = true,
  selectedFreeId = null,
  targetCanvas = null,
}) {
  const layout = getLayoutById(layoutId);
  const frame = getFrameById(frameId);
  const filter = getFilterById(filterId);

  const canvas = targetCanvas || document.createElement('canvas');
  if (canvas.width !== layout.width || canvas.height !== layout.height) {
    canvas.width = layout.width;
    canvas.height = layout.height;
  }
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, layout.width, layout.height);

  // 1. Paper / frame background
  drawFrameBackground(ctx, layout, frame);

  // 2. Photo slots
  layout.slots.forEach((slot, idx) => {
    const img = frames[idx];
    if (img) {
      drawImageCover(ctx, img, slot.x, slot.y, slot.w, slot.h, filter.css);
    } else {
      ctx.fillStyle = frame.id === 'film-black' ? '#2c272a' : '#ebe4db';
      ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
      ctx.fillStyle = frame.subInk;
      ctx.font = '600 28px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`#${idx + 1}`, slot.x + slot.w / 2, slot.y + slot.h / 2);
    }
    // Crisp thin inner hairline around each shot
    ctx.strokeStyle = frame.id === 'film-black' ? 'rgba(255,255,255,0.14)' : 'rgba(60,45,38,0.08)';
    ctx.lineWidth = 2;
    ctx.strokeRect(slot.x, slot.y, slot.w, slot.h);
  });

  // 3. Footer branding & date stamp
  const footerText = (caption || '').trim() || 'Birthday Photo Booth';
  const isNarrowStrip = layout.width <= 620;
  const footerFontSize = isNarrowStrip ? 27 : 32;
  const footerX = isNarrowStrip && (stickerPackId === 'bw-butterfly' || stickerPackId === 'pink-hearts' || stickerPackId === 'birthday')
    ? layout.width * 0.56
    : layout.width / 2;
  ctx.fillStyle = frame.ink;
  ctx.font = `700 ${footerFontSize}px Georgia, "Songti SC", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(footerText, footerX, layout.footerY);

  if (showDate) {
    const now = new Date();
    const dateStamp = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;
    ctx.fillStyle = frame.subInk;
    ctx.font = '600 19px "Courier New", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`© ${dateStamp} BP`, layout.width - 42, layout.height - 34);
  }

  // 4. Auto-placed border sticker pack
  drawAutoStickerPack(ctx, layout, stickerPackId);

  // 5. User-added draggable free stickers
  for (const st of freeStickers) {
    const sx = st.x * layout.width;
    const sy = st.y * layout.height;
    const size = 76 * (st.scale || 1);
    drawStickerByType(ctx, st.type, sx, sy, size, st.rot || 0);

    if (selectedFreeId && st.id === selectedFreeId) {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.strokeStyle = '#d95b7a';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.62, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  return {
    canvas,
    width: layout.width,
    height: layout.height,
  };
}
