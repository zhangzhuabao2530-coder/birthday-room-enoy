import * as T from 'three';
import { MEMORY_PHOTOS } from './memory-photos.js';

const photoLoads = new Map();

function loadPhoto(src) {
  if (!photoLoads.has(src)) photoLoads.set(src, new T.ImageLoader().loadAsync(src));
  return photoLoads.get(src);
}

function makePhotoCanvas(width, height, photoIndex, draw) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  draw(ctx, width, height, null);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  setTimeout(() => {
    loadPhoto(MEMORY_PHOTOS[photoIndex].src).then(image => {
      draw(ctx, width, height, image);
      texture.needsUpdate = true;
    }).catch(error => console.warn('Could not load a photo wall print', error));
  }, 600 + photoIndex * 60);
  return texture;
}

function paintPhoto(ctx, image, x, y, width, height, aspect = width / height) {
  if (!image) return;
  const cropWidth = Math.min(image.width, image.height * aspect);
  const cropHeight = cropWidth / aspect;
  ctx.drawImage(image, (image.width - cropWidth) / 2, (image.height - cropHeight) / 2,
    cropWidth, cropHeight, x, y, width, height);
}

function makePolaroidTexture(kind, caption) {
  return makePhotoCanvas(192, 256, kind, (ctx, w, h, image) => {
    ctx.fillStyle = '#faf6ee';
    ctx.fillRect(0, 0, w, h);
    paintPhoto(ctx, image, 12, 12, w - 24, h - 42);
    if (caption) {
      ctx.fillStyle = 'rgba(115, 96, 82, 0.72)';
      ctx.font = 'italic 15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(caption, w / 2, h - 13);
    }
  });
}

function makePostcardTexture(kind, title, aspect) {
  return makePhotoCanvas(224, Math.round(224 / aspect), kind, (ctx, w, h, image) => {
    ctx.fillStyle = '#f8f2e6';
    ctx.fillRect(0, 0, w, h);
    paintPhoto(ctx, image, 10, 10, w - 20, h - 20);
    ctx.fillStyle = 'rgba(255, 250, 240, 0.88)';
    ctx.font = 'italic 16px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(title, 18, h - 18);
  });
}

function createWashiTape(colorHex, length = 0.044, width = 0.013) {
  const geo = new T.BoxGeometry(length, width, 0.0014);
  const mat = new T.MeshStandardMaterial({
    color: colorHex, roughness: 0.88, metalness: 0.0, transparent: true, opacity: 0.78,
  });
  return new T.Mesh(geo, mat);
}

function addSoftDropShadow(parent, w, h) {
  const geo = new T.PlaneGeometry(w + 0.014, h + 0.014);
  const mat = new T.MeshBasicMaterial({ color: 0x2c221d, transparent: true, opacity: 0.14, depthWrite: false });
  const sh = new T.Mesh(geo, mat);
  sh.position.set(0.004, -0.005, -0.002);
  parent.add(sh);
}

// ---------------------------------------------------------------------------
// 3D Polaroid, Postcard, Photo & Wooden Frame Gallery Wall
// Mounted on east-paper-wall above the vinyl record cabinet (strictly clear
// of right-wall projection z <= 0.07).
// ---------------------------------------------------------------------------
export function createPhotoWall() {
  const root = new T.Group();
  root.name = 'right-wall-polaroid-gallery-3d';

  const frameOak = new T.MeshStandardMaterial({ color: 0xdfbe93, roughness: 0.82, metalness: 0.02 });
  const frameWalnut = new T.MeshStandardMaterial({ color: 0xa67e59, roughness: 0.82, metalness: 0.02 });
  const frameGold = new T.MeshStandardMaterial({ color: 0xc2a66b, roughness: 0.46, metalness: 0.58 });
  const matboardMat = new T.MeshStandardMaterial({ color: 0xf7f1e5, roughness: 0.90, metalness: 0.0 });
  const paperBackMat = new T.MeshStandardMaterial({ color: 0xf8f3ea, roughness: 0.90, metalness: 0.0 });
  const brassPinMat = new T.MeshStandardMaterial({ color: 0xb0945c, roughness: 0.45, metalness: 0.62 });
  const glassMat = new T.MeshPhysicalMaterial({
    color: 0xffffff, roughness: 0.14, metalness: 0.0, transparent: true, opacity: 0.14,
  });

  const tapeColors = [0xf0c2ba, 0xf2dc9b, 0xbfd1b2, 0xd4c2d8, 0xe8d5bc];
  const interactiveMeshes = [];
  let slotIndex = 0;

  // 1. 3 Sculpted Beveled 3D Wooden & Gold Photo Frames
  function addFramedPhoto(x, y, w, h, rotZ, frameMat, sceneKind) {
    const g = new T.Group();
    g.position.set(x, y, 0.006);
    g.rotation.z = rotZ;
    addSoftDropShadow(g, w, h);

    const border = 0.015;
    const depth = 0.016;
    // 4 frame rails
    const topBar = new T.Mesh(new T.BoxGeometry(w, border, depth), frameMat);
    topBar.position.set(0, h / 2 - border / 2, depth / 2);
    const botBar = new T.Mesh(new T.BoxGeometry(w, border, depth), frameMat);
    botBar.position.set(0, -h / 2 + border / 2, depth / 2);
    const leftBar = new T.Mesh(new T.BoxGeometry(border, h - border * 2, depth), frameMat);
    leftBar.position.set(-w / 2 + border / 2, 0, depth / 2);
    const rightBar = new T.Mesh(new T.BoxGeometry(border, h - border * 2, depth), frameMat);
    rightBar.position.set(w / 2 - border / 2, 0, depth / 2);

    // Cream matboard + art slot + subtle glass
    const back = new T.Mesh(new T.BoxGeometry(w - border * 1.4, h - border * 1.4, 0.004), matboardMat);
    back.position.z = 0.003;

    const artW = w - border * 3.4;
    const artH = h - border * 3.4;
    const artTex = makePhotoCanvas(192, Math.round(192 * artH / artW), sceneKind, (ctx, cw, ch, image) => { ctx.fillStyle = '#eee3d0'; ctx.fillRect(0, 0, cw, ch); paintPhoto(ctx, image, 0, 0, cw, ch); });
    const artMat = new T.MeshStandardMaterial({ map: artTex, color: 0xffffff, roughness: 0.86, metalness: 0.0 });
    const artMesh = new T.Mesh(new T.PlaneGeometry(artW, artH), artMat);
    artMesh.name = `photo-wall-slot-${slotIndex++}`;
    artMesh.position.z = 0.006;
    artMesh.userData.isPhotoWallItem = true;
    artMesh.userData.photoIndex = sceneKind;
    interactiveMeshes.push(artMesh);

    const glass = new T.Mesh(new T.PlaneGeometry(w - border * 1.8, h - border * 1.8), glassMat);
    glass.position.z = 0.011;
    glass.raycast = () => {};

    g.add(topBar, botBar, leftBar, rightBar, back, artMesh, glass);
    root.add(g);
  }

  addFramedPhoto(-0.34, 0.14, 0.21, 0.26, 0.02, frameOak, 0);
  addFramedPhoto(0.28, 0.20, 0.24, 0.18, -0.025, frameWalnut, 3);
  addFramedPhoto(-0.02, -0.22, 0.17, 0.22, 0.018, frameGold, 1);

  // 2. 9 Classic White-Border 3D Polaroids with Washi Tape (portrait ratio matching customer photos)
  const polaroids = [
    [-0.56, 0.26, -0.09, 2, ''],
    [-0.14, 0.30, 0.07, 5, ''],
    [0.04, 0.25, -0.06, 6, ''],
    [0.54, 0.24, 0.08, 7, ''],
    [-0.52, -0.06, 0.06, 8, ''],
    [-0.16, 0.02, -0.05, 9, ''],
    [0.14, 0.00, 0.08, 10, ''],
    [0.44, -0.04, -0.07, 11, ''],
    [0.32, -0.28, 0.05, 12, ''],
  ];
  for (let i = 0; i < polaroids.length; i++) {
    const [px, py, rotZ, kind, caption] = polaroids[i];
    const pw = 0.092, ph = 0.124;
    const card = new T.Group();
    card.position.set(px, py, 0.004);
    card.rotation.z = rotZ;
    addSoftDropShadow(card, pw, ph);

    const body = new T.Mesh(new T.BoxGeometry(pw, ph, 0.0024), paperBackMat);
    body.position.z = 0.0012;
    const tex = makePolaroidTexture(kind, caption);
    const faceMat = new T.MeshStandardMaterial({ map: tex, color: 0xffffff, roughness: 0.84, metalness: 0.0 });
    const face = new T.Mesh(new T.PlaneGeometry(pw, ph), faceMat);
    face.name = `photo-wall-slot-${slotIndex++}`;
    face.position.z = 0.0028;
    face.userData.isPhotoWallItem = true;
    face.userData.photoIndex = kind;
    interactiveMeshes.push(face);

    const tape = createWashiTape(tapeColors[i % tapeColors.length], 0.044, 0.013);
    tape.position.set(0, ph / 2 - 0.002, 0.0038);
    tape.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.12;

    card.add(body, face, tape);
    root.add(card);
  }

  // 3. 5 Vintage Postcards & Art Prints with Brass Thumbtacks / Corner Tape
  const postcards = [
    [-0.36, -0.24, -0.05, 0.145, 0.112, 4, ''],
    [0.02, 0.06, 0.04, 0.096, 0.132, 13, ''],
    [0.54, -0.24, -0.04, 0.092, 0.146, 14, ''],
    [-0.56, -0.28, 0.06, 0.142, 0.100, 3, ''],
    [0.18, -0.24, -0.03, 0.100, 0.136, 0, ''],
  ];
  for (let i = 0; i < postcards.length; i++) {
    const [px, py, rotZ, pw, ph, kind, title] = postcards[i];
    const card = new T.Group();
    card.position.set(px, py, 0.0035);
    card.rotation.z = rotZ;
    addSoftDropShadow(card, pw, ph);

    const body = new T.Mesh(new T.BoxGeometry(pw, ph, 0.0022), paperBackMat);
    body.position.z = 0.0011;
    const tex = makePostcardTexture(kind, title, pw / ph);
    const faceMat = new T.MeshStandardMaterial({ map: tex, color: 0xffffff, roughness: 0.88, metalness: 0.0 });
    const face = new T.Mesh(new T.PlaneGeometry(pw, ph), faceMat);
    face.name = `photo-wall-slot-${slotIndex++}`;
    face.position.z = 0.0026;
    face.userData.isPhotoWallItem = true;
    face.userData.photoIndex = kind;
    interactiveMeshes.push(face);

    if (i % 2 === 0) {
      const pin = new T.Mesh(new T.CylinderGeometry(0.0045, 0.0045, 0.003, 10), brassPinMat);
      pin.rotation.x = Math.PI / 2;
      pin.position.set(0, ph / 2 - 0.008, 0.0045);
      card.add(pin);
    } else {
      const tapeL = createWashiTape(tapeColors[(i + 2) % tapeColors.length], 0.034, 0.011);
      tapeL.position.set(-pw / 2 + 0.008, ph / 2 - 0.006, 0.0036);
      tapeL.rotation.z = 0.65;
      const tapeR = createWashiTape(tapeColors[(i + 3) % tapeColors.length], 0.034, 0.011);
      tapeR.position.set(pw / 2 - 0.008, ph / 2 - 0.006, 0.0036);
      tapeR.rotation.z = -0.65;
      card.add(tapeL, tapeR);
    }
    card.add(body, face);
    root.add(card);
  }

  // Reserve spots on the east wall for freshly taken Photo Booth / Cake Polaroids
  const dynamicSpots = [
    [-0.36, -0.02, -0.06],
    [0.26, -0.06, 0.07],
    [-0.18, -0.27, 0.04],
    [0.52, 0.02, -0.08],
  ];
  const mountedUserPhotoIds = new Set();

  function addUserPolaroid(photoEntry, photoIndex) {
    if (!photoEntry?.dataUrl || mountedUserPhotoIds.has(photoEntry.id)) return false;
    const spotIdx = mountedUserPhotoIds.size;
    if (spotIdx >= dynamicSpots.length) return false;
    mountedUserPhotoIds.add(photoEntry.id);

    const [px, py, rotZ] = dynamicSpots[spotIdx];
    const pw = 0.098, ph = 0.118;
    const card = new T.Group();
    card.position.set(px, py, 0.0085);
    card.rotation.z = rotZ;
    addSoftDropShadow(card, pw, ph);

    const body = new T.Mesh(new T.BoxGeometry(pw, ph, 0.0024), paperBackMat);
    body.position.z = 0.0012;

    const canvas = document.createElement('canvas');
    canvas.width = 192;
    canvas.height = 232;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#faf6ee';
    ctx.fillRect(0, 0, 192, 232);
    const tex = new T.CanvasTexture(canvas);
    tex.colorSpace = T.SRGBColorSpace;

    const img = new Image();
    img.onload = () => {
      ctx.fillStyle = '#faf6ee';
      ctx.fillRect(0, 0, 192, 232);
      paintPhoto(ctx, img, 14, 14, 192 - 28, 232 - 62);
      ctx.fillStyle = 'rgba(115, 96, 82, 0.78)';
      ctx.font = 'italic 14px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText((photoEntry.caption || 'tonight').slice(0, 14), 96, 214);
      tex.needsUpdate = true;
    };
    img.src = photoEntry.dataUrl;

    const faceMat = new T.MeshStandardMaterial({ map: tex, color: 0xffffff, roughness: 0.84, metalness: 0.0 });
    const face = new T.Mesh(new T.PlaneGeometry(pw, ph), faceMat);
    face.name = `photo-wall-user-${spotIdx}`;
    face.position.z = 0.0028;
    face.userData.isPhotoWallItem = true;
    face.userData.photoIndex = photoIndex;
    interactiveMeshes.push(face);

    const tape = createWashiTape(tapeColors[(spotIdx + 1) % tapeColors.length], 0.044, 0.013);
    tape.position.set(0, ph / 2 - 0.002, 0.0038);
    tape.rotation.z = (spotIdx % 2 === 0 ? -1 : 1) * 0.14;

    card.add(body, face, tape);
    root.add(card);
    return true;
  }

  root.userData.interactiveMeshes = interactiveMeshes;
  root.userData.addUserPolaroid = addUserPolaroid;
  return root;
}
