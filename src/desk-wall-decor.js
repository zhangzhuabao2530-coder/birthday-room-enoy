import * as T from 'three';

function makeCanvasTex(w, h, draw, repeat = [1, 1], clamp = false) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  draw(ctx, w, h);
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  if (!clamp) {
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  return tex;
}

function lightOakTex() {
  return makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#eedbc0';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      const wave = Math.sin(y * 0.08) * 0.5 + Math.sin(y * 0.21) * 0.3;
      const a = 0.026 + 0.026 * (wave * 0.5 + 0.5);
      ctx.fillStyle = wave > 0 ? `rgba(148, 108, 68, ${a})` : `rgba(255, 246, 230, ${a * 0.9})`;
      ctx.fillRect(0, y, w, 2);
    }
    for (let i = 0; i < 24; i++) {
      const y = (i * 21) % h;
      ctx.strokeStyle = 'rgba(146, 104, 62, 0.065)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= w; x += 24) ctx.lineTo(x, y + Math.sin(x * 0.032 + i) * 2.5);
      ctx.stroke();
    }
  }, [2, 1]);
}

function speckledCeramicTex(base = '#eae2d3') {
  return makeCanvasTex(128, 128, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 150; i++) {
      const x = (i * 43) % w;
      const y = (i * 79) % h;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(115, 96, 78, 0.22)' : 'rgba(148, 130, 108, 0.14)';
      ctx.fillRect(x, y, 1.5, 1.5);
    }
  }, [2, 2]);
}

function clockFaceTex() {
  return makeCanvasTex(256, 256, (ctx, w, h) => {
    const cx = w / 2, cy = h / 2;
    ctx.fillStyle = '#faf5e8';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c8b496';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, 114, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const r1 = i % 3 === 0 ? 86 : 94;
      const r2 = 106;
      ctx.strokeStyle = '#5a4a3c';
      ctx.lineWidth = i % 3 === 0 ? 4.5 : 2.2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      ctx.stroke();
    }
    // Delicate clock hands set to cozy evening 8:20
    ctx.strokeStyle = '#47392e';
    ctx.lineCap = 'round';
    ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - 48, cy + 28); ctx.stroke();
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 68, cy + 36); ctx.stroke();
    ctx.fillStyle = '#b0935c';
    ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.fill();
  }, [1, 1], true);
}

function botanicalArtTex() {
  return makeCanvasTex(256, 320, (ctx, w, h) => {
    ctx.fillStyle = '#faf5ea';
    ctx.fillRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w * 0.52, h * 0.46, 12, w * 0.52, h * 0.46, 98);
    g.addColorStop(0, 'rgba(238, 206, 166, 0.48)');
    g.addColorStop(1, 'rgba(250, 245, 234, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // Soft Korean watercolor tulip bouquet
    ctx.strokeStyle = '#6f8564';
    ctx.lineWidth = 2.6;
    for (const [tx, ty, c] of [[0.38, 0.36, '#e5a4a0'], [0.52, 0.28, '#f0cc7c'], [0.64, 0.40, '#e8b698']]) {
      ctx.beginPath();
      ctx.moveTo(w * 0.50, h * 0.78);
      ctx.quadraticCurveTo(w * (0.5 + (tx - 0.5) * 0.5), h * 0.55, w * tx, h * ty);
      ctx.stroke();
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.ellipse(w * tx, h * ty, 15, 22, (tx - 0.5) * 0.9, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#e0d2bc';
    ctx.beginPath();
    ctx.moveTo(w * 0.38, h * 0.66); ctx.lineTo(w * 0.62, h * 0.66);
    ctx.lineTo(w * 0.56, h * 0.84); ctx.lineTo(w * 0.44, h * 0.84);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(115, 96, 80, 0.68)';
    ctx.font = 'italic 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('fleurs d\'hiver', w / 2, h * 0.92);
  }, [1, 1], true);
}

function miniPostcardTex() {
  return makeCanvasTex(192, 240, (ctx, w, h) => {
    ctx.fillStyle = '#faf5eb';
    ctx.fillRect(0, 0, w, h);
    const g = ctx.createLinearGradient(16, 16, 16, h - 52);
    g.addColorStop(0, '#c8b4c4'); g.addColorStop(0.6, '#f4cfb0'); g.addColorStop(1, '#98acbe');
    ctx.fillStyle = g;
    ctx.fillRect(16, 16, w - 32, h - 64);
    ctx.fillStyle = '#fff3d4';
    ctx.beginPath(); ctx.arc(w * 0.55, h * 0.42, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8b7764';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('golden hour', w / 2, h - 20);
  }, [1, 1], true);
}

// Helper to draw a fabric patch with pinking-shear zigzag edges & stitched pattern
function drawFabricSwatch(ctx, x, y, w, h, style, seed) {
  ctx.save();
  // Pinking-shear zigzag clip path
  const zig = 6;
  ctx.beginPath();
  ctx.moveTo(x, y);
  for (let px = x; px < x + w; px += zig * 2) {
    ctx.lineTo(Math.min(x + w, px + zig), y - 2.5);
    ctx.lineTo(Math.min(x + w, px + zig * 2), y + 1.5);
  }
  for (let py = y; py < y + h; py += zig * 2) {
    ctx.lineTo(x + w + 2.5, Math.min(y + h, py + zig));
    ctx.lineTo(x + w - 1.5, Math.min(y + h, py + zig * 2));
  }
  for (let px = x + w; px > x; px -= zig * 2) {
    ctx.lineTo(Math.max(x, px - zig), y + h + 2.5);
    ctx.lineTo(Math.max(x, px - zig * 2), y + h - 1.5);
  }
  for (let py = y + h; py > y; py -= zig * 2) {
    ctx.lineTo(x - 2.5, Math.max(y, py - zig));
    ctx.lineTo(x + 1.5, Math.max(y, py - zig * 2));
  }
  ctx.closePath();
  ctx.fillStyle = style.bg;
  ctx.fill();
  ctx.clip();

  if (style.kind === 'gingham') {
    ctx.fillStyle = style.accent;
    for (let gx = x; gx < x + w; gx += 16) ctx.fillRect(gx, y, 8, h);
    for (let gy = y; gy < y + h; gy += 16) ctx.fillRect(x, gy, w, 8);
  } else if (style.kind === 'plaid') {
    ctx.fillStyle = style.accent;
    for (let gx = x; gx < x + w; gx += 22) ctx.fillRect(gx, y, 5, h);
    for (let gy = y; gy < y + h; gy += 22) ctx.fillRect(x, gy, w, 5);
    ctx.fillStyle = style.accent2 ?? 'rgba(255,245,220,0.4)';
    for (let gx = x + 10; gx < x + w; gx += 22) ctx.fillRect(gx, y, 2, h);
    for (let gy = y + 10; gy < y + h; gy += 22) ctx.fillRect(x, gy, w, 2);
  } else if (style.kind === 'stripe') {
    ctx.fillStyle = style.accent;
    for (let gx = x; gx < x + w; gx += 11) ctx.fillRect(gx, y, 4, h);
  } else if (style.kind === 'dot') {
    ctx.fillStyle = style.accent;
    for (let gy = y + 8; gy < y + h; gy += 16) {
      for (let gx = x + 8; gx < x + w; gx += 16) {
        ctx.beginPath();
        ctx.arc(gx + ((gy / 16) % 2) * 6, gy, 3.0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    // Mini floral cotton scrap
    for (let i = 0; i < 16; i++) {
      const fx = x + 14 + ((i * 39 + seed * 17) % Math.max(20, w - 28));
      const fy = y + 14 + ((i * 53 + seed * 23) % Math.max(20, h - 28));
      ctx.fillStyle = style.accent;
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        ctx.beginPath(); ctx.arc(fx + Math.cos(a) * 4, fy + Math.sin(a) * 4, 2.8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#f8e398';
      ctx.beginPath(); ctx.arc(fx, fy, 2.0, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();

  // Subtle hand-stitched dashed border around patch
  ctx.save();
  ctx.strokeStyle = 'rgba(118, 96, 74, 0.32)';
  ctx.lineWidth = 1.4;
  ctx.setLineDash([4, 4]);
  ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
  ctx.restore();
}

// High-resolution (1024 x 1280) Handmade Patchwork Fabric Wall Calendar Texture!
// Features: raw oatmeal cotton cloth, patchwork "2026", cute cat & cherry pudding cake,
// 12 different gingham/plaid/stripe/floral monthly fabric patches, and Dec 20 circled
// in warm coral-red with "birthday" clearly legible up close!
function patchworkCalendarTex() {
  return makeCanvasTex(1024, 1280, (ctx, w, h) => {
    // 1. Unbleached raw oatmeal cotton-linen tapestry base
    ctx.fillStyle = '#efe5d1';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? 'rgba(155, 134, 106, 0.075)' : 'rgba(255, 250, 238, 0.08)';
      ctx.fillRect(0, y, w, 1.5);
    }
    for (let x = 0; x < w; x += 4) {
      ctx.fillStyle = 'rgba(155, 134, 106, 0.05)';
      ctx.fillRect(x, 0, 1.2, h);
    }
    // Natural raw-cotton slub flecks
    for (let i = 0; i < 420; i++) {
      const fx = (i * 97) % w;
      const fy = (i * 131) % h;
      ctx.fillStyle = 'rgba(130, 108, 82, 0.16)';
      ctx.fillRect(fx, fy, 2.5, 1.8);
    }
    // Stitched hem border around the tapestry
    ctx.save();
    ctx.strokeStyle = 'rgba(136, 114, 88, 0.36)';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(24, 26, w - 48, h - 52);
    ctx.restore();

    // 2. Top-left cute patchwork stretching kitten (inspired by ref 2)
    ctx.save();
    ctx.translate(152, 168);
    ctx.fillStyle = '#c8a682';
    ctx.strokeStyle = '#624b3a';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(0, 14, 52, 26, -0.28, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Cat head + ears + tail
    ctx.beginPath(); ctx.arc(-48, 22, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-64, 8); ctx.lineTo(-56, -12); ctx.lineTo(-42, 4); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-40, 4); ctx.lineTo(-30, -10); ctx.lineTo(-26, 12); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(42, -6); ctx.quadraticCurveTo(64, -44, 52, -74); ctx.stroke();
    // Cute cat face
    ctx.fillStyle = '#4e3b2e';
    ctx.beginPath(); ctx.arc(-55, 20, 3.2, 0, Math.PI * 2); ctx.arc(-41, 20, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d98c84';
    ctx.beginPath(); ctx.arc(-48, 26, 3.0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 3. Patchwork appliqué "2026" year digits in center-top
    const digits = [
      { ch: '2', x: 350, bg: '#7fb0a2', acc: 'rgba(255,250,240,0.35)' },
      { ch: '0', x: 452, bg: '#c86862', acc: 'rgba(42,58,52,0.35)' },
      { ch: '2', x: 554, bg: '#efd27a', acc: 'rgba(218,162,72,0.35)' },
      { ch: '6', x: 656, bg: '#7d9db8', acc: 'rgba(255,250,240,0.38)' },
    ];
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < digits.length; i++) {
      const d = digits[i];
      ctx.save();
      ctx.translate(d.x, 148 + (i % 2 === 0 ? -5 : 5));
      ctx.rotate((i % 2 === 0 ? -1 : 1) * 0.05);
      // Stitched cream cloth backing under digit
      ctx.font = 'bold 124px Georgia, serif';
      ctx.lineWidth = 10;
      ctx.strokeStyle = 'rgba(110, 88, 66, 0.42)';
      ctx.strokeText(d.ch, 0, 0);
      ctx.fillStyle = d.bg;
      ctx.fillText(d.ch, 0, 0);
      ctx.lineWidth = 2.4;
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = '#faf5ea';
      ctx.strokeText(d.ch, 0, 0);
      ctx.restore();
    }

    // 4. Top-right adorable patchwork pudding cake with cherry (inspired by ref 6!)
    ctx.save();
    ctx.translate(848, 162);
    // White scalloped plate
    ctx.fillStyle = '#faf6ee';
    ctx.beginPath(); ctx.ellipse(0, 44, 72, 18, 0, 0, Math.PI * 2); ctx.fill();
    // Pudding yellow gingham body
    ctx.fillStyle = '#f0cc74';
    ctx.beginPath();
    ctx.moveTo(-46, 38); ctx.lineTo(-36, -18); ctx.lineTo(36, -18); ctx.lineTo(46, 38); ctx.closePath(); ctx.fill();
    // Caramel top glaze + whipped cream + red cherry
    ctx.fillStyle = '#7d5238';
    ctx.beginPath(); ctx.ellipse(0, -18, 36, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fffaf0';
    ctx.beginPath(); ctx.arc(0, -28, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d45852';
    ctx.beginPath(); ctx.arc(2, -40, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#6f855c'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(2, -50); ctx.quadraticCurveTo(10, -64, 18, -62); ctx.stroke();
    ctx.restore();

    // 5. 12 Monthly Patchwork Fabric Squares (4 cols x 3 rows)
    const months = [
      { name: 'Jan. 1', days: 31, start: 4, style: { kind: 'gingham', bg: '#f7f1e0', accent: 'rgba(218,188,118,0.42)' } },
      { name: 'Feb. 2', days: 28, start: 0, style: { kind: 'plaid', bg: '#dde5ee', accent: 'rgba(110,136,168,0.38)' } },
      { name: 'Mar. 3', days: 31, start: 0, style: { kind: 'floral', bg: '#f5ead8', accent: '#e0a596' } },
      { name: 'Apr. 4', days: 30, start: 3, style: { kind: 'gingham', bg: '#f8e6e4', accent: 'rgba(214,116,112,0.36)' } },
      { name: 'May. 5', days: 31, start: 5, style: { kind: 'stripe', bg: '#e6efe0', accent: 'rgba(130,162,118,0.36)' } },
      { name: 'Jun. 6', days: 30, start: 1, style: { kind: 'gingham', bg: '#e3ecf2', accent: 'rgba(122,158,188,0.36)' } },
      { name: 'Jul. 7', days: 31, start: 3, style: { kind: 'plaid', bg: '#f5e4d4', accent: 'rgba(196,136,92,0.38)' } },
      { name: 'Aug. 8', days: 31, start: 6, style: { kind: 'dot', bg: '#ece4ee', accent: 'rgba(162,134,174,0.42)' } },
      { name: 'Sep. 9', days: 30, start: 2, style: { kind: 'gingham', bg: '#f6efc6', accent: 'rgba(212,188,92,0.40)' } },
      { name: 'Oct. 10', days: 31, start: 4, style: { kind: 'stripe', bg: '#f2e0d4', accent: 'rgba(188,128,96,0.35)' } },
      { name: 'Nov. 11', days: 30, start: 0, style: { kind: 'plaid', bg: '#dfe8e4', accent: 'rgba(98,136,128,0.38)' } },
      { name: 'Dec. 12', days: 31, start: 2, style: { kind: 'gingham', bg: '#faeae2', accent: 'rgba(218,124,114,0.42)' }, isDec: true },
    ];

    const colW = 226, rowH = 296;
    const startX = 56, startY = 278;

    months.forEach((m, idx) => {
      const col = idx % 4;
      const row = Math.floor(idx / 4);
      const px = startX + col * (colW + 14);
      const py = startY + row * (rowH + 16);
      const pw = m.isDec ? colW + 14 : colW;
      const ph = m.isDec ? rowH + 14 : rowH;
      const drawX = m.isDec ? px - 6 : px;
      const drawY = m.isDec ? py - 6 : py;

      // Colorful patchwork fabric scrap behind each month
      drawFabricSwatch(ctx, drawX, drawY, pw, ph, m.style, idx);

      // Stitched cream cotton date card inset on top of the fabric swatch
      const padX = m.isDec ? 14 : 18;
      const padTop = m.isDec ? 44 : 48;
      const padBot = 16;
      ctx.fillStyle = m.isDec ? 'rgba(255, 251, 243, 0.94)' : 'rgba(252, 247, 238, 0.86)';
      ctx.fillRect(drawX + padX, drawY + padTop, pw - padX * 2, ph - padTop - padBot);

      // Month label at top of patch
      ctx.fillStyle = m.isDec ? '#b84e44' : '#4e3e30';
      ctx.font = m.isDec ? 'bold 26px Georgia, serif' : 'bold 22px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(m.isDec ? 'Dec. 12  ★' : m.name, drawX + pw / 2, drawY + 26);

      // Weekday row
      const wk = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
      const innerL = drawX + padX + 14;
      const innerW = pw - padX * 2 - 28;
      const cellW = innerW / 6;
      ctx.font = 'bold 13px Georgia, serif';
      for (let c = 0; c < 7; c++) {
        ctx.fillStyle = c === 0 ? '#c4685e' : '#85715c';
        ctx.fillText(wk[c], innerL + c * cellW, drawY + padTop + 18);
      }

      // Dates grid
      let d = 1;
      let target20 = null;
      const dateTop = drawY + padTop + 44;
      const stepY = m.isDec ? 38 : 34;
      for (let r = 0; r < 6 && d <= m.days; r++) {
        for (let c = 0; c < 7 && d <= m.days; c++) {
          if (r === 0 && c < m.start) continue;
          const dx = innerL + c * cellW;
          const dy = dateTop + r * stepY;
          if (m.isDec && d === 20) {
            target20 = [dx, dy];
            ctx.fillStyle = '#c83e36';
            ctx.font = 'bold 22px Georgia, serif';
            ctx.fillText('20', dx, dy);
          } else {
            ctx.fillStyle = c === 0 ? '#bf6c62' : '#4f4033';
            ctx.font = m.isDec ? 'bold 17px Georgia, serif' : '16px Georgia, serif';
            ctx.fillText(String(d), dx, dy);
          }
          d++;
        }
      }

      // Highlight Dec 20 with a crisp hand-drawn red circle & clear "birthday" label!
      if (m.isDec && target20) {
        const [bx, by] = target20;
        ctx.save();
        ctx.strokeStyle = '#d44840';
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.ellipse(bx, by, 21, 17, -0.15, 0.1, Math.PI * 2.12);
        ctx.stroke();

        // Crisp pill tag & hand-lettered "birthday ♡" right beside/below the circled 20
        ctx.fillStyle = 'rgba(255, 245, 232, 0.96)';
        ctx.fillRect(drawX + padX + 8, drawY + ph - padBot - 40, pw - padX * 2 - 16, 34);
        ctx.strokeStyle = '#d86b60';
        ctx.lineWidth = 2.0;
        ctx.strokeRect(drawX + padX + 8, drawY + ph - padBot - 40, pw - padX * 2 - 16, 34);

        ctx.fillStyle = '#c83e36';
        ctx.font = 'bold italic 22px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('12.20 birthday ♡', drawX + pw / 2, drawY + ph - padBot - 22);
        ctx.restore();
      }
    });
  }, [1, 1], true);
}

function roundedShape(w, h, r) {
  const s = new T.Shape();
  const rr = Math.min(r, w / 2 - 0.001, h / 2 - 0.001);
  s.moveTo(-w / 2 + rr, -h / 2);
  s.lineTo(w / 2 - rr, -h / 2);
  s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + rr);
  s.lineTo(w / 2, h / 2 - rr);
  s.quadraticCurveTo(w / 2, h / 2, w / 2 - rr, h / 2);
  s.lineTo(-w / 2 + rr, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - rr);
  s.lineTo(-w / 2, -h / 2 + rr);
  s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + rr, -h / 2);
  return s;
}

function roundedBox(w, h, d, r = 0.008, bevel = 0.003) {
  const depth = Math.max(0.002, d - bevel * 2);
  const g = new T.ExtrudeGeometry(roundedShape(w - bevel * 2, h - bevel * 2, Math.max(0.002, r - bevel * 0.4)), {
    depth, bevelEnabled: bevel > 0.0005, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 5,
  });
  g.translate(0, 0, -depth / 2);
  return g;
}

// Sculpted fluted/ribbed Korean pillar candle geometry
function createRibbedCandleGeo(radius = 0.025, height = 0.088, flutes = 18) {
  const g = new T.CylinderGeometry(radius, radius * 1.02, height, flutes * 4, 4);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const r = Math.hypot(x, z);
    if (r > 0.005) {
      const a = Math.atan2(z, x);
      const nr = r + 0.0018 * Math.cos(a * flutes);
      p.setXYZ(i, Math.cos(a) * nr, y, Math.sin(a) * nr);
    }
  }
  g.computeVertexNormals();
  return g;
}

function addMesh(parent, geo, mat, pos = [0, 0, 0], rot = [0, 0, 0]) {
  const m = new T.Mesh(geo, mat);
  m.position.set(pos[0], pos[1], pos[2]);
  m.rotation.set(rot[0], rot[1], rot[2]);
  parent.add(m);
  return m;
}

function batchStatic(root, prefix) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert();
  const buckets = new Map();
  const removeList = [];
  root.traverse(o => {
    if (!o.isMesh || o.userData.keepSeparate) return;
    const rel = inv.clone().multiply(o.matrixWorld);
    let g = o.geometry.clone().applyMatrix4(rel);
    if (g.index) { const flat = g.toNonIndexed(); g.dispose(); g = flat; }
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.uv) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (!buckets.has(o.material)) buckets.set(o.material, []);
    buckets.get(o.material).push(g);
    removeList.push(o);
  });
  for (const m of removeList) { m.parent?.remove(m); m.geometry.dispose(); }
  for (const c of [...root.children]) { if (c.isGroup && c.children.length === 0) root.remove(c); }
  let idx = 0;
  for (const [material, geos] of buckets) {
    const merged = new T.BufferGeometry();
    for (const attr of ['position', 'normal', 'uv']) {
      const len = geos.reduce((s, g) => s + g.attributes[attr].array.length, 0);
      const vals = new Float32Array(len);
      let off = 0;
      for (const g of geos) { vals.set(g.attributes[attr].array, off); off += g.attributes[attr].array.length; }
      merged.setAttribute(attr, new T.BufferAttribute(vals, attr === 'uv' ? 2 : 3));
    }
    for (const g of geos) g.dispose();
    merged.computeBoundingSphere();
    const m = new T.Mesh(merged, material);
    m.name = `${prefix}-batch-${idx++}`;
    root.add(m);
  }
  return root;
}

// ---------------------------------------------------------------------------
// Larger Refined Korean Oak Floating Wall Shelf (ZERO trailing vines)
// + Handmade Patchwork Fabric Birthday Calendar Tapestry (12.20 circled + birthday)
// ---------------------------------------------------------------------------
export function createDeskWallDecor() {
  const root = new T.Group();
  root.name = 'desk-wall-korean-decor-3d';

  const oakMat = new T.MeshStandardMaterial({ map: lightOakTex(), color: 0xfff8ee, roughness: 0.83, metalness: 0.01 });
  const oakDarkMat = new T.MeshStandardMaterial({ map: lightOakTex(), color: 0xedd9be, roughness: 0.85, metalness: 0.01 });
  const woodBranchMat = new T.MeshStandardMaterial({ color: 0xb58f65, roughness: 0.86, metalness: 0.01 });
  const brassMat = new T.MeshStandardMaterial({ color: 0xb1955e, roughness: 0.44, metalness: 0.62 });
  const ceramicCream = new T.MeshStandardMaterial({ map: speckledCeramicTex('#ede5d6'), color: 0xffffff, roughness: 0.84, metalness: 0.01 });
  const ceramicGlaze = new T.MeshStandardMaterial({ color: 0xf8f2e6, roughness: 0.78, metalness: 0.02 });
  const candleWaxMat = new T.MeshStandardMaterial({ color: 0xf7ecd6, roughness: 0.86, metalness: 0.0 });
  const pageMat = new T.MeshStandardMaterial({ color: 0xf5efe2, roughness: 0.90, metalness: 0.0 });
  const darkDetailMat = new T.MeshStandardMaterial({ color: 0x4b3f36, roughness: 0.82, metalness: 0.02 });
  const knobBlueMat = new T.MeshStandardMaterial({ color: 0x5c738f, roughness: 0.72, metalness: 0.04 });
  const cordBrownMat = new T.MeshStandardMaterial({ color: 0x7a5c46, roughness: 0.90, metalness: 0.0 });
  const driedStemMat = new T.MeshStandardMaterial({ color: 0x9c8b6d, roughness: 0.88, metalness: 0.0 });
  const bunnyTailMat = new T.MeshStandardMaterial({ color: 0xf3ead8, roughness: 0.94, metalness: 0.0 });
  const tulipPinkMat = new T.MeshStandardMaterial({ color: 0xe6a8a2, roughness: 0.84, metalness: 0.0 });

  // =========================================================================
  // PART A: Larger Light Warm-Oak Floating Shelf (1.10m wide x 0.20m deep)
  // =========================================================================
  const shelfX = -0.18;
  const shelfW = 1.10;
  const shelfH = 0.030;
  const shelfD = 0.20;
  const topY = shelfH / 2;

  addMesh(root, roundedBox(shelfW, shelfH, shelfD, 0.014, 0.005), oakMat, [shelfX, 0, shelfD / 2]);

  // Sculpted antique brass L-brackets with curved filigree arch brace
  for (const side of [-1, 1]) {
    const bx = shelfX + side * (shelfW / 2 - 0.15);
    addMesh(root, roundedBox(0.016, 0.135, 0.008, 0.003, 0.001), brassMat, [bx, -0.078, 0.004]);
    addMesh(root, roundedBox(0.016, 0.008, shelfD - 0.036, 0.003, 0.001), brassMat, [bx, -0.018, (shelfD - 0.036) / 2 + 0.004]);
    const brace = new T.CatmullRomCurve3([
      new T.Vector3(bx, -0.128, 0.006),
      new T.Vector3(bx, -0.060, 0.052),
      new T.Vector3(bx, -0.019, shelfD - 0.042),
    ]);
    addMesh(root, new T.TubeGeometry(brace, 14, 0.0035, 6, false), brassMat);
    addMesh(root, new T.SphereGeometry(0.0045, 8, 6), brassMat, [bx, -0.120, 0.009]);
  }

  // 1. Far-Left: Curated Literary Book Row (5 upright/leaning + curved oak bookend)
  const bookColors = [0xf2eadb, 0x9eb294, 0xd69987, 0xa8bcc8, 0xd8c3a4, 0xe8d5a8, 0xc9b7a2];
  const bookMats = bookColors.map(hex => new T.MeshStandardMaterial({ color: hex, roughness: 0.88, metalness: 0.0 }));

  // Small wooden arch bookend on left edge
  addMesh(root, roundedBox(0.018, 0.115, 0.105, 0.008, 0.003), oakDarkMat, [shelfX - 0.495, topY + 0.057, 0.095]);
  const uprightBooks = [
    { x: -0.466, h: 0.195, t: 0.026, d: 0.138, tilt: 0.00, m: bookMats[0] },
    { x: -0.438, h: 0.175, t: 0.023, d: 0.130, tilt: 0.00, m: bookMats[1] },
    { x: -0.411, h: 0.205, t: 0.025, d: 0.140, tilt: 0.00, m: bookMats[2] },
    { x: -0.384, h: 0.184, t: 0.022, d: 0.132, tilt: -0.03, m: bookMats[3] },
    { x: -0.334, h: 0.178, t: 0.022, d: 0.128, tilt: 0.23, m: bookMats[4] },
  ];
  for (const b of uprightBooks) {
    const bg = new T.Group();
    bg.position.set(shelfX + b.x, topY + b.h / 2, 0.090);
    bg.rotation.z = b.tilt;
    addMesh(bg, roundedBox(b.t, b.h, b.d, 0.003, 0.001), b.m);
    addMesh(bg, new T.BoxGeometry(b.t - 0.005, b.h - 0.008, b.d - 0.006), pageMat, [0, 0, -0.002]);
    addMesh(bg, new T.BoxGeometry(b.t + 0.0012, 0.006, 0.004), brassMat, [0, b.h * 0.28, b.d / 2]);
    addMesh(bg, new T.BoxGeometry(b.t + 0.0012, 0.004, 0.004), brassMat, [0, -b.h * 0.30, b.d / 2]);
    root.add(bg);
  }

  // 2. Mid-Left: Stacked Art Books + Cute Ceramic Bear + Fluted Pillar Candle
  addMesh(root, roundedBox(0.185, 0.022, 0.134, 0.004, 0.001), bookMats[5], [shelfX - 0.165, topY + 0.011, 0.100], [0, 0.05, 0]);
  addMesh(root, new T.BoxGeometry(0.178, 0.016, 0.128), pageMat, [shelfX - 0.163, topY + 0.011, 0.102], [0, 0.05, 0]);
  addMesh(root, roundedBox(0.164, 0.020, 0.120, 0.004, 0.001), bookMats[6], [shelfX - 0.168, topY + 0.032, 0.098], [0, -0.08, 0]);
  addMesh(root, new T.BoxGeometry(0.157, 0.014, 0.114), pageMat, [shelfX - 0.166, topY + 0.032, 0.100], [0, -0.08, 0]);

  // Cute matte-cream glazed ceramic bear sitting on book stack
  const bear = new T.Group();
  bear.name = 'shelf-ceramic-bear';
  const bearBaseY = topY + 0.042;
  bear.position.set(shelfX - 0.195, bearBaseY, 0.102);
  bear.rotation.y = 0.22;
  const bearPts = [
    [0.001, 0], [0.022, 0], [0.027, 0.014], [0.025, 0.036], [0.018, 0.050], [0.001, 0.054],
  ].map(([r, y]) => new T.Vector2(r, y));
  addMesh(bear, new T.LatheGeometry(bearPts, 16), ceramicGlaze);
  addMesh(bear, new T.SphereGeometry(0.021, 14, 12), ceramicGlaze, [0, 0.064, 0.002]);
  addMesh(bear, new T.SphereGeometry(0.0075, 10, 8), ceramicGlaze, [-0.015, 0.081, 0.001]);
  addMesh(bear, new T.SphereGeometry(0.0075, 10, 8), ceramicGlaze, [0.015, 0.081, 0.001]);
  addMesh(bear, new T.SphereGeometry(0.0072, 10, 8), ceramicCream, [0, 0.060, 0.019]);
  addMesh(bear, new T.SphereGeometry(0.0024, 6, 6), darkDetailMat, [-0.007, 0.067, 0.019]);
  addMesh(bear, new T.SphereGeometry(0.0024, 6, 6), darkDetailMat, [0.007, 0.067, 0.019]);
  addMesh(bear, new T.SphereGeometry(0.0022, 6, 6), darkDetailMat, [0, 0.062, 0.025]);
  bear.traverse(o => { if (o.isMesh) o.userData.keepSeparate = true; });
  root.add(bear);

  // Sculpted ribbed pillar candle on ceramic coaster beside bear (clickable light / blow out!)
  const cX = shelfX - 0.125, cZ = 0.105;
  const candleG = new T.Group();
  candleG.name = 'shelf-scented-candle';
  candleG.position.set(cX, topY + 0.042, cZ);
  addMesh(candleG, new T.CylinderGeometry(0.032, 0.030, 0.007, 18), ceramicCream, [0, 0.004, 0]);
  const candleBodyMat = candleWaxMat.clone();
  addMesh(candleG, createRibbedCandleGeo(0.022, 0.072, 16), candleBodyMat, [0, 0.043, 0]);
  addMesh(candleG, new T.CylinderGeometry(0.0014, 0.0014, 0.010, 6), darkDetailMat, [0, 0.082, 0]);

  // Sculpted flickering 3D candle flame + soft halo (starts unlit, click to light!)
  const flamePts = [
    [0.0005, 0], [0.0052, 0.005], [0.0048, 0.013], [0.0022, 0.022], [0.0002, 0.027],
  ].map(([r, y]) => new T.Vector2(r, y));
  const flameMat = new T.MeshBasicMaterial({ color: 0xffe494 });
  const candleFlame = new T.Mesh(new T.LatheGeometry(flamePts, 10), flameMat);
  candleFlame.position.set(0, 0.086, 0);
  candleFlame.visible = false;
  candleG.add(candleFlame);

  const flameGlowGeo = new T.BufferGeometry();
  flameGlowGeo.setAttribute('position', new T.Float32BufferAttribute([0, 0.098, 0], 3));
  const flameGlowMat = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(72.0 / -mv.z, 16.0, 96.0);
      }
    `,
    fragmentShader: `
      void main(){
        float r = length(gl_PointCoord - 0.5) * 2.0;
        float g = exp(-r * r * 4.2) * 0.55;
        gl_FragColor = vec4(1.0, 0.80, 0.42, g);
        #include <colorspace_fragment>
      }
    `,
  });
  const flameGlow = new T.Points(flameGlowGeo, flameGlowMat);
  flameGlow.visible = false;
  flameGlow.raycast = () => {};
  candleG.add(flameGlow);

  // Subtle blow-out smoke puffs
  const smokePuffs = [];
  const smokeGeo = new T.SphereGeometry(0.008, 8, 6);
  for (let i = 0; i < 3; i++) {
    const sm = new T.Mesh(smokeGeo, new T.MeshBasicMaterial({ color: 0xe6e0d8, transparent: true, opacity: 0, depthWrite: false }));
    sm.visible = false;
    sm.raycast = () => {};
    candleG.add(sm);
    smokePuffs.push({ mesh: sm, life: 0, delay: i * 0.14 });
  }
  candleG.traverse(o => { if (o.isMesh) o.userData.keepSeparate = true; });
  root.add(candleG);

  // 3. Center-Right: Layered Pair of Leaning Korean Art Frames
  const frW = 0.175, frH = 0.215, frB = 0.013, frD = 0.015;
  const bigFrame = new T.Group();
  bigFrame.position.set(shelfX + 0.075, topY + frH / 2 - 0.002, 0.048);
  bigFrame.rotation.set(-0.13, -0.05, 0);
  addMesh(bigFrame, new T.BoxGeometry(frW, frB, frD), oakDarkMat, [0, frH / 2 - frB / 2, 0]);
  addMesh(bigFrame, new T.BoxGeometry(frW, frB, frD), oakDarkMat, [0, -frH / 2 + frB / 2, 0]);
  addMesh(bigFrame, new T.BoxGeometry(frB, frH - frB * 2, frD), oakDarkMat, [-frW / 2 + frB / 2, 0, 0]);
  addMesh(bigFrame, new T.BoxGeometry(frB, frH - frB * 2, frD), oakDarkMat, [frW / 2 - frB / 2, 0, 0]);
  const artMat1 = new T.MeshStandardMaterial({ map: botanicalArtTex(), color: 0xffffff, roughness: 0.88, metalness: 0.0 });
  addMesh(bigFrame, new T.PlaneGeometry(frW - frB * 1.6, frH - frB * 1.6), artMat1, [0, 0, 0.002]);
  root.add(bigFrame);

  // Smaller postcard frame overlapping in front-right
  const smW = 0.115, smH = 0.145;
  const smFrame = new T.Group();
  smFrame.position.set(shelfX + 0.175, topY + smH / 2 - 0.002, 0.078);
  smFrame.rotation.set(-0.15, 0.09, 0);
  addMesh(smFrame, roundedBox(smW, smH, 0.008, 0.003, 0.001), ceramicGlaze);
  const artMat2 = new T.MeshStandardMaterial({ map: miniPostcardTex(), color: 0xffffff, roughness: 0.88, metalness: 0.0 });
  addMesh(smFrame, new T.PlaneGeometry(smW - 0.008, smH - 0.008), artMat2, [0, 0, 0.0046]);
  root.add(smFrame);

  // 4. Far-Right: Vintage Cream Twin-Bell Alarm Clock + Upright Ceramic Bud Vase (NO trailing vines!)
  const clkX = shelfX + 0.345, clkZ = 0.105;
  const clockG = new T.Group();
  clockG.position.set(clkX, topY, clkZ);
  clockG.rotation.y = -0.18;
  // Twin brass feet
  addMesh(clockG, new T.SphereGeometry(0.007, 10, 8), brassMat, [-0.022, 0.007, 0.005]);
  addMesh(clockG, new T.SphereGeometry(0.007, 10, 8), brassMat, [0.022, 0.007, 0.005]);
  // Rounded cream enamel clock body
  const bodyCyl = new T.CylinderGeometry(0.044, 0.044, 0.032, 24);
  bodyCyl.rotateX(Math.PI / 2);
  addMesh(clockG, bodyCyl, ceramicGlaze, [0, 0.052, 0]);
  addMesh(clockG, new T.TorusGeometry(0.044, 0.0038, 8, 24), brassMat, [0, 0.052, 0.016]);
  const dialMat = new T.MeshStandardMaterial({ map: clockFaceTex(), color: 0xffffff, roughness: 0.76, metalness: 0.0 });
  addMesh(clockG, new T.CircleGeometry(0.041, 24), dialMat, [0, 0.052, 0.0175]);
  // Twin curved brass bells + top carry loop
  for (const side of [-1, 1]) {
    addMesh(clockG, new T.SphereGeometry(0.017, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), brassMat, [side * 0.031, 0.092, 0], [0, 0, -side * 0.52]);
    addMesh(clockG, new T.CylinderGeometry(0.0022, 0.0022, 0.014, 6), brassMat, [side * 0.025, 0.086, 0], [0, 0, -side * 0.52]);
  }
  addMesh(clockG, new T.TorusGeometry(0.016, 0.0022, 6, 16, Math.PI), brassMat, [0, 0.095, 0]);
  clockG.name = 'shelf-alarm-clock';
  clockG.traverse(o => { if (o.isMesh) o.userData.keepSeparate = true; });
  root.add(clockG);

  // Compact upright handmade speckled ceramic bud vase with 3 neat bunny-tail / tulip stems
  const vX = shelfX + 0.465, vZ = 0.095;
  const vasePts = [
    [0.001, 0], [0.024, 0], [0.036, 0.026], [0.034, 0.058],
    [0.018, 0.082], [0.021, 0.094], [0.017, 0.094], [0.014, 0.080], [0.001, 0.078],
  ].map(([r, y]) => new T.Vector2(r, y));
  addMesh(root, new T.LatheGeometry(vasePts, 20), ceramicCream, [vX, topY, vZ]);

  const stemSpecs = [
    { top: [-0.018, 0.195, 0.004], kind: 'bunny' },
    { top: [0.006, 0.215, -0.006], kind: 'tulip' },
    { top: [0.024, 0.185, 0.008], kind: 'bunny' },
  ];
  for (const sp of stemSpecs) {
    const sc = new T.CatmullRomCurve3([
      new T.Vector3(vX, topY + 0.082, vZ),
      new T.Vector3(vX + sp.top[0] * 0.45, topY + 0.145, vZ + sp.top[2] * 0.45),
      new T.Vector3(vX + sp.top[0], topY + sp.top[1], vZ + sp.top[2]),
    ]);
    addMesh(root, new T.TubeGeometry(sc, 10, 0.0019, 6, false), driedStemMat);
    if (sp.kind === 'bunny') {
      // Soft fuzzy bunny-tail grass plume (LatheGeometry oval plume)
      const plPts = [[0.001, 0], [0.008, 0.006], [0.010, 0.018], [0.007, 0.030], [0.001, 0.036]].map(([r, y]) => new T.Vector2(r, y));
      addMesh(root, new T.LatheGeometry(plPts, 10), bunnyTailMat, [vX + sp.top[0], topY + sp.top[1] - 0.004, vZ + sp.top[2]], [0.08, 0, -sp.top[0] * 4]);
    } else {
      // Delicate upright pastel tulip bud
      const tulPts = [[0.001, 0], [0.010, 0.005], [0.013, 0.018], [0.010, 0.032], [0.004, 0.036], [0.001, 0.030]].map(([r, y]) => new T.Vector2(r, y));
      addMesh(root, new T.LatheGeometry(tulPts, 12), tulipPinkMat, [vX + sp.top[0], topY + sp.top[1] - 0.004, vZ + sp.top[2]]);
    }
  }

  // =========================================================================
  // PART B: Handmade Patchwork Fabric Birthday Calendar Tapestry (12.20!)
  // =========================================================================
  const calX = 0.72, calY = -0.30;
  const calW = 0.46, calH = 0.58;
  const calG = new T.Group();
  calG.position.set(calX, calY, 0.010);

  // Subtle soft wall drop shadow behind the hanging cloth
  const shadowMat = new T.MeshBasicMaterial({ color: 0x2c221d, transparent: true, opacity: 0.14, depthWrite: false });
  addMesh(calG, new T.PlaneGeometry(calW + 0.018, calH + 0.018), shadowMat, [0.006, -0.008, -0.005]);

  // Sculpted gently rippling raw-cotton tapestry cloth
  const clothGeo = new T.PlaneGeometry(calW, calH, 16, 20);
  const cp = clothGeo.attributes.position;
  for (let i = 0; i < cp.count; i++) {
    const x = cp.getX(i), y = cp.getY(i);
    const drop = (calH / 2 - y) / calH; // 0 at top rod, 1 at bottom hem
    const wave = Math.sin(x * 16.5 + 0.6) * 0.0055 * Math.pow(drop, 0.85) + Math.sin(drop * Math.PI) * 0.004;
    cp.setZ(i, wave);
  }
  clothGeo.computeVertexNormals();
  const calMat = new T.MeshStandardMaterial({
    map: patchworkCalendarTex(),
    color: 0xffffff,
    roughness: 0.92,
    metalness: 0.0,
    side: T.DoubleSide,
  });
  addMesh(calG, clothGeo, calMat, [0, 0, 0.006]);

  // Natural wooden branch/dowel hanging rod + twisted brown cotton cord + slate-blue ceramic knob!
  const rodY = calH / 2 + 0.004;
  const rodGeo = new T.CylinderGeometry(0.0075, 0.0082, calW + 0.068, 12);
  rodGeo.rotateZ(Math.PI / 2);
  addMesh(calG, rodGeo, woodBranchMat, [0, rodY, 0.008]);

  const knobY = rodY + 0.095;
  const cordCurve = new T.CatmullRomCurve3([
    new T.Vector3(-calW * 0.44, rodY + 0.004, 0.008),
    new T.Vector3(-calW * 0.22, rodY + 0.052, 0.006),
    new T.Vector3(0, knobY, 0.006),
    new T.Vector3(calW * 0.22, rodY + 0.052, 0.006),
    new T.Vector3(calW * 0.44, rodY + 0.004, 0.008),
  ]);
  addMesh(calG, new T.TubeGeometry(cordCurve, 22, 0.0024, 6, false), cordBrownMat);
  // Cute round slate-blue ceramic wall knob (inspired by ref 2!)
  addMesh(calG, new T.SphereGeometry(0.011, 14, 10), knobBlueMat, [0, knobY, 0.010]);

  // 4 tactile miniature 3D wooden buttons sewn onto the patchwork tapestry (inspired by ref 5!)
  const btnGeo = new T.CylinderGeometry(0.0085, 0.0085, 0.0032, 12);
  btnGeo.rotateX(Math.PI / 2);
  for (const [bx, by] of [[-0.08, 0.16], [0.06, 0.02], [-0.14, -0.08], [0.10, -0.11]]) {
    addMesh(calG, btnGeo.clone(), woodBranchMat, [bx, by, 0.012]);
  }
  btnGeo.dispose();

  // Adorable row of 7 mini patchwork cloth tabs hanging along the bottom hem (inspired by ref 5!)
  const tabColors = [0xe8b2aa, 0x9eb294, 0xf0cc74, 0xa8bcc8, 0xf2e4ce, 0xe8b8c0, 0xc26e68];
  for (let i = 0; i < 7; i++) {
    const tx = -calW * 0.40 + i * (calW * 0.80 / 6);
    const tabMat = new T.MeshStandardMaterial({ color: tabColors[i], roughness: 0.92, metalness: 0.0 });
    addMesh(calG, new T.BoxGeometry(0.044, 0.036, 0.0022), tabMat, [tx, -calH / 2 - 0.012, 0.008], [0, 0, (i % 2 === 0 ? 1 : -1) * 0.04]);
  }

  calG.name = 'wall-birthday-calendar';
  calG.traverse(o => { if (o.isMesh) o.userData.keepSeparate = true; });
  root.add(calG);

  const batched = batchStatic(root, 'desk-wall-decor');

  // Interactive animation state for shelf trinkets & patchwork calendar
  let bearBounce = 0, bearVel = 0, bearTilt = 0, bearTiltVel = 0;
  let candleLit = false, smokeTimer = 0;
  let clockRingTimer = 0;
  let calSway = 0, calSwayVel = 0;

  batched.userData.interactive = {
    bear,
    candle: candleG,
    clock: clockG,
    calendar: calG,
  };
  batched.userData.isCandleLit = () => candleLit;
  batched.userData.triggerBearTap = () => {
    bearVel = 0.16;
    bearTiltVel = (Math.random() > 0.5 ? 1 : -1) * 3.4;
  };
  batched.userData.toggleCandle = () => {
    candleLit = !candleLit;
    candleFlame.visible = candleLit;
    flameGlow.visible = candleLit;
    candleBodyMat.emissive.setHex(candleLit ? 0xffc672 : 0x000000);
    candleBodyMat.emissiveIntensity = candleLit ? 0.24 : 0.0;
    if (!candleLit) {
      smokeTimer = 1.4;
      smokePuffs.forEach(p => { p.life = 0; p.mesh.visible = false; });
    }
    return candleLit;
  };
  batched.userData.triggerClockRing = () => {
    clockRingTimer = 0.85;
  };
  batched.userData.triggerCalendarSway = () => {
    calSwayVel += (Math.random() > 0.5 ? 1 : -1) * 0.42;
  };
  batched.userData.update = (dt, time) => {
    const t = time * 0.001;

    // 1. Ceramic bear joyful hop & head-tilt
    if (Math.abs(bearBounce) > 0.0002 || Math.abs(bearVel) > 0.001) {
      bearVel -= 1.65 * dt;
      bearBounce += bearVel * dt;
      if (bearBounce < 0) {
        bearBounce = 0;
        bearVel = Math.abs(bearVel) > 0.04 ? -bearVel * 0.35 : 0;
      }
      bear.position.y = bearBaseY + bearBounce;
    }
    bearTiltVel += (-bearTilt * 68 - bearTiltVel * 7.5) * dt;
    bearTilt += bearTiltVel * dt;
    bear.rotation.z = bearTilt;

    // 2. Scented candle flame flicker & blow-out smoke wisps
    if (candleLit) {
      const flick = 1 + Math.sin(t * 17.3) * 0.08 + Math.cos(t * 29.1) * 0.05;
      candleFlame.scale.set(0.96 + Math.sin(t * 13.7) * 0.06, flick, 0.96 + Math.cos(t * 15.1) * 0.06);
      candleFlame.rotation.z = Math.sin(t * 9.2) * 0.07;
    }
    if (smokeTimer > 0) {
      smokeTimer = Math.max(0, smokeTimer - dt);
      const elapsed = 1.4 - smokeTimer;
      for (const p of smokePuffs) {
        const age = elapsed - p.delay;
        if (age > 0 && age < 1.1) {
          const u = age / 1.1;
          p.mesh.visible = true;
          p.mesh.position.set(Math.sin(age * 5.2 + p.delay * 9) * 0.012, 0.090 + u * 0.085, 0);
          p.mesh.scale.setScalar(0.6 + u * 1.4);
          p.mesh.material.opacity = Math.sin(u * Math.PI) * 0.32;
        } else {
          p.mesh.visible = false;
        }
      }
    }

    // 3. Vintage twin-bell alarm clock rattle
    if (clockRingTimer > 0) {
      clockRingTimer = Math.max(0, clockRingTimer - dt);
      const env = Math.min(1, clockRingTimer * 3.0);
      clockG.rotation.z = Math.sin(t * 68.0) * 0.11 * env;
      clockG.position.y = topY + Math.abs(Math.sin(t * 34.0)) * 0.005 * env;
    } else if (clockG.rotation.z !== 0) {
      clockG.rotation.z = 0;
      clockG.position.y = topY;
    }

    // 4. Handmade patchwork calendar gentle breeze sway
    calSwayVel += (-calSway * 24 - calSwayVel * 4.2) * dt;
    calSway += calSwayVel * dt;
    calG.rotation.x = calSway * 0.45;
    calG.rotation.z = calSway * 0.18;
  };

  return batched;
}
