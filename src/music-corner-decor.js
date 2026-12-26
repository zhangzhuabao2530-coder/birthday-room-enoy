import * as T from 'three';
import {mergeGeometries} from '../vendor/BufferGeometryUtils.js';

function makeCanvasTex(w, h, draw, repeat = [1, 1]) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  return t;
}

function tortoiseshellTexture() {
  return makeCanvasTex(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#4e2318';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 42; i++) {
      const x = (i * 37) % w;
      const y = (i * 53) % h;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(182, 92, 38, 0.55)' : i % 3 === 1 ? 'rgba(115, 42, 22, 0.65)' : 'rgba(220, 148, 72, 0.35)';
      ctx.beginPath();
      ctx.ellipse(x, y, 10 + (i % 8), 6 + (i % 5), i * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function ampGrilleTexture() {
  return makeCanvasTex(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#d5c19c';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(128, 102, 68, 0.32)';
    ctx.lineWidth = 2;
    for (let y = 0; y < h; y += 6) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(248, 240, 222, 0.35)';
    for (let x = 0; x < w; x += 6) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
  }, [3, 3]);
}

function addContactShadow(parent, w, d, opacity = 0.18) {
  const geo = new T.PlaneGeometry(w, d);
  const mat = new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { opacity: { value: opacity }, tint: { value: new T.Color(0x28212b) } },
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 vUv;uniform float opacity;uniform vec3 tint;void main(){float d=length((vUv-.5)*2.);float a=pow(1.-smoothstep(0.,1.,d),2.)*opacity;gl_FragColor=vec4(tint,a);\n#include <colorspace_fragment>\n}',
  });
  const m = new T.Mesh(geo, mat);
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.003;
  m.renderOrder = 1;
  m.raycast = () => {};
  parent.add(m);
}

// ---------------------------------------------------------------------------
// 1. Vintage Cream Stratocaster Electric Guitar on Warm-Oak A-Frame Stand
//    + Cream Woven-Grille Vintage Tube Combo Mini Amp + Coiled Guitar Cable
// ---------------------------------------------------------------------------
export function createMusicCorner() {
  const root = new T.Group();
  root.name = 'left-wall-music-corner-3d';

  const creamBody = new T.MeshStandardMaterial({ color: 0xf4e8cb, roughness: 0.42, metalness: 0.04 });
  const pickguardMat = new T.MeshStandardMaterial({ map: tortoiseshellTexture(), color: 0xffffff, roughness: 0.48, metalness: 0.04 });
  const mapleMat = new T.MeshStandardMaterial({ color: 0xe8cca0, roughness: 0.72, metalness: 0.02 });
  const rosewoodMat = new T.MeshStandardMaterial({ color: 0x5d3d2e, roughness: 0.80, metalness: 0.02 });
  const chromeMat = new T.MeshStandardMaterial({ color: 0xd6d2c8, roughness: 0.36, metalness: 0.72 });
  const pickupWhite = new T.MeshStandardMaterial({ color: 0xf8f3e6, roughness: 0.78, metalness: 0.02 });
  const oakStandMat = new T.MeshStandardMaterial({ color: 0xdfb98e, roughness: 0.84, metalness: 0.02 });
  const padMat = new T.MeshStandardMaterial({ color: 0x3b3532, roughness: 0.90 });

  // --- A. Warm-Oak A-Frame Floor Guitar Stand ---
  const guitarArea = new T.Group();
  guitarArea.position.set(0, 0, 0);
  addContactShadow(guitarArea, 0.46, 0.40, 0.19);

  // Two A-frame front/back legs + crossbar + padded bottom cradles
  for (const side of [-1, 1]) {
    const frontLeg = new T.Mesh(new T.BoxGeometry(0.022, 0.44, 0.024), oakStandMat);
    frontLeg.position.set(side * 0.125, 0.21, 0.055);
    frontLeg.rotation.set(-0.22, 0, side * 0.08);
    const backLeg = new T.Mesh(new T.BoxGeometry(0.022, 0.42, 0.024), oakStandMat);
    backLeg.position.set(side * 0.125, 0.20, -0.095);
    backLeg.rotation.set(0.32, 0, side * 0.08);
    const cradle = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, 0.13, 10), padMat);
    cradle.rotation.x = Math.PI / 2;
    cradle.position.set(side * 0.115, 0.085, 0.115);
    guitarArea.add(frontLeg, backLeg, cradle);
  }
  const topBar = new T.Mesh(new T.CylinderGeometry(0.013, 0.013, 0.24, 10), padMat);
  topBar.rotation.z = Math.PI / 2;
  topBar.position.set(0, 0.41, -0.01);
  guitarArea.add(topBar);

  // --- B. Sculpted Vintage Cream Stratocaster Electric Guitar ---
  const guitar = new T.Group();
  guitar.position.set(0, 0.295, 0.078);
  guitar.rotation.x = -0.19; // resting gently back against the A-frame stand

  // Authentic double-cutaway Stratocaster body contour
  const bodyShape = new T.Shape();
  bodyShape.moveTo(0, -0.21);
  bodyShape.bezierCurveTo(0.145, -0.21, 0.175, -0.09, 0.138, 0.01);
  bodyShape.bezierCurveTo(0.112, 0.06, 0.148, 0.12, 0.122, 0.165); // lower horn
  bodyShape.bezierCurveTo(0.096, 0.19, 0.065, 0.14, 0.036, 0.135);
  bodyShape.lineTo(-0.036, 0.135);
  bodyShape.bezierCurveTo(-0.055, 0.15, -0.078, 0.235, -0.118, 0.232); // upper horn
  bodyShape.bezierCurveTo(-0.155, 0.228, -0.135, 0.11, -0.128, 0.04);
  bodyShape.bezierCurveTo(-0.168, -0.05, -0.160, -0.21, 0, -0.21);
  const bodyGeo = new T.ExtrudeGeometry(bodyShape, {
    depth: 0.032, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 3, curveSegments: 14,
  });
  bodyGeo.translate(0, 0, -0.016);
  guitar.add(new T.Mesh(bodyGeo, creamBody));

  // Tortoiseshell pickguard contour
  const pgShape = new T.Shape();
  pgShape.moveTo(-0.04, -0.11);
  pgShape.bezierCurveTo(0.08, -0.13, 0.12, -0.04, 0.095, 0.06);
  pgShape.bezierCurveTo(0.08, 0.11, 0.05, 0.12, 0.03, 0.11);
  pgShape.lineTo(-0.03, 0.11);
  pgShape.bezierCurveTo(-0.06, 0.15, -0.095, 0.16, -0.105, 0.12);
  pgShape.bezierCurveTo(-0.115, 0.06, -0.08, -0.09, -0.04, -0.11);
  const pgGeo = new T.ExtrudeGeometry(pgShape, { depth: 0.0025, bevelEnabled: false, curveSegments: 10 });
  const pg = new T.Mesh(pgGeo, pickguardMat);
  pg.position.z = 0.0235;
  guitar.add(pg);

  // 3 single-coil pickups + chrome tremolo bridge + 3 vintage cream knobs + selector switch
  for (const [py, tilt] of [[0.065, 0], [0.005, 0], [-0.055, -0.18]]) {
    const pu = new T.Mesh(new T.BoxGeometry(0.068, 0.016, 0.008), pickupWhite);
    pu.position.set(0, py, 0.028);
    pu.rotation.z = tilt;
    guitar.add(pu);
  }
  const bridge = new T.Mesh(new T.BoxGeometry(0.076, 0.034, 0.008), chromeMat);
  bridge.position.set(0, -0.118, 0.027);
  guitar.add(bridge);
  for (const [kx, ky] of [[0.065, -0.048], [0.078, -0.088], [0.056, -0.126]]) {
    const knob = new T.Mesh(new T.CylinderGeometry(0.011, 0.012, 0.013, 12), pickupWhite);
    knob.rotation.x = Math.PI / 2;
    knob.position.set(kx, ky, 0.030);
    guitar.add(knob);
  }

  // Maple neck + rosewood fretboard + metallic frets + pearl inlay dots
  const neck = new T.Mesh(new T.BoxGeometry(0.046, 0.48, 0.020), mapleMat);
  neck.position.set(0, 0.36, 0.006);
  const fretboard = new T.Mesh(new T.BoxGeometry(0.044, 0.45, 0.006), rosewoodMat);
  fretboard.position.set(0, 0.35, 0.018);
  guitar.add(neck, fretboard);
  for (let f = 0; f < 14; f++) {
    const fy = 0.15 + f * 0.030;
    const fret = new T.Mesh(new T.BoxGeometry(0.044, 0.0022, 0.002), chromeMat);
    fret.position.set(0, fy, 0.0215);
    guitar.add(fret);
    if ([2, 4, 6, 8, 11].includes(f)) {
      const dot = new T.Mesh(new T.CylinderGeometry(0.003, 0.003, 0.001, 8), pickupWhite);
      dot.rotation.x = Math.PI / 2;
      dot.position.set(0, fy + 0.015, 0.0215);
      guitar.add(dot);
    }
  }

  // Classic Stratocaster contoured headstock + 6 chrome tuning pegs
  const hsShape = new T.Shape();
  hsShape.moveTo(-0.023, 0);
  hsShape.lineTo(0.023, 0);
  hsShape.quadraticCurveTo(0.030, 0.07, 0.042, 0.135);
  hsShape.quadraticCurveTo(0.042, 0.175, 0.005, 0.175);
  hsShape.quadraticCurveTo(-0.028, 0.168, -0.030, 0.12);
  hsShape.lineTo(-0.023, 0);
  const hsGeo = new T.ExtrudeGeometry(hsShape, { depth: 0.014, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2 });
  const hs = new T.Mesh(hsGeo, mapleMat);
  hs.position.set(0, 0.59, -0.002);
  guitar.add(hs);
  for (let p = 0; p < 6; p++) {
    const py = 0.618 + p * 0.022;
    const pegPost = new T.Mesh(new T.CylinderGeometry(0.0028, 0.0028, 0.014, 8), chromeMat);
    pegPost.rotation.x = Math.PI / 2;
    pegPost.position.set(-0.016, py, 0.018);
    const pegKey = new T.Mesh(new T.BoxGeometry(0.014, 0.008, 0.004), chromeMat);
    pegKey.position.set(-0.034, py, 0.006);
    guitar.add(pegPost, pegKey);
  }

  // 6 fine metallic guitar strings from bridge to headstock
  const stringStates = [];
  for (let s = 0; s < 6; s++) {
    const sx = -0.016 + s * 0.0064;
    const strMat = chromeMat.clone();
    const str = new T.Mesh(new T.CylinderGeometry(0.00075, 0.00075, 0.72, 5), strMat);
    str.position.set(sx, 0.24, 0.0255);
    str.userData.stringIndex = s;
    guitar.add(str);
    stringStates.push({ mesh: str, mat: strMat, baseX: sx, energy: 0, phase: s * 1.1 });
  }

  // Generous invisible strum hit-zone across fretboard & pickups for smooth slide strumming
  const strumZone = new T.Mesh(
    new T.PlaneGeometry(0.145, 0.74),
    new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide }),
  );
  strumZone.name = 'guitar-strum-zone';
  strumZone.position.set(0, 0.23, 0.036);
  guitar.add(strumZone);

  guitarArea.add(guitar);
  root.add(guitarArea);

  // --- C. Cream Woven-Grille Vintage Tube Combo Mini Amp ---
  const amp = new T.Group();
  amp.position.set(0.38, 0, -0.02);
  amp.rotation.y = -0.18;
  addContactShadow(amp, 0.36, 0.28, 0.19);

  const creamTolex = new T.MeshStandardMaterial({ color: 0xf1e5cc, roughness: 0.82, metalness: 0.02 });
  const leatherHandle = new T.MeshStandardMaterial({ color: 0x8a5d3e, roughness: 0.78, metalness: 0.02 });
  const grilleMat = new T.MeshStandardMaterial({ map: ampGrilleTexture(), color: 0xffffff, roughness: 0.90 });
  const brassTrim = new T.MeshStandardMaterial({ color: 0xb2945a, roughness: 0.44, metalness: 0.62 });
  const amberJewel = new T.MeshBasicMaterial({ color: 0xffc766 });

  const aW = 0.29, aH = 0.26, aD = 0.19;
  const ampBox = new T.Mesh(new T.BoxGeometry(aW, aH, aD), creamTolex);
  ampBox.position.y = aH / 2 + 0.012;
  amp.add(ampBox);
  for (const fx of [-aW / 2 + 0.03, aW / 2 - 0.03]) {
    for (const fz of [-aD / 2 + 0.03, aD / 2 - 0.03]) {
      const foot = new T.Mesh(new T.CylinderGeometry(0.011, 0.010, 0.014, 10), padMat);
      foot.position.set(fx, 0.007, fz);
      amp.add(foot);
    }
  }
  // Speaker grille + brass piping trim
  const grille = new T.Mesh(new T.BoxGeometry(aW - 0.044, aH - 0.088, 0.008), grilleMat);
  grille.position.set(0, aH * 0.44, aD / 2 + 0.002);
  const piping = new T.Mesh(new T.BoxGeometry(aW - 0.036, aH - 0.080, 0.004), brassTrim);
  piping.position.set(0, aH * 0.44, aD / 2);
  // Top control strip + brass knobs + amber jewel light
  const ctrlPanel = new T.Mesh(new T.BoxGeometry(aW - 0.044, 0.036, 0.006), brassTrim);
  ctrlPanel.position.set(0, aH - 0.020, aD / 2 + 0.002);
  const ampKnobs = [];
  for (let k = 0; k < 4; k++) {
    const kn = new T.Mesh(new T.CylinderGeometry(0.008, 0.009, 0.012, 10), creamTolex);
    kn.rotation.x = Math.PI / 2;
    kn.position.set(-0.075 + k * 0.042, aH - 0.020, aD / 2 + 0.009);
    amp.add(kn);
    ampKnobs.push(kn);
  }
  const jewel = new T.Mesh(new T.SphereGeometry(0.0055, 8, 6), amberJewel);
  jewel.position.set(0.095, aH - 0.020, aD / 2 + 0.007);
  // Leather carry handle on top
  const hCurve = new T.CatmullRomCurve3([
    new T.Vector3(-0.068, aH + 0.012, 0),
    new T.Vector3(-0.048, aH + 0.036, 0),
    new T.Vector3(0.048, aH + 0.036, 0),
    new T.Vector3(0.068, aH + 0.012, 0),
  ]);
  const handle = new T.Mesh(new T.TubeGeometry(hCurve, 14, 0.007, 6, false), leatherHandle);
  amp.add(grille, piping, ctrlPanel, jewel, handle);
  root.add(amp);

  // Gracefully looped vintage braided guitar cable connecting guitar to amp on floor
  const cableCurve = new T.CatmullRomCurve3([
    new T.Vector3(0.09, 0.18, 0.14),
    new T.Vector3(0.14, 0.012, 0.22),
    new T.Vector3(0.24, 0.010, 0.24),
    new T.Vector3(0.29, 0.012, 0.16),
    new T.Vector3(0.32, 0.22, 0.10),
  ]);
  const cable = new T.Mesh(
    new T.TubeGeometry(cableCurve, 26, 0.0042, 6, false),
    new T.MeshStandardMaterial({ color: 0xc2a87e, roughness: 0.85 }),
  );
  root.add(cable);

  // Interactive guitar & amp state
  const TONES = [
    { id: 'clean', label: '温暖清音', jewelHex: 0xffc766 },
    { id: 'chorus', label: '梦幻合唱', jewelHex: 0x9ee8dc },
    { id: 'tremolo', label: '复古颤音', jewelHex: 0xff9a8a },
  ];
  let toneIdx = 0;
  let ampGlow = 0;
  let guitarSway = 0;
  let guitarSwayVel = 0;
  const baseGuitarRotZ = 0;

  function pluckVisual(stringIndex, velocity = 0.85) {
    const s = stringStates[Math.max(0, Math.min(5, stringIndex))];
    if (!s) return;
    s.energy = Math.min(1.0, Math.max(s.energy, 0.9 * velocity));
    ampGlow = Math.min(1.0, ampGlow + 0.75 * velocity);
    guitarSwayVel += (stringIndex - 2.5) * 0.018 * velocity;
  }

  function cycleTone() {
    toneIdx = (toneIdx + 1) % TONES.length;
    const tone = TONES[toneIdx];
    amberJewel.color.setHex(tone.jewelHex);
    ampGlow = 1.0;
    ampKnobs.forEach((kn, i) => {
      kn.rotation.z = (toneIdx * 0.85 + i * 0.3);
    });
    return tone;
  }

  root.userData.strumZone = strumZone;
  root.userData.guitarMeshes = [guitarArea];
  root.userData.ampMeshes = [amp];
  root.userData.getTone = () => TONES[toneIdx];
  root.userData.cycleTone = cycleTone;
  root.userData.pluckVisual = pluckVisual;
  root.userData.update = (dt, time) => {
    const t = time * 0.001;
    // Animate vibrating guitar strings
    for (let i = 0; i < stringStates.length; i++) {
      const s = stringStates[i];
      if (s.energy > 0.004) {
        s.energy *= Math.exp(-dt * 2.6);
        const freq = 62 + i * 11;
        s.mesh.position.x = s.baseX + Math.sin(t * freq + s.phase) * 0.0042 * s.energy;
        s.mesh.scale.x = 1 + s.energy * 1.45;
        s.mat.emissive.setHex(0xffe7b8);
        s.mat.emissiveIntensity = s.energy * 0.55;
      } else if (s.energy > 0) {
        s.energy = 0;
        s.mesh.position.x = s.baseX;
        s.mesh.scale.x = 1;
        s.mat.emissiveIntensity = 0;
      }
    }
    // Gentle spring sway on guitar body when strummed
    guitarSwayVel += (-guitarSway * 52 - guitarSwayVel * 7.5) * dt;
    guitarSway += guitarSwayVel * dt;
    guitar.rotation.z = baseGuitarRotZ + guitarSway;
    // Amp jewel pulse
    if (ampGlow > 0.005) {
      ampGlow *= Math.exp(-dt * 3.4);
      const s = 1 + ampGlow * 0.42;
      jewel.scale.setScalar(s);
    } else {
      jewel.scale.setScalar(1);
    }
  };

  return root;
}

// ---------------------------------------------------------------------------
// 2. Potted Birthday-Decorated Christmas Tree on Short Oak Stand (height <= 1.07m)
//    Stays strictly below right-wall projection bottom (y = 1.13m)!
//    Feathery alpha-cutout pine needle boughs over an exposed brown trunk,
//    decorated with pastel bunting flags, iridescent sequin strands, glitter
//    stars, sculpted satin bows, warm micro fairy lights & pastel glitter star topper.
// ---------------------------------------------------------------------------
function pineBranchTexture() {
  return makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    // Deterministic pseudo-random for crisp repeatable needles
    let seed = 1337;
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

    const drawNeedleShoot = (x0, y0, x1, y1, needleLen, density, baseWidth) => {
      const dx = x1 - x0, dy = y1 - y0;
      const len = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      // Woody central twig
      ctx.strokeStyle = '#604531';
      ctx.lineWidth = baseWidth;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();

      const palette = ['#44634f', '#4f715a', '#5c8168', '#6b9176', '#7aa185', '#87ad91'];
      for (let i = 0; i < density; i++) {
        const t = i / (density - 1);
        const px = x0 + dx * t;
        const py = y0 + dy * t;
        const taper = 0.55 + 0.55 * Math.sin(t * Math.PI * 0.85 + 0.15);
        for (const side of [-1, 1]) {
          const spread = (0.42 + rand() * 0.42) * side;
          const nAng = ang + spread * (1.0 - t * 0.35);
          const nLen = needleLen * taper * (0.78 + rand() * 0.42);
          ctx.strokeStyle = palette[Math.floor(rand() * palette.length)];
          ctx.lineWidth = 2.6 + rand() * 1.6;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + Math.cos(nAng) * nLen, py + Math.sin(nAng) * nLen);
          ctx.stroke();
        }
      }
      // Tip rosette needles
      for (let k = -3; k <= 3; k++) {
        const nAng = ang + k * 0.22;
        const nLen = needleLen * (0.58 + rand() * 0.25);
        ctx.strokeStyle = palette[3 + (Math.abs(k) % 3)];
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x1 + Math.cos(nAng) * nLen, y1 + Math.sin(nAng) * nLen);
        ctx.stroke();
      }
    };

    // Main central pine bough (base at bottom center -> tip at top center)
    drawNeedleShoot(w * 0.5, h * 0.96, w * 0.5, h * 0.08, 66, 72, 7);
    // Side sub-shoots for lush feathery fullness
    drawNeedleShoot(w * 0.5, h * 0.78, w * 0.18, h * 0.50, 52, 34, 4.5);
    drawNeedleShoot(w * 0.5, h * 0.75, w * 0.82, h * 0.47, 52, 34, 4.5);
    drawNeedleShoot(w * 0.5, h * 0.54, w * 0.22, h * 0.27, 46, 28, 4.0);
    drawNeedleShoot(w * 0.5, h * 0.51, w * 0.78, h * 0.24, 46, 28, 4.0);
    drawNeedleShoot(w * 0.5, h * 0.32, w * 0.34, h * 0.12, 36, 18, 3.0);
    drawNeedleShoot(w * 0.5, h * 0.30, w * 0.66, h * 0.11, 36, 18, 3.0);
  });
}

function pastelGlitterTexture() {
  return makeCanvasTex(128, 128, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0.0, '#f8c8dc');
    g.addColorStop(0.28, '#fceab2');
    g.addColorStop(0.55, '#d6f0df');
    g.addColorStop(0.80, '#e3cdf7');
    g.addColorStop(1.0, '#ffe2b8');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    let seed = 42;
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    for (let i = 0; i < 420; i++) {
      const x = rand() * w, y = rand() * h;
      const r = 0.8 + rand() * 1.8;
      ctx.fillStyle = rand() > 0.45 ? 'rgba(255,255,255,0.82)' : 'rgba(255,232,160,0.65)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function createCrossedPineSprigGeo(length, width) {
  // Two gently arched planes crossed at ~62° along the branch axis for full 3D feathery volume
  const parts = [];
  for (const roll of [-0.52, 0.52]) {
    const plane = new T.PlaneGeometry(width, length, 2, 4);
    // Shift so base of sprig is at y = 0, tip at y = length
    plane.translate(0, length * 0.5, 0);
    const pos = plane.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i);
      const t = y / length;
      // Subtle natural upward/outward arch + V-cupping across width
      const arch = -Math.sin(t * Math.PI) * length * 0.06;
      const cup = Math.abs(x) * 0.14;
      pos.setZ(i, pos.getZ(i) + arch + cup);
    }
    plane.rotateY(roll);
    plane.computeVertexNormals();
    parts.push(plane.index ? plane.toNonIndexed() : plane);
  }
  const merged = mergeGeometries(parts);
  for (const p of parts) p.dispose();
  return merged;
}

function createMiniStarGeo(outerR = 0.022, innerR = 0.010, depth = 0.005) {
  const shape = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 + Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new T.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.0022, bevelSegments: 2,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

function createMiniBow(colorHex, scale = 1) {
  const bow = new T.Group();
  const mat = new T.MeshStandardMaterial({ color: colorHex, roughness: 0.42, metalness: 0.06, side: T.DoubleSide });
  // Sculpted flat-satin teardrop loops + flowing tails (matches reference!)
  for (const side of [-1, 1]) {
    const loopShape = new T.Shape();
    loopShape.moveTo(0, 0);
    loopShape.bezierCurveTo(side * 0.012, 0.016, side * 0.032, 0.015, side * 0.032, 0.002);
    loopShape.bezierCurveTo(side * 0.031, -0.011, side * 0.012, -0.012, 0, -0.002);
    loopShape.closePath();
    const loopGeo = new T.ExtrudeGeometry(loopShape, { depth: 0.003, bevelEnabled: true, bevelThickness: 0.001, bevelSize: 0.001, bevelSegments: 1 });
    loopGeo.translate(0, 0, -0.0015);
    const loop = new T.Mesh(loopGeo, mat);
    loop.rotation.y = side * -0.22;
    bow.add(loop);

    const tailShape = new T.Shape();
    tailShape.moveTo(0, -0.002);
    tailShape.lineTo(side * 0.006, -0.003);
    tailShape.quadraticCurveTo(side * 0.015, -0.020, side * 0.018, -0.038);
    tailShape.lineTo(side * 0.011, -0.033);
    tailShape.lineTo(side * 0.006, -0.039);
    tailShape.quadraticCurveTo(side * 0.004, -0.018, 0, -0.002);
    const tail = new T.Mesh(new T.ShapeGeometry(tailShape), mat);
    tail.position.z = -0.001;
    bow.add(tail);
  }
  const knot = new T.Mesh(new T.BoxGeometry(0.009, 0.009, 0.008), mat);
  bow.add(knot);
  bow.scale.setScalar(scale);
  return bow;
}

export function createMediumFloorPlant() {
  const root = new T.Group();
  root.name = 'right-wall-medium-plant-3d';
  addContactShadow(root, 0.44, 0.44, 0.19);

  const oakMat = new T.MeshStandardMaterial({ color: 0xdfb98e, roughness: 0.84, metalness: 0.02 });
  const potMat = new T.MeshStandardMaterial({ color: 0xe6dccb, roughness: 0.86, metalness: 0.01 });
  const soilMat = new T.MeshStandardMaterial({ color: 0x564335, roughness: 0.94 });
  const trunkMat = new T.MeshStandardMaterial({ color: 0x62442e, roughness: 0.90 });

  // Short 3-legged wooden plant stand (preserved from original room)
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.3;
    const leg = new T.Mesh(new T.CylinderGeometry(0.012, 0.009, 0.17, 10), oakMat);
    leg.position.set(Math.cos(a) * 0.125, 0.085, Math.sin(a) * 0.125);
    root.add(leg);
  }
  const ring = new T.Mesh(new T.TorusGeometry(0.122, 0.009, 8, 20), oakMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.135;
  root.add(ring);

  // Handmade stoneware ceramic planter pot
  const potPts = [
    [0.001, 0.06], [0.095, 0.06], [0.118, 0.12], [0.126, 0.24],
    [0.122, 0.29], [0.114, 0.29], [0.110, 0.26], [0.001, 0.26],
  ].map(([r, y]) => new T.Vector2(r, y));
  root.add(new T.Mesh(new T.LatheGeometry(potPts, 22), potMat));
  const soil = new T.Mesh(new T.CylinderGeometry(0.110, 0.110, 0.012, 16), soilMat);
  soil.position.y = 0.265;
  root.add(soil);

  // Exposed slender warm-brown wooden trunk rising cleanly from the soil (y = 0.26 .. 0.96)
  // Bare trunk visible from y = 0.26 to y = 0.41, matching reference!
  const trunk = new T.Mesh(new T.CylinderGeometry(0.007, 0.017, 0.70, 12), trunkMat);
  trunk.position.y = 0.61;
  root.add(trunk);

  // Lush feathery alpha-cutout pine needle boughs batched into 1 draw call
  const pineTex = pineBranchTexture();
  if (pineTex) {
    pineTex.wrapS = pineTex.wrapT = T.ClampToEdgeWrapping;
    pineTex.repeat.set(1, 1);
  }
  const pineMat = new T.MeshStandardMaterial({
    map: pineTex,
    color: 0xffffff,
    alphaTest: 0.34,
    roughness: 0.86,
    metalness: 0.0,
    side: T.DoubleSide,
  });

  const boughGeos = [];
  const dummy = new T.Object3D();
  // 10 organic whorls from y = 0.42 up to y = 0.93
  const whorls = [
    { y: 0.42, count: 10, len: 0.235, w: 0.145, tilt: 1.24 },
    { y: 0.48, count: 10, len: 0.220, w: 0.140, tilt: 1.16 },
    { y: 0.54, count: 9,  len: 0.205, w: 0.132, tilt: 1.08 },
    { y: 0.60, count: 9,  len: 0.185, w: 0.125, tilt: 1.00 },
    { y: 0.66, count: 8,  len: 0.165, w: 0.116, tilt: 0.92 },
    { y: 0.72, count: 8,  len: 0.145, w: 0.106, tilt: 0.84 },
    { y: 0.78, count: 7,  len: 0.124, w: 0.095, tilt: 0.74 },
    { y: 0.83, count: 6,  len: 0.105, w: 0.084, tilt: 0.62 },
    { y: 0.88, count: 5,  len: 0.088, w: 0.072, tilt: 0.48 },
    { y: 0.92, count: 4,  len: 0.072, w: 0.060, tilt: 0.30 },
  ];

  whorls.forEach((whorl, wi) => {
    for (let i = 0; i < whorl.count; i++) {
      const a = (i / whorl.count) * Math.PI * 2 + wi * 0.57 + Math.sin(i * 3.1 + wi) * 0.14;
      const lenJitter = whorl.len * (0.90 + 0.20 * Math.sin(i * 2.3 + wi * 1.7));
      const wJitter = whorl.w * (0.92 + 0.16 * Math.cos(i * 1.9 + wi));
      const g = createCrossedPineSprigGeo(lenJitter, wJitter);

      dummy.position.set(0, whorl.y + Math.sin(i * 2.7 + wi) * 0.012, 0);
      dummy.rotation.order = 'YXZ';
      dummy.rotation.set(whorl.tilt + Math.sin(i * 1.7 + wi) * 0.09, a, Math.cos(i * 2.1) * 0.08);
      dummy.updateMatrix();
      g.applyMatrix4(dummy.matrix);
      boughGeos.push(g);
    }
  });
  // Upright feathery crown shoots around the very top
  for (let k = 0; k < 3; k++) {
    const g = createCrossedPineSprigGeo(0.078, 0.058);
    dummy.position.set(0, 0.915, 0);
    dummy.rotation.order = 'YXZ';
    dummy.rotation.set(0.14, k * (Math.PI * 2 / 3) + 0.3, 0);
    dummy.updateMatrix();
    g.applyMatrix4(dummy.matrix);
    boughGeos.push(g);
  }

  const mergedPine = mergeGeometries(boughGeos);
  for (const g of boughGeos) g.dispose();
  const pineMesh = new T.Mesh(mergedPine, pineMat);
  pineMesh.name = 'christmas-tree-pine-boughs';
  root.add(pineMesh);

  // Helper to compute outer radius of the feathery tree at height y
  const treeRadiusAt = y => {
    const t = Math.max(0, Math.min(1, (y - 0.42) / 0.50));
    return 0.228 * (1 - t * 0.76);
  };

  // --- Birthday Decoration 1: Crisp Pastel Macaron Triangle Bunting Garlands (小彩旗) ---
  const pastelColors = [0xffa6c4, 0xffe87a, 0x9eecc4, 0xddb6ff, 0xffbe94, 0x9cd8ff];
  const flagMats = pastelColors.map(c => new T.MeshStandardMaterial({
    color: c, roughness: 0.58, metalness: 0.02, emissive: c, emissiveIntensity: 0.34, side: T.DoubleSide,
  }));
  const cordMat = new T.MeshStandardMaterial({ color: 0xf4ead8, roughness: 0.82 });

  const flagShape = new T.Shape();
  flagShape.moveTo(-0.022, 0);
  flagShape.lineTo(0.022, 0);
  flagShape.lineTo(0, -0.048);
  flagShape.closePath();
  const flagGeo = new T.ShapeGeometry(flagShape);

  // 3 clean draping bunting levels matching the reference (bottom, mid-lower, upper)
  const buntingLevels = [
    { y0: 0.46, y1: 0.50, turns: 1.35, phase: -0.6, flags: 11 },
    { y0: 0.57, y1: 0.65, turns: 1.25, phase: 0.5,  flags: 10 },
    { y0: 0.77, y1: 0.84, turns: 1.15, phase: 1.8,  flags: 7 },
  ];
  let flagIdx = 0;
  for (const lvl of buntingLevels) {
    const pts = [];
    const steps = 32;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const y = lvl.y0 + (lvl.y1 - lvl.y0) * u - Math.sin(u * Math.PI) * 0.022;
      const angle = lvl.phase + u * Math.PI * 2 * lvl.turns;
      const r = treeRadiusAt(y) + 0.016;
      pts.push(new T.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
    }
    const curve = new T.CatmullRomCurve3(pts);
    root.add(new T.Mesh(new T.TubeGeometry(curve, 44, 0.0018, 5, false), cordMat));
    for (let i = 0; i < lvl.flags; i++) {
      const u = 0.05 + (i / (lvl.flags - 1)) * 0.90;
      const pt = curve.getPointAt(u);
      const flag = new T.Mesh(flagGeo, flagMats[flagIdx++ % flagMats.length]);
      flag.position.copy(pt);
      flag.rotation.y = Math.atan2(pt.x, pt.z);
      flag.rotation.x = 0.12;
      root.add(flag);
    }
  }

  // --- Birthday Decoration 2: Iridescent Sequin Strands & Glitter Stars (亮片 & 閃亮星星) ---
  const glitterTex = pastelGlitterTexture();
  const sequinColors = [0xffffff, 0xffd0e0, 0xffeaa0, 0xcbe8ff, 0xe4ccff];
  const sequinMats = sequinColors.map(c => new T.MeshStandardMaterial({
    map: glitterTex,
    color: c,
    roughness: 0.16,
    metalness: 0.68,
    emissive: c,
    emissiveIntensity: 0.25,
    side: T.DoubleSide,
  }));
  const sequins = [];
  const seqGeo = new T.CircleGeometry(0.011, 12);
  const threadMat = new T.MeshBasicMaterial({ color: 0xeee0c8 });

  // 8 vertical shimmering sequin strands hanging from branch tips
  for (let s = 0; s < 8; s++) {
    const yTop = 0.52 + (s % 4) * 0.085;
    const angle = s * 0.82 + 0.45;
    const r = treeRadiusAt(yTop) + 0.018;
    const x = Math.cos(angle) * r, z = Math.sin(angle) * r;
    const strandLen = 0.09 + (s % 2) * 0.025;
    const thread = new T.Mesh(new T.CylinderGeometry(0.0007, 0.0007, strandLen, 4), threadMat);
    thread.position.set(x, yTop - strandLen / 2, z);
    root.add(thread);
    const discs = 4;
    for (let d = 0; d < discs; d++) {
      const disc = new T.Mesh(seqGeo, sequinMats[(s + d) % sequinMats.length]);
      disc.position.set(x, yTop - 0.014 - d * (strandLen / discs), z);
      disc.rotation.y = angle + d * 0.7;
      root.add(disc);
      sequins.push({ mesh: disc, phase: s * 1.3 + d * 0.9, baseY: disc.rotation.y });
    }
  }

  // Draped iridescent sequin garland arc across mid-tree (matching reference!)
  for (let i = 0; i < 16; i++) {
    const u = i / 15;
    const angle = -2.2 + u * 2.8;
    const y = 0.68 - Math.sin(u * Math.PI) * 0.04;
    const r = treeRadiusAt(y) + 0.018;
    const disc = new T.Mesh(seqGeo, sequinMats[i % sequinMats.length]);
    disc.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
    disc.rotation.y = Math.atan2(disc.position.x, disc.position.z);
    disc.scale.setScalar(0.88);
    root.add(disc);
    sequins.push({ mesh: disc, phase: i * 0.8, baseY: disc.rotation.y });
  }

  // Scattered glittery 3D star ornaments nestled on the tree
  const smallStarGeo = createMiniStarGeo(0.019, 0.009, 0.004);
  const starOrnMats = [
    new T.MeshStandardMaterial({ map: glitterTex, color: 0xffe498, roughness: 0.20, metalness: 0.60, emissive: 0xffd76e, emissiveIntensity: 0.28 }),
    new T.MeshStandardMaterial({ map: glitterTex, color: 0xf8c4d4, roughness: 0.22, metalness: 0.55, emissive: 0xffb8cc, emissiveIntensity: 0.24 }),
    new T.MeshStandardMaterial({ map: glitterTex, color: 0xe2c8fa, roughness: 0.22, metalness: 0.55, emissive: 0xdcbaff, emissiveIntensity: 0.24 }),
  ];
  for (let i = 0; i < 9; i++) {
    const y = 0.48 + (i / 8) * 0.34;
    const angle = i * 2.15 + 0.3;
    const r = treeRadiusAt(y) + 0.012;
    const star = new T.Mesh(smallStarGeo, starOrnMats[i % starOrnMats.length]);
    star.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
    star.rotation.y = Math.atan2(star.position.x, star.position.z);
    root.add(star);
    sequins.push({ mesh: star, phase: i * 1.7, baseY: star.rotation.y });
  }

  // Sculpted pastel lavender & pink satin ribbon bows tied onto branches
  const bowSpecs = [
    { y: 0.72, angle: -1.1, color: 0xe6c2ec },
    { y: 0.52, angle: -2.2, color: 0xe2bce8 },
    { y: 0.62, angle: 1.5,  color: 0xf4bccb },
    { y: 0.49, angle: 2.6,  color: 0xe6c2ec },
  ];
  for (const b of bowSpecs) {
    const r = treeRadiusAt(b.y) + 0.018;
    const bow = createMiniBow(b.color, 1.15);
    bow.position.set(Math.cos(b.angle) * r, b.y, Math.sin(b.angle) * r);
    bow.rotation.y = Math.atan2(bow.position.x, bow.position.z);
    root.add(bow);
  }

  // --- Birthday Decoration 3: Warm Micro Fairy Lights ---
  const bulbGeo = new T.SphereGeometry(0.0052, 7, 5);
  const bulbMat = new T.MeshBasicMaterial({ color: 0xfff3cc });
  const haloPos = [];
  const haloCol = [];
  const lightPalette = [0xffe7a8, 0xffd7c8, 0xfff8dc, 0xe2f5d8];
  const lightCount = 32;
  for (let i = 0; i < lightCount; i++) {
    const u = i / (lightCount - 1);
    const y = 0.44 + u * 0.44;
    const angle = u * Math.PI * 6.0 + 0.9;
    const r = treeRadiusAt(y) + 0.010;
    const bx = Math.cos(angle) * r, bz = Math.sin(angle) * r;
    const bulb = new T.Mesh(bulbGeo, bulbMat);
    bulb.position.set(bx, y, bz);
    root.add(bulb);
    const c = new T.Color(lightPalette[i % lightPalette.length]);
    haloPos.push(bx, y, bz);
    haloCol.push(c.r, c.g, c.b);
  }
  const haloGeo = new T.BufferGeometry();
  haloGeo.setAttribute('position', new T.Float32BufferAttribute(haloPos, 3));
  haloGeo.setAttribute('color', new T.Float32BufferAttribute(haloCol, 3));
  const haloMat = new T.ShaderMaterial({
    vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `
      varying vec3 vC;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(24.0 / -mv.z, 6.0, 36.0);
        vC = color;
      }
    `,
    fragmentShader: `
      varying vec3 vC;
      void main(){
        float r = length(gl_PointCoord - 0.5) * 2.0;
        float glow = exp(-r * r * 5.0) * 0.48;
        gl_FragColor = vec4(mix(vC, vec3(1.0, 0.98, 0.90), 0.5), glow);
        #include <colorspace_fragment>
      }
    `,
  });
  const halos = new T.Points(haloGeo, haloMat);
  halos.renderOrder = 3;
  halos.raycast = () => {};
  root.add(halos);

  // --- Sparkly Pastel-Glitter 3D Star Topper at crown (y = 0.995, tip <= 1.055m < 1.13m) ---
  const topperGeo = createMiniStarGeo(0.052, 0.024, 0.012);
  const topperMat = new T.MeshStandardMaterial({
    map: glitterTex,
    color: 0xffffff,
    roughness: 0.22,
    metalness: 0.45,
    emissive: 0xffe4b0,
    emissiveIntensity: 0.34,
  });
  const topper = new T.Mesh(topperGeo, topperMat);
  topper.position.set(0, 0.995, 0);
  topper.rotation.y = -Math.PI / 2;
  root.add(topper);

  let treeSwayAngle = 0;
  let treeSwayVel = 0;
  let sparkleBoost = 0;
  let topperSpin = 0;

  root.userData.interactiveMeshes = [root];
  root.userData.triggerShake = () => {
    treeSwayVel += (Math.random() > 0.5 ? 1 : -1) * 0.55;
    sparkleBoost = 1.0;
    topperSpin = 1.0;
  };
  root.userData.update = (time, dt = 0.016) => {
    const t = time * 0.001;
    if (sparkleBoost > 0.005) sparkleBoost *= Math.exp(-dt * 1.4);
    else sparkleBoost = 0;
    if (topperSpin > 0.005) topperSpin *= Math.exp(-dt * 2.1);
    else topperSpin = 0;

    treeSwayVel += (-treeSwayAngle * 38 - treeSwayVel * 5.2) * dt;
    treeSwayAngle += treeSwayVel * dt;
    root.rotation.z = treeSwayAngle;

    const speedMul = 1 + sparkleBoost * 3.4;
    for (let i = 0; i < sequins.length; i++) {
      const s = sequins[i];
      s.mesh.rotation.y = s.baseY + Math.sin(t * 1.9 * speedMul + s.phase) * (0.42 + sparkleBoost * 0.65);
    }
    topper.rotation.y = -Math.PI / 2 + Math.sin(t * 0.9) * 0.14 + topperSpin * Math.PI * 2;
  };
  root.userData.setLights = enabled => {
    halos.visible = enabled;
    bulbMat.color.setHex(enabled ? 0xfff3cc : 0x998e72);
  };

  return root;
}

// ---------------------------------------------------------------------------
// 3. Korean Cream-Style Pleated Fabric Floor Lamp (韓系奶油風百褶布藝落地燈)
//    Warm light-oak & champagne-brass turned stem, sculpted 3D pleated cream
//    linen lampshade with scalloped edge, beaded pearl pull-chain & soft glow.
// ---------------------------------------------------------------------------
function createPleatedShadeGeometry(rTop, rBot, height, pleats = 42, heightSegs = 10) {
  const segsU = pleats * 4;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iy = 0; iy <= heightSegs; iy++) {
    const v = iy / heightSegs; // 0 bottom .. 1 top
    const yBase = v * height;
    // Slight gentle empire flare
    const rBase = rBot + (rTop - rBot) * Math.pow(v, 0.92);
    const pleatAmp = (0.0115 * (1 - v * 0.42));
    for (let ix = 0; ix <= segsU; ix++) {
      const u = ix / segsU;
      const theta = u * Math.PI * 2;
      const wave = Math.sin(u * pleats * Math.PI * 2);
      // Crisp pleated accordion profile
      const r = rBase + wave * pleatAmp;
      // Subtle scalloped lower hem wave following each pleat
      const scallop = (1 - v) * (1 - v) * Math.max(0, -wave) * 0.008;
      positions.push(Math.cos(theta) * r, yBase + scallop, Math.sin(theta) * r);
      uvs.push(u * 4, v);
    }
  }
  const stride = segsU + 1;
  for (let iy = 0; iy < heightSegs; iy++) {
    for (let ix = 0; ix < segsU; ix++) {
      const a = iy * stride + ix;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function pleatedFabricTexture() {
  return makeCanvasTex(256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#f8edd8');
    g.addColorStop(0.55, '#fff7e8');
    g.addColorStop(1, '#f3e5cc');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // Subtle woven cream linen cross-grain
    ctx.fillStyle = 'rgba(182, 156, 122, 0.09)';
    for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1);
    ctx.fillStyle = 'rgba(255, 252, 244, 0.14)';
    for (let x = 0; x < w; x += 6) ctx.fillRect(x, 0, 1.5, h);
  }, [2, 1]);
}

export function createNoguchiFloorLamp() {
  const root = new T.Group();
  root.name = 'right-wall-noguchi-floor-lamp-3d';
  addContactShadow(root, 0.44, 0.44, 0.18);

  const creamWoodMat = new T.MeshStandardMaterial({ color: 0xebd9be, roughness: 0.76, metalness: 0.02 });
  const oakStemMat = new T.MeshStandardMaterial({ color: 0xd2a87b, roughness: 0.68, metalness: 0.03 });
  const brassMat = new T.MeshStandardMaterial({ color: 0xc5a86c, roughness: 0.34, metalness: 0.72 });
  const pearlMat = new T.MeshStandardMaterial({ color: 0xfff8ee, roughness: 0.25, metalness: 0.12 });
  const shadeMat = new T.MeshStandardMaterial({
    map: pleatedFabricTexture(),
    color: 0xfff8ec,
    roughness: 0.86,
    metalness: 0.0,
    emissive: 0xffd592,
    emissiveIntensity: 0.44,
    side: T.DoubleSide,
  });

  // 1. Weighted round cream-wood base + brushed champagne-brass center disc
  const basePts = [
    [0.001, 0.0], [0.148, 0.0], [0.152, 0.012], [0.148, 0.030], [0.138, 0.036], [0.001, 0.036],
  ].map(([r, y]) => new T.Vector2(r, y));
  root.add(new T.Mesh(new T.LatheGeometry(basePts, 28), creamWoodMat));

  const brassBasePlate = new T.Mesh(new T.CylinderGeometry(0.056, 0.068, 0.010, 24), brassMat);
  brassBasePlate.position.y = 0.041;
  root.add(brassBasePlate);

  // 2. Lower brushed champagne-brass cuff + decorative rings
  const lowerCuff = new T.Mesh(new T.CylinderGeometry(0.017, 0.019, 0.16, 16), brassMat);
  lowerCuff.position.y = 0.125;
  root.add(lowerCuff);
  for (const ry of [0.205, 0.220]) {
    const rRing = new T.Mesh(new T.TorusGeometry(0.019, 0.0038, 8, 18), brassMat);
    rRing.rotation.x = Math.PI / 2;
    rRing.position.y = ry;
    root.add(rRing);
  }

  // 3. Slender warm light-oak wooden main stem (y = 0.21 .. 0.90)
  const mainStem = new T.Mesh(new T.CylinderGeometry(0.016, 0.0175, 0.69, 16), oakStemMat);
  mainStem.position.y = 0.555;
  root.add(mainStem);

  // 4. Sculpted vintage turned-wood spindle accent near the top (y = 0.90 .. 1.03)
  const spindlePts = [
    [0.016, 0.90], [0.022, 0.912], [0.018, 0.928], [0.026, 0.958],
    [0.028, 0.985], [0.020, 1.012], [0.023, 1.025], [0.015, 1.035],
  ].map(([r, y]) => new T.Vector2(r, y));
  root.add(new T.Mesh(new T.LatheGeometry(spindlePts, 20), oakStemMat));
  for (const ry of [0.902, 1.033]) {
    const collar = new T.Mesh(new T.TorusGeometry(0.020, 0.0035, 8, 18), brassMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = ry;
    root.add(collar);
  }

  // 5. Upper brushed champagne-brass neck & bulb socket
  const upperNeck = new T.Mesh(new T.CylinderGeometry(0.014, 0.015, 0.16, 14), brassMat);
  upperNeck.position.y = 1.115;
  root.add(upperNeck);

  const socketCup = new T.Mesh(new T.CylinderGeometry(0.024, 0.016, 0.036, 14), brassMat);
  socketCup.position.y = 1.185;
  root.add(socketCup);

  // Warm glowing inner bulb
  const bulbMat = new T.MeshBasicMaterial({ color: 0xfff5d8 });
  const bulb = new T.Mesh(
    new T.SphereGeometry(0.032, 14, 10),
    bulbMat,
  );
  bulb.position.y = 1.235;
  root.add(bulb);

  // 6. Sculpted 3D Pleated Cream Fabric Lampshade (y = 1.09 .. 1.42)
  const shadeGroup = new T.Group();
  shadeGroup.position.y = 1.24;
  const shadeGeo = createPleatedShadeGeometry(0.095, 0.215, 0.33, 42, 10);
  const shade = new T.Mesh(shadeGeo, shadeMat);
  shade.position.y = -0.15;
  shadeGroup.add(shade);

  // Subtle brass top & inner spider ring
  const topTrimRing = new T.Mesh(new T.TorusGeometry(0.095, 0.003, 6, 28), brassMat);
  topTrimRing.rotation.x = Math.PI / 2;
  topTrimRing.position.y = 0.18;
  shadeGroup.add(topTrimRing);
  root.add(shadeGroup);

  // 7. Dainty champagne-brass beaded pull-chain with cream pearl drop
  const pullChain = new T.Group();
  const chainX = -0.044, chainZ = 0.028;
  const chainTopY = 1.14, chainLen = 0.155;
  const chainWire = new T.Mesh(new T.CylinderGeometry(0.0012, 0.0012, chainLen, 5), brassMat);
  chainWire.position.set(chainX, chainTopY - chainLen / 2, chainZ);
  pullChain.add(chainWire);
  const beadGeo = new T.SphereGeometry(0.0028, 6, 5);
  for (let b = 0; b < 9; b++) {
    const bead = new T.Mesh(beadGeo, brassMat);
    bead.position.set(chainX, chainTopY - 0.014 - b * 0.015, chainZ);
    pullChain.add(bead);
  }
  const pearlDrop = new T.Mesh(new T.SphereGeometry(0.0075, 10, 8), pearlMat);
  pearlDrop.scale.set(1, 1.18, 1);
  pearlDrop.position.set(chainX, chainTopY - chainLen - 0.005, chainZ);
  pullChain.add(pearlDrop);
  root.add(pullChain);

  // 8. Soft warm ambient glow halo inside the pleated shade
  const glowGeo = new T.BufferGeometry();
  glowGeo.setAttribute('position', new T.Float32BufferAttribute([0, 1.22, 0], 3));
  const uGlowAlpha = { value: 1.0 };
  const glowMat = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    uniforms: { uGlowAlpha },
    vertexShader: `
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(185.0 / -mv.z, 40.0, 220.0);
      }
    `,
    fragmentShader: `
      uniform float uGlowAlpha;
      void main(){
        float r = length(gl_PointCoord - 0.5) * 2.0;
        float g = exp(-r * r * 3.8) * 0.24 * uGlowAlpha;
        gl_FragColor = vec4(1.0, 0.87, 0.62, g);
        #include <colorspace_fragment>
      }
    `,
  });
  const glow = new T.Points(glowGeo, glowMat);
  glow.renderOrder = 2;
  glow.raycast = () => {};
  root.add(glow);

  // Interactive lamp switch state (smooth fade + pull-chain spring + subtle shade rock)
  let lampOn = true;
  let lampLevel = 1.0;
  let chainPull = 0;
  let chainVel = 0;
  let shadeTilt = 0;
  let shadeVel = 0;
  const bulbOnCol = new T.Color(0xfff5d8);
  const bulbOffCol = new T.Color(0xb8ae9c);

  function setOn(next) {
    lampOn = Boolean(next);
    chainVel = -0.32;
    shadeVel = (lampOn ? 1 : -1) * 0.34;
    return lampOn;
  }

  root.userData.interactiveMeshes = [root];
  root.userData.isOn = () => lampOn;
  root.userData.toggle = () => setOn(!lampOn);
  root.userData.setOn = setOn;
  root.userData.getIntensity = () => lampLevel;
  root.userData.update = dt => {
    const target = lampOn ? 1.0 : 0.0;
    lampLevel += (target - lampLevel) * Math.min(1, dt * 8.5);
    shadeMat.emissiveIntensity = 0.02 + lampLevel * 0.44;
    bulbMat.color.copy(bulbOffCol).lerp(bulbOnCol, lampLevel);
    uGlowAlpha.value = lampLevel;
    glow.visible = lampLevel > 0.01;

    // Pull-chain downward tug & elastic rebound
    chainVel += (-chainPull * 120 - chainVel * 12) * dt;
    chainPull = Math.max(-0.032, Math.min(0.008, chainPull + chainVel * dt));
    pullChain.position.y = chainPull;

    // Delicate shade wobble when chain is pulled
    shadeVel += (-shadeTilt * 68 - shadeVel * 8.5) * dt;
    shadeTilt += shadeVel * dt;
    shadeGroup.rotation.z = shadeTilt;
  };

  return root;
}
