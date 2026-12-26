import * as T from 'three';
import { PROJECTION } from './projection.js';

function makeSoftGlowTexture(size = 64, inner = 'rgba(255,244,218,0.95)', outer = 'rgba(255,220,165,0)') {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner);
  g.addColorStop(0.42, 'rgba(255,232,188,0.45)');
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function makeVolumetricRayTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  // Vertical gradient: v=0 (near lens, bright) -> v=1 (near wall screen, soft diffused)
  const vg = ctx.createLinearGradient(0, 0, 0, 256);
  vg.addColorStop(0.0, 'rgba(255,248,228,0.92)');
  vg.addColorStop(0.18, 'rgba(255,240,208,0.62)');
  vg.addColorStop(0.58, 'rgba(255,232,192,0.28)');
  vg.addColorStop(0.92, 'rgba(255,228,186,0.12)');
  vg.addColorStop(1.0, 'rgba(255,228,186,0.03)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle vertical light-shaft streaks along the beam
  ctx.globalCompositeOperation = 'lighter';
  const streaks = [
    [0.18, 0.08, 0.14],
    [0.36, 0.12, 0.18],
    [0.54, 0.14, 0.22],
    [0.72, 0.10, 0.16],
    [0.86, 0.08, 0.12],
  ];
  for (const [cx, w, alpha] of streaks) {
    const sg = ctx.createLinearGradient((cx - w) * 256, 0, (cx + w) * 256, 0);
    sg.addColorStop(0, 'rgba(255,244,215,0)');
    sg.addColorStop(0.5, `rgba(255,244,215,${alpha})`);
    sg.addColorStop(1, 'rgba(255,244,215,0)');
    ctx.fillStyle = sg;
    ctx.fillRect((cx - w) * 256, 0, w * 512, 256);
  }

  // Soft edge feathering on left & right boundaries of each frustum face
  ctx.globalCompositeOperation = 'destination-in';
  const hg = ctx.createLinearGradient(0, 0, 256, 0);
  hg.addColorStop(0.0, 'rgba(255,255,255,0.05)');
  hg.addColorStop(0.18, 'rgba(255,255,255,0.95)');
  hg.addColorStop(0.82, 'rgba(255,255,255,0.95)');
  hg.addColorStop(1.0, 'rgba(255,255,255,0.05)');
  ctx.fillStyle = hg;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function makeScreenHaloTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 80, 26, 128, 80, 126);
  g.addColorStop(0, 'rgba(255,242,212,0.52)');
  g.addColorStop(0.62, 'rgba(255,232,192,0.22)');
  g.addColorStop(1, 'rgba(255,220,170,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 160);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

// Build a 4-sided rectangular frustum connecting projector lens aperture to right-wall screen corners
function buildRectFrustumGeometry(lensCenter, screenCenter, lensW, lensH, screenW, screenH) {
  const lx = lensCenter.x, ly = lensCenter.y, lz = lensCenter.z;
  const sx = screenCenter.x, sy = screenCenter.y, sz = screenCenter.z;

  // Lens aperture corners (facing +X toward right wall)
  const lTL = [lx, ly + lensH / 2, lz - lensW / 2];
  const lTR = [lx, ly + lensH / 2, lz + lensW / 2];
  const lBR = [lx, ly - lensH / 2, lz + lensW / 2];
  const lBL = [lx, ly - lensH / 2, lz - lensW / 2];

  // Screen corners on right wall (facing -X)
  const sTL = [sx, sy + screenH / 2, sz - screenW / 2];
  const sTR = [sx, sy + screenH / 2, sz + screenW / 2];
  const sBR = [sx, sy - screenH / 2, sz + screenW / 2];
  const sBL = [sx, sy - screenH / 2, sz - screenW / 2];

  const quads = [
    [lTL, lTR, sTR, sTL], // top face
    [lTR, lBR, sBR, sTR], // front/south face (most visible from 3/4 cinema camera!)
    [lBR, lBL, sBL, sBR], // bottom face
    [lBL, lTL, sTL, sBL], // back/north face
  ];

  const positions = [];
  const uvs = [];
  const indices = [];
  let vBase = 0;

  for (const [a, b, c, d] of quads) {
    positions.push(...a, ...b, ...c, ...d);
    // v=1 at lens (top of canvas), v=0 at screen (bottom of canvas)
    uvs.push(0, 1, 1, 1, 1, 0, 0, 0);
    indices.push(vBase, vBase + 1, vBase + 2, vBase, vBase + 2, vBase + 3);
    vBase += 4;
  }

  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function createRoomEffects(scene) {
  const root = new T.Group();
  root.name = 'immersive-room-effects';
  scene.add(root);

  const glowTex = makeSoftGlowTexture(64);
  const rayTex = makeVolumetricRayTexture();
  const haloTex = makeScreenHaloTexture();

  // -------------------------------------------------------------------------
  // 1. Cinema Rectangular Volumetric Projector Beam + Lens Flare + Dust Motes
  // -------------------------------------------------------------------------
  const lensPos = new T.Vector3(-1.68, 0.89, -0.47);
  const screenPos = new T.Vector3(PROJECTION.position[0] - 0.01, PROJECTION.position[1], PROJECTION.position[2]);

  const projGroup = new T.Group();
  projGroup.name = 'projector-light-beam';
  projGroup.visible = false;

  // Outer soft atmospheric frustum
  const outerGeo = buildRectFrustumGeometry(
    lensPos, screenPos,
    0.055, 0.036,
    PROJECTION.width * 1.04, PROJECTION.height * 1.04,
  );
  const outerMat = new T.MeshBasicMaterial({
    map: rayTex,
    color: 0xffecd0,
    transparent: true,
    opacity: 0,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const outerBeam = new T.Mesh(outerGeo, outerMat);
  outerBeam.raycast = () => {};
  projGroup.add(outerBeam);

  // Inner concentrated light-shaft frustum
  const innerGeo = buildRectFrustumGeometry(
    lensPos, screenPos,
    0.032, 0.020,
    PROJECTION.width * 0.78, PROJECTION.height * 0.78,
  );
  const innerMat = new T.MeshBasicMaterial({
    map: rayTex,
    color: 0xfff5e2,
    transparent: true,
    opacity: 0,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const innerBeam = new T.Mesh(innerGeo, innerMat);
  innerBeam.raycast = () => {};
  projGroup.add(innerBeam);

  // Bright warm lens flare right at the projector lens
  const lensFlareMat = new T.SpriteMaterial({
    map: glowTex,
    color: 0xfff7e6,
    transparent: true,
    opacity: 0,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  const lensFlare = new T.Sprite(lensFlareMat);
  lensFlare.position.copy(lensPos);
  lensFlare.scale.set(0.32, 0.32, 1);
  lensFlare.raycast = () => {};
  projGroup.add(lensFlare);

  // Soft warm light-spill halo around the right-wall projected video
  const screenHaloMat = new T.MeshBasicMaterial({
    map: haloTex,
    color: 0xffe9c6,
    transparent: true,
    opacity: 0,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const screenHalo = new T.Mesh(new T.PlaneGeometry(PROJECTION.width * 1.32, PROJECTION.height * 1.38), screenHaloMat);
  screenHalo.position.set(PROJECTION.position[0] + 0.004, PROJECTION.position[1], PROJECTION.position[2]);
  screenHalo.rotation.y = -Math.PI / 2;
  screenHalo.raycast = () => {};
  projGroup.add(screenHalo);

  // Fine drifting dust motes inside the rectangular frustum
  const dustCount = 68;
  const dustPos = new Float32Array(dustCount * 3);
  const dustSeeds = [];
  for (let i = 0; i < dustCount; i++) {
    const t = 0.06 + Math.random() * 0.88;
    const u = (Math.random() - 0.5) * 0.92; // horizontal normalized inside frustum
    const v = (Math.random() - 0.5) * 0.92; // vertical normalized inside frustum
    dustSeeds.push({ t, u, v, speed: 0.22 + Math.random() * 0.42, phase: Math.random() * Math.PI * 2 });
  }
  const dustGeo = new T.BufferGeometry();
  dustGeo.setAttribute('position', new T.BufferAttribute(dustPos, 3));
  const dustMat = new T.PointsMaterial({
    map: glowTex,
    color: 0xfff4da,
    size: 0.028,
    transparent: true,
    opacity: 0,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  const dustPoints = new T.Points(dustGeo, dustMat);
  dustPoints.raycast = () => {};
  projGroup.add(dustPoints);

  // Subtle warm point light bounced from the projected screen onto nearby right wall/shelf
  const screenBounceLight = new T.PointLight(0xffe6bd, 0, 3.4, 1.8);
  screenBounceLight.position.set(PROJECTION.position[0] - 0.35, PROJECTION.position[1], PROJECTION.position[2]);
  projGroup.add(screenBounceLight);

  root.add(projGroup);

  let beamTarget = 0;
  let beamAlpha = 0;

  // -------------------------------------------------------------------------
  // 2. Warm Gold & Pastel Celebration Confetti Shower
  // -------------------------------------------------------------------------
  const confettiGroup = new T.Group();
  confettiGroup.name = 'celebration-confetti';
  confettiGroup.visible = false;
  root.add(confettiGroup);

  const confettiColors = [0xf7d683, 0xf6b8c4, 0xfef4dc, 0xb8dfc2, 0xd8c4ec, 0xf5ba8a];
  const confettiGeo = new T.PlaneGeometry(0.026, 0.016);
  const confettiPieces = [];
  for (let i = 0; i < 72; i++) {
    const mat = new T.MeshBasicMaterial({
      color: confettiColors[i % confettiColors.length],
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });
    const m = new T.Mesh(confettiGeo, mat);
    m.raycast = () => {};
    confettiGroup.add(m);
    confettiPieces.push({
      mesh: m,
      vx: 0, vy: 0, vz: 0,
      rx: 0, ry: 0, rz: 0,
      sway: 0, phase: 0, life: 0, maxLife: 1,
    });
  }
  let confettiActive = false;

  function triggerCelebration(centerX = 0.3, centerZ = -0.6) {
    confettiActive = true;
    confettiGroup.visible = true;
    for (const p of confettiPieces) {
      p.mesh.position.set(
        centerX + (Math.random() - 0.5) * 2.8,
        1.85 + Math.random() * 0.72,
        centerZ + (Math.random() - 0.5) * 2.4,
      );
      p.vx = (Math.random() - 0.5) * 0.32;
      p.vy = 0.16 + Math.random() * 0.36;
      p.vz = (Math.random() - 0.5) * 0.32;
      p.rx = (Math.random() - 0.5) * 5.0;
      p.ry = (Math.random() - 0.5) * 5.0;
      p.rz = (Math.random() - 0.5) * 4.2;
      p.sway = 0.24 + Math.random() * 0.42;
      p.phase = Math.random() * Math.PI * 2;
      p.life = 0;
      p.maxLife = 3.8 + Math.random() * 2.5;
      p.mesh.material.opacity = 0.94;
      p.mesh.visible = true;
    }
  }

  function triggerMiniSparkle(centerX, centerY, centerZ) {
    confettiActive = true;
    confettiGroup.visible = true;
    let spawned = 0;
    for (const p of confettiPieces) {
      if (spawned >= 16) break;
      if (p.mesh.visible && p.life < p.maxLife * 0.7) continue;
      spawned++;
      p.mesh.position.set(
        centerX + (Math.random() - 0.5) * 0.28,
        centerY + 0.16 + Math.random() * 0.14,
        centerZ + (Math.random() - 0.5) * 0.28,
      );
      p.vx = (Math.random() - 0.5) * 0.42;
      p.vy = 0.42 + Math.random() * 0.36;
      p.vz = (Math.random() - 0.5) * 0.42;
      p.rx = (Math.random() - 0.5) * 6.5;
      p.ry = (Math.random() - 0.5) * 6.5;
      p.rz = (Math.random() - 0.5) * 5.2;
      p.sway = 0.20 + Math.random() * 0.28;
      p.phase = Math.random() * Math.PI * 2;
      p.life = 0;
      p.maxLife = 1.6 + Math.random() * 0.9;
      p.mesh.material.opacity = 0.92;
      p.mesh.visible = true;
    }
  }

  return {
    setProjectionBeam(active) {
      beamTarget = active ? 1 : 0;
      if (active) projGroup.visible = true;
    },
    triggerCelebration,
    triggerMiniSparkle,
    update(dt, nowMs) {
      const tSec = nowMs * 0.001;

      // 1. Volumetric rectangular projector beam + dust motes
      if (beamAlpha !== beamTarget) {
        const rate = beamTarget > beamAlpha ? 1.8 : 2.8;
        beamAlpha += (beamTarget - beamAlpha) * Math.min(1, dt * rate * 3);
        if (Math.abs(beamAlpha - beamTarget) < 0.005) beamAlpha = beamTarget;
        if (beamAlpha <= 0.005 && beamTarget === 0) projGroup.visible = false;
      }
      if (projGroup.visible) {
        const flicker = 0.93 + Math.sin(tSec * 24.0) * 0.035 + Math.sin(tSec * 11.3) * 0.025;
        outerMat.opacity = beamAlpha * 0.25 * flicker;
        innerMat.opacity = beamAlpha * 0.18 * flicker;
        lensFlareMat.opacity = beamAlpha * 0.88 * flicker;
        lensFlare.scale.setScalar(0.28 + Math.sin(tSec * 18.0) * 0.02);
        screenHaloMat.opacity = beamAlpha * 0.58 * flicker;
        screenBounceLight.intensity = beamAlpha * 0.85 * flicker;
        dustMat.opacity = beamAlpha * 0.62 * flicker;

        const posAttr = dustGeo.attributes.position;
        for (let i = 0; i < dustCount; i++) {
          const s = dustSeeds[i];
          const cx = lensPos.x + (screenPos.x - lensPos.x) * s.t;
          const cy = lensPos.y + (screenPos.y - lensPos.y) * s.t;
          const cz = lensPos.z + (screenPos.z - lensPos.z) * s.t;
          const halfW = (0.04 + PROJECTION.width * s.t) * 0.46;
          const halfH = (0.03 + PROJECTION.height * s.t) * 0.46;
          const driftY = Math.sin(tSec * s.speed + s.phase) * 0.035;
          const driftZ = Math.cos(tSec * s.speed * 0.8 + s.phase) * 0.035;
          posAttr.setXYZ(i, cx, cy + s.v * halfH + driftY, cz + s.u * halfW + driftZ);
        }
        posAttr.needsUpdate = true;
      }

      // 2. Celebration confetti
      if (confettiActive) {
        let aliveCount = 0;
        for (const p of confettiPieces) {
          p.life += dt;
          if (p.life >= p.maxLife || p.mesh.position.y < 0.08) {
            p.mesh.visible = false;
            continue;
          }
          aliveCount++;
          p.vy -= 0.40 * dt;
          p.vy = Math.max(p.vy, -0.44);
          p.mesh.position.x += (p.vx + Math.sin(tSec * 2.6 + p.phase) * p.sway * 0.38) * dt;
          p.mesh.position.y += p.vy * dt;
          p.mesh.position.z += (p.vz + Math.cos(tSec * 2.2 + p.phase) * p.sway * 0.38) * dt;
          p.mesh.rotation.x += p.rx * dt;
          p.mesh.rotation.y += p.ry * dt;
          p.mesh.rotation.z += p.rz * dt;
          const fadeStart = p.maxLife * 0.72;
          if (p.life > fadeStart) {
            p.mesh.material.opacity = Math.max(0, 0.94 * (1 - (p.life - fadeStart) / (p.maxLife - fadeStart)));
          }
        }
        if (aliveCount === 0) {
          confettiActive = false;
          confettiGroup.visible = false;
        }
      }
    },
  };
}
