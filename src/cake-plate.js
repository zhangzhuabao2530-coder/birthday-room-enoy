import * as T from 'three';

const SPONGE_COLORS = {
  vanilla: { light: 0xf6e6c0, perfect: 0xe7be7c, toasty: 0xb57b47 },
  strawberry: { light: 0xf7d0d9, perfect: 0xe7a4b3, toasty: 0xb36b75 },
  matcha: { light: 0xcfe0b8, perfect: 0x9fb87e, toasty: 0x77885a },
  chocolate: { light: 0x946a56, perfect: 0x6c4635, toasty: 0x492d22 },
};

const FROSTING_COLORS = {
  cream: 0xfffaf0,
  peach: 0xfad7d2,
  caramel: 0xe8bf8a,
  lemon: 0xfaecb3,
  matcha: 0xd8ecd0,
};

const DRIP_COLORS = {
  chocolate: 0x503025,
  strawberry: 0xe16a82,
  caramel: 0xcb833e,
};

function drawBevelRect(ctx, x, y, w, h, fill, inset = false) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  ctx.lineWidth = 2;
  ctx.strokeStyle = inset ? '#635042' : '#fffcf5';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.stroke();
  ctx.strokeStyle = inset ? '#fffcf5' : '#635042';
  ctx.beginPath();
  ctx.moveTo(x + w, y);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.stroke();
}

export function applyDesktopIdleScreen(laptopObject) {
  const screen = laptopObject?.getObjectByName('laptop-display');
  if (!screen) return;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');

  // Warm cream Win95/98 grid wallpaper
  ctx.fillStyle = '#e7d6be';
  ctx.fillRect(0, 0, 512, 384);
  ctx.strokeStyle = 'rgba(122, 95, 74, 0.14)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 512; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 344);
    ctx.stroke();
  }
  for (let y = 0; y < 344; y += 24) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Left column desktop shortcut icons
  const icons = [
    { label: '蛋糕工坊', emoji: '🎂', y: 24 },
    { label: '大头贴机', emoji: '📸', y: 122 },
    { label: '胶片相册', emoji: '🎞️', y: 220 },
  ];
  for (const ic of icons) {
    drawBevelRect(ctx, 28, ic.y, 56, 56, '#fbf5ea', false);
    ctx.font = '30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ic.emoji, 56, ic.y + 39);
    ctx.fillStyle = 'rgba(246, 236, 221, 0.88)';
    ctx.fillRect(14, ic.y + 62, 84, 20);
    ctx.fillStyle = '#3c2d25';
    ctx.font = 'bold 12px "Microsoft YaHei", sans-serif';
    ctx.fillText(ic.label, 56, ic.y + 76);
  }

  // Classic Win98 Welcome Dialog Box
  const wx = 132, wy = 56, ww = 350, wh = 228;
  drawBevelRect(ctx, wx, wy, ww, wh, '#efe5d5', false);
  const titleGrad = ctx.createLinearGradient(wx, wy, wx + ww, wy);
  titleGrad.addColorStop(0, '#c27d62');
  titleGrad.addColorStop(1, '#dd9f7e');
  ctx.fillStyle = titleGrad;
  ctx.fillRect(wx + 4, wy + 4, ww - 8, 28);
  ctx.fillStyle = '#fffaf2';
  ctx.font = 'bold 14px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('✿ 生日桌面 98', wx + 12, wy + 23);
  drawBevelRect(ctx, wx + ww - 28, wy + 8, 20, 20, '#e7c8bc', false);
  ctx.fillStyle = '#3c2d25';
  ctx.font = 'bold 14px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('×', wx + ww - 18, wy + 23);

  // Dialog body recessed box
  drawBevelRect(ctx, wx + 12, wy + 42, ww - 24, 114, '#fffaf0', true);
  ctx.fillStyle = '#3c2d25';
  ctx.font = 'bold 17px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('欢迎来到复古生日电脑', wx + ww / 2, wy + 78);
  ctx.fillStyle = '#6e584a';
  ctx.font = '13px "Microsoft YaHei", sans-serif';
  ctx.fillText('烘焙裱花蛋糕 · 胶片相册', wx + ww / 2, wy + 108);
  ctx.fillText('复古大头贴 · 生日祝福信', wx + ww / 2, wy + 132);

  // Retro 3D Bevel CTA Button
  drawBevelRect(ctx, wx + 70, wy + 170, 210, 40, '#e9be83', false);
  ctx.fillStyle = '#36241b';
  ctx.font = 'bold 16px "Microsoft YaHei", sans-serif';
  ctx.fillText('▶ 点击进入桌面', wx + ww / 2, wy + 196);

  // Classic Bottom Taskbar
  drawBevelRect(ctx, 0, 344, 512, 40, '#efe5d5', false);
  drawBevelRect(ctx, 8, 350, 80, 28, '#efe5d5', false);
  ctx.fillStyle = '#3c2d25';
  ctx.font = 'bold 14px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✿ 开始', 48, 369);

  drawBevelRect(ctx, 396, 350, 106, 28, '#e9decb', true);
  ctx.fillStyle = '#3c2d25';
  ctx.font = 'bold 13px "Courier New", monospace';
  ctx.fillText('🔊 12:00', 449, 369);

  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.needsUpdate = true;
  screen.material = new T.MeshBasicMaterial({ map: tex, side: T.FrontSide });
}

function createPlateMesh() {
  const group = new T.Group();
  group.name = 'empty-cake-plate';

  const ceramic = new T.MeshStandardMaterial({
    color: 0xf7efe4,
    roughness: 0.42,
    metalness: 0.03,
  });
  const rimGold = new T.MeshStandardMaterial({
    color: 0xd9b87a,
    roughness: 0.35,
    metalness: 0.55,
  });

  // Sculpted ceramic cake plate profile
  const pts = [
    [0.001, 0.000],
    [0.072, 0.000],
    [0.076, 0.004],
    [0.106, 0.011],
    [0.118, 0.019],
    [0.115, 0.022],
    [0.101, 0.014],
    [0.068, 0.009],
    [0.001, 0.009],
  ].map(([r, y]) => new T.Vector2(r, y));
  const plateGeo = new T.LatheGeometry(pts, 36);
  const plate = new T.Mesh(plateGeo, ceramic);
  plate.name = 'plate-body';
  group.add(plate);

  // Subtle gold inner rim ring
  const rimGeo = new T.TorusGeometry(0.115, 0.0018, 8, 40);
  rimGeo.rotateX(Math.PI / 2);
  const rim = new T.Mesh(rimGeo, rimGold);
  rim.position.y = 0.0205;
  group.add(rim);

  // Delicate scalloped beads around edge
  const beadGeo = new T.SphereGeometry(0.0045, 8, 8);
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const bead = new T.Mesh(beadGeo, ceramic);
    bead.position.set(Math.cos(a) * 0.116, 0.019, Math.sin(a) * 0.116);
    bead.scale.set(1, 0.55, 1);
    group.add(bead);
  }

  return group;
}

function makePaintedCakeTexture(width, height, spongeHex, overlayDataUrl) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const hexStr = '#' + spongeHex.toString(16).padStart(6, '0');
  ctx.fillStyle = hexStr;
  ctx.fillRect(0, 0, width, height);

  // Subtle baked sponge crumb speckles underneath the hand-painted frosting
  ctx.fillStyle = 'rgba(70, 44, 24, 0.12)';
  for (let i = 0; i < 180; i++) {
    const x = (i * 73) % width;
    const y = (i * 41) % height;
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.needsUpdate = true;

  if (overlayDataUrl) {
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 0, 0, width, height);
      tex.needsUpdate = true;
    };
    img.src = overlayDataUrl;
  }
  return tex;
}

function makeBumpTexture(width, height, bumpDataUrl) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#505050';
  ctx.fillRect(0, 0, width, height);

  const tex = new T.CanvasTexture(canvas);
  tex.needsUpdate = true;

  if (bumpDataUrl) {
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 0, 0, width, height);
      tex.needsUpdate = true;
    };
    img.src = bumpDataUrl;
  }
  return tex;
}

function addSingleDecoration3D(group, type, x, z, topY, colorId = 'cream') {
  if (type === 'rosette') {
    const hex = FROSTING_COLORS[colorId] ?? FROSTING_COLORS.cream;
    const mat = new T.MeshStandardMaterial({ color: hex, roughness: 0.48, metalness: 0.02 });
    const base = new T.Mesh(new T.SphereGeometry(0.0082, 10, 8), mat);
    base.position.set(x, topY + 0.0045, z);
    base.scale.set(1.05, 0.65, 1.05);
    group.add(base);
    const tip = new T.Mesh(new T.ConeGeometry(0.0052, 0.0085, 8), mat);
    tip.position.set(x, topY + 0.010, z);
    group.add(tip);
  } else if (type === 'macaron') {
    const shellMat = new T.MeshStandardMaterial({ color: 0xf2a8ba, roughness: 0.42 });
    const fillMat = new T.MeshStandardMaterial({ color: 0xfff8ec, roughness: 0.55 });
    const bot = new T.Mesh(new T.CylinderGeometry(0.0085, 0.008, 0.0032, 12), shellMat);
    bot.position.set(x, topY + 0.0018, z);
    const mid = new T.Mesh(new T.CylinderGeometry(0.0082, 0.0082, 0.0024, 12), fillMat);
    mid.position.set(x, topY + 0.0045, z);
    const top = new T.Mesh(new T.CylinderGeometry(0.0078, 0.0085, 0.0036, 12), shellMat);
    top.position.set(x, topY + 0.0072, z);
    group.add(bot, mid, top);
  } else if (type === 'strawberry') {
    const berryMat = new T.MeshStandardMaterial({ color: 0xd94b54, roughness: 0.45 });
    const leafMat = new T.MeshStandardMaterial({ color: 0x5c8b52, roughness: 0.72 });
    const b = new T.Mesh(new T.ConeGeometry(0.0105, 0.020, 10), berryMat);
    b.position.set(x, topY + 0.010, z);
    b.rotation.z = x * 3.5;
    b.rotation.x = z * 3.5;
    group.add(b);
    const leaf = new T.Mesh(new T.CylinderGeometry(0.008, 0.002, 0.003, 6), leafMat);
    leaf.position.set(x, topY + 0.002, z);
    group.add(leaf);
  } else if (type === 'blueberry') {
    const blueMat = new T.MeshStandardMaterial({ color: 0x4b5c8c, roughness: 0.35 });
    const berry = new T.Mesh(new T.SphereGeometry(0.0072, 10, 10), blueMat);
    berry.position.set(x, topY + 0.006, z);
    group.add(berry);
  } else if (type === 'cherry') {
    const cherryMat = new T.MeshStandardMaterial({ color: 0xb62839, roughness: 0.25 });
    const stemMat = new T.MeshStandardMaterial({ color: 0x5c4738, roughness: 0.8 });
    const cherry = new T.Mesh(new T.SphereGeometry(0.0086, 12, 12), cherryMat);
    cherry.position.set(x, topY + 0.008, z);
    group.add(cherry);
    const stem = new T.Mesh(new T.CylinderGeometry(0.001, 0.001, 0.017, 6), stemMat);
    stem.position.set(x, topY + 0.019, z);
    stem.rotation.z = 0.32;
    group.add(stem);
  } else if (type === 'bow') {
    const bowMat = new T.MeshStandardMaterial({ color: 0xe68fa3, roughness: 0.55 });
    const bow = new T.Group();
    bow.position.set(x, topY + 0.006, z);
    const loopGeo = new T.TorusGeometry(0.0065, 0.0022, 6, 12);
    const l1 = new T.Mesh(loopGeo, bowMat);
    l1.position.x = -0.0055;
    const l2 = new T.Mesh(loopGeo, bowMat);
    l2.position.x = 0.0055;
    bow.add(l1, l2);
    group.add(bow);
  } else {
    const cols = [0xf29cb0, 0xf7d688, 0x98c9b8, 0xb8a8e3];
    for (let i = 0; i < 4; i++) {
      const sp = new T.Mesh(
        new T.CapsuleGeometry(0.0018, 0.005, 3, 6),
        new T.MeshStandardMaterial({ color: cols[i], roughness: 0.5 })
      );
      sp.position.set(x + (i - 1.5) * 0.0045, topY + 0.002, z + ((i % 2) - 0.5) * 0.004);
      sp.rotation.set(Math.PI / 2, i * 0.8, 0.4);
      group.add(sp);
    }
  }
}

function buildCakeGroup(config) {
  const group = new T.Group();
  group.name = 'birthday-cake-3d';

  const spongePalette = SPONGE_COLORS[config.sponge] ?? SPONGE_COLORS.vanilla;
  const bakeLevel = config.bakeLevel ?? 'perfect';
  const spongeHex = spongePalette[bakeLevel] ?? spongePalette.perfect;
  const frostingHex = FROSTING_COLORS[config.frosting] ?? FROSTING_COLORS.cream;

  const hasCustomFrosting = Boolean(config.topFrostingDataUrl || config.sideFrostingDataUrl);
  const ownedTextures = [];

  let sideMat;
  let topMat;
  if (hasCustomFrosting) {
    const sideTex = makePaintedCakeTexture(1024, 384, spongeHex, config.sideFrostingDataUrl);
    sideTex.wrapS = T.RepeatWrapping;
    ownedTextures.push(sideTex);
    const sideMatOpts = { map: sideTex, roughness: 0.52, metalness: 0.02 };
    if (config.sideBumpDataUrl) {
      const sideBump = makeBumpTexture(1024, 384, config.sideBumpDataUrl);
      sideBump.wrapS = T.RepeatWrapping;
      ownedTextures.push(sideBump);
      sideMatOpts.bumpMap = sideBump;
      sideMatOpts.bumpScale = 0.0024;
    }
    sideMat = new T.MeshStandardMaterial(sideMatOpts);

    const topTex = makePaintedCakeTexture(512, 512, spongeHex, config.topFrostingDataUrl);
    ownedTextures.push(topTex);
    const topMatOpts = { map: topTex, roughness: 0.50, metalness: 0.02 };
    if (config.topBumpDataUrl) {
      const topBump = makeBumpTexture(512, 512, config.topBumpDataUrl);
      ownedTextures.push(topBump);
      topMatOpts.bumpMap = topBump;
      topMatOpts.bumpScale = 0.0024;
    }
    topMat = new T.MeshStandardMaterial(topMatOpts);
  } else {
    sideMat = new T.MeshStandardMaterial({ color: spongeHex, roughness: 0.86, metalness: 0.0 });
    topMat = new T.MeshStandardMaterial({ color: frostingHex, roughness: 0.52, metalness: 0.02 });
  }

  const frostingMat = new T.MeshStandardMaterial({ color: frostingHex, roughness: 0.50, metalness: 0.02 });
  const dripStyle = config.dripStyle ?? (config.hasDrip === false ? 'none' : 'cream');
  const dripHex = DRIP_COLORS[dripStyle] ?? frostingHex;
  const dripMat = new T.MeshStandardMaterial({
    color: dripHex,
    roughness: dripStyle === 'cream' ? 0.45 : 0.24,
    metalness: 0.04,
  });

  const baseY = 0.010;
  const cakeR = 0.072;
  const cakeH = 0.064;

  // Main cake body cylinder (side material shows player-painted frosting over baked sponge!)
  const body = new T.Mesh(
    new T.CylinderGeometry(cakeR, cakeR * 1.02, cakeH, 36),
    [sideMat, topMat, sideMat]
  );
  body.position.y = baseY + cakeH / 2;
  group.add(body);

  if (!hasCustomFrosting) {
    // Middle jam/cream filling stripe for legacy presets
    const filling = new T.Mesh(new T.CylinderGeometry(cakeR + 0.0012, cakeR + 0.0012, 0.009, 32), frostingMat);
    filling.position.y = baseY + cakeH * 0.5;
    group.add(filling);

    // Top frosting cap
    const topCap = new T.Mesh(new T.CylinderGeometry(cakeR + 0.0025, cakeR + 0.0025, 0.012, 32), frostingMat);
    topCap.position.y = baseY + cakeH + 0.002;
    group.add(topCap);
  }

  // Cute frosting / chocolate / berry drips around the rim
  if (dripStyle !== 'none' && config.hasDrip !== false) {
    const dripCount = 14;
    for (let i = 0; i < dripCount; i++) {
      const a = (i / dripCount) * Math.PI * 2;
      const dripLen = 0.014 + ((i * 37) % 10) * 0.0024;
      const drip = new T.Mesh(new T.CapsuleGeometry(0.0068, dripLen, 4, 8), dripMat);
      drip.position.set(
        Math.cos(a) * (cakeR + 0.001),
        baseY + cakeH - dripLen * 0.42,
        Math.sin(a) * (cakeR + 0.001)
      );
      group.add(drip);
    }
  }

  // Piped cream border around top rim (supports rosette / shell / pearl)
  const topY = baseY + cakeH + (hasCustomFrosting ? 0.004 : 0.011);
  const pipingStyle = config.pipingStyle ?? (config.hasPipingRim === false ? 'none' : 'rosette');
  if (pipingStyle !== 'none' && config.hasPipingRim !== false) {
    const count = pipingStyle === 'pearl' ? 20 : pipingStyle === 'shell' ? 16 : 12;
    const radius = pipingStyle === 'pearl' ? 0.0056 : 0.0088;
    const puffGeo = new T.SphereGeometry(radius, 10, 10);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const puff = new T.Mesh(puffGeo, frostingMat);
      puff.position.set(Math.cos(a) * (cakeR - 0.009), topY, Math.sin(a) * (cakeR - 0.009));
      if (pipingStyle === 'shell') {
        puff.scale.set(1.2, 0.72, 0.85);
        puff.rotation.y = -a;
      } else {
        puff.scale.set(1.0, 0.85, 1.0);
      }
      group.add(puff);
    }
  }

  // Toppings: prefer player's free-placed decorations if present
  if (Array.isArray(config.placedDecorations) && config.placedDecorations.length > 0) {
    for (const d of config.placedDecorations) {
      const px = (d.nx ?? 0) * (cakeR * 0.78);
      const pz = (d.nz ?? 0) * (cakeR * 0.78);
      addSingleDecoration3D(group, d.type, px, pz, topY, d.color ?? config.frosting);
    }
  } else {
    const topping = config.topping ?? 'strawberry';
    if (topping === 'strawberry') {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.25;
        addSingleDecoration3D(group, 'strawberry', Math.cos(a) * 0.045, Math.sin(a) * 0.045, topY);
      }
    } else if (topping === 'blueberry') {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        addSingleDecoration3D(group, 'blueberry', Math.cos(a) * 0.046, Math.sin(a) * 0.046, topY);
      }
    } else if (topping === 'cherry') {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        addSingleDecoration3D(group, 'cherry', Math.cos(a) * 0.045, Math.sin(a) * 0.045, topY);
      }
    } else {
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        addSingleDecoration3D(group, 'bow', Math.cos(a) * 0.046, Math.sin(a) * 0.046, topY);
      }
      addSingleDecoration3D(group, 'sprinkles', 0, 0.02, topY);
    }
  }

  // Candles + animated flames + smoke puffs
  const flames = [];
  const smokes = [];
  const candleStyle = config.candle ?? 'triple';
  const candleSpecs =
    candleStyle === 'single'
      ? [{ x: 0, z: 0, h: 0.056, r: 0.0058, color: 0xf6a9b6 }]
      : candleStyle === 'heart'
        ? [{ x: 0, z: 0, h: 0.052, r: 0.0052, color: 0xef7d8f }]
        : [
            { x: -0.018, z: 0.006, h: 0.048, r: 0.0038, color: 0xf7b2be },
            { x: 0, z: -0.014, h: 0.056, r: 0.0038, color: 0xfbe2a2 },
            { x: 0.018, z: 0.008, h: 0.046, r: 0.0038, color: 0xaed4c8 },
          ];

  const flameOuterMat = new T.MeshBasicMaterial({ color: 0xffa63d });
  const flameInnerMat = new T.MeshBasicMaterial({ color: 0xfff5c2 });
  const wickMat = new T.MeshBasicMaterial({ color: 0x2b221e });

  for (const spec of candleSpecs) {
    const cMat = new T.MeshStandardMaterial({ color: spec.color, roughness: 0.55 });
    const stick = new T.Mesh(new T.CylinderGeometry(spec.r, spec.r * 1.05, spec.h, 12), cMat);
    stick.position.set(spec.x, topY + spec.h / 2, spec.z);
    group.add(stick);

    const wick = new T.Mesh(new T.CylinderGeometry(0.0008, 0.0008, 0.007, 6), wickMat);
    wick.position.set(spec.x, topY + spec.h + 0.003, spec.z);
    group.add(wick);

    const flameGroup = new T.Group();
    flameGroup.position.set(spec.x, topY + spec.h + 0.013, spec.z);
    const outer = new T.Mesh(new T.ConeGeometry(0.0052, 0.018, 10), flameOuterMat);
    const inner = new T.Mesh(new T.ConeGeometry(0.0028, 0.010, 8), flameInnerMat);
    inner.position.y = -0.002;
    flameGroup.add(outer, inner);
    group.add(flameGroup);
    flames.push({ group: flameGroup, phase: Math.random() * Math.PI * 2 });

    // Smoke puffs (hidden until blown out)
    for (let s = 0; s < 3; s++) {
      const smokeMat = new T.MeshBasicMaterial({
        color: 0xe6dfd6,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const puff = new T.Mesh(new T.SphereGeometry(0.0055, 8, 8), smokeMat);
      puff.position.set(spec.x, topY + spec.h + 0.012, spec.z);
      group.add(puff);
      smokes.push({
        mesh: puff,
        baseX: spec.x,
        baseY: topY + spec.h + 0.012,
        baseZ: spec.z,
        delay: s * 0.22,
        driftX: (Math.random() - 0.5) * 0.025,
      });
    }
  }

  // Warm intimate candle glow
  const candleLight = new T.PointLight(0xffb866, 0.85, 1.35, 1.8);
  candleLight.position.set(0, topY + 0.09, 0.02);
  group.add(candleLight);

  group.userData = { flames, smokes, candleLight, ownedTextures };
  return group;
}

export function createCakePlateController({ furniture, rig, onPromptCake, onCandlesBlown }) {
  const plateRoot = new T.Group();
  plateRoot.name = 'desk-cake-plate-root';
  const plateMesh = createPlateMesh();
  plateRoot.add(plateMesh);

  let cakeGroup = null;
  let cakeConfig = null;
  let candlesLit = false;
  let blownElapsed = -1;
  let blowIntensity = 0; // 0..1 visual flicker while blowing
  let micStream = null;
  let audioCtx = null;
  let micRaf = 0;

  // UI elements
  const controls = document.querySelector('#cake-controls');
  const statusEl = document.querySelector('#cake-status');
  const blowBtn = document.querySelector('#cake-blow-btn');
  const micBtn = document.querySelector('#cake-mic-btn');
  const lightsBtn = document.querySelector('#cake-after-lights');
  const closeBtn = document.querySelector('#cake-close-btn');

  function showControls(visible) {
    if (!controls) return;
    controls.hidden = !visible;
  }

  function stopMic() {
    if (micRaf) {
      cancelAnimationFrame(micRaf);
      micRaf = 0;
    }
    if (micStream) {
      micStream.getTracks().forEach(t => t.stop());
      micStream = null;
    }
    if (audioCtx) {
      audioCtx.close().catch(() => {});
      audioCtx = null;
    }
    if (micBtn) {
      micBtn.setAttribute('aria-pressed', 'false');
      micBtn.textContent = '🎤 对着麦克风吹气';
    }
    blowIntensity = 0;
  }

  function blowOutCandles() {
    if (!candlesLit) return;
    candlesLit = false;
    blownElapsed = 0;
    blowIntensity = 0;
    stopMic();

    if (cakeGroup?.userData?.flames) {
      for (const f of cakeGroup.userData.flames) f.group.visible = false;
    }
    if (statusEl) {
      const wish = cakeConfig?.message ? `“${cakeConfig.message}”` : '生日快乐';
      statusEl.textContent = `✨ 蜡烛吹灭啦！${wish} —— 可以开灯继续探索小屋`;
    }
    if (blowBtn) blowBtn.hidden = true;
    if (micBtn) micBtn.hidden = true;
    if (lightsBtn) lightsBtn.hidden = false;

    onCandlesBlown?.(cakeConfig);
  }

  async function toggleMic() {
    if (!candlesLit) return;
    if (micStream) {
      stopMic();
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      if (statusEl) statusEl.textContent = '当前设备暂不支持麦克风，请点击或长按“吹灭蜡烛”按钮 🕯️';
      return;
    }
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContextCtor();
      const source = audioCtx.createMediaStreamSource(micStream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      if (micBtn) {
        micBtn.setAttribute('aria-pressed', 'true');
        micBtn.textContent = '🎤 正在聆听吹气…';
      }
      if (statusEl) statusEl.textContent = '对着麦克风轻轻吹气吧 🌬️';

      let sustained = 0;
      const listen = () => {
        if (!candlesLit || !micStream) return;
        analyser.getByteFrequencyData(data);
        // Low-mid bins capture breath wind energy well
        let sum = 0;
        for (let i = 1; i < 24; i++) sum += data[i];
        const avg = sum / 23;
        if (avg > 48) {
          blowIntensity = Math.min(1, (avg - 40) / 80);
          sustained += 1;
          if (sustained > 18) {
            blowOutCandles();
            return;
          }
        } else {
          blowIntensity = Math.max(0, blowIntensity - 0.08);
          sustained = Math.max(0, sustained - 1);
        }
        micRaf = requestAnimationFrame(listen);
      };
      micRaf = requestAnimationFrame(listen);
    } catch {
      stopMic();
      if (statusEl) statusEl.textContent = '麦克风权限未开启，请点击或长按“吹灭蜡烛”按钮 🕯️';
    }
  }

  // Hold or click blow button
  let holdTimer = 0;
  if (blowBtn) {
    const startHold = () => {
      if (!candlesLit) return;
      blowIntensity = 0.85;
      clearTimeout(holdTimer);
      holdTimer = setTimeout(() => blowOutCandles(), 320);
    };
    const cancelHold = () => {
      clearTimeout(holdTimer);
      if (candlesLit) blowIntensity = 0;
    };
    blowBtn.addEventListener('pointerdown', startHold);
    blowBtn.addEventListener('pointerup', () => {
      if (candlesLit) blowOutCandles();
    });
    blowBtn.addEventListener('pointerleave', cancelHold);
    blowBtn.addEventListener('click', () => {
      if (candlesLit) blowOutCandles();
    });
  }
  if (micBtn) micBtn.addEventListener('click', toggleMic);
  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      stopMic();
      showControls(false);
    });
  }

  function placeCake(config) {
    cakeConfig = config;
    if (cakeGroup) {
      plateRoot.remove(cakeGroup);
      cakeGroup.userData?.ownedTextures?.forEach(tex => tex.dispose?.());
      cakeGroup.traverse(o => {
        if (o.isMesh) {
          o.geometry?.dispose?.();
          if (Array.isArray(o.material)) o.material.forEach(m => m?.dispose?.());
          else o.material?.dispose?.();
        }
      });
    }
    cakeGroup = buildCakeGroup(config);
    plateRoot.add(cakeGroup);
    candlesLit = true;
    blownElapsed = -1;
    blowIntensity = 0;

    if (statusEl) {
      statusEl.textContent = '🎂 生日蛋糕已端上桌啦！快许个愿，吹灭蜡烛吧。';
    }
    if (blowBtn) blowBtn.hidden = false;
    if (micBtn) micBtn.hidden = false;
    if (lightsBtn) lightsBtn.hidden = true;
    showControls(true);
  }

  function update(dt, nowMs) {
    if (!cakeGroup?.userData) return;
    const { flames, smokes, candleLight } = cakeGroup.userData;
    const t = nowMs * 0.001;

    if (candlesLit) {
      for (const f of flames) {
        const wobble = Math.sin(t * 11 + f.phase) * 0.14 + Math.cos(t * 17 + f.phase) * 0.08;
        const wind = blowIntensity * (0.45 + Math.sin(t * 28 + f.phase) * 0.25);
        f.group.rotation.z = wobble + wind;
        f.group.rotation.x = Math.cos(t * 9 + f.phase) * 0.08;
        const scaleY = 1 + Math.sin(t * 13 + f.phase) * 0.1 - blowIntensity * 0.35;
        f.group.scale.set(1, Math.max(0.4, scaleY), 1);
      }
      if (candleLight) {
        candleLight.intensity = (0.78 + Math.sin(t * 9.5) * 0.12) * (1 - blowIntensity * 0.35);
      }
    } else if (blownElapsed >= 0) {
      blownElapsed += dt;
      if (candleLight) {
        candleLight.intensity = Math.max(0, candleLight.intensity - dt * 1.8);
      }
      for (const s of smokes) {
        const localT = blownElapsed - s.delay;
        if (localT > 0 && localT < 2.2) {
          const p = localT / 2.2;
          s.mesh.visible = true;
          s.mesh.position.set(
            s.baseX + s.driftX * p + Math.sin(localT * 4) * 0.004,
            s.baseY + p * 0.075,
            s.baseZ
          );
          const sc = 0.7 + p * 1.8;
          s.mesh.scale.setScalar(sc);
          s.mesh.material.opacity = Math.sin(p * Math.PI) * 0.45;
        } else {
          s.mesh.visible = false;
        }
      }
    }
  }

  // Register on desk right beside the vintage computer
  const mountPromise = furniture.add({
    id: 'cake-plate',
    object: plateRoot,
    position: [1.42, 0.76, -1.85],
    rotation: [0, 0, 0],
    shadow: { size: [0.26, 0.26], position: [0, 0.002, 0], opacity: 0.16 },
    onClick: () => {
      if (!cakeConfig) {
        onPromptCake?.();
      } else {
        rig.go({
          position: [1.30, 1.22, -1.18],
          portraitPosition: [1.28, 1.22, -0.92],
          lookAt: [1.42, 0.86, -1.85],
          portraitLookAt: [1.42, 0.86, -1.85],
          label: '生日蛋糕',
        });
        showControls(true);
      }
    },
  });

  return {
    ready: mountPromise,
    placeCake,
    hasCake: () => Boolean(cakeConfig),
    isCandlesLit: () => candlesLit,
    hideControls: () => {
      stopMic();
      showControls(false);
    },
    update,
  };
}
