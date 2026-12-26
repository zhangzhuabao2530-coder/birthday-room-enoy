import * as T from 'three';

function makeWindowOakTexture() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ebd4b3';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    const w = Math.sin(y * 0.08) * 0.5 + Math.sin(y * 0.21) * 0.3;
    const a = 0.03 + 0.028 * (w * 0.5 + 0.5);
    ctx.fillStyle = w > 0 ? `rgba(148, 106, 62, ${a})` : `rgba(255, 246, 228, ${a})`;
    ctx.fillRect(0, y, 256, 2);
  }
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function makeSheerCurtainGeo(w, h, side) {
  // Sculpted sheer Korean linen curtain gathered smoothly at waist t=0.62 toward outer edge
  const geo = new T.PlaneGeometry(w, h, 18, 28);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i); // -w/2 .. +w/2
    const y = pos.getY(i); // -h/2 .. +h/2
    const t = (h / 2 - y) / h; // 0 at rod, 1 at bottom hem
    const u = (x + w / 2) / w; // 0..1 across width

    // Pinch smoothly near waist (t ~ 0.62) toward outer edge (side = -1 left, +1 right)
    const waist = Math.exp(-Math.pow((t - 0.62) * 3.5, 2));
    const innerFactor = side > 0 ? (1 - u) : u; // 1 at inner window-facing edge, 0 at outer edge
    const outerEdge = side * (w * 0.5);
    const pulledX = x + (outerEdge - x) * waist * 0.60 * innerFactor;

    // Soft organic sheer drapery folds, tighter at the gathered waist and relaxed at hem
    const foldAmp = (0.016 + 0.008 * Math.sin(t * Math.PI)) * (1 - waist * 0.55);
    const foldZ = Math.sin(u * Math.PI * 6.0 + t * 1.2) * foldAmp + waist * 0.012 * innerFactor;
    // Slight gentle scalloped hem drape
    const hemY = y - (t > 0.92 ? Math.sin(u * Math.PI * 6.0) * 0.004 * ((t - 0.92) / 0.08) : 0);
    pos.setXYZ(i, pulledX, hemY, foldZ);
  }
  geo.computeVertexNormals();
  return geo;
}

// Wrap-around curved fabric tie-back sash that genuinely hugs the gathered curtain waist!
function makeTieBackSash(side, curtainCenterX, waistY, curtainZ, curtainW, sashMat, brassMat) {
  const g = new T.Group();
  const outerX = curtainCenterX + side * (curtainW * 0.50);
  const innerPinchX = curtainCenterX + side * (curtainW * 0.12);
  const midX = (outerX + innerPinchX) * 0.5;

  // Curved band wrapping from wall hook -> around front of gathered curtain -> back to wall hook
  const sashCurve = new T.CatmullRomCurve3([
    new T.Vector3(outerX + side * 0.012, waistY + 0.006, 0.020),
    new T.Vector3(outerX + side * 0.005, waistY + 0.002, curtainZ + 0.014),
    new T.Vector3(midX, waistY - 0.006, curtainZ + 0.022),
    new T.Vector3(innerPinchX - side * 0.010, waistY - 0.004, curtainZ + 0.004),
    new T.Vector3(midX, waistY, curtainZ - 0.018),
    new T.Vector3(outerX + side * 0.012, waistY + 0.006, 0.020),
  ]);
  const bandGeo = new T.TubeGeometry(sashCurve, 28, 0.0065, 8, false);
  // Flatten vertically into a neat fabric strap
  const p = bandGeo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, waistY + (p.getY(i) - waistY) * 1.45);
  bandGeo.computeVertexNormals();
  g.add(new T.Mesh(bandGeo, sashMat));

  // Brass wall tie-back hook anchored cleanly on the wall beside the outer curtain edge
  const hookBase = new T.Mesh(new T.CylinderGeometry(0.011, 0.012, 0.006, 12), brassMat);
  hookBase.rotation.x = Math.PI / 2;
  hookBase.position.set(outerX + side * 0.014, waistY + 0.006, 0.005);
  const hookStem = new T.Mesh(new T.CylinderGeometry(0.003, 0.003, 0.022, 8), brassMat);
  hookStem.rotation.x = Math.PI / 2;
  hookStem.position.set(outerX + side * 0.014, waistY + 0.006, 0.015);
  const hookBall = new T.Mesh(new T.SphereGeometry(0.0065, 10, 8), brassMat);
  hookBall.position.set(outerX + side * 0.014, waistY + 0.006, 0.026);
  g.add(hookBase, hookStem, hookBall);

  return g;
}

// ---------------------------------------------------------------------------
// Refined 3D Starry Night Sky Casement Window above the Bed (North Wall)
// Mounted independently in main.js (never mutates architecture.group).
// ---------------------------------------------------------------------------
export function createNightWindow() {
  const root = new T.Group();
  root.name = 'bedroom-starry-window-3d';

  const W = 1.04;
  const H = 1.00;
  const frameT = 0.056;
  const frameD = 0.072;

  const oakTex = makeWindowOakTexture();
  const oakMat = new T.MeshStandardMaterial({ map: oakTex, color: 0xfff6e9, roughness: 0.82, metalness: 0.02 });
  const oakTrimMat = new T.MeshStandardMaterial({ map: oakTex, color: 0xf1dec4, roughness: 0.84, metalness: 0.02 });
  const brassMat = new T.MeshStandardMaterial({ color: 0xb49960, roughness: 0.42, metalness: 0.64 });
  const curtainMat = new T.MeshStandardMaterial({
    color: 0xfbf6ea, roughness: 0.92, metalness: 0.0, transparent: true, opacity: 0.80, side: T.DoubleSide,
  });
  const sashMat = new T.MeshStandardMaterial({ color: 0xe7d6bc, roughness: 0.86, metalness: 0.02 });

  // 1. Animated Starry Night Sky Shader Pane recessed deeply inside window box
  const uTime = { value: 0 };
  const uWishStart = { value: -10.0 };
  const uWishSeed = { value: 0.0 };
  const skyMat = new T.ShaderMaterial({
    uniforms: { uTime, uWishStart, uWishSeed },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uWishStart;
      uniform float uWishSeed;
      varying vec2 vUv;

      float hash21(vec2 p) {
        p = fract(p * vec2(234.34, 435.345));
        p += dot(p, p + 34.23);
        return fract(p.x * p.y);
      }

      void main() {
        vec2 uv = vUv;
        vec3 topCol = vec3(0.038, 0.056, 0.145);
        vec3 midCol = vec3(0.082, 0.118, 0.245);
        vec3 horCol = vec3(0.175, 0.188, 0.305);
        vec3 col = mix(horCol, midCol, smoothstep(0.0, 0.55, uv.y));
        col = mix(col, topCol, smoothstep(0.45, 1.0, uv.y));

        // Dreamy diagonal milky-way stardust glow
        float band = exp(-pow((uv.y - (0.34 + uv.x * 0.48)) * 3.8, 2.0));
        col += vec3(0.078, 0.088, 0.150) * band;

        // Glowing warm crescent moon in upper-left pane
        vec2 moonPos = vec2(0.28, 0.74);
        float dMoon = length(uv - moonPos);
        float dCut = length(uv - (moonPos + vec2(0.036, 0.022)));
        float crescent = smoothstep(0.082, 0.074, dMoon) * (1.0 - smoothstep(0.074, 0.066, dCut));
        float moonHalo = exp(-dMoon * 5.5) * 0.36 + exp(-dMoon * 16.0) * 0.22;
        col += vec3(0.96, 0.92, 0.78) * moonHalo;
        col = mix(col, vec3(1.0, 0.97, 0.87), crescent);

        // Multi-layer twinkling starfield
        for (float layer = 0.0; layer < 2.0; layer++) {
          float scale = layer < 0.5 ? 24.0 : 42.0;
          vec2 gv = fract(uv * scale) - 0.5;
          vec2 id = floor(uv * scale);
          float rnd = hash21(id + layer * 19.3);
          if (rnd > 0.77) {
            vec2 offs = vec2(hash21(id * 1.7) - 0.5, hash21(id * 2.3) - 0.5) * 0.62;
            vec2 d = gv - offs;
            float dist = length(d);
            float twinkle = 0.58 + 0.42 * sin(uTime * (1.6 + rnd * 2.8) + rnd * 31.4);
            float core = smoothstep(0.11, 0.015, dist) * twinkle;
            float sparkle = (exp(-abs(d.x) * 32.0) * exp(-abs(d.y) * 7.0) + exp(-abs(d.y) * 32.0) * exp(-abs(d.x) * 7.0)) * 0.50 * twinkle * step(0.89, rnd);
            vec3 starTint = mix(vec3(0.86, 0.92, 1.0), vec3(1.0, 0.94, 0.80), fract(rnd * 13.7));
            col += starTint * (core * (layer < 0.5 ? 1.05 : 0.72) + sparkle);
          }
        }

        // Gentle occasional shooting star
        float shootCycle = fract(uTime * 0.11);
        if (shootCycle < 0.16) {
          float p = shootCycle / 0.16;
          vec2 head = vec2(0.85 - p * 0.46, 0.86 - p * 0.24);
          vec2 dir = normalize(vec2(0.46, 0.24));
          vec2 rel = uv - head;
          float proj = clamp(dot(rel, dir), 0.0, 0.16);
          float perp = length(rel - dir * proj);
          float trail = smoothstep(0.008, 0.001, perp) * (1.0 - proj / 0.16) * sin(p * 3.14159);
          col += vec3(1.0, 0.97, 0.88) * trail * 0.95;
        }

        // User-summoned bright golden wishing star!
        float wishAge = uTime - uWishStart;
        if (wishAge >= 0.0 && wishAge < 1.35) {
          float p = wishAge / 1.35;
          float yOff = fract(uWishSeed * 0.37) * 0.22;
          vec2 head = vec2(0.92 - p * 0.72, 0.88 - yOff - p * 0.32);
          vec2 dir = normalize(vec2(0.72, 0.32));
          vec2 rel = uv - head;
          float proj = clamp(dot(rel, dir), 0.0, 0.24);
          float perp = length(rel - dir * proj);
          float env = sin(p * 3.14159);
          float trail = smoothstep(0.011, 0.0015, perp) * (1.0 - proj / 0.24) * env;
          float starHead = exp(-length(rel) * 65.0) * env;
          col += vec3(1.0, 0.95, 0.80) * (trail * 1.25 + starHead * 1.4);
        }

        // Soft midnight clouds & detailed pine-treeline horizon silhouette
        float cloud = smoothstep(0.24, 0.05, uv.y + 0.042 * sin(uv.x * 7.0 + uTime * 0.08) + 0.022 * cos(uv.x * 15.0));
        col = mix(col, vec3(0.11, 0.13, 0.22), cloud * 0.52);
        float pineLine = 0.075 + 0.026 * sin(uv.x * 5.0 + 0.8) + 0.014 * abs(sin(uv.x * 46.0)) * (0.5 + 0.5 * sin(uv.x * 13.0));
        float hills = smoothstep(pineLine + 0.012, pineLine, uv.y);
        col = mix(col, vec3(0.030, 0.038, 0.075), hills);
        // Tiny warm distant cottage lights nestled along the horizon
        for (float k = 0.0; k < 3.0; k++) {
          vec2 lp = vec2(0.22 + k * 0.29, 0.042 + 0.012 * sin(k * 2.1));
          float glow = exp(-length(uv - lp) * 95.0);
          col += vec3(1.0, 0.82, 0.48) * glow * 0.85;
        }

        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
  const skyPane = new T.Mesh(new T.PlaneGeometry(W - frameT * 1.5, H - frameT * 1.5), skyMat);
  skyPane.name = 'starry-night-sky-pane';
  skyPane.position.z = 0.008;
  root.add(skyPane);

  // Subtle translucent glass pane with cool moonlight reflection sheen
  const glassOverlay = new T.Mesh(
    new T.PlaneGeometry(W - frameT * 1.5, H - frameT * 1.5),
    new T.MeshPhysicalMaterial({ color: 0xdbe6ff, roughness: 0.12, metalness: 0.05, transparent: true, opacity: 0.09 }),
  );
  glassOverlay.position.z = 0.022;
  root.add(glassOverlay);

  // 2. Stepped Architectural Warm-Oak Window Frame + Architrave Trim + Sill & Apron
  const outerW = W + 0.06, outerH = H + 0.04;
  // Outer architrave casing trim (stepped slightly proud for realistic molding)
  const archD = 0.024;
  const topArch = new T.Mesh(new T.BoxGeometry(outerW + 0.04, 0.042, archD), oakTrimMat);
  topArch.position.set(0, outerH / 2 + 0.008, archD / 2);
  const leftArch = new T.Mesh(new T.BoxGeometry(0.036, outerH, archD), oakTrimMat);
  leftArch.position.set(-outerW / 2 - 0.004, 0, archD / 2);
  const rightArch = new T.Mesh(new T.BoxGeometry(0.036, outerH, archD), oakTrimMat);
  rightArch.position.set(outerW / 2 + 0.004, 0, archD / 2);

  // Deep recessed inner jamb frame
  const topFrame = new T.Mesh(new T.BoxGeometry(W, frameT, frameD), oakMat);
  topFrame.position.set(0, H / 2 - frameT / 2, frameD / 2);
  const botFrame = new T.Mesh(new T.BoxGeometry(W, frameT, frameD), oakMat);
  botFrame.position.set(0, -H / 2 + frameT / 2, frameD / 2);
  const leftFrame = new T.Mesh(new T.BoxGeometry(frameT, H - frameT * 2, frameD), oakMat);
  leftFrame.position.set(-W / 2 + frameT / 2, 0, frameD / 2);
  const rightFrame = new T.Mesh(new T.BoxGeometry(frameT, H - frameT * 2, frameD), oakMat);
  rightFrame.position.set(W / 2 - frameT / 2, 0, frameD / 2);

  // Inner 2x2 wooden casement muntins + antique brass latch + side hinges
  const vBar = new T.Mesh(new T.BoxGeometry(0.026, H - frameT * 1.8, 0.028), oakTrimMat);
  vBar.position.set(0, 0, 0.032);
  const hBar = new T.Mesh(new T.BoxGeometry(W - frameT * 1.8, 0.024, 0.028), oakTrimMat);
  hBar.position.set(0, 0.04, 0.032);
  const latchPlate = new T.Mesh(new T.BoxGeometry(0.014, 0.046, 0.008), brassMat);
  latchPlate.position.set(0, 0.04, 0.048);
  const latchHandle = new T.Mesh(new T.CylinderGeometry(0.0035, 0.0035, 0.026, 8), brassMat);
  latchHandle.position.set(0.006, 0.032, 0.056);
  latchHandle.rotation.z = 0.25;
  for (const sx of [-W / 2 + frameT + 0.004, W / 2 - frameT - 0.004]) {
    for (const sy of [-0.26, 0.28]) {
      const hinge = new T.Mesh(new T.CylinderGeometry(0.0045, 0.0045, 0.032, 8), brassMat);
      hinge.position.set(sx, sy, 0.046);
      root.add(hinge);
    }
  }

  // Sculpted rounded-edge wooden windowsill + decorative under-sill apron & brackets
  const sillW = W + 0.14, sillH = 0.032, sillD = 0.105;
  const sill = new T.Mesh(new T.BoxGeometry(sillW, sillH, sillD), oakMat);
  sill.position.set(0, -H / 2 - sillH / 2 + 0.012, sillD / 2);
  const sillApron = new T.Mesh(new T.BoxGeometry(sillW - 0.06, 0.036, 0.024), oakTrimMat);
  sillApron.position.set(0, -H / 2 - sillH - 0.004, 0.012);
  for (const bx of [-W / 2 + 0.06, W / 2 - 0.06]) {
    const corbel = new T.Mesh(new T.BoxGeometry(0.032, 0.044, 0.062), oakTrimMat);
    corbel.position.set(bx, -H / 2 - sillH - 0.008, 0.034);
    root.add(corbel);
  }

  // 3. Refined Windowsill Vignette: Frosted Glass Votive Candle + Mini Vintage Book
  const sillTopY = -H / 2 + 0.012;
  const glassJarPts = [
    [0.001, 0], [0.022, 0], [0.026, 0.014], [0.027, 0.048], [0.025, 0.052], [0.022, 0.052], [0.021, 0.010], [0.001, 0.010],
  ].map(([r, y]) => new T.Vector2(r, y));
  const candleGlass = new T.Mesh(
    new T.LatheGeometry(glassJarPts, 18),
    new T.MeshPhysicalMaterial({ color: 0xf7efe0, roughness: 0.32, transparent: true, opacity: 0.72 }),
  );
  candleGlass.position.set(0.24, sillTopY, 0.064);
  const candleWax = new T.Mesh(
    new T.CylinderGeometry(0.020, 0.019, 0.032, 16),
    new T.MeshStandardMaterial({ color: 0xfcf2db, roughness: 0.85, emissive: 0xffd082, emissiveIntensity: 0.35 }),
  );
  candleWax.position.set(0.24, sillTopY + 0.022, 0.064);
  const wick = new T.Mesh(new T.CylinderGeometry(0.0012, 0.0012, 0.009, 6), new T.MeshBasicMaterial({ color: 0x2b241f }));
  wick.position.set(0.24, sillTopY + 0.041, 0.064);
  const flamePts = [
    [0.001, 0], [0.0045, 0.004], [0.0042, 0.010], [0.0018, 0.017], [0.0002, 0.020],
  ].map(([r, y]) => new T.Vector2(r, y));
  const flame = new T.Mesh(new T.LatheGeometry(flamePts, 10), new T.MeshBasicMaterial({ color: 0xffe8a6 }));
  flame.position.set(0.24, sillTopY + 0.044, 0.064);

  // Petite vintage hardcover book resting on left sill
  const miniBook = new T.Mesh(
    new T.BoxGeometry(0.135, 0.018, 0.088),
    new T.MeshStandardMaterial({ color: 0xb6c4a8, roughness: 0.88 }),
  );
  miniBook.position.set(-0.22, sillTopY + 0.009, 0.058);
  miniBook.rotation.y = 0.08;

  root.add(
    topArch, leftArch, rightArch, topFrame, botFrame, leftFrame, rightFrame,
    vBar, hBar, latchPlate, latchHandle, sill, sillApron,
    candleGlass, candleWax, wick, flame, miniBook,
  );

  // 4. Wooden Curtain Rod + Brass Rings + Sheer Cream Linen Curtains (strictly in front of sill!)
  const rodY = H / 2 + 0.062;
  const rodZ = 0.145; // 4cm clear of windowsill front edge (0.105) -> ZERO clipping!
  const rodLen = W + 0.36;
  const rod = new T.Mesh(new T.CylinderGeometry(0.0085, 0.0085, rodLen, 14), oakTrimMat);
  rod.rotation.z = Math.PI / 2;
  rod.position.set(0, rodY, rodZ);
  root.add(rod);

  const curtains = [];
  const ringGeo = new T.TorusGeometry(0.013, 0.0022, 6, 14);
  for (const side of [-1, 1]) {
    const finial = new T.Mesh(new T.SphereGeometry(0.016, 12, 10), brassMat);
    finial.position.set(side * (rodLen / 2 + 0.012), rodY, rodZ);
    const bracket = new T.Mesh(new T.CylinderGeometry(0.0045, 0.0045, rodZ, 8), brassMat);
    bracket.rotation.x = Math.PI / 2;
    bracket.position.set(side * (W / 2 + 0.075), rodY, rodZ / 2);

    const cW = 0.35, cH = H + 0.16;
    const curtainX = side * (W / 2 - 0.005);
    const curtain = new T.Mesh(makeSheerCurtainGeo(cW, cH, side), curtainMat);
    curtain.position.set(curtainX, rodY - cH / 2 - 0.014, rodZ - 0.004);
    curtains.push({ mesh: curtain, side });

    // 6 brass curtain rings sliding along the rod above each curtain panel
    for (let r = 0; r < 6; r++) {
      const rx = curtainX - cW / 2 + 0.02 + (r / 5) * (cW - 0.04);
      const ring = new T.Mesh(ringGeo, brassMat);
      ring.rotation.y = Math.PI / 2;
      ring.position.set(rx, rodY, rodZ);
      root.add(ring);
    }

    // Wrap-around curved fabric tie-back sash + brass wall hook (replaces floating torus!)
    const waistY = rodY - cH * 0.62 - 0.014;
    const tieBack = makeTieBackSash(side, curtainX, waistY, rodZ - 0.004, cW, sashMat, brassMat);

    root.add(finial, bracket, curtain, tieBack);
  }
  ringGeo.dispose();

  let breezeEnergy = 0;
  let wishCount = 0;
  root.userData.interactiveMeshes = [skyPane, glassOverlay];
  root.userData.triggerShootingStar = () => {
    wishCount++;
    uWishSeed.value = wishCount;
    uWishStart.value = uTime.value;
    breezeEnergy = 1.0;
    return wishCount;
  };
  root.userData.update = (time, dt = 0.016) => {
    const t = time * 0.001;
    uTime.value = t;
    if (breezeEnergy > 0.005) {
      breezeEnergy *= Math.exp(-dt * 1.15);
    } else {
      breezeEnergy = 0;
    }
    const gentle = 0.012 + breezeEnergy * 0.065;
    for (const c of curtains) {
      c.mesh.rotation.x = Math.sin(t * (1.8 + breezeEnergy * 2.2) + c.side * 0.7) * gentle;
      c.mesh.rotation.y = Math.cos(t * 1.4 + c.side) * gentle * 0.6;
    }
  };

  return root;
}
