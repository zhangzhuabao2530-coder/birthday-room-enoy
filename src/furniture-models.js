import * as T from 'three';

// ---------------------------------------------------------------------------
// Procedural Soft Korean-Style Textures (gracefully skipped in Node tests)
// ---------------------------------------------------------------------------
function makeCanvasTexture(width, height, draw, repeat = [1, 1]) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  draw(ctx, width, height);
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  return tex;
}

function oakTexture(tone = 'warm') {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = tone === 'light' ? '#eedbc0' : '#e5cea9';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      const wave = Math.sin(y * 0.08) * 0.5 + Math.sin(y * 0.21) * 0.3;
      const a = 0.028 + 0.028 * (wave * 0.5 + 0.5);
      ctx.fillStyle = wave > 0 ? `rgba(148, 108, 68, ${a})` : `rgba(255, 246, 230, ${a * 0.9})`;
      ctx.fillRect(0, y, w, 2);
    }
    for (let i = 0; i < 32; i++) {
      const y = (i * 17) % h;
      ctx.strokeStyle = 'rgba(146, 104, 62, 0.068)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= w; x += 24) {
        ctx.lineTo(x, y + Math.sin(x * 0.032 + i * 0.9) * 2.8);
      }
      ctx.stroke();
    }
  }, [2, 2]);
}

function rattanTexture() {
  return makeCanvasTexture(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#5a432d';
    ctx.fillRect(0, 0, w, h);
    const step = 16;
    ctx.strokeStyle = '#dfbe8b';
    ctx.lineWidth = 3.0;
    for (let i = -h; i < w + h; i += step) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + h, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(i, h); ctx.lineTo(i + h, 0); ctx.stroke();
    }
    ctx.strokeStyle = '#edd2a5';
    ctx.lineWidth = 2.5;
    for (let x = 0; x <= w; x += step) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y <= h; y += step) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
  }, [3, 2.2]);
}

function cottonLinenTexture(base = '#f7f1e6', weave = 'rgba(182,165,142,0.09)') {
  return makeCanvasTexture(128, 128, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = weave;
    for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);
    for (let x = 0; x < w; x += 3) ctx.fillRect(x, 0, 1, h);
  }, [5, 5]);
}

// Delicate Korean cream mini-floral bedding print
function koreanFloralTexture() {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f8f3e8';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(192,175,152,0.07)';
    for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1);
    const flowers = [
      [34, 38, '#e6b89c', '#98ad8a'], [118, 28, '#e8cf86', '#98ad8a'],
      [205, 48, '#dfa8a4', '#98ad8a'], [72, 108, '#e8cf86', '#98ad8a'],
      [164, 118, '#e6b89c', '#98ad8a'], [232, 136, '#e8cf86', '#98ad8a'],
      [38, 186, '#dfa8a4', '#98ad8a'], [128, 198, '#e6b89c', '#98ad8a'],
      [208, 218, '#e8cf86', '#98ad8a'],
    ];
    for (const [fx, fy, petal, leaf] of flowers) {
      // tiny twin leaves
      ctx.fillStyle = leaf;
      ctx.beginPath(); ctx.ellipse(fx - 7, fy + 6, 4.5, 2.0, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(fx + 7, fy + 6, 4.5, 2.0, 0.5, 0, Math.PI * 2); ctx.fill();
      // 5 cute petals
      ctx.fillStyle = petal;
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(fx + Math.cos(a) * 4.2, fy + Math.sin(a) * 4.2, 3.0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#f7e3a1';
      ctx.beginPath(); ctx.arc(fx, fy, 2.2, 0, Math.PI * 2); ctx.fill();
    }
  }, [2.5, 2.0]);
}

function waffleKnitTexture() {
  return makeCanvasTexture(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#aebca4';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) {
      for (let x = 0; x < w; x += 8) {
        ctx.fillStyle = 'rgba(244, 248, 238, 0.28)';
        ctx.fillRect(x + 1, y + 1, 5, 2);
        ctx.fillRect(x + 1, y + 1, 2, 5);
        ctx.fillStyle = 'rgba(72, 86, 66, 0.22)';
        ctx.fillRect(x + 4, y + 4, 3, 3);
      }
    }
  }, [6, 3]);
}

function ginghamTexture(base = '#f6f0e2', stripe = 'rgba(218, 194, 134, 0.34)') {
  return makeCanvasTexture(128, 128, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = stripe;
    for (let x = 0; x < w; x += 16) ctx.fillRect(x, 0, 8, h);
    for (let y = 0; y < h; y += 16) ctx.fillRect(0, y, w, 8);
  }, [2.5, 2.5]);
}

function stonewareTexture(base = '#dfd7c8') {
  return makeCanvasTexture(128, 128, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      const x = (i * 47) % w;
      const y = (i * 83) % h;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(115, 96, 78, 0.22)' : 'rgba(148, 130, 108, 0.14)';
      ctx.fillRect(x, y, 1.6, 1.6);
    }
  }, [2, 2]);
}

function ruledPageTexture() {
  return makeCanvasTexture(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#faf5e9';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(165, 148, 128, 0.24)';
    for (let y = 14; y < h - 10; y += 10) ctx.fillRect(10, y, w - 20, 1);
  }, [1, 1]);
}

// ---------------------------------------------------------------------------
// Material & Geometry Sculpting Helpers
// ---------------------------------------------------------------------------
function mat(options) {
  return new T.MeshStandardMaterial({ roughness: 0.85, metalness: 0.01, ...options });
}

function oakMat(tone = 'warm', color = 0xfff7ec) {
  return mat({ map: oakTexture(tone), color, roughness: 0.84, metalness: 0.01 });
}

function brassMat() {
  return mat({ color: 0xa68d5c, roughness: 0.46, metalness: 0.62 });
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

function roundedBoxGeo(w, h, d, r = 0.012, bevel = null) {
  const b = bevel ?? Math.min(r * 0.55, d * 0.25);
  const depth = Math.max(0.002, d - b * 2);
  const geo = new T.ExtrudeGeometry(roundedShape(w - b * 2, h - b * 2, Math.max(0.002, r - b * 0.4)), {
    depth,
    bevelEnabled: b > 0.0005,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 2,
    curveSegments: 5,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

// Continuous rounded outer cabinet shell (hollow rounded rectangle extruded along Z)
function roundedCabinetShellGeo(w, h, d, wallT, outerR = 0.042) {
  const outer = roundedShape(w, h, outerR);
  const hole = roundedShape(w - wallT * 2, h - wallT * 2, Math.max(0.008, outerR - wallT * 0.85));
  outer.holes.push(hole);
  const b = 0.005;
  const geo = new T.ExtrudeGeometry(outer, {
    depth: d - b * 2,
    bevelEnabled: true,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geo.translate(0, 0, -(d - b * 2) / 2);
  return geo;
}

function addPart(parent, geo, material, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1], name = '') {
  const mesh = new T.Mesh(geo, material);
  if (name) mesh.name = name;
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.rotation.set(rot[0], rot[1], rot[2]);
  mesh.scale.set(scale[0], scale[1], scale[2]);
  parent.add(mesh);
  return mesh;
}

function addSplayedLeg(parent, material, topPos, bottomPos, rTop, rBot) {
  const a = new T.Vector3(...topPos);
  const b = new T.Vector3(...bottomPos);
  const len = a.distanceTo(b);
  const geo = new T.CylinderGeometry(rTop, rBot, len, 14);
  const m = new T.Mesh(geo, material);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), a.clone().sub(b).normalize());
  parent.add(m);
  return m;
}

// Sculpted turned wooden leg or spindle using LatheGeometry
function turnedSpindleGeo(height, maxR = 0.014) {
  const pts = [
    [0.001, 0],
    [maxR * 0.65, 0],
    [maxR * 0.65, 0.08],
    [maxR * 0.92, 0.16],
    [maxR * 0.60, 0.25],
    [maxR * 0.85, 0.42],
    [maxR * 1.08, 0.52],
    [maxR * 0.80, 0.64],
    [maxR * 0.56, 0.78],
    [maxR * 0.84, 0.88],
    [maxR * 0.62, 0.94],
    [maxR * 0.62, 1.0],
    [0.001, 1.0],
  ].map(([r, t]) => new T.Vector2(r, (t - 0.5) * height));
  return new T.LatheGeometry(pts, 12);
}

function turnedBedLegGeo(height = 0.20) {
  const pts = [
    [0.001, 0],
    [0.015, 0.004],
    [0.017, 0.025],
    [0.024, 0.11],
    [0.028, 0.145],
    [0.022, 0.162],
    [0.029, 0.178],
    [0.025, 0.195],
    [0.025, height],
  ].map(([r, y]) => new T.Vector2(r, y));
  return new T.LatheGeometry(pts, 14);
}

// Sculpted stuffed pillow with pinched seams, gentle corner ears, and soft central dimple
function createSculptedPillowGeo(width, height, thickness, ruffle = false) {
  const geo = new T.BoxGeometry(thickness, height, width, 8, 12, 16);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ny = y / (height * 0.5); // -1..1
    const nz = z / (width * 0.5);  // -1..1
    const nx = x / (thickness * 0.5); // -1..1

    // Pinch smoothly to sewn seam around perimeter, plump in middle
    const edgeFalloff = Math.pow(Math.max(0, 1 - ny * ny * 0.94), 0.55) * Math.pow(Math.max(0, 1 - nz * nz * 0.94), 0.55);
    const puff = 0.14 + 0.98 * edgeFalloff;
    // Gentle organic squash / crease so it looks soft and lived-in
    const softRipple = 0.05 * Math.sin(nz * 3.2 + ny * 1.4) * edgeFalloff;
    const newX = nx * (thickness * 0.5) * (puff + softRipple);

    // Subtle corner ears & slight waist inward curve like real stuffed pillows
    const cornerFlare = 1 + 0.055 * (ny * ny) * (nz * nz) - 0.025 * (1 - ny * ny) * (1 - nz * nz);
    let newY = y * cornerFlare;
    let newZ = z * cornerFlare;

    // Optional delicate Korean ruffled flange along the seam
    if (ruffle && Math.abs(nx) < 0.35 && (Math.abs(ny) > 0.88 || Math.abs(nz) > 0.88)) {
      const wave = Math.sin((ny * 14 + nz * 18)) * 0.012;
      newY += Math.sign(ny) * 0.018;
      newZ += Math.sign(nz) * 0.018;
      pos.setXYZ(i, newX + wave, newY, newZ);
    } else {
      pos.setXYZ(i, newX, newY, newZ);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

// Shared organic cloud-quilt height field in bed-local (wx, wz) so duvet, cuff & throw
// follow the exact same soft undulations without ever clipping through each other!
function bedCloudPuff(wx, wz, halfW) {
  return (
    0.019 * Math.sin((wx + 0.3) * 4.0) * Math.cos(wz * 3.2) +
    0.011 * Math.sin(wx * 7.2 - wz * 4.0) +
    0.009 * Math.cos(wx * 3.0 + wz * 4.8) +
    0.018 * (1 - Math.min(1, Math.pow(wz / halfW, 2)) * 0.72)
  );
}

// Soft sculpted undulating cloth surface that drapes smoothly over a bed mattress
function createDrapedDuvetGeo(lengthX, widthZ, drapeSide, drapeFoot, baseHeight, thickness = 0.048, offsetX = 0) {
  const segX = 34;
  const segZ = 28;
  const totalZ = widthZ + drapeSide * 2;
  const totalX = lengthX + drapeFoot;
  const geo = new T.BoxGeometry(totalX, thickness, totalZ, segX, 2, segZ);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const lx = pos.getX(i);
    const ly = pos.getY(i);
    const lz = pos.getZ(i);
    const wx = lx + offsetX;

    const halfW = widthZ * 0.5;
    const absZ = Math.abs(lz);
    const overZ = Math.max(0, absZ - halfW);
    const zFrac = Math.min(1, overZ / Math.max(0.001, drapeSide));

    const footEdge = totalX * 0.5 - drapeFoot;
    const overX = Math.max(0, lx - footEdge);
    const xFrac = drapeFoot > 0.005 ? Math.min(1, overX / drapeFoot) : 0;

    // Combine side and foot drape smoothly (max instead of sum prevents spiky corners!)
    const drapeFrac = Math.max(zFrac, xFrac);
    const shoulder = drapeFrac > 0 ? Math.sin(drapeFrac * Math.PI * 0.5) : 0;

    const newZ = Math.sign(lz) * (Math.min(absZ, halfW) + drapeSide * 0.20 * Math.sin(zFrac * Math.PI * 0.65) + 0.010 * zFrac * Math.sin(wx * 7.0 + Math.sign(lz)));
    const newX = Math.min(lx, footEdge) + drapeFoot * 0.18 * Math.sin(xFrac * Math.PI * 0.65) + 0.008 * xFrac * Math.sin(lz * 6.5);

    const dropY = -Math.max(drapeSide * 0.88 * Math.pow(zFrac, 1.35), drapeFoot * 0.84 * Math.pow(xFrac, 1.35));

    const topMask = 1 - shoulder * 0.88;
    const cloudPuff = topMask * bedCloudPuff(wx, lz, halfW);
    const hemWave = drapeFrac * drapeFrac * 0.010 * Math.sin(wx * 9.0 + lz * 8.0);
    const localY = ly > 0 ? ly * (1 + 0.25 * topMask) : ly * 0.55;

    pos.setXYZ(i, newX, baseHeight + dropY + cloudPuff + hemWave + localY, newZ);
  }
  geo.computeVertexNormals();
  return geo;
}

// Real physical 3D pleated lampshade geometry (28 soft radial pleats)
function createPleatedShadeGeo(topR, botR, height, pleats = 28) {
  const radialSegs = pleats * 4;
  const geo = new T.CylinderGeometry(topR, botR, height, radialSegs, 4, true);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const angle = Math.atan2(z, x);
    const r = Math.hypot(x, z);
    const t = (height * 0.5 - y) / height; // 0 at top, 1 at bottom
    const pleatDepth = (0.0028 + t * 0.0038) * Math.cos(angle * pleats);
    const nr = r + pleatDepth;
    pos.setXYZ(i, Math.cos(angle) * nr, y, Math.sin(angle) * nr);
  }
  geo.computeVertexNormals();
  return geo;
}

function addPleatedLamp(parent, x, yBase, z, scale = 1) {
  const lamp = new T.Group();
  lamp.name = 'pleated-table-lamp';
  lamp.position.set(x, yBase, z);
  lamp.scale.setScalar(scale);
  const brass = brassMat();
  const shadeMat = mat({
    color: 0xfbf2e0,
    roughness: 0.90,
    metalness: 0.0,
    emissive: 0xffe2b0,
    emissiveIntensity: 0.36,
    side: T.DoubleSide,
  });
  const baseProfile = [
    new T.Vector2(0.001, 0),
    new T.Vector2(0.056, 0),
    new T.Vector2(0.055, 0.011),
    new T.Vector2(0.038, 0.020),
    new T.Vector2(0.016, 0.038),
    new T.Vector2(0.011, 0.068),
    new T.Vector2(0.021, 0.098),
    new T.Vector2(0.012, 0.130),
    new T.Vector2(0.017, 0.152),
    new T.Vector2(0.010, 0.184),
  ];
  addPart(lamp, new T.LatheGeometry(baseProfile, 20), brass);

  const shadeGroup = new T.Group();
  shadeGroup.position.set(0, 0.244, 0);
  addPart(shadeGroup, createPleatedShadeGeo(0.052, 0.096, 0.134, 28), shadeMat, [0, 0, 0]);
  addPart(shadeGroup, new T.TorusGeometry(0.052, 0.0032, 6, 24), brass, [0, 0.067, 0], [Math.PI / 2, 0, 0]);
  addPart(shadeGroup, new T.TorusGeometry(0.096, 0.0032, 6, 24), brass, [0, -0.067, 0], [Math.PI / 2, 0, 0]);
  addPart(shadeGroup, new T.SphereGeometry(0.0075, 10, 8), brass, [0, 0.072, 0]);
  lamp.add(shadeGroup);

  // Cute brass pull-chain with tiny bead
  const pullChain = new T.Group();
  addPart(pullChain, new T.CylinderGeometry(0.0014, 0.0014, 0.058, 6), brass, [0.026, 0.152, 0.014]);
  addPart(pullChain, new T.SphereGeometry(0.0045, 8, 6), brass, [0.026, 0.122, 0.014]);
  lamp.add(pullChain);

  // Keep lamp meshes separate from static furniture batch so pull-chain, shade tilt & click-toggle work cleanly
  lamp.traverse(o => {
    if (o.isMesh) o.userData.keepSeparate = true;
  });

  let lampOn = true;
  let lampLevel = 1.0;
  let chainPull = 0;
  let chainVel = 0;
  let shadeTilt = 0;
  let shadeVel = 0;

  function setOn(next) {
    lampOn = Boolean(next);
    chainVel = -0.26;
    shadeVel = (lampOn ? 1 : -1) * 0.42;
    return lampOn;
  }

  lamp.userData.isOn = () => lampOn;
  lamp.userData.toggle = () => setOn(!lampOn);
  lamp.userData.setOn = setOn;
  lamp.userData.getIntensity = () => lampLevel;
  lamp.userData.update = dt => {
    const target = lampOn ? 1.0 : 0.0;
    lampLevel += (target - lampLevel) * Math.min(1, dt * 8.5);
    shadeMat.emissiveIntensity = 0.015 + lampLevel * 0.36;

    chainVel += (-chainPull * 130 - chainVel * 13) * dt;
    chainPull = Math.max(-0.024, Math.min(0.006, chainPull + chainVel * dt));
    pullChain.position.y = chainPull;

    shadeVel += (-shadeTilt * 74 - shadeVel * 9.0) * dt;
    shadeTilt += shadeVel * dt;
    shadeGroup.rotation.z = shadeTilt;
  };

  parent.add(lamp);
  parent.userData.lamp = lamp;
  return { x, y: yBase + 0.23 * scale, z };
}

// Sculpted curved succulent leaf blade (pointed rosette leaf)
function createSucculentLeafGeo(length = 0.036, width = 0.017, thickness = 0.0065) {
  const shape = new T.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(width * 0.55, length * 0.18, width * 0.62, length * 0.68, 0, length);
  shape.bezierCurveTo(-width * 0.62, length * 0.68, -width * 0.55, length * 0.18, 0, 0);
  const geo = new T.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: thickness * 0.35,
    bevelSize: width * 0.12,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geo.translate(0, 0, -thickness * 0.5);
  // Gently cup & curve the leaf upward like a real Echeveria petal
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const t = Math.max(0, y / length);
    const cup = (x * x) * 9.5;
    const curve = t * t * 0.012;
    pos.setXYZ(i, x, y, z + curve + cup);
  }
  geo.computeVertexNormals();
  return geo;
}

// Merge all static meshes sharing a material into a single draw call while keeping
// any marked separate meshes (e.g. laptop-display) untouched.
function batchByMaterial(root, prefix) {
  root.updateMatrixWorld(true);
  const rootInv = root.matrixWorld.clone().invert();
  const buckets = new Map();
  const toRemove = [];
  root.traverse(o => {
    if (!o.isMesh || o.userData.keepSeparate) return;
    const relMatrix = rootInv.clone().multiply(o.matrixWorld);
    let g = o.geometry.clone().applyMatrix4(relMatrix);
    if (g.index) {
      const flat = g.toNonIndexed();
      g.dispose();
      g = flat;
    }
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.uv) {
      const count = g.attributes.position.count;
      g.setAttribute('uv', new T.BufferAttribute(new Float32Array(count * 2), 2));
    }
    if (!buckets.has(o.material)) buckets.set(o.material, []);
    buckets.get(o.material).push(g);
    toRemove.push(o);
  });
  for (const m of toRemove) {
    m.parent?.remove(m);
    m.geometry.dispose();
  }
  for (const child of [...root.children]) {
    if (child.isGroup && child.children.length === 0) root.remove(child);
  }
  let idx = 0;
  for (const [material, geometries] of buckets) {
    const merged = new T.BufferGeometry();
    for (const attr of ['position', 'normal', 'uv']) {
      const totalLen = geometries.reduce((s, g) => s + g.attributes[attr].array.length, 0);
      const values = new Float32Array(totalLen);
      let offset = 0;
      for (const g of geometries) {
        values.set(g.attributes[attr].array, offset);
        offset += g.attributes[attr].array.length;
      }
      merged.setAttribute(attr, new T.BufferAttribute(values, attr === 'uv' ? 2 : 3));
    }
    for (const g of geometries) g.dispose();
    merged.computeBoundingSphere();
    const batch = new T.Mesh(merged, material);
    batch.name = `${prefix}-batch-${idx++}`;
    root.add(batch);
  }
  return root;
}

// ---------------------------------------------------------------------------
// 1. Cozy Korean-Style Warm Oak Spindle Bed (soft undulating cloth & cushions)
// Local origin at floor center; headboard at -X, footboard at +X.
// ---------------------------------------------------------------------------
export async function createBedModel() {
  const root = new T.Group();
  root.name = 'warm-oak-spindle-bed-3d';

  const oak = oakMat('warm', 0xfff8ee);
  const oakDark = oakMat('warm', 0xf2e1ca);
  const mattressMat = mat({ map: cottonLinenTexture('#f7f2e8'), color: 0xffffff, roughness: 0.90 });
  const duvetMat = mat({ map: cottonLinenTexture('#f6efe2', 'rgba(182,164,142,0.08)'), color: 0xfffdf8, roughness: 0.92 });
  const floralCuffMat = mat({ map: koreanFloralTexture(), color: 0xffffff, roughness: 0.91 });
  const sageKnitMat = mat({ map: waffleKnitTexture(), color: 0xcfdac3, roughness: 0.93 });
  const ginghamMat = mat({ map: ginghamTexture('#f8f2e4', 'rgba(222,196,134,0.38)'), color: 0xffffff, roughness: 0.91 });
  const butterYellowMat = mat({ map: cottonLinenTexture('#eed38a', 'rgba(168,136,64,0.10)'), color: 0xfff5d4, roughness: 0.91 });
  const dustyRoseMat = mat({ map: ginghamTexture('#f5e5df', 'rgba(214,158,148,0.32)'), color: 0xffffff, roughness: 0.91 });
  const tasselMat = mat({ color: 0xe6e0cf, roughness: 0.94 });

  const L = 1.88;
  const W = 1.24;

  // 4 Lathe-turned vintage oak legs
  const legGeo = turnedBedLegGeo(0.20);
  const legPositions = [
    [-L / 2 + 0.04, -W / 2 + 0.04],
    [-L / 2 + 0.04, W / 2 - 0.04],
    [L / 2 - 0.04, -W / 2 + 0.04],
    [L / 2 - 0.04, W / 2 - 0.04],
  ];
  for (const [lx, lz] of legPositions) {
    addPart(root, legGeo.clone(), oakDark, [lx, 0, lz]);
  }
  legGeo.dispose();

  // Bed frame side rails & footboard rail with soft beveled edges
  addPart(root, roundedBoxGeo(L - 0.04, 0.115, 0.036, 0.010), oak, [0, 0.245, -W / 2 + 0.035]);
  addPart(root, roundedBoxGeo(L - 0.04, 0.115, 0.036, 0.010), oak, [0, 0.245, W / 2 - 0.035]);
  addPart(root, roundedBoxGeo(0.036, 0.120, W - 0.04, 0.010), oak, [L / 2 - 0.035, 0.245, 0]);
  for (const lz of [-W / 2 + 0.038, W / 2 - 0.038]) {
    addPart(root, roundedBoxGeo(0.056, 0.165, 0.056, 0.012), oakDark, [L / 2 - 0.038, 0.255, lz]);
  }

  // Headboard side posts + lathe-turned ball finials
  const hbX = -L / 2 + 0.035;
  const finialPts = [
    [0.001, 0], [0.025, 0], [0.028, 0.012], [0.019, 0.024],
    [0.031, 0.048], [0.029, 0.068], [0.014, 0.082], [0.001, 0.086],
  ].map(([r, y]) => new T.Vector2(r, y));
  const finialGeo = new T.LatheGeometry(finialPts, 16);
  for (const lz of [-W / 2 + 0.036, W / 2 - 0.036]) {
    addPart(root, roundedBoxGeo(0.056, 0.77, 0.056, 0.012), oakDark, [hbX, 0.56, lz]);
    addPart(root, finialGeo.clone(), oak, [hbX, 0.94, lz]);
  }
  finialGeo.dispose();

  // Lower solid curved oak headboard panel
  const lowerShape = new T.Shape();
  lowerShape.moveTo(-W / 2 + 0.05, 0.24);
  lowerShape.lineTo(W / 2 - 0.05, 0.24);
  lowerShape.lineTo(W / 2 - 0.05, 0.65);
  lowerShape.quadraticCurveTo(0, 0.79, -W / 2 + 0.05, 0.65);
  lowerShape.closePath();
  const lowerGeo = new T.ExtrudeGeometry(lowerShape, {
    depth: 0.030, bevelEnabled: true, bevelThickness: 0.007, bevelSize: 0.007, bevelSegments: 3, curveSegments: 18,
  });
  lowerGeo.translate(0, 0, -0.015);
  lowerGeo.rotateY(Math.PI / 2);
  addPart(root, lowerGeo, oak, [hbX, 0, 0]);

  // Arched top rail of headboard (double-molded curve)
  const archPts = [];
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const z = -W / 2 + 0.05 + t * (W - 0.10);
    const archY = 0.855 + Math.sin(t * Math.PI) * 0.145;
    archPts.push(new T.Vector3(hbX, archY, z));
  }
  const archCurve = new T.CatmullRomCurve3(archPts);
  addPart(root, new T.TubeGeometry(archCurve, 26, 0.023, 12, false), oakDark);

  // 11 Lathe-turned vertical spindles along the arch
  const spindleCount = 11;
  for (let i = 0; i < spindleCount; i++) {
    const t = (i + 0.5) / spindleCount;
    const z = -W / 2 + 0.11 + t * (W - 0.22);
    const yBot = 0.645 + Math.sin(t * Math.PI) * 0.092;
    const yTop = 0.855 + Math.sin(t * Math.PI) * 0.135;
    const h = Math.max(0.09, yTop - yBot);
    addPart(root, turnedSpindleGeo(h, 0.013), oak, [hbX, (yBot + yTop) / 2, z]);
  }

  // Soft rounded mattress
  addPart(root, roundedBoxGeo(L - 0.12, 0.175, W - 0.09, 0.055, 0.038), mattressMat, [0.02, 0.352, 0]);

  // Soft undulating Korean cloud duvet draping naturally over sides & foot
  const duvetGeo = createDrapedDuvetGeo(1.36, W - 0.04, 0.20, 0.16, 0.448, 0.052, 0.22);
  addPart(root, duvetGeo, duvetMat, [0.22, 0, 0]);

  // Plump folded-back Korean mini-floral duvet cuff hugging cleanly above duvet
  const cuffGeo = createDrapedDuvetGeo(0.28, W - 0.01, 0.18, 0.0, 0.484, 0.040, -0.28);
  addPart(root, cuffGeo, floralCuffMat, [-0.28, 0, 0]);

  // Cozy sage-green waffle-knit throw blanket hugging cleanly above duvet + cute tassels!
  const throwGeo = createDrapedDuvetGeo(0.46, W + 0.01, 0.23, 0.0, 0.486, 0.024, 0.52);
  addPart(root, throwGeo, sageKnitMat, [0.52, 0, 0]);
  // Cute sculpted lathe-turned yarn tassels along both hanging edges of the throw blanket
  const tasselPts = [
    [0.001, 0.016], [0.005, 0.014], [0.007, 0.008], [0.0045, 0.004],
    [0.009, -0.002], [0.012, -0.012], [0.0135, -0.022], [0.001, -0.024],
  ].map(([r, y]) => new T.Vector2(r, y));
  const tasselGeo = new T.LatheGeometry(tasselPts, 10);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const tx = 0.34 + i * 0.072;
      const tz = side * (W * 0.5 + 0.055);
      addPart(root, tasselGeo.clone(), tasselMat, [tx, 0.285 + Math.sin(i * 1.4) * 0.006, tz]);
    }
  }
  tasselGeo.dispose();

  // 5 Cute Sculpted Korean-Style Pillows + 1 Adorable Plush Daisy Flower Cushion!
  // 1 & 2: Two large creamy-ivory ruffled back pillows leaning against headboard
  addPart(root, createSculptedPillowGeo(0.50, 0.34, 0.145, true), duvetMat, [-0.73, 0.585, -0.27], [0.03, 0.07, -0.30]);
  addPart(root, createSculptedPillowGeo(0.50, 0.34, 0.145, true), duvetMat, [-0.73, 0.585, 0.27], [-0.03, -0.07, -0.30]);
  // 3: Soft butter-yellow gingham medium pillow
  addPart(root, createSculptedPillowGeo(0.42, 0.29, 0.135, false), ginghamMat, [-0.57, 0.56, 0.22], [0.02, -0.14, -0.44]);
  // 4: Cute dusty-rose mini-check cushion on left
  addPart(root, createSculptedPillowGeo(0.36, 0.27, 0.125, true), dustyRoseMat, [-0.58, 0.555, -0.22], [-0.03, 0.16, -0.46]);
  // 5: Plump butter-yellow ruffled lumbar cushion in front center
  addPart(root, createSculptedPillowGeo(0.36, 0.19, 0.110, true), butterYellowMat, [-0.45, 0.525, 0.04], [0, -0.08, -0.52]);
  // 6: Adorable Korean 6-petal plush daisy flower pillow tucked visibly in front!
  const daisyGroup = new T.Group();
  daisyGroup.position.set(-0.38, 0.555, 0.28);
  daisyGroup.rotation.set(-0.04, -0.35, -0.38);
  const daisyCenterGeo = new T.CylinderGeometry(0.042, 0.042, 0.052, 16);
  daisyCenterGeo.rotateZ(Math.PI / 2);
  addPart(daisyGroup, daisyCenterGeo, butterYellowMat);
  const plushPetalGeo = createSculptedPillowGeo(0.072, 0.082, 0.056, false);
  for (let p = 0; p < 6; p++) {
    const a = (p / 6) * Math.PI * 2;
    addPart(daisyGroup, plushPetalGeo.clone(), duvetMat, [0, Math.sin(a) * 0.068, Math.cos(a) * 0.068], [a, 0, 0]);
  }
  plushPetalGeo.dispose();
  root.add(daisyGroup);

  return batchByMaterial(root, 'bed');
}

// ---------------------------------------------------------------------------
// 2. Refined Light Oak Mid-Century Desk + Sculpted Succulent, Book & Pleated Lamp
// Local origin at floor center; front faces +Z; tabletop surface at y = 0.76.
// ---------------------------------------------------------------------------
export async function createDeskModel() {
  const root = new T.Group();
  root.name = 'light-oak-midcentury-desk-3d';

  const oak = oakMat('light', 0xfff8ee);
  const oakDark = oakMat('warm', 0xf1e0c9);
  const brass = brassMat();
  const ceramic = mat({ map: stonewareTexture('#e2dacb'), color: 0xffffff, roughness: 0.86 });
  const ceramicWarm = mat({ map: stonewareTexture('#d9cbb8'), color: 0xffffff, roughness: 0.87 });
  const pageMat = mat({ map: ruledPageTexture(), color: 0xffffff, roughness: 0.90 });
  const ribbonMat = mat({ color: 0xc98c7c, roughness: 0.88 });
  const leafMat = mat({ color: 0x7c9a74, roughness: 0.80 });
  const leafTipMat = mat({ color: 0x97ab87, roughness: 0.82 });
  const soilMat = mat({ color: 0x5c493a, roughness: 0.94 });

  const W = 1.42;
  const D = 0.62;
  const H = 0.76;
  const topThick = 0.032;

  // Rounded-edge oak tabletop (top at exact y = 0.76)
  addPart(root, roundedBoxGeo(W, topThick, D, 0.022, 0.009), oak, [0, H - topThick / 2, 0]);

  // Under-table drawer housings (left & right) + open center cubby
  const bodyH = 0.135;
  const bodyY = H - topThick - bodyH / 2 + 0.004;
  const drawerW = 0.38;
  const bodyD = D - 0.06;

  addPart(root, roundedBoxGeo(0.024, bodyH, bodyD, 0.008), oakDark, [-W / 2 + 0.04, bodyY, -0.01]);
  addPart(root, roundedBoxGeo(0.024, bodyH, bodyD, 0.008), oakDark, [W / 2 - 0.04, bodyY, -0.01]);
  addPart(root, roundedBoxGeo(W - 0.08, bodyH, 0.022, 0.006), oakDark, [0, bodyY, -bodyD / 2]);

  // Left & right drawers with beveled fronts & turned brass knobs
  const knobPts = [
    [0.001, 0], [0.005, 0], [0.005, 0.010], [0.012, 0.016], [0.012, 0.022], [0.001, 0.024],
  ].map(([r, y]) => new T.Vector2(r, y));
  const knobGeo = new T.LatheGeometry(knobPts, 14);
  knobGeo.rotateX(Math.PI / 2);

  for (const side of [-1, 1]) {
    const cx = side * (W / 2 - 0.04 - drawerW / 2);
    addPart(root, roundedBoxGeo(drawerW, bodyH, bodyD - 0.02, 0.010), oakDark, [cx, bodyY, -0.01]);
    addPart(root, roundedBoxGeo(drawerW - 0.024, bodyH - 0.022, 0.020, 0.007), oak, [cx, bodyY, bodyD / 2 - 0.005]);
    addPart(root, knobGeo.clone(), brass, [cx, bodyY, bodyD / 2 + 0.004]);
  }
  knobGeo.dispose();

  // Center open cubby shelf
  const cubbyW = W - 0.08 - drawerW * 2 + 0.02;
  addPart(root, roundedBoxGeo(cubbyW, 0.020, bodyD - 0.04, 0.006), oak, [0, H - topThick - 0.088, -0.01]);

  // 4 splayed tapered oak legs
  const legTopY = H - topThick - bodyH + 0.015;
  const legSpecs = [
    [[-W / 2 + 0.10, legTopY, D / 2 - 0.09], [-W / 2 + 0.05, 0, D / 2 - 0.04]],
    [[W / 2 - 0.10, legTopY, D / 2 - 0.09], [W / 2 - 0.05, 0, D / 2 - 0.04]],
    [[-W / 2 + 0.10, legTopY, -D / 2 + 0.09], [-W / 2 + 0.05, 0, -D / 2 + 0.04]],
    [[W / 2 - 0.10, legTopY, -D / 2 + 0.09], [W / 2 - 0.05, 0, -D / 2 + 0.04]],
  ];
  for (const [topP, botP] of legSpecs) {
    addSplayedLeg(root, oakDark, topP, botP, 0.024, 0.014);
  }

  // 1. 3D Pleated brass table lamp on left-back
  const lampAnchor = addPleatedLamp(root, -0.50, H, -0.14, 1.05);
  root.userData.lampAnchor = [lampAnchor.x, lampAnchor.y, lampAnchor.z];

  // 2. Lathe-turned stoneware pencil cup + sharpened colored pencils
  const cupX = -0.34, cupZ = -0.07;
  const cupProfile = [
    [0.001, 0], [0.028, 0], [0.032, 0.018], [0.033, 0.072],
    [0.031, 0.078], [0.027, 0.078], [0.027, 0.012], [0.001, 0.012],
  ].map(([r, y]) => new T.Vector2(r, y));
  addPart(root, new T.LatheGeometry(cupProfile, 18), ceramic, [cupX, H, cupZ]);
  const pencilColors = [0xd48472, 0xe2b468, 0x86aa82, 0x86a2ba, 0xc298b2];
  const woodTipMat = mat({ color: 0xe6cda6, roughness: 0.85 });
  pencilColors.forEach((hex, i) => {
    const a = (i / pencilColors.length) * Math.PI * 2;
    const pm = mat({ color: hex, roughness: 0.80 });
    const px = cupX + Math.cos(a) * 0.013;
    const pz = cupZ + Math.sin(a) * 0.013;
    const rx = Math.sin(a) * 0.17;
    const rz = -Math.cos(a) * 0.17;
    const pGroup = new T.Group();
    pGroup.position.set(px, H + 0.068, pz);
    pGroup.rotation.set(rx, 0, rz);
    addPart(pGroup, new T.CylinderGeometry(0.0034, 0.0034, 0.105, 6), pm, [0, 0, 0]);
    addPart(pGroup, new T.ConeGeometry(0.0034, 0.016, 6), woodTipMat, [0, 0.060, 0]);
    addPart(pGroup, new T.ConeGeometry(0.0014, 0.006, 6), pm, [0, 0.067, 0]);
    root.add(pGroup);
  });

  // 3. Sculpted open curved-page notebook + ribbon bookmark + pen
  const nbX = -0.44, nbZ = 0.13;
  const nbGroup = new T.Group();
  nbGroup.position.set(nbX, H, nbZ);
  nbGroup.rotation.y = 0.11;
  addPart(nbGroup, roundedBoxGeo(0.22, 0.007, 0.155, 0.003), oakDark, [0, 0.0035, 0]);
  // Curved arched left & right open pages
  for (const side of [-1, 1]) {
    const pGeo = new T.PlaneGeometry(0.102, 0.144, 10, 4);
    pGeo.rotateX(-Math.PI / 2);
    const pPos = pGeo.attributes.position;
    for (let i = 0; i < pPos.count; i++) {
      const x = pPos.getX(i);
      const t = (x * side + 0.051) / 0.102; // 0 at spine, 1 at outer edge
      const arch = Math.sin(t * Math.PI) * 0.011 + t * 0.003;
      pPos.setY(i, arch);
    }
    pGeo.computeVertexNormals();
    addPart(nbGroup, pGeo, pageMat, [side * 0.051, 0.008, 0]);
  }
  // Ribbon bookmark & pen
  addPart(nbGroup, new T.BoxGeometry(0.007, 0.002, 0.055), ribbonMat, [0.008, 0.009, 0.095], [0.08, 0.15, 0]);
  addPart(nbGroup, new T.CylinderGeometry(0.0036, 0.0026, 0.13, 8), oakDark, [0.036, 0.020, 0.01], [Math.PI / 2, 0, 0.42]);
  root.add(nbGroup);

  // 4. Sculpted Echeveria Rosette Succulent in Ribbed Stoneware Pot
  const potX = 0.53, potZ = -0.04;
  const potGroup = new T.Group();
  potGroup.position.set(potX, H, potZ);
  // Saucer + ribbed handmade pot
  const saucerPts = [[0.001, 0], [0.042, 0], [0.049, 0.008], [0.047, 0.012], [0.038, 0.006], [0.001, 0.006]].map(([r, y]) => new T.Vector2(r, y));
  addPart(potGroup, new T.LatheGeometry(saucerPts, 20), ceramicWarm);
  const potPts = [
    [0.001, 0.006], [0.030, 0.006], [0.036, 0.022], [0.041, 0.044],
    [0.043, 0.066], [0.041, 0.072], [0.036, 0.072], [0.034, 0.062], [0.001, 0.062],
  ].map(([r, y]) => new T.Vector2(r, y));
  addPart(potGroup, new T.LatheGeometry(potPts, 20), ceramic);
  const soilPts = [[0.001, 0.068], [0.016, 0.067], [0.030, 0.064], [0.036, 0.061], [0.001, 0.061]].map(([r, y]) => new T.Vector2(r, y));
  addPart(potGroup, new T.LatheGeometry(soilPts, 16), soilMat);
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05;
    addPart(potGroup, new T.DodecahedronGeometry(0.0045, 0), ceramicWarm, [Math.cos(a) * 0.025, 0.066, Math.sin(a) * 0.025], [a, a * 0.7, 0]);
  }

  // 3 concentric sculpted tiers of pointed curved succulent rosette leaves!
  const tiers = [
    { count: 9, len: 0.040, w: 0.019, tilt: 1.05, y: 0.071, r: 0.009, m: leafMat },
    { count: 7, len: 0.033, w: 0.016, tilt: 0.68, y: 0.076, r: 0.006, m: leafTipMat },
    { count: 5, len: 0.023, w: 0.012, tilt: 0.34, y: 0.080, r: 0.003, m: leafMat },
  ];
  for (let ti = 0; ti < tiers.length; ti++) {
    const tr = tiers[ti];
    const leafGeo = createSucculentLeafGeo(tr.len, tr.w, 0.0055);
    for (let i = 0; i < tr.count; i++) {
      const a = (i / tr.count) * Math.PI * 2 + ti * 0.45;
      const holder = new T.Group();
      holder.position.set(Math.cos(a) * tr.r, tr.y, Math.sin(a) * tr.r);
      holder.rotation.y = -a + Math.PI / 2;
      addPart(holder, leafGeo.clone(), tr.m, [0, 0, 0], [tr.tilt, 0, 0]);
      potGroup.add(holder);
    }
    leafGeo.dispose();
  }
  root.add(potGroup);

  return batchByMaterial(root, 'desk');
}

// ---------------------------------------------------------------------------
// 3. Cream-White Vintage All-in-One Desktop (key 'laptop', clean 'laptop-display')
// Classic sculpted sloped CRT housing + larger display + mechanical keyboard/mouse.
// ---------------------------------------------------------------------------
export async function createVintageDesktopModel() {
  const root = new T.Group();
  root.name = 'white-vintage-desktop-3d';

  const ivory = mat({ color: 0xeee8da, roughness: 0.96, metalness: 0.0 });
  const ivoryShade = mat({ color: 0xded7c6, roughness: 0.96, metalness: 0.0 });
  const keycapMat = mat({ color: 0xd4ccba, roughness: 0.95, metalness: 0.0 });
  const darkSlot = mat({ color: 0x35312d, roughness: 0.96, metalness: 0.0 });

  const W = 0.405;
  const H = 0.445;
  const D = 0.295;

  // Classic sloped side-profile CRT body (inset by bevel 0.012 so front face lands cleanly at +D/2)
  const b = 0.012;
  const sideProf = new T.Shape();
  sideProf.moveTo(-D / 2 + b, 0.056 + b);
  sideProf.lineTo(D / 2 - b, 0.056 + b);
  sideProf.lineTo(D / 2 - b, H - 0.018 - b);
  sideProf.quadraticCurveTo(D / 2 - b, H - b, D / 2 - 0.018 - b, H - b);
  sideProf.lineTo(-D / 2 + 0.055, H - b);
  sideProf.quadraticCurveTo(-D / 2 + 0.022 + b, H - b, -D / 2 + b, H - 0.048);
  sideProf.closePath();
  const bodyGeo = new T.ExtrudeGeometry(sideProf, {
    depth: W - b * 2,
    bevelEnabled: true,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 3,
    curveSegments: 8,
  });
  bodyGeo.translate(0, 0, -(W - b * 2) / 2);
  bodyGeo.rotateY(-Math.PI / 2);
  addPart(root, bodyGeo, ivory);

  // Recessed base chin
  addPart(root, roundedBoxGeo(W - 0.024, 0.062, D - 0.030, 0.011), ivoryShade, [0, 0.031, -0.009]);
  // Top handle recess
  addPart(root, roundedBoxGeo(0.145, 0.018, 0.052, 0.006), ivoryShade, [0, H - 0.002, -0.020]);

  // Front CRT bezel surrounding larger display opening
  const scrW = 0.318, scrH = 0.238, scrY = 0.285, scrZ = D / 2 + 0.001;
  addPart(root, roundedBoxGeo(scrW + 0.028, scrH + 0.028, 0.016, 0.018, 0.005), ivoryShade, [0, scrY, scrZ - 0.004]);
  addPart(root, roundedBoxGeo(scrW + 0.010, scrH + 0.010, 0.009, 0.014, 0.002), darkSlot, [0, scrY, scrZ + 0.001]);

  // 3.5" floppy drive slot + eject button + chin port
  addPart(root, roundedBoxGeo(0.125, 0.009, 0.006, 0.002), darkSlot, [0.062, 0.118, D / 2 + 0.001]);
  addPart(root, roundedBoxGeo(0.024, 0.017, 0.006, 0.002), ivoryShade, [0.098, 0.118, D / 2 + 0.002]);
  addPart(root, roundedBoxGeo(W - 0.030, 0.004, 0.004, 0.001), ivoryShade, [0, 0.144, D / 2 + 0.001]);
  addPart(root, roundedBoxGeo(0.026, 0.018, 0.006, 0.002), darkSlot, [0.124, 0.030, D / 2 - 0.014]);

  // Side ventilation slots
  for (const sx of [-W / 2 - 0.001, W / 2 + 0.001]) {
    for (let i = 0; i < 8; i++) {
      addPart(root, new T.BoxGeometry(0.004, 0.034, 0.005), darkSlot, [sx, 0.088, -0.068 + i * 0.017]);
    }
  }

  // Vintage mechanical keyboard in front
  const kbX = -0.035, kbZ = 0.265;
  addPart(root, roundedBoxGeo(0.350, 0.024, 0.124, 0.009, 0.005), ivory, [kbX, 0.013, kbZ], [0.10, 0, 0]);
  for (let row = 0; row < 4; row++) {
    const rz = kbZ - 0.036 + row * 0.023;
    const ry = 0.027 - row * 0.0023;
    const cols = row === 3 ? 6 : 11;
    for (let col = 0; col < cols; col++) {
      const kw = row === 3 && col === 3 ? 0.105 : 0.023;
      const kx = row === 3
        ? kbX - 0.130 + (col < 3 ? col * 0.029 : col === 3 ? 0.130 : 0.190 + (col - 4) * 0.029)
        : kbX - 0.142 + col * 0.0285;
      addPart(root, roundedBoxGeo(kw, 0.009, 0.018, 0.0025, 0.0015), keycapMat, [kx, ry, rz], [0.10, 0, 0]);
    }
  }

  // Coiled keyboard cable
  const cordPts = [];
  for (let i = 0; i <= 22; i++) {
    const t = i / 22;
    const x = -0.18 + Math.sin(t * Math.PI * 8) * 0.005 + t * 0.28;
    const z = 0.215 - Math.sin(t * Math.PI) * 0.050 - t * 0.065;
    cordPts.push(new T.Vector3(x, 0.010 + Math.cos(t * Math.PI * 8) * 0.003, z));
  }
  addPart(root, new T.TubeGeometry(new T.CatmullRomCurve3(cordPts), 28, 0.005, 6, false), ivoryShade);

  // Vintage curved pebble mouse
  const mX = 0.220, mZ = 0.270;
  addPart(root, roundedBoxGeo(0.062, 0.026, 0.095, 0.019, 0.009), ivory, [mX, 0.014, mZ], [0, -0.08, 0]);
  addPart(root, new T.BoxGeometry(0.054, 0.003, 0.003), ivoryShade, [mX, 0.027, mZ - 0.013], [0, -0.08, 0]);
  const mouseCord = new T.CatmullRomCurve3([
    new T.Vector3(mX, 0.009, mZ - 0.048),
    new T.Vector3(mX + 0.022, 0.008, 0.15),
    new T.Vector3(0.124, 0.024, D / 2 - 0.014),
  ]);
  addPart(root, new T.TubeGeometry(mouseCord, 14, 0.003, 6, false), ivoryShade);

  batchByMaterial(root, 'vintage-desktop');

  // Independent blank screen mesh ('laptop-display') precisely aligned inside CRT bezel
  const displayShape = roundedShape(scrW, scrH, 0.014);
  const displayGeo = new T.ShapeGeometry(displayShape, 8);
  const posAttr = displayGeo.attributes.position;
  const uvAttr = displayGeo.attributes.uv;
  for (let i = 0; i < posAttr.count; i++) {
    uvAttr.setXY(i, posAttr.getX(i) / scrW + 0.5, posAttr.getY(i) / scrH + 0.5);
  }
  const displayMat = new T.MeshBasicMaterial({ color: 0xe6efed, side: T.FrontSide });
  const screen = new T.Mesh(displayGeo, displayMat);
  screen.name = 'laptop-display';
  screen.userData.keepSeparate = true;
  screen.position.set(0, scrY, scrZ + 0.006);
  root.add(screen);

  return root;
}

// ---------------------------------------------------------------------------
// 4. Refined Warm Oak Continuous-Rounded Nightstand (tabletop exact y = 0.646)
// ---------------------------------------------------------------------------
export async function createNightstandModel() {
  const root = new T.Group();
  root.name = 'warm-oak-nightstand-3d';

  const oak = oakMat('warm', 0xfff7ec);
  const oakDark = oakMat('warm', 0xf0dfc8);
  const brass = brassMat();
  const bookSage = mat({ color: 0x9ab092, roughness: 0.88 });
  const bookTerra = mat({ color: 0xd29482, roughness: 0.88 });
  const pageEdge = mat({ color: 0xf4eee0, roughness: 0.90 });
  const mugMat = mat({ map: stonewareTexture('#e2d9ca'), color: 0xffffff, roughness: 0.85 });

  const W = 0.64;
  const D = 0.42;
  const H = 0.646;
  const legH = 0.165;
  const boxH = H - legH;
  const wallT = 0.028;

  // Seamless continuous rounded-corner outer cabinet shell!
  addPart(root, roundedCabinetShellGeo(W, boxH, D, wallT, 0.044), oak, [0, legH + boxH / 2, 0]);
  // Recessed back panel
  addPart(root, roundedBoxGeo(W - wallT * 2 + 0.006, boxH - wallT * 2 + 0.006, 0.018, 0.012), oakDark, [0, legH + boxH / 2, -D / 2 + 0.012]);

  // Mid shelf dividing open upper cubby & lower drawer
  const shelfY = legH + 0.242;
  addPart(root, roundedBoxGeo(W - wallT * 2 + 0.004, 0.022, D - 0.028, 0.006), oak, [0, shelfY, -0.004]);

  // Lower drawer front + turned brass knob
  const drH = shelfY - (legH + wallT) - 0.016;
  const drY = legH + wallT + drH / 2 + 0.004;
  addPart(root, roundedBoxGeo(W - wallT * 2 - 0.014, drH, 0.022, 0.008), oak, [0, drY, D / 2 - 0.016]);
  addPart(root, new T.CylinderGeometry(0.005, 0.005, 0.014, 10), brass, [0, drY, D / 2 - 0.001], [Math.PI / 2, 0, 0]);
  addPart(root, new T.SphereGeometry(0.013, 12, 10), brass, [0, drY, D / 2 + 0.010]);

  // Under-cabinet apron & 4 splayed tapered legs
  addPart(root, roundedBoxGeo(W - 0.14, 0.024, D - 0.12, 0.008), oakDark, [0, legH - 0.012, 0]);
  const legSpecs = [
    [[-W / 2 + 0.08, legH, D / 2 - 0.07], [-W / 2 + 0.04, 0, D / 2 - 0.03]],
    [[W / 2 - 0.08, legH, D / 2 - 0.07], [W / 2 - 0.04, 0, D / 2 - 0.03]],
    [[-W / 2 + 0.08, legH, -D / 2 + 0.07], [-W / 2 + 0.04, 0, -D / 2 + 0.03]],
    [[W / 2 - 0.08, legH, -D / 2 + 0.07], [W / 2 - 0.04, 0, -D / 2 + 0.03]],
  ];
  for (const [topP, botP] of legSpecs) {
    addSplayedLeg(root, oakDark, topP, botP, 0.020, 0.013);
  }

  // Tabletop accessories on local LEFT half (leaving right half clear for 3D projector)
  const lampAnchor = addPleatedLamp(root, -0.20, H, -0.07, 0.92);
  root.userData.lampAnchor = [lampAnchor.x, lampAnchor.y, lampAnchor.z];

  // Vintage hardcover books with page edges + lathe-turned ceramic mug
  addPart(root, roundedBoxGeo(0.145, 0.022, 0.105, 0.004), bookTerra, [-0.18, H + 0.011, 0.11], [0, 0.14, 0]);
  addPart(root, new T.BoxGeometry(0.136, 0.016, 0.098), pageEdge, [-0.178, H + 0.011, 0.113], [0, 0.14, 0]);
  addPart(root, roundedBoxGeo(0.134, 0.020, 0.098, 0.004), bookSage, [-0.185, H + 0.032, 0.105], [0, -0.08, 0]);
  addPart(root, new T.BoxGeometry(0.126, 0.014, 0.092), pageEdge, [-0.184, H + 0.032, 0.108], [0, -0.08, 0]);

  const mugPts = [
    [0.001, 0], [0.023, 0], [0.028, 0.016], [0.028, 0.050],
    [0.026, 0.054], [0.023, 0.054], [0.023, 0.008], [0.001, 0.008],
  ].map(([r, y]) => new T.Vector2(r, y));
  addPart(root, new T.LatheGeometry(mugPts, 18), mugMat, [-0.185, H + 0.042, 0.105]);
  addPart(root, new T.TorusGeometry(0.014, 0.0035, 8, 14, Math.PI), mugMat, [-0.158, H + 0.068, 0.105], [0, 0, -Math.PI / 2]);

  return batchByMaterial(root, 'nightstand');
}

function yellowWoodTexture() {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#efd287';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      const wave = Math.sin(y * 0.085) * 0.5 + Math.sin(y * 0.22) * 0.3;
      const a = 0.032 + 0.028 * (wave * 0.5 + 0.5);
      ctx.fillStyle = wave > 0 ? `rgba(168, 122, 42, ${a})` : `rgba(255, 246, 205, ${a * 0.9})`;
      ctx.fillRect(0, y, w, 2);
    }
    for (let i = 0; i < 28; i++) {
      const y = (i * 19) % h;
      ctx.strokeStyle = 'rgba(155, 110, 36, 0.08)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= w; x += 24) ctx.lineTo(x, y + Math.sin(x * 0.03 + i) * 2.4);
      ctx.stroke();
    }
  }, [2, 2]);
}

function vinylDiscTexture(labelColor = '#f2bcc0') {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    const cx = w / 2, cy = h / 2;
    ctx.fillStyle = '#1d1c1e';
    ctx.fillRect(0, 0, w, h);
    for (let r = 46; r < 124; r += 2.6) {
      ctx.strokeStyle = r % 8 < 3 ? 'rgba(255,255,255,0.065)' : 'rgba(255,255,255,0.025)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = labelColor;
    ctx.beginPath(); ctx.arc(cx, cy, 40, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(110,75,70,0.28)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, cy, 33, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#242022';
    ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
  }, [1, 1]);
}

function featuredAlbumArtTexture() {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#f4c8d0');
    grad.addColorStop(0.52, '#f9e3c8');
    grad.addColorStop(1, '#c8dff0');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    // Soft pastel clouds
    ctx.fillStyle = 'rgba(255, 250, 245, 0.55)';
    for (const [x, y, rx, ry] of [[60, 76, 48, 22], [185, 92, 54, 24], [128, 178, 72, 28], [46, 200, 42, 18]]) {
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    }
    // Delicate vintage heart/sparkle accent & cream border
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#c87c86';
    ctx.font = 'italic 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Dream', w / 2, 118);
    ctx.fillStyle = 'rgba(125, 96, 86, 0.72)';
    ctx.font = '13px Georgia, serif';
    ctx.fillText('SIDE A · 33 RPM', w / 2, 146);
  }, [1, 1]);
}

// ---------------------------------------------------------------------------
// 5. Right-Side Vinyl Record Cabinet + High-Craft Honey-Yellow Wooden Turntable
//    + Open Vinyl Record Cube & Featured LP Display (clear of right-wall projection)
// ---------------------------------------------------------------------------
export async function createSideCabinetModel() {
  const root = new T.Group();
  root.name = 'vinyl-record-cabinet-and-turntable-3d';

  const oak = oakMat('warm', 0xfff7ec);
  const oakDark = oakMat('warm', 0xefdec6);
  const yellowWood = mat({ map: yellowWoodTexture(), color: 0xfff8e2, roughness: 0.76, metalness: 0.02 });
  const yellowWoodDark = mat({ map: yellowWoodTexture(), color: 0xeed9a6, roughness: 0.80, metalness: 0.02 });
  const rattan = mat({ map: rattanTexture(), color: 0xf6e3bf, roughness: 0.90 });
  const trimLight = mat({ color: 0xecdbb9, roughness: 0.85 });
  const creamSuede = mat({ map: cottonLinenTexture('#f6eedd', 'rgba(175,155,125,0.10)'), color: 0xffffff, roughness: 0.92 });
  const deckDark = mat({ color: 0x3b3532, roughness: 0.82, metalness: 0.06 });
  const brushedMetal = mat({ color: 0xc8c2b6, roughness: 0.44, metalness: 0.62 });
  const brass = brassMat();
  const vinylMat = mat({ map: vinylDiscTexture('#f2bcc0'), color: 0xffffff, roughness: 0.48, metalness: 0.12 });
  const vinylDisplayMat = mat({ map: vinylDiscTexture('#f4d694'), color: 0xffffff, roughness: 0.48, metalness: 0.12 });
  const albumCoverMat = mat({ map: featuredAlbumArtTexture(), color: 0xffffff, roughness: 0.84 });
  const vaseMat = mat({ map: stonewareTexture('#ded5c4'), color: 0xffffff, roughness: 0.85 });
  const stemMat = mat({ color: 0x738d66, roughness: 0.84 });
  const leafMat = mat({ color: 0x839f74, roughness: 0.84 });
  const petalWhite = mat({ color: 0xfbf7ec, roughness: 0.88 });
  const flowerYellow = mat({ color: 0xebc45d, roughness: 0.84 });

  const W = 0.98;
  const D = 0.40;
  const H = 0.62;
  const legH = 0.16;
  const boxH = H - legH;
  const wallT = 0.026;

  // 1. Main Warm-Oak Continuous Rounded Record Cabinet (left: open LP bay, right: rattan door)
  addPart(root, roundedCabinetShellGeo(W, boxH, D, wallT, 0.042), oak, [0, legH + boxH / 2, 0]);
  addPart(root, roundedBoxGeo(W - wallT * 2 + 0.006, boxH - wallT * 2 + 0.006, 0.018, 0.010), oakDark, [0, legH + boxH / 2, -D / 2 + 0.012]);
  // Center vertical divider
  addPart(root, roundedBoxGeo(0.022, boxH - wallT * 2, D - 0.032, 0.005), oakDark, [0.02, legH + boxH / 2, -0.004]);

  // Left bay: slender wooden record divider + 9 upright colorful vinyl LP sleeves
  const bayFloorY = legH + wallT;
  addPart(root, roundedBoxGeo(0.014, boxH - wallT * 2 - 0.04, D - 0.06, 0.004), oakDark, [-0.24, legH + boxH / 2 - 0.01, -0.01]);
  const sleevePalette = [0xf2e8d5, 0xe8b8b2, 0xeed48f, 0xa8bece, 0xb7c9ab, 0xd99e86, 0xe9dfd0, 0xcab8d4, 0xd4b692];
  const sleeveMats = sleevePalette.map(hex => mat({ color: hex, roughness: 0.86 }));
  for (let i = 0; i < 9; i++) {
    const isRightSub = i >= 5;
    const baseX = isRightSub ? -0.215 + (i - 5) * 0.026 : -0.445 + i * 0.027;
    const lean = isRightSub ? -0.07 - (i - 5) * 0.012 : -0.05 - i * 0.015;
    addPart(root, roundedBoxGeo(0.010, 0.315, 0.315, 0.002, 0.001), sleeveMats[i], [baseX, bayFloorY + 0.160, 0.01], [0, 0, lean]);
  }

  // Right bay: recessed rattan door + light trim + turned brass knob
  const doorW = W / 2 - wallT - 0.028;
  const doorH = boxH - wallT * 2 - 0.014;
  const doorX = 0.02 + 0.011 + doorW / 2 + 0.005;
  const doorY = legH + boxH / 2;
  addPart(root, roundedBoxGeo(doorW, doorH, 0.022, 0.012), oak, [doorX, doorY, D / 2 - 0.016]);
  addPart(root, roundedBoxGeo(doorW - 0.064, doorH - 0.062, 0.010, 0.008), trimLight, [doorX, doorY, D / 2 - 0.005]);
  addPart(root, roundedBoxGeo(doorW - 0.082, doorH - 0.080, 0.008, 0.006), rattan, [doorX, doorY, D / 2 - 0.002]);
  addPart(root, new T.CylinderGeometry(0.004, 0.004, 0.014, 10), brass, [doorX - doorW / 2 + 0.022, doorY, D / 2 + 0.002], [Math.PI / 2, 0, 0]);
  addPart(root, new T.SphereGeometry(0.011, 12, 10), brass, [doorX - doorW / 2 + 0.022, doorY, D / 2 + 0.011]);

  // Under-cabinet apron & 4 splayed tapered oak legs
  addPart(root, roundedBoxGeo(W - 0.14, 0.024, D - 0.12, 0.008), oakDark, [0, legH - 0.012, 0]);
  const legSpecs = [
    [[-W / 2 + 0.09, legH, D / 2 - 0.06], [-W / 2 + 0.045, 0, D / 2 - 0.025]],
    [[W / 2 - 0.09, legH, D / 2 - 0.06], [W / 2 - 0.045, 0, D / 2 - 0.025]],
    [[-W / 2 + 0.09, legH, -D / 2 + 0.06], [-W / 2 + 0.045, 0, -D / 2 + 0.025]],
    [[W / 2 - 0.09, legH, -D / 2 + 0.06], [W / 2 - 0.045, 0, -D / 2 + 0.025]],
  ];
  for (const [topP, botP] of legSpecs) addSplayedLeg(root, oakDark, topP, botP, 0.021, 0.013);

  // 2. Tabletop Left Half: Open Wooden Vinyl Record Cube + Featured LP Cover & Peeking Disc!
  const cubeX = -0.28, cubeZ = -0.02, cubeW = 0.285, cubeH = 0.285, cubeD = 0.275, cT = 0.016;
  addPart(root, roundedCabinetShellGeo(cubeW, cubeH, cubeD, cT, 0.014), oakDark, [cubeX, H + cubeH / 2, cubeZ]);
  addPart(root, roundedBoxGeo(cubeW - cT * 2 + 0.004, cubeH - cT * 2 + 0.004, 0.012, 0.004), oak, [cubeX, H + cubeH / 2, cubeZ - cubeD / 2 + 0.008]);
  // 7 upright LP sleeves neatly leaning inside the tabletop cube
  for (let i = 0; i < 7; i++) {
    const sx = cubeX - cubeW / 2 + cT + 0.016 + i * 0.023;
    addPart(root, roundedBoxGeo(0.009, 0.238, 0.238, 0.002, 0.001), sleeveMats[(i + 2) % sleeveMats.length],
      [sx, H + cT + 0.121, cubeZ + 0.006], [0, 0, -0.06 - i * 0.014]);
  }
  // Wooden "Now Playing" display groove on top of the cube + featured LP cover + peeking vinyl disc
  const cubeTopY = H + cubeH;
  addPart(root, roundedBoxGeo(0.18, 0.012, 0.028, 0.004), oakDark, [cubeX, cubeTopY + 0.006, cubeZ + 0.02]);
  addPart(root, roundedBoxGeo(0.225, 0.225, 0.008, 0.003, 0.001), albumCoverMat, [cubeX - 0.028, cubeTopY + 0.118, cubeZ + 0.012], [-0.14, 0.06, 0]);
  // Half-exposed black vinyl LP peeking cleanly out from behind the featured sleeve!
  const peekingDisc = new T.CylinderGeometry(0.104, 0.104, 0.0035, 32);
  peekingDisc.rotateX(Math.PI / 2);
  addPart(root, peekingDisc, vinylDisplayMat, [cubeX + 0.056, cubeTopY + 0.118, cubeZ - 0.002], [-0.14, 0.06, 0]);

  // 3. Tabletop Right Half: High-Craft Honey-Yellow Wooden Vintage Suitcase Turntable!
  const tX = 0.14, tZ = 0.02, tW = 0.345, tH = 0.086, tD = 0.268;
  // Tiny rubber feet under turntable
  for (const fx of [-tW / 2 + 0.025, tW / 2 - 0.025]) {
    for (const fz of [-tD / 2 + 0.025, tD / 2 - 0.025]) {
      addPart(root, new T.CylinderGeometry(0.010, 0.009, 0.008, 10), deckDark, [tX + fx, H + 0.004, tZ + fz]);
    }
  }
  // Main honey-yellow wooden suitcase box
  addPart(root, roundedBoxGeo(tW, tH, tD, 0.016, 0.006), yellowWood, [tX, H + 0.008 + tH / 2, tZ]);
  // Dark recessed top platter deck
  const deckY = H + 0.008 + tH;
  addPart(root, roundedBoxGeo(tW - 0.032, 0.008, tD - 0.032, 0.010, 0.002), deckDark, [tX, deckY + 0.001, tZ]);
  // 4 brushed-brass lower corner protectors + front clasps + carry handle
  for (const cx of [-tW / 2 + 0.008, tW / 2 - 0.008]) {
    for (const cz of [-tD / 2 + 0.008, tD / 2 - 0.008]) {
      addPart(root, roundedBoxGeo(0.024, 0.022, 0.024, 0.005, 0.002), brass, [tX + cx, H + 0.020, tZ + cz]);
    }
  }
  for (const lx of [-0.095, 0.095]) {
    addPart(root, roundedBoxGeo(0.022, 0.030, 0.010, 0.003, 0.001), brass, [tX + lx, H + 0.056, tZ + tD / 2 + 0.004]);
  }
  // Suitcase front handle
  const handleCurve = new T.CatmullRomCurve3([
    new T.Vector3(tX - 0.052, H + 0.048, tZ + tD / 2 + 0.004),
    new T.Vector3(tX - 0.044, H + 0.048, tZ + tD / 2 + 0.026),
    new T.Vector3(tX + 0.044, H + 0.048, tZ + tD / 2 + 0.026),
    new T.Vector3(tX + 0.052, H + 0.048, tZ + tD / 2 + 0.004),
  ]);
  addPart(root, new T.TubeGeometry(handleCurve, 16, 0.0055, 8, false), yellowWoodDark);
  for (const hx of [-0.052, 0.052]) addPart(root, roundedBoxGeo(0.014, 0.018, 0.010, 0.003), brass, [tX + hx, H + 0.048, tZ + tD / 2 + 0.005]);

  // Hinged open honey-yellow wooden lid with cream suede lining & brass stay arm!
  const lidGroup = new T.Group();
  lidGroup.position.set(tX, deckY + 0.002, tZ - tD / 2 + 0.010);
  lidGroup.rotation.x = -0.14; // gracefully open slightly past vertical (~98 deg)
  const lidH = 0.255;
  addPart(lidGroup, roundedBoxGeo(tW, lidH, 0.024, 0.015, 0.005), yellowWood, [0, lidH / 2, 0]);
  addPart(lidGroup, roundedBoxGeo(tW - 0.036, lidH - 0.036, 0.008, 0.009, 0.002), creamSuede, [0, lidH / 2, 0.011]);
  // Tiny brass lid emblem & upper corner caps
  addPart(lidGroup, roundedBoxGeo(0.068, 0.010, 0.004, 0.002), brass, [0, lidH * 0.56, 0.015]);
  for (const cx of [-tW / 2 + 0.008, tW / 2 - 0.008]) {
    addPart(lidGroup, roundedBoxGeo(0.024, 0.024, 0.026, 0.005, 0.002), brass, [cx, lidH - 0.010, 0]);
  }
  root.add(lidGroup);
  // Brass side stay arm supporting the open lid
  addSplayedLeg(root, brass, [tX - tW / 2 + 0.022, deckY + 0.115, tZ - tD / 2 + 0.004], [tX - tW / 2 + 0.022, deckY + 0.005, tZ - 0.030], 0.0024, 0.0024);

  // Sculpted S-shaped metallic tonearm assembly (right side of deck)
  const armBaseX = tX + 0.118, armBaseZ = tZ - 0.062;
  addPart(root, new T.CylinderGeometry(0.022, 0.025, 0.016, 18), brushedMetal, [armBaseX, deckY + 0.011, armBaseZ]);
  addPart(root, new T.CylinderGeometry(0.011, 0.011, 0.026, 14), brass, [armBaseX, deckY + 0.024, armBaseZ]);
  // Counterweight cylinder behind pivot
  addPart(root, new T.CylinderGeometry(0.0095, 0.0095, 0.018, 12), brushedMetal, [armBaseX + 0.005, deckY + 0.030, armBaseZ - 0.022], [Math.PI / 2, 0, 0.12]);
  // Curved S-tonearm tube resting smoothly over the vinyl groove
  const armCurve = new T.CatmullRomCurve3([
    new T.Vector3(armBaseX, deckY + 0.030, armBaseZ - 0.016),
    new T.Vector3(armBaseX, deckY + 0.032, armBaseZ + 0.048),
    new T.Vector3(armBaseX - 0.018, deckY + 0.029, armBaseZ + 0.105),
    new T.Vector3(armBaseX - 0.056, deckY + 0.025, armBaseZ + 0.138),
  ]);
  addPart(root, new T.TubeGeometry(armCurve, 22, 0.0028, 8, false), brushedMetal);
  // Angled cartridge headshell & tonearm rest post
  addPart(root, roundedBoxGeo(0.014, 0.009, 0.026, 0.003, 0.001), deckDark, [armBaseX - 0.062, deckY + 0.023, armBaseZ + 0.144], [0, 0.58, 0]);
  addPart(root, new T.CylinderGeometry(0.003, 0.004, 0.024, 8), brushedMetal, [armBaseX + 0.010, deckY + 0.015, armBaseZ + 0.056]);

  // Brass rotary volume/speed knobs on front-right of deck
  for (const [kx, kz] of [[tX + 0.120, tZ + 0.072], [tX + 0.120, tZ + 0.104]]) {
    addPart(root, new T.CylinderGeometry(0.0105, 0.0115, 0.014, 14), brass, [kx, deckY + 0.010, kz]);
  }

  // 4. Petite Ceramic Chamomile Bud Vase tucked on far-right corner of cabinet
  const vX = 0.405, vZ = -0.075;
  const vaseProfile = [
    [0.001, 0], [0.024, 0], [0.036, 0.030], [0.037, 0.052],
    [0.029, 0.074], [0.017, 0.092], [0.021, 0.104], [0.018, 0.106], [0.014, 0.092], [0.001, 0.088],
  ].map(([r, y]) => new T.Vector2(r, y));
  addPart(root, new T.LatheGeometry(vaseProfile, 18), vaseMat, [vX, H, vZ]);

  const petalShape = new T.Shape();
  petalShape.moveTo(0, 0);
  petalShape.quadraticCurveTo(0.0034, 0.005, 0.0022, 0.011);
  petalShape.quadraticCurveTo(0, 0.014, -0.0022, 0.011);
  petalShape.quadraticCurveTo(-0.0034, 0.005, 0, 0);
  const petalGeo = new T.ExtrudeGeometry(petalShape, { depth: 0.0012, bevelEnabled: true, bevelThickness: 0.0004, bevelSize: 0.0004, bevelSegments: 1, curveSegments: 4 });
  petalGeo.rotateX(Math.PI / 2);
  const smallLeafGeo = createSucculentLeafGeo(0.022, 0.008, 0.002);
  const discPts = [[0.001, 0], [0.0054, 0], [0.0058, 0.0022], [0.0042, 0.0046], [0.001, 0.0052]].map(([r, y]) => new T.Vector2(r, y));
  const flowerDiscGeo = new T.LatheGeometry(discPts, 10);

  for (const [fx, fy, fz, rz, rx] of [
    [0.0, 0.215, 0.0, 0.06, 0.05],
    [-0.034, 0.198, 0.014, -0.28, 0.14],
    [0.036, 0.204, -0.012, 0.26, -0.14],
    [-0.016, 0.226, -0.024, -0.16, -0.18],
    [0.024, 0.188, 0.026, 0.18, 0.20],
  ]) {
    const stemCurve = new T.CatmullRomCurve3([
      new T.Vector3(vX, H + 0.090, vZ),
      new T.Vector3(vX + fx * 0.45, H + 0.090 + (fy - 0.090) * 0.58, vZ + fz * 0.45),
      new T.Vector3(vX + fx, H + fy, vZ + fz),
    ]);
    addPart(root, new T.TubeGeometry(stemCurve, 9, 0.0018, 6, false), stemMat);
    const midPt = stemCurve.getPoint(0.55);
    addPart(root, smallLeafGeo.clone(), leafMat, [midPt.x, midPt.y, midPt.z], [0.8 + rx, Math.atan2(fx, fz), rz]);
    const head = new T.Group();
    head.position.set(vX + fx, H + fy + 0.003, vZ + fz);
    head.rotation.set(rx * 0.6, 0, rz * 0.6);
    addPart(head, flowerDiscGeo.clone(), flowerYellow);
    for (let p = 0; p < 8; p++) {
      const pa = (p / 8) * Math.PI * 2;
      const pHolder = new T.Group();
      pHolder.rotation.y = pa;
      addPart(pHolder, petalGeo.clone(), petalWhite, [0, 0.001, 0.0035], [0.14, 0, 0]);
      head.add(pHolder);
    }
    root.add(head);
  }
  petalGeo.dispose();
  smallLeafGeo.dispose();
  flowerDiscGeo.dispose();

  // Batch all static parts first, then attach separate spinning vinyl platter!
  batchByMaterial(root, 'vinyl-cabinet');

  // Independent spinning vinyl platter + brushed rim + brass spindle
  const platterGroup = new T.Group();
  platterGroup.name = 'turntable-platter';
  platterGroup.position.set(tX - 0.032, deckY + 0.008, tZ + 0.008);
  const rim = new T.Mesh(new T.CylinderGeometry(0.104, 0.107, 0.009, 32), brushedMetal);
  rim.userData.keepSeparate = true;
  const disc = new T.Mesh(new T.CylinderGeometry(0.102, 0.102, 0.003, 32), vinylMat);
  disc.name = 'turntable-record';
  disc.position.y = 0.006;
  disc.userData.keepSeparate = true;
  const spindle = new T.Mesh(new T.CylinderGeometry(0.0035, 0.0035, 0.016, 10), brass);
  spindle.position.y = 0.011;
  spindle.userData.keepSeparate = true;
  platterGroup.add(rim, disc, spindle);
  root.add(platterGroup);
  root.userData.turntableBounds = new T.Box3(
    new T.Vector3(tX - tW / 2 - 0.014, H + 0.002, tZ - tD / 2 - 0.06),
    new T.Vector3(tX + tW / 2 + 0.014, deckY + lidH + 0.015, tZ + tD / 2 + 0.033)
  );

  return root;
}
