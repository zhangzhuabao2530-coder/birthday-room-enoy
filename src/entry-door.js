import * as T from 'three';
import { ROOM } from './architecture.js';

function makeDoorWoodTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 256, 512);
  g.addColorStop(0, '#f3e7d4');
  g.addColorStop(0.5, '#ecdec8');
  g.addColorStop(1, '#e4d3ba');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 512);

  // Subtle vertical brushed wood grain
  ctx.strokeStyle = 'rgba(138, 112, 86, 0.08)';
  ctx.lineWidth = 1.5;
  for (let x = 6; x < 256; x += 9) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + 2, 170, x - 2, 340, x + 1, 512);
    ctx.stroke();
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function makeDoorSignTexture() {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 320;
  c.height = 200;
  const ctx = c.getContext('2d');

  // Warm handmade cardstock
  ctx.fillStyle = '#faf3e6';
  ctx.fillRect(0, 0, 320, 200);
  ctx.strokeStyle = '#c8aa8a';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 300, 180);
  ctx.strokeStyle = 'rgba(200, 170, 138, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(18, 18, 284, 164);

  // Small festive stars
  ctx.fillStyle = '#d9986c';
  ctx.font = '18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('✦   12月20日   ✦', 160, 56);

  // Main handwritten birthday text
  ctx.fillStyle = '#4a3529';
  ctx.font = 'bold 34px "Microsoft YaHei", "PingFang SC", sans-serif';
  ctx.fillText('生日快乐', 160, 114);

  // Subtle subtitle
  ctx.fillStyle = '#8b6f5c';
  ctx.font = '16px "Microsoft YaHei", "PingFang SC", sans-serif';
  ctx.fillText('轻轻推开房门', 160, 154);

  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function makeWarmSeamTexture(horizontal = false) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = horizontal ? 256 : 64;
  c.height = horizontal ? 64 : 256;
  const ctx = c.getContext('2d');
  const g = horizontal
    ? ctx.createLinearGradient(0, 64, 0, 0)
    : ctx.createLinearGradient(64, 0, 0, 0);
  g.addColorStop(0, 'rgba(255, 224, 162, 0.85)');
  g.addColorStop(0.35, 'rgba(255, 212, 142, 0.35)');
  g.addColorStop(1, 'rgba(255, 200, 125, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, c.width, c.height);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

export function createEntryDoor(scene) {
  const doorX = 0.85;
  const doorWidth = 1.04;
  const doorHeight = 2.12;
  const doorZ = ROOM.length / 2;

  const root = new T.Group();
  root.name = 'entry-door-3d';
  scene.add(root);

  // Hinge positioned at left jamb so the door swings smoothly inward into the room
  const hinge = new T.Group();
  hinge.name = 'entry-door-hinge';
  hinge.position.set(doorX - doorWidth / 2, 0, doorZ);
  root.add(hinge);

  const woodMat = new T.MeshStandardMaterial({
    map: makeDoorWoodTexture(),
    color: 0xfff8ee,
    roughness: 0.84,
    metalness: 0.02,
  });
  const trimMat = new T.MeshStandardMaterial({
    color: 0xe3d1b7,
    roughness: 0.86,
    metalness: 0.02,
  });
  const recessMat = new T.MeshStandardMaterial({
    color: 0xdbc5a7,
    roughness: 0.9,
    metalness: 0.01,
  });
  const brassMat = new T.MeshStandardMaterial({
    color: 0xd4ae6a,
    roughness: 0.38,
    metalness: 0.62,
    emissive: 0x5c3c12,
    emissiveIntensity: 0.25,
  });
  const twineMat = new T.MeshStandardMaterial({
    color: 0x9c7b5c,
    roughness: 0.92,
  });

  // Main door slab
  const slab = new T.Mesh(new T.BoxGeometry(doorWidth, doorHeight, 0.044), woodMat);
  slab.position.set(doorWidth / 2, doorHeight / 2, 0);
  hinge.add(slab);

  // Classic two-panel recessed molding on both front (+Z) and back (-Z) faces
  function addPanelInset(cy, ph, zSign) {
    const pw = 0.68;
    const zBase = zSign * 0.022;
    const frame = new T.Mesh(new T.BoxGeometry(pw + 0.05, ph + 0.05, 0.012), trimMat);
    frame.position.set(doorWidth / 2, cy, zBase + zSign * 0.004);
    const inner = new T.Mesh(new T.BoxGeometry(pw, ph, 0.008), recessMat);
    inner.position.set(doorWidth / 2, cy, zBase + zSign * 0.007);
    hinge.add(frame, inner);
  }
  addPanelInset(1.48, 0.78, 1);
  addPanelInset(0.56, 0.66, 1);
  addPanelInset(1.48, 0.78, -1);
  addPanelInset(0.56, 0.66, -1);

  // Brass doorknob & backplate (both sides)
  const knobX = doorWidth - 0.13;
  const knobY = 0.99;
  for (const zSign of [1, -1]) {
    const plate = new T.Mesh(new T.CylinderGeometry(0.032, 0.035, 0.008, 18), brassMat);
    plate.rotation.x = Math.PI / 2;
    plate.position.set(knobX, knobY, zSign * 0.026);
    const stem = new T.Mesh(new T.CylinderGeometry(0.011, 0.013, 0.036, 12), brassMat);
    stem.rotation.x = Math.PI / 2;
    stem.position.set(knobX, knobY, zSign * 0.044);
    const knob = new T.Mesh(new T.SphereGeometry(0.028, 18, 14), brassMat);
    knob.position.set(knobX, knobY, zSign * 0.068);
    hinge.add(plate, stem, knob);
  }

  // Handwritten birthday wooden/cardstock door sign hanging on the hallway side (+Z)
  const signGroup = new T.Group();
  signGroup.position.set(doorWidth / 2, 1.48, 0.038);
  signGroup.rotation.z = -0.035;

  const nail = new T.Mesh(new T.CylinderGeometry(0.006, 0.006, 0.014, 10), brassMat);
  nail.rotation.x = Math.PI / 2;
  nail.position.set(0, 0.165, 0.002);
  signGroup.add(nail);

  for (const dir of [-1, 1]) {
    const cord = new T.Mesh(new T.CylinderGeometry(0.0022, 0.0022, 0.125, 6), twineMat);
    cord.position.set(dir * 0.055, 0.128, 0.001);
    cord.rotation.z = dir * 0.72;
    signGroup.add(cord);
  }

  const signBoard = new T.Mesh(
    new T.BoxGeometry(0.32, 0.20, 0.008),
    new T.MeshStandardMaterial({ map: makeDoorSignTexture(), roughness: 0.85, metalness: 0.02 }),
  );
  signBoard.position.set(0, 0, 0.004);
  signGroup.add(signBoard);
  hinge.add(signGroup);

  // Subtle warm light seeping through bottom & right door seam while closed
  const seamGroup = new T.Group();
  const bottomSeamMat = new T.MeshBasicMaterial({
    map: makeWarmSeamTexture(true),
    color: 0xffd794,
    transparent: true,
    opacity: 0.65,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const bottomSeam = new T.Mesh(new T.PlaneGeometry(doorWidth, 0.34), bottomSeamMat);
  bottomSeam.rotation.x = -Math.PI / 2;
  bottomSeam.position.set(doorX, 0.004, doorZ + 0.18);
  bottomSeam.raycast = () => {};

  const sideSeamMat = new T.MeshBasicMaterial({
    map: makeWarmSeamTexture(false),
    color: 0xffd794,
    transparent: true,
    opacity: 0.45,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const sideSeam = new T.Mesh(new T.PlaneGeometry(0.16, doorHeight - 0.04), sideSeamMat);
  sideSeam.position.set(doorX + doorWidth / 2 - 0.06, doorHeight / 2, doorZ + 0.032);
  sideSeam.raycast = () => {};
  seamGroup.add(bottomSeam, sideSeam);
  root.add(seamGroup);

  // Subtle hallway warm fill light so the wooden door & birthday sign look cozy and inviting
  const hallDoorLight = new T.PointLight(0xffdfb0, 1.35, 3.6, 1.5);
  hallDoorLight.position.set(doorX, 1.65, doorZ + 1.15);
  root.add(hallDoorLight);

  let state = 'closed'; // 'closed' | 'opening' | 'open'
  let progress = 0;
  let midFired = false;
  let onMidCallback = null;
  const openDuration = 1.45;
  const targetAngle = -1.62; // ~93 degrees inward

  const interactiveMeshes = [slab, signBoard];

  return {
    group: root,
    interactiveMeshes,
    get isOpen() {
      return state !== 'closed';
    },
    open(onMidOpen) {
      if (state !== 'closed') return;
      state = 'opening';
      progress = 0;
      midFired = false;
      onMidCallback = onMidOpen ?? null;
    },
    update(dt, nowMs) {
      const tSec = nowMs * 0.001;
      if (state === 'closed') {
        const breathe = 0.5 + 0.5 * Math.sin(tSec * 2.1);
        brassMat.emissiveIntensity = 0.20 + breathe * 0.32;
        bottomSeamMat.opacity = 0.48 + breathe * 0.22;
        sideSeamMat.opacity = 0.30 + breathe * 0.18;
        signGroup.rotation.z = -0.035 + Math.sin(tSec * 1.2) * 0.012;
      } else if (state === 'opening') {
        progress = Math.min(1, progress + dt / openDuration);
        // Smooth quintic ease-in-out
        const s = progress * progress * progress * (progress * (progress * 6 - 15) + 10);
        hinge.rotation.y = targetAngle * s;
        // Gentle sway on the hanging sign as the door swings
        signGroup.rotation.z = -0.035 + Math.sin(progress * Math.PI * 2.2) * 0.07 * (1 - progress);
        // Fade door seam & hallway bulb as door opens
        const fade = Math.max(0, 1 - progress * 2.1);
        bottomSeamMat.opacity = 0.65 * fade;
        sideSeamMat.opacity = 0.45 * fade;
        hallDoorLight.intensity = 1.35 * (1 - s * 0.85);
        if (!midFired && progress >= 0.46) {
          midFired = true;
          onMidCallback?.();
        }
        if (progress >= 1) {
          state = 'open';
          seamGroup.visible = false;
          brassMat.emissiveIntensity = 0.1;
          hallDoorLight.intensity = 0.18;
        }
      }
    },
  };
}
