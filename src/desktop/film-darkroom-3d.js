import * as THREE from 'three';

const CANISTER_RADIUS = 0.43;
const CANISTER_HEIGHT = 1.16;
const SLIT_X = -1.04; // World X where the upright canister's felt slit opens
const STAND_POS = new THREE.Vector3(-1.46, CANISTER_HEIGHT * 0.5 + 0.08, 0.02);

function loadImageSafe(src) {
  return new Promise(resolve => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function createTableTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');

  // Deep burgundy darkroom velvet gradient
  const grad = ctx.createRadialGradient(512, 480, 60, 512, 512, 660);
  grad.addColorStop(0, '#851e18');
  grad.addColorStop(0.45, '#5f1410');
  grad.addColorStop(0.8, '#320907');
  grad.addColorStop(1, '#160303');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle velvet / matte paper grain
  for (let i = 0; i < 18000; i++) {
    const x = (i * 293 + 17) % 1024;
    const y = (i * 197 + 43) % 1024;
    const light = i % 3 === 0;
    ctx.fillStyle = light ? 'rgba(255,190,150,0.022)' : 'rgba(10,0,0,0.04)';
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createCanisterLabelTexture(roll) {
  const w = 1024;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  // Base label paper
  ctx.fillStyle = roll.labelBg;
  ctx.fillRect(0, 0, w, h);

  // Subtle paper fibers
  for (let i = 0; i < 3200; i++) {
    const x = (i * 199 + 11) % w;
    const y = (i * 131 + 23) % h;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.045)';
    ctx.fillRect(x, y, 3, 1);
  }

  // Top & bottom subtle accent trim bands
  ctx.fillStyle = roll.labelAccent;
  ctx.globalAlpha = 0.28;
  ctx.fillRect(0, 0, w, 18);
  ctx.fillRect(0, h - 18, w, 18);
  ctx.globalAlpha = 1;

  // Fine hairline rules
  ctx.strokeStyle = roll.labelInk;
  ctx.globalAlpha = 0.22;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 34);
  ctx.lineTo(w, 34);
  ctx.moveTo(0, h - 34);
  ctx.lineTo(w, h - 34);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Front face centered around x = 256 (aligned with +Z on CylinderGeometry after rotation)
  const frontX = 256;
  ctx.save();
  ctx.translate(frontX, 256);

  // Rotate text -90deg? Wait: when canister stands upright, we want text readable BOTH lying down and standing up.
  // In the reference video: when lying horizontally on the table, "Mature" is horizontal; when standing upright, "Mature" runs vertically!
  // Actually let's check the video frames!
  // In frame 00:00 (lying down): "Mature" is horizontal across the canister.
  // In frame 00:03 (standing upright): "Mature" is vertical (rotated 90deg clockwise) running top-to-bottom!
  // That means on the cylinder UV, the text is drawn HORIZONTALLY along the cylinder height? Wait:
  // A cylinder's UV has U around the circumference (0..1) and V along the height (0..1).
  // When lying horizontally (rotated Z = PI/2), the cylinder's Y axis (V) is horizontal!
  // So drawing text rotated 90deg in UV space makes it horizontal when lying down AND vertical when standing upright — JUST LIKE THE VIDEO!
  ctx.rotate(Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Main poetic title
  ctx.fillStyle = roll.labelInk;
  ctx.font = 'italic 600 72px Georgia, "Times New Roman", "Songti SC", serif';
  ctx.fillText(roll.title, 0, -34);

  // Subtle decorative hairline
  ctx.strokeStyle = roll.labelAccent;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-110, 12);
  ctx.lineTo(110, 12);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Spec metadata line
  ctx.fillStyle = roll.labelMuted;
  ctx.font = '600 20px "Courier New", Consolas, monospace';
  ctx.fillText(`${roll.rollNo} · ${roll.iso} · ${roll.exp}`, 0, 44);

  // Chinese poetic subtitle
  ctx.fillStyle = roll.labelInk;
  ctx.globalAlpha = 0.72;
  ctx.font = '500 20px "Songti SC", "Noto Serif SC", Georgia, serif';
  ctx.fillText(roll.cnTitle, 0, 82);
  ctx.globalAlpha = 1;

  // Small vintage 35mm badge diamond
  ctx.fillStyle = roll.labelAccent;
  ctx.beginPath();
  ctx.moveTo(0, 114);
  ctx.lineTo(8, 122);
  ctx.lineTo(0, 130);
  ctx.lineTo(-8, 122);
  ctx.closePath();
  ctx.fill();

  ctx.restore();

  // Secondary side label (visible from alternate angle)
  ctx.save();
  ctx.translate(768, 256);
  ctx.rotate(Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = roll.labelInk;
  ctx.globalAlpha = 0.88;
  ctx.font = 'italic 600 56px Georgia, "Times New Roman", serif';
  ctx.fillText(roll.title, 0, -24);
  ctx.fillStyle = roll.labelMuted;
  ctx.font = '600 18px "Courier New", Consolas, monospace';
  ctx.fillText(`DX ${roll.iso} · 35MM FILM`, 0, 26);

  // Authentic DX silver/black coding blocks
  const dxStartX = -110;
  const dxY = 64;
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = (i % 2 === 0) ? '#c9c2b6' : '#1b1716';
    ctx.fillRect(dxStartX + i * 38, dxY, 32, 24);
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function buildCanisterMesh(roll) {
  const group = new THREE.Group();
  group.userData.rollId = roll.id;

  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x1b1716,
    metalness: 0.76,
    roughness: 0.28,
  });
  const capHighlightMat = new THREE.MeshStandardMaterial({
    color: 0x2c2624,
    metalness: 0.82,
    roughness: 0.24,
  });
  const feltMat = new THREE.MeshStandardMaterial({
    color: 0x0b0808,
    metalness: 0.05,
    roughness: 0.96,
  });

  // Main labeled cylinder body
  const labelTex = createCanisterLabelTexture(roll);
  const bodyGeo = new THREE.CylinderGeometry(CANISTER_RADIUS, CANISTER_RADIUS, CANISTER_HEIGHT, 48, 1, true);
  // Rotate geometry so u=0.25 (frontX=256) faces +Z directly
  bodyGeo.rotateY(-Math.PI * 0.5);
  const bodyMat = new THREE.MeshStandardMaterial({
    map: labelTex,
    roughness: 0.56,
    metalness: 0.06,
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.castShadow = true;
  body.receiveShadow = true;
  body.userData.rollId = roll.id;
  group.add(body);

  // Top & bottom crimped metal caps
  const capGeo = new THREE.CylinderGeometry(CANISTER_RADIUS * 1.03, CANISTER_RADIUS * 1.03, 0.075, 48);
  const topCap = new THREE.Mesh(capGeo, metalMat);
  topCap.position.y = CANISTER_HEIGHT * 0.5 + 0.025;
  topCap.castShadow = true;
  topCap.receiveShadow = true;
  topCap.userData.rollId = roll.id;
  group.add(topCap);

  const botCap = new THREE.Mesh(capGeo, metalMat);
  botCap.position.y = -CANISTER_HEIGHT * 0.5 - 0.025;
  botCap.castShadow = true;
  botCap.receiveShadow = true;
  botCap.userData.rollId = roll.id;
  group.add(botCap);

  // Thin bevel ring on top cap
  const ringGeo = new THREE.TorusGeometry(CANISTER_RADIUS * 0.94, 0.018, 12, 48);
  ringGeo.rotateX(Math.PI / 2);
  const topRing = new THREE.Mesh(ringGeo, capHighlightMat);
  topRing.position.y = CANISTER_HEIGHT * 0.5 + 0.06;
  group.add(topRing);

  // Protruding spool spindle at top (+Y)
  const spoolGeo = new THREE.CylinderGeometry(0.145, 0.155, 0.24, 32);
  const spool = new THREE.Mesh(spoolGeo, capHighlightMat);
  spool.position.y = CANISTER_HEIGHT * 0.5 + 0.16;
  spool.castShadow = true;
  spool.userData.rollId = roll.id;
  group.add(spool);

  // Spool cross-slot detail
  const barGeo = new THREE.BoxGeometry(0.18, 0.03, 0.036);
  const bar = new THREE.Mesh(barGeo, feltMat);
  bar.position.y = CANISTER_HEIGHT * 0.5 + 0.275;
  group.add(bar);

  // Felt light-trap lip protruding on +X (where the film emerges!)
  const lipOuterGeo = new THREE.BoxGeometry(0.16, CANISTER_HEIGHT * 0.96, 0.14);
  const lipOuter = new THREE.Mesh(lipOuterGeo, metalMat);
  lipOuter.position.set(CANISTER_RADIUS - 0.02, 0, 0.02);
  lipOuter.castShadow = true;
  lipOuter.userData.rollId = roll.id;
  group.add(lipOuter);

  const lipFeltGeo = new THREE.BoxGeometry(0.05, CANISTER_HEIGHT * 0.90, 0.065);
  const lipFelt = new THREE.Mesh(lipFeltGeo, feltMat);
  lipFelt.position.set(CANISTER_RADIUS + 0.055, 0, 0.02);
  group.add(lipFelt);

  return { group, bodyMat, labelTex };
}

function buildMatchsticks() {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xd9b37c, roughness: 0.78, metalness: 0.02 });
  const redHeadMat = new THREE.MeshStandardMaterial({ color: 0xc92c23, roughness: 0.45, metalness: 0.05 });
  const burntHeadMat = new THREE.MeshStandardMaterial({ color: 0x382018, roughness: 0.82, metalness: 0.02 });

  const makeStick = (headMat) => {
    const stick = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.03, 0.82), woodMat);
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    stick.add(shaft);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.034, 14, 12), headMat);
    head.scale.set(0.95, 0.85, 1.45);
    head.position.z = 0.42;
    head.castShadow = true;
    stick.add(head);
    return stick;
  };

  const stick1 = makeStick(redHeadMat);
  stick1.position.set(1.64, 0.02, 0.98);
  stick1.rotation.y = -0.52;
  group.add(stick1);

  const stick2 = makeStick(burntHeadMat);
  stick2.position.set(2.18, 0.02, 0.94);
  stick2.rotation.y = 0.36;
  group.add(stick2);

  return group;
}

/**
 * Generates the translucent amber 35mm negative strip canvas texture.
 */
async function buildFilmStripTexture(roll, hoveredFrameIdx = -1) {
  const photos = roll.photos || [];
  const count = Math.max(1, photos.length);
  const framePitch = 264;
  const padLeft = 40;
  const leaderWidth = 110;
  const totalW = Math.min(4096, padLeft + count * framePitch + leaderWidth);
  const totalH = 340;

  const c = document.createElement('canvas');
  c.width = totalW;
  c.height = totalH;
  const ctx = c.getContext('2d');

  // Clear transparent
  ctx.clearRect(0, 0, totalW, totalH);

  // Translucent amber-orange celluloid base shape (with rounded leader tab on the right)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(totalW - leaderWidth, 0);
  // Classic 35mm curved leader tongue
  ctx.quadraticCurveTo(totalW - leaderWidth * 0.45, 0, totalW - leaderWidth * 0.2, 54);
  ctx.lineTo(totalW - 6, 72);
  ctx.quadraticCurveTo(totalW, 80, totalW, 96);
  ctx.lineTo(totalW, totalH - 18);
  ctx.quadraticCurveTo(totalW, totalH, totalW - 18, totalH);
  ctx.lineTo(0, totalH);
  ctx.closePath();

  const baseGrad = ctx.createLinearGradient(0, 0, 0, totalH);
  baseGrad.addColorStop(0, 'rgba(182, 74, 24, 0.90)');
  baseGrad.addColorStop(0.14, 'rgba(154, 58, 18, 0.86)');
  baseGrad.addColorStop(0.5, 'rgba(176, 68, 22, 0.84)');
  baseGrad.addColorStop(0.86, 'rgba(148, 54, 16, 0.86)');
  baseGrad.addColorStop(1, 'rgba(120, 40, 12, 0.92)');
  ctx.fillStyle = baseGrad;
  ctx.fill();
  ctx.clip();

  // Subtle horizontal film sheen
  const sheen = ctx.createLinearGradient(0, 0, totalW, totalH);
  sheen.addColorStop(0, 'rgba(255, 198, 130, 0.14)');
  sheen.addColorStop(0.5, 'rgba(255, 160, 88, 0.04)');
  sheen.addColorStop(1, 'rgba(255, 198, 130, 0.12)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, totalW, totalH);

  // Load images in parallel
  const loadedImgs = await Promise.all(photos.map(p => loadImageSafe(p.src)));

  const frameBoxY = 58;
  const frameBoxH = 224;
  const frameBoxW = 234;

  photos.forEach((photo, i) => {
    const fx = padLeft + i * framePitch;
    const isHover = i === hoveredFrameIdx;
    const isDeveloped = Boolean(photo.developed);

    // Frame recess border (developed frames get a crisp luminous slide border)
    ctx.fillStyle = isHover
      ? 'rgba(255, 226, 168, 0.72)'
      : isDeveloped
        ? 'rgba(255, 244, 224, 0.78)'
        : 'rgba(54, 18, 6, 0.55)';
    ctx.fillRect(fx - 3, frameBoxY - 3, frameBoxW + 6, frameBoxH + 6);

    // Draw photo: full developed color if developed, warm amber negative look if undeveloped
    const img = loadedImgs[i];
    ctx.save();
    ctx.beginPath();
    ctx.rect(fx, frameBoxY, frameBoxW, frameBoxH);
    ctx.clip();

    if (img) {
      // Cover-fit image
      const imgAspect = img.width / Math.max(1, img.height);
      const boxAspect = frameBoxW / frameBoxH;
      let drawW = frameBoxW;
      let drawH = frameBoxH;
      let dx = fx;
      let dy = frameBoxY;
      if (imgAspect > boxAspect) {
        drawW = frameBoxH * imgAspect;
        dx = fx - (drawW - frameBoxW) / 2;
      } else {
        drawH = frameBoxW / imgAspect;
        dy = frameBoxY - (drawH - frameBoxH) / 2;
      }

      if (isDeveloped) {
        const chosenFilter = photo.developedFilterCss && photo.developedFilterCss !== 'none'
          ? photo.developedFilterCss
          : 'none';
        ctx.filter = chosenFilter;
        ctx.drawImage(img, dx, dy, drawW, drawH);
        ctx.filter = 'none';
      } else {
        // Warm backlit celluloid amber-sepia filter (recognizable yet distinctly film negative!)
        ctx.filter = isHover
          ? 'sepia(0.82) hue-rotate(-16deg) saturate(1.5) contrast(1.1) brightness(1.16)'
          : 'sepia(0.9) hue-rotate(-20deg) saturate(1.6) contrast(1.08) brightness(0.98)';
        ctx.drawImage(img, dx, dy, drawW, drawH);
        ctx.filter = 'none';
      }
    } else {
      ctx.fillStyle = '#4f1e0e';
      ctx.fillRect(fx, frameBoxY, frameBoxW, frameBoxH);
    }

    // Amber celluloid glaze only over undeveloped negative frames
    if (!isDeveloped) {
      ctx.fillStyle = isHover ? 'rgba(232, 118, 42, 0.16)' : 'rgba(186, 72, 20, 0.30)';
      ctx.fillRect(fx, frameBoxY, frameBoxW, frameBoxH);
    }
    ctx.restore();

    // Subtle crisp hover glow outline
    if (isHover) {
      ctx.strokeStyle = 'rgba(255, 224, 164, 0.92)';
      ctx.lineWidth = 3;
      ctx.strokeRect(fx - 1, frameBoxY - 1, frameBoxW + 2, frameBoxH + 2);
    }

    // Edge markings (top & bottom)
    ctx.fillStyle = isHover || isDeveloped ? 'rgba(255, 232, 184, 0.96)' : 'rgba(255, 198, 128, 0.68)';
    ctx.font = '700 12px "Courier New", Consolas, monospace';
    ctx.fillText(`▲ ${photo.frameLabel || `${String(i + 1).padStart(2, '0')}A`}`, fx + 4, 48);
    ctx.fillText(`${roll.title.toUpperCase()} ${roll.iso}`, fx + 92, 48);
    ctx.fillText(isDeveloped ? `${roll.rollNo} · DEVELOPED ✓` : `${roll.rollNo} · ${i + 1} / ${count}`, fx + 4, totalH - 42);
  });

  // Leader pull hint text
  ctx.save();
  ctx.fillStyle = 'rgba(255, 212, 150, 0.65)';
  ctx.font = '700 14px "Courier New", Consolas, monospace';
  ctx.translate(totalW - 50, totalH * 0.56);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.fillText('PULL ▸', 0, 0);
  ctx.restore();

  // Punch out crisp 35mm sprocket holes (top & bottom) using destination-out
  ctx.globalCompositeOperation = 'destination-out';
  const holeW = 24;
  const holeH = 17;
  const holeStep = 44;
  for (let x = 14; x < totalW - 36; x += holeStep) {
    // Top sprocket (skip leader curve area)
    if (x < totalW - leaderWidth + 10) {
      ctx.beginPath();
      ctx.roundRect(x, 12, holeW, holeH, 4);
      ctx.fill();
    }
    // Bottom sprocket
    ctx.beginPath();
    ctx.roundRect(x, totalH - 12 - holeH, holeW, holeH, 4);
    ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return {
    texture: tex,
    totalW,
    totalH,
    padLeft,
    framePitch,
    frameBoxW,
    count,
  };
}

export function createDarkroom3D({
  canvas,
  onSelectRoll,
  onExitRoll,
  onTapFrame,
  onHoverRoll,
  onHoverFrame,
  onFilmTick,
}) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.localClippingEnabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x160404);
  scene.fog = new THREE.FogExp2(0x1a0404, 0.068);

  const camera = new THREE.PerspectiveCamera(35, 16 / 10, 0.1, 40);
  const baseTableCamPos = new THREE.Vector3(0, 4.95, 4.75);
  const tableCamLook = new THREE.Vector3(0, 0.14, -0.02);
  const baseInspectCamPos = new THREE.Vector3(0.05, 1.46, 4.35);
  const baseInspectCamLook = new THREE.Vector3(0.18, 0.68, 0.0);

  const tableCamPos = baseTableCamPos.clone();
  const inspectCamPos = baseInspectCamPos.clone();
  const inspectCamLook = baseInspectCamLook.clone();

  camera.position.copy(tableCamPos);
  const currentLook = tableCamLook.clone();
  camera.lookAt(currentLook);

  // Lighting
  const hemi = new THREE.HemisphereLight(0xb84838, 0x1e0505, 1.02);
  scene.add(hemi);

  const keySpot = new THREE.SpotLight(0xffd7b5, 6.2, 24, Math.PI * 0.40, 0.76, 1.1);
  keySpot.position.set(-0.3, 6.6, 3.1);
  keySpot.castShadow = true;
  keySpot.shadow.mapSize.set(2048, 2048);
  keySpot.shadow.bias = -0.0004;
  keySpot.shadow.radius = 4;
  scene.add(keySpot);
  scene.add(keySpot.target);

  // Warm rim/backlight behind the upright canister & film strip
  const filmBacklight = new THREE.PointLight(0xff964a, 0.0, 10.5, 1.4);
  filmBacklight.position.set(0.6, 1.18, -1.25);
  scene.add(filmBacklight);

  // Subtle side fill
  const fillLight = new THREE.DirectionalLight(0xd86248, 0.78);
  fillLight.position.set(4.5, 3.2, 2.8);
  scene.add(fillLight);

  // Deep burgundy darkroom table
  const tableTex = createTableTexture();
  const tableMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 16),
    new THREE.MeshStandardMaterial({
      map: tableTex,
      roughness: 0.88,
      metalness: 0.02,
    }),
  );
  tableMesh.rotation.x = -Math.PI / 2;
  tableMesh.receiveShadow = true;
  scene.add(tableMesh);

  // Matchsticks prop beside Roll 04
  const matchsticks = buildMatchsticks();
  scene.add(matchsticks);

  // Subtle floating dust motes in darkroom beam
  const dustGeo = new THREE.BufferGeometry();
  const dustCount = 46;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 7.5;
    dustPos[i * 3 + 1] = 0.25 + Math.random() * 2.8;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 4.5;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xffcfa0,
    size: 0.028,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  scene.add(dustPoints);

  // State
  let rolls = [];
  let canisterEntries = []; // { roll, group, bodyMat, labelTex, restPos, restQuat, targetPos, targetQuat }
  let mode = 'table'; // 'table' | 'inspect'
  let activeRollId = null;
  let hoveredRollId = null;

  // Film strip 3D object
  const clipPlane = new THREE.Plane(new THREE.Vector3(1, 0, 0), -SLIT_X);
  let stripMesh = null;
  let stripMeta = null;
  let stripWorldWidth = 1;
  const stripWorldHeight = 1.02;
  let pullOffset = 0; // How far right the strip's right edge has emerged from SLIT_X
  let targetPullOffset = 0;
  let minPullOffset = 0.72;
  let maxPullOffset = 4.0;
  let lastTickPull = 0;
  let hoveredFrameIdx = -1;
  let stripBuildToken = 0;

  // Pointer & Dragging
  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2();
  let isDragging = false;
  let dragMoved = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragLastX = 0;
  let dragVelocity = 0;

  function setRolls(nextRolls) {
    rolls = nextRolls;

    // Dispose old canisters
    canisterEntries.forEach(entry => {
      scene.remove(entry.group);
      entry.labelTex?.dispose();
    });
    canisterEntries = [];

    rolls.forEach(roll => {
      const { group, bodyMat, labelTex } = buildCanisterMesh(roll);
      const restPos = new THREE.Vector3(...roll.tablePos);
      const restEuler = new THREE.Euler(...roll.tableRot);
      const restQuat = new THREE.Quaternion().setFromEuler(restEuler);

      group.position.copy(restPos);
      group.quaternion.copy(restQuat);
      scene.add(group);

      canisterEntries.push({
        roll,
        group,
        bodyMat,
        labelTex,
        restPos,
        restQuat,
        targetPos: restPos.clone(),
        targetQuat: restQuat.clone(),
      });
    });

    if (mode === 'inspect' && activeRollId) {
      const active = rolls.find(r => r.id === activeRollId);
      if (active) {
        updateCanisterTargets();
        rebuildFilmStrip(active, false);
      }
    }
  }

  function updateCanisterTargets() {
    // Rotate upright canister slightly around Y so front label faces the camera crisply while slit opens to +X
    const uprightQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.16, 0));
    canisterEntries.forEach(entry => {
      if (mode === 'inspect' && entry.roll.id === activeRollId) {
        entry.targetPos.copy(STAND_POS);
        entry.targetQuat.copy(uprightQuat);
      } else if (mode === 'inspect') {
        // Push non-selected rolls gracefully back into darkroom background
        entry.targetPos.set(
          entry.restPos.x * 0.92 + 0.55,
          entry.restPos.y,
          entry.restPos.z - 1.35,
        );
        entry.targetQuat.copy(entry.restQuat);
      } else {
        const hoverLift = entry.roll.id === hoveredRollId ? 0.11 : 0;
        entry.targetPos.set(entry.restPos.x, entry.restPos.y + hoverLift, entry.restPos.z);
        entry.targetQuat.copy(entry.restQuat);
      }
    });
  }

  function disposeStrip() {
    ++stripBuildToken;
    stripReadyForRollId = null;
    if (stripMesh) {
      scene.remove(stripMesh);
      stripMesh.geometry.dispose();
      stripMesh.material.map?.dispose();
      stripMesh.material.dispose();
      stripMesh = null;
    }
    stripMeta = null;
  }

  let stripReadyForRollId = null;

  async function rebuildFilmStrip(roll, resetPull = true) {
    const token = ++stripBuildToken;
    if (resetPull) stripReadyForRollId = null;
    const meta = await buildFilmStripTexture(roll, hoveredFrameIdx);
    if (token !== stripBuildToken || mode !== 'inspect' || activeRollId !== roll.id) {
      meta.texture.dispose();
      return;
    }

    const aspect = meta.totalW / meta.totalH;
    stripWorldWidth = stripWorldHeight * aspect;

    // If strip already exists with same width, just swap texture smoothly
    if (stripMesh && stripMeta && Math.abs(stripMeta.totalW - meta.totalW) < 2) {
      stripMesh.material.map?.dispose();
      stripMesh.material.map = meta.texture;
      stripMesh.material.emissiveMap = meta.texture;
      stripMesh.material.needsUpdate = true;
      stripMeta = meta;
      minPullOffset = Math.min(0.92, stripWorldWidth * 0.42);
      maxPullOffset = Math.max(minPullOffset + 0.4, stripWorldWidth + 0.15);
      if (resetPull) {
        pullOffset = 0.15;
        targetPullOffset = Math.min(maxPullOffset, 1.32);
        lastTickPull = pullOffset;
      }
      stripReadyForRollId = roll.id;
      return;
    }

    // Remove previous mesh without bumping stripBuildToken
    if (stripMesh) {
      scene.remove(stripMesh);
      stripMesh.geometry.dispose();
      stripMesh.material.map?.dispose();
      stripMesh.material.dispose();
      stripMesh = null;
    }
    stripMeta = meta;

    const geo = new THREE.PlaneGeometry(stripWorldWidth, stripWorldHeight, 64, 4);
    // Subtle natural celluloid S-curl along width
    const posAttr = geo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const lx = posAttr.getX(i); // -w/2 .. +w/2
      const ly = posAttr.getY(i);
      const t = (lx + stripWorldWidth * 0.5) / Math.max(0.01, stripWorldWidth);
      const curlZ = Math.sin(t * Math.PI * 2.2) * 0.045 + (ly * ly) * 0.035;
      posAttr.setZ(i, curlZ);
    }
    geo.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({
      map: meta.texture,
      emissiveMap: meta.texture,
      transparent: true,
      alphaTest: 0.05,
      side: THREE.DoubleSide,
      roughness: 0.34,
      metalness: 0.04,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.78,
      clippingPlanes: [clipPlane],
      clipShadows: true,
    });

    stripMesh = new THREE.Mesh(geo, mat);
    stripMesh.castShadow = true;
    stripMesh.receiveShadow = false;
    stripMesh.position.set(SLIT_X, STAND_POS.y + 0.01, STAND_POS.z + 0.03);
    scene.add(stripMesh);

    minPullOffset = Math.min(0.92, stripWorldWidth * 0.42);
    maxPullOffset = Math.max(minPullOffset + 0.4, stripWorldWidth + 0.15);

    if (resetPull) {
      pullOffset = 0.15;
      // Gently peek out the first frame + leader on open
      targetPullOffset = Math.min(maxPullOffset, 1.32);
      lastTickPull = pullOffset;
    } else {
      targetPullOffset = Math.max(minPullOffset, Math.min(maxPullOffset, targetPullOffset));
      pullOffset = Math.max(minPullOffset, Math.min(maxPullOffset, pullOffset));
    }
    stripReadyForRollId = roll.id;
  }

  function enterRoll(rollId) {
    const roll = rolls.find(r => r.id === rollId);
    if (!roll) return;
    mode = 'inspect';
    activeRollId = rollId;
    hoveredRollId = null;
    hoveredFrameIdx = -1;
    updateCanisterTargets();
    rebuildFilmStrip(roll, true);
  }

  function returnToTable() {
    mode = 'table';
    activeRollId = null;
    hoveredFrameIdx = -1;
    dragVelocity = 0;
    disposeStrip();
    updateCanisterTargets();
  }

  function refreshActiveRoll() {
    if (mode === 'inspect' && activeRollId) {
      if (stripReadyForRollId === activeRollId) {
        const roll = rolls.find(r => r.id === activeRollId);
        if (roll) rebuildFilmStrip(roll, false);
      }
    }
  }

  function updatePointerNDC(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  }

  function hitTestCanister() {
    raycaster.setFromCamera(pointerNDC, camera);
    const groups = canisterEntries.map(e => e.group);
    const hits = raycaster.intersectObjects(groups, true);
    if (!hits.length) return null;
    let obj = hits[0].object;
    while (obj && !obj.userData.rollId) obj = obj.parent;
    return obj?.userData.rollId || null;
  }

  function hitTestStripFrame() {
    if (!stripMesh || !stripMeta) return -1;
    raycaster.setFromCamera(pointerNDC, camera);
    const hits = raycaster.intersectObject(stripMesh, false);
    if (!hits.length) return -1;
    // Ignore hits clipped behind the canister slit
    if (hits[0].point.x < SLIT_X + 0.02) return -1;
    const uv = hits[0].uv;
    if (!uv) return -1;
    const px = uv.x * stripMeta.totalW;
    const idx = Math.floor((px - stripMeta.padLeft) / stripMeta.framePitch);
    const localX = (px - stripMeta.padLeft) - idx * stripMeta.framePitch;
    if (idx >= 0 && idx < stripMeta.count && localX >= 0 && localX <= stripMeta.frameBoxW) {
      return idx;
    }
    return -1;
  }

  function onPointerDown(e) {
    updatePointerNDC(e.clientX, e.clientY);
    isDragging = true;
    dragMoved = false;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    dragLastX = e.clientX;
    dragVelocity = 0;
    canvas.setPointerCapture?.(e.pointerId);
  }

  function onPointerMove(e) {
    updatePointerNDC(e.clientX, e.clientY);

    if (mode === 'table') {
      const hitId = hitTestCanister();
      if (hitId !== hoveredRollId) {
        hoveredRollId = hitId;
        updateCanisterTargets();
        canvas.style.cursor = hitId ? 'pointer' : 'default';
        onHoverRoll?.(hitId);
      }
      return;
    }

    // Inspect mode: drag to pull film strip
    if (isDragging) {
      const dx = e.clientX - dragLastX;
      dragLastX = e.clientX;
      if (Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY) > 6) {
        dragMoved = true;
      }
      if (dragMoved) {
        // Pull right = positive dx -> increases pullOffset
        const worldDelta = dx * 0.0095;
        targetPullOffset = Math.max(minPullOffset - 0.15, Math.min(maxPullOffset + 0.18, targetPullOffset + worldDelta));
        dragVelocity = worldDelta * 0.55;
        canvas.style.cursor = 'grabbing';
      }
      return;
    }

    // Hover frame detection in inspect mode
    const frameIdx = hitTestStripFrame();
    if (frameIdx !== hoveredFrameIdx) {
      hoveredFrameIdx = frameIdx;
      canvas.style.cursor = frameIdx >= 0 ? 'pointer' : 'grab';
      onHoverFrame?.(frameIdx);
      if (stripReadyForRollId === activeRollId) {
        const roll = rolls.find(r => r.id === activeRollId);
        if (roll) rebuildFilmStrip(roll, false);
      }
    }
  }

  function onPointerUp(e) {
    if (!isDragging) return;
    isDragging = false;
    updatePointerNDC(e.clientX, e.clientY);

    if (!dragMoved) {
      if (mode === 'table') {
        const hitId = hitTestCanister();
        if (hitId) {
          onSelectRoll?.(hitId);
        }
      } else {
        const frameIdx = hitTestStripFrame();
        if (frameIdx >= 0) {
          onTapFrame?.(activeRollId, frameIdx);
        } else {
          const hitId = hitTestCanister();
          if (hitId === activeRollId) {
            // Clicking the upright canister itself pulls out one frame more
            targetPullOffset = Math.min(maxPullOffset, targetPullOffset + 0.85);
          } else if (hitId) {
            // Clicking another visible canister switches directly to that roll
            onSelectRoll?.(hitId);
          } else {
            // Clicking empty darkroom space returns the roll to the table
            onExitRoll?.();
          }
        }
      }
    } else if (mode === 'inspect') {
      // Soft clamp back from rubber-band edges
      targetPullOffset = Math.max(minPullOffset, Math.min(maxPullOffset, targetPullOffset + dragVelocity * 5.5));
    }

    canvas.style.cursor = mode === 'inspect' ? (hoveredFrameIdx >= 0 ? 'pointer' : 'grab') : (hoveredRollId ? 'pointer' : 'default');
  }

  function onWheel(e) {
    if (mode !== 'inspect') return;
    e.preventDefault();
    const delta = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY);
    targetPullOffset = Math.max(minPullOffset, Math.min(maxPullOffset, targetPullOffset + delta * 0.0032));
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });

  // Resize management
  let width = 800;
  let height = 500;
  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    width = Math.max(300, Math.floor(rect.width));
    height = Math.max(240, Math.floor(rect.height));
    renderer.setSize(width, height, false);
    const aspect = width / height;
    camera.aspect = aspect;
    // Widen vertical FOV gently on narrower/squarer windows
    camera.fov = aspect < 1.52 ? Math.min(48, 35 + (1.52 - aspect) * 14) : 35;
    camera.updateProjectionMatrix();

    // Adapt camera pullback for portrait/narrow mobile screens so all 4 canisters
    // (table mode) and the upright canister + pulled film strip (inspect mode) stay framed.
    const tanHalfV = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
    const tableBaseVec = baseTableCamPos.clone().sub(tableCamLook);
    const tableBaseDist = tableBaseVec.length();
    const minTableHalfW = 2.78;
    const neededTableDist = minTableHalfW / Math.max(0.08, tanHalfV * aspect);
    const tableScale = Math.max(1, Math.min(2.15, neededTableDist / tableBaseDist));
    tableCamPos.copy(tableCamLook).addScaledVector(tableBaseVec, tableScale);

    const portraitBlend = aspect < 1.05 ? Math.min(1, (1.05 - aspect) / 0.55) : 0;
    inspectCamLook.set(
      THREE.MathUtils.lerp(baseInspectCamLook.x, -0.22, portraitBlend),
      baseInspectCamLook.y,
      baseInspectCamLook.z,
    );
    const inspectBaseVec = baseInspectCamPos.clone().sub(baseInspectCamLook);
    const inspectBaseDist = inspectBaseVec.length();
    const minInspectHalfW = 2.15;
    const neededInspectDist = minInspectHalfW / Math.max(0.08, tanHalfV * aspect);
    const inspectScale = Math.max(1, Math.min(2.25, neededInspectDist / inspectBaseDist));
    inspectCamPos.copy(inspectCamLook).addScaledVector(inspectBaseVec, inspectScale);

    // Keep warm darkroom lighting crisp when zoomed back on portrait screens
    scene.fog.density = 0.068 / Math.max(1, (tableScale + inspectScale) * 0.5);
  }

  const resizeObserver = new ResizeObserver(() => resize());
  if (canvas.parentElement) resizeObserver.observe(canvas.parentElement);

  // Animation loop
  let rafId = 0;
  let running = false;
  let clockStart = performance.now();

  function tick(now) {
    if (!running) return;
    rafId = requestAnimationFrame(tick);
    const t = (now - clockStart) * 0.001;

    // Camera smooth glide
    const desiredCamPos = mode === 'inspect' ? inspectCamPos : tableCamPos;
    const desiredLook = mode === 'inspect' ? inspectCamLook : tableCamLook;
    camera.position.lerp(desiredCamPos, 0.085);
    currentLook.lerp(desiredLook, 0.085);
    camera.lookAt(currentLook);

    // Warm film backlight intensity
    const desiredBacklight = mode === 'inspect' ? 3.2 : 0.0;
    filmBacklight.intensity += (desiredBacklight - filmBacklight.intensity) * 0.08;

    // Smooth canister pose interpolation
    for (const entry of canisterEntries) {
      entry.group.position.lerp(entry.targetPos, 0.10);
      entry.group.quaternion.slerp(entry.targetQuat, 0.10);
    }

    // Smooth film strip pull + gentle breathing sway
    if (stripMesh) {
      if (!isDragging) {
        // Gentle edge clamp
        if (targetPullOffset < minPullOffset) targetPullOffset += (minPullOffset - targetPullOffset) * 0.16;
        if (targetPullOffset > maxPullOffset) targetPullOffset += (maxPullOffset - targetPullOffset) * 0.16;
      }
      const prevPull = pullOffset;
      pullOffset += (targetPullOffset - pullOffset) * 0.15;

      // Trigger subtle sprocket click every ~0.28 units of travel
      if (Math.abs(pullOffset - lastTickPull) >= 0.28) {
        const speed = Math.min(1, Math.abs(pullOffset - prevPull) * 8);
        onFilmTick?.(speed);
        lastTickPull = pullOffset;
      }

      // Position strip so its right edge is at SLIT_X + pullOffset
      stripMesh.position.x = SLIT_X + pullOffset - stripWorldWidth * 0.5;
      stripMesh.position.y = STAND_POS.y + 0.01 + Math.sin(t * 1.4) * 0.006;
    }

    // Gentle floating darkroom dust
    dustPoints.rotation.y = t * 0.018;
    dustPoints.position.y = Math.sin(t * 0.6) * 0.04;

    renderer.render(scene, camera);
  }

  function start() {
    if (running) return;
    running = true;
    resize();
    rafId = requestAnimationFrame(tick);
  }

  function stop() {
    running = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function nudgePull(deltaWorld) {
    if (mode !== 'inspect') return;
    targetPullOffset = Math.max(minPullOffset, Math.min(maxPullOffset, targetPullOffset + deltaWorld));
  }

  function destroy() {
    stop();
    resizeObserver.disconnect();
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('pointercancel', onPointerUp);
    canvas.removeEventListener('wheel', onWheel);
    disposeStrip();
    canisterEntries.forEach(e => e.labelTex?.dispose());
    tableTex.dispose();
    renderer.dispose();
  }

  return {
    setRolls,
    enterRoll,
    returnToTable,
    refreshActiveRoll,
    nudgePull,
    start,
    stop,
    resize,
    destroy,
    getMode: () => mode,
    getActiveRollId: () => activeRollId,
  };
}
