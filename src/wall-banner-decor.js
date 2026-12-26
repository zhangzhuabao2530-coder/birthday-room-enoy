import * as T from 'three';
import {mergeGeometries} from '../vendor/BufferGeometryUtils.js';
import {createPaperMaterial} from './materials.js';

function makeFlagTexture() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  // 4 cute Korean pastel fabric swatches side by side (128x128 each)
  // 0: Bright butter yellow gingham
  ctx.fillStyle = '#fff5cc'; ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = 'rgba(255, 214, 92, 0.55)';
  for (let i = 0; i < 128; i += 16) { ctx.fillRect(i, 0, 8, 128); ctx.fillRect(0, i, 128, 8); }

  // 1: Bright strawberry pink polka dot
  ctx.fillStyle = '#ffaec6'; ctx.fillRect(128, 0, 128, 128);
  ctx.fillStyle = '#fffaf2';
  for (let y = 14; y < 128; y += 26) {
    for (let x = 142; x < 256; x += 26) {
      ctx.beginPath(); ctx.arc(x + ((y / 26) % 2) * 10, y, 4.2, 0, Math.PI * 2); ctx.fill();
    }
  }

  // 2: Bright mint green mini stripe
  ctx.fillStyle = '#aef0cb'; ctx.fillRect(256, 0, 128, 128);
  ctx.fillStyle = 'rgba(255, 252, 245, 0.55)';
  for (let x = 256; x < 384; x += 14) ctx.fillRect(x, 0, 5, 128);

  // 3: Bright cream mini floral
  ctx.fillStyle = '#fff8ea'; ctx.fillRect(384, 0, 128, 128);
  for (const [fx, fy, c] of [[410, 32, '#e6b29a'], [468, 38, '#e8cb7d'], [426, 86, '#dfa4a0'], [484, 92, '#a7be97']]) {
    ctx.fillStyle = c;
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(fx + Math.cos(a) * 5, fy + Math.sin(a) * 5, 3.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#f8e6a8';
    ctx.beginPath(); ctx.arc(fx, fy, 2.6, 0, Math.PI * 2); ctx.fill();
  }

  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function createPennantGeo(kind, w, h, tileIdx) {
  const shape = new T.Shape();
  shape.moveTo(-w / 2, 0);
  shape.lineTo(w / 2, 0);
  if (kind === 0) {
    // Cute rounded triangle pennant
    shape.quadraticCurveTo(w * 0.28, -h * 0.62, 0, -h);
    shape.quadraticCurveTo(-w * 0.28, -h * 0.62, -w / 2, 0);
  } else {
    // Cute Korean scalloped bunting flag
    shape.lineTo(w / 2, -h * 0.72);
    shape.quadraticCurveTo(w * 0.25, -h * 1.06, 0, -h * 0.80);
    shape.quadraticCurveTo(-w * 0.25, -h * 1.06, -w / 2, -h * 0.72);
    shape.closePath();
  }
  const geo = new T.ExtrudeGeometry(shape, {depth: 0.004, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelSegments: 1, curveSegments: 6});
  geo.translate(0, 0, -0.002);
  // Subtle natural cloth wave & map UVs into tileIdx/4 swatch
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const drop = Math.max(0, -y / h);
    pos.setZ(i, pos.getZ(i) + Math.sin(drop * Math.PI) * 0.008 + Math.sin(x * 16) * 0.003 * drop);
    const u = (tileIdx + (x / w + 0.5) * 0.92 + 0.04) / 4;
    const v = 1 - drop * 0.92 - 0.04;
    uv.setXY(i, u, v);
  }
  geo.computeVertexNormals();
  return geo;
}

function createStarCharmGeo(outerR = 0.036, innerR = 0.017, depth = 0.008) {
  const shape = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 + Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new T.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.003, bevelSegments: 2,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

function createCrescentMoonGeo(r = 0.038) {
  const shape = new T.Shape();
  shape.absarc(0, 0, r, 0.55, Math.PI * 2 - 0.55, false);
  shape.absarc(r * 0.42, 0.003, r * 0.78, Math.PI * 2 - 0.85, 0.85, true);
  shape.closePath();
  const geo = new T.ExtrudeGeometry(shape, {
    depth: 0.007, bevelEnabled: true, bevelThickness: 0.0035, bevelSize: 0.0025, bevelSegments: 2, curveSegments: 12,
  });
  geo.translate(0, 0, -0.0035);
  return geo;
}

// Sparkling glitter-sequin foil material matching ceiling stars
function createGlitterCharmMaterial(baseHex, glitterTime) {
  const mat = new T.MeshBasicMaterial({color: baseHex, side: T.DoubleSide});
  mat.onBeforeCompile = shader => {
    shader.uniforms.uGlitterTime = glitterTime;
    shader.vertexShader = `
      varying vec3 vCharmNormal;
      varying vec3 vCharmPos;
      varying vec3 vCharmView;
    ` + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      vec4 mv = modelViewMatrix * vec4(transformed, 1.0);
      vCharmNormal = normalize(normalMatrix * normal);
      vCharmPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
      vCharmView = normalize(-mv.xyz);
    `);
    shader.fragmentShader = `
      uniform float uGlitterTime;
      varying vec3 vCharmNormal;
      varying vec3 vCharmPos;
      varying vec3 vCharmView;
      float cHash(vec3 p) {
        p = fract(p * vec3(443.897, 441.423, 437.195));
        p += dot(p, p.yzx + 19.19);
        return fract((p.x + p.y) * p.z);
      }
    ` + shader.fragmentShader.replace('#include <opaque_fragment>', `
      vec3 n = normalize(vCharmNormal) * (gl_FrontFacing ? 1.0 : -1.0);
      vec3 v = normalize(vCharmView);
      float sheen = pow(max(0.0, dot(n, normalize(vec3(-0.35, 0.45, 0.82)))), 3.8);
      float rim = pow(1.0 - clamp(abs(dot(n, v)), 0.0, 1.0), 2.0);
      float hA = cHash(floor(vCharmPos * 195.0));
      float hB = cHash(floor(vCharmPos * 360.0));
      float twA = 0.5 + 0.5 * sin(uGlitterTime * (2.8 + hA * 4.6) + hA * 54.0 + dot(v, vec3(10.0, 8.0, 9.0)));
      float twB = 0.5 + 0.5 * sin(uGlitterTime * (3.5 + hB * 5.0) + hB * 39.0 + dot(v, vec3(7.0, 12.0, 6.0)));
      float sparkle = step(0.75, hA) * smoothstep(0.60, 0.99, twA) * 1.15
                    + step(0.83, hB) * smoothstep(0.55, 0.98, twB) * 0.85;
      vec3 glint = mix(vec3(1.0, 0.93, 0.74), vec3(1.0, 0.99, 0.94), hB);
      outgoingLight = outgoingLight * (0.56 + 0.52 * sheen + 0.25 * rim)
        + glint * (0.22 * sheen + 1.08 * sparkle);
      #include <opaque_fragment>
    `);
  };
  return mat;
}

let cachedFoilBowTex = null;

function makeFoilBowTexture() {
  if (typeof document === 'undefined') return null;
  if (cachedFoilBowTex) return cachedFoilBowTex;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  // Soft dusty-rose / blush mauve foil base matching Image 1
  ctx.fillStyle = '#d8aeb7';
  ctx.fillRect(0, 0, 256, 256);
  // Subtle micro polka-dots scattered sparsely across the foil
  ctx.fillStyle = 'rgba(255, 248, 246, 0.58)';
  const dots = [
    [28, 36], [94, 24], [168, 42], [228, 30],
    [56, 92], [134, 86], [202, 102],
    [22, 152], [88, 148], [156, 162], [234, 158],
    [52, 214], [122, 224], [194, 212],
  ];
  for (const [dx, dy] of dots) {
    ctx.beginPath();
    ctx.arc(dx, dy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  cachedFoilBowTex = tex;
  return tex;
}

// Closed double-sided inflated pillow mesh stitched smoothly along all perimeter edges
function createInflatedCushionGeo(pointFn, thicknessFn, segU = 22, segV = 14) {
  const cols = segV + 1;
  const halfVerts = (segU + 1) * cols;
  const positions = new Float32Array(halfVerts * 2 * 3);
  const uvs = new Float32Array(halfVerts * 2 * 2);

  for (let i = 0; i <= segU; i++) {
    const u = i / segU;
    for (let j = 0; j <= segV; j++) {
      const vNorm = j / segV;     // 0..1
      const v = vNorm * 2 - 1;    // -1..1
      const [px, py, pz] = pointFn(u, v);
      const t = Math.max(0, thicknessFn(u, v));
      const fIdx = i * cols + j;
      const bIdx = halfVerts + fIdx;

      positions[fIdx * 3] = px;
      positions[fIdx * 3 + 1] = py;
      positions[fIdx * 3 + 2] = pz + t;
      uvs[fIdx * 2] = u;
      uvs[fIdx * 2 + 1] = vNorm;

      positions[bIdx * 3] = px;
      positions[bIdx * 3 + 1] = py;
      positions[bIdx * 3 + 2] = pz - t;
      uvs[bIdx * 2] = u;
      uvs[bIdx * 2 + 1] = vNorm;
    }
  }

  const indices = [];
  for (let i = 0; i < segU; i++) {
    for (let j = 0; j < segV; j++) {
      const a = i * cols + j;
      const b = a + cols;
      const c = b + 1;
      const d = a + 1;
      // Front face (+Z)
      indices.push(a, b, d, b, c, d);
      // Back face (-Z)
      const ba = halfVerts + a;
      const bb = halfVerts + b;
      const bc = halfVerts + c;
      const bd = halfVerts + d;
      indices.push(ba, bd, bb, bb, bd, bc);
    }
  }

  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new T.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// Sculpted Puffy 3D Foil-Balloon Bow matching the customer reference (Image 1)
function createRibbonBow(_primaryHex, _accentHex, _mirror = 1) {
  const bow = new T.Group();
  const foilTex = makeFoilBowTexture();
  const foilMat = new T.MeshPhysicalMaterial({
    color: 0xe6bcc5,
    map: foilTex,
    roughness: 0.30,
    metalness: 0.22,
    clearcoat: 0.48,
    clearcoatRoughness: 0.26,
    emissive: 0xc996a2,
    emissiveIntensity: 0.16,
    side: T.DoubleSide,
  });

  // 1. Left & Right Puffy Fan-Shaped Inflated Wings
  for (const side of [-1, 1]) {
    const wingGeo = createInflatedCushionGeo(
      (u, v) => {
        const outerCurve = Math.pow(u, 0.92);
        const edgeBow = 0.009 * (1 - v * v) * Math.pow(u, 2.2);
        const x = side * (0.011 + outerCurve * 0.116 + edgeBow);
        const halfH = 0.018 + 0.040 * Math.pow(u, 0.72) * (1 - 0.06 * Math.pow(u, 4));
        const yCenter = 0.004 + 0.019 * Math.sin(u * Math.PI * 0.56);
        // Slightly higher outer top ear, fuller softly rounded lower corner
        const yShape = v >= 0 ? Math.pow(v, 0.92) : -Math.pow(-v, 0.96);
        const topEarLift = v > 0 ? 0.010 * v * Math.pow(u, 1.8) : 0;
        const y = yCenter + yShape * halfH + topEarLift;
        const z = 0.004 + 0.005 * Math.sin(u * Math.PI);
        return [x, y, z];
      },
      (u, v) => {
        const envU = Math.pow(Math.max(0, Math.sin(u * Math.PI)), 0.56);
        const envV = Math.pow(Math.max(0, 1 - v * v), 0.50);
        const gather = Math.cos(v * Math.PI * 2.5) * 0.0032 * (1 - u) * envU;
        return 0.026 * envU * envV + gather;
      },
      22,
      14
    );
    bow.add(new T.Mesh(wingGeo, foilMat));
  }

  // 2. Center Plump Pillow Knot (rounded trapezoid tucked slightly forward)
  const knotGeo = createInflatedCushionGeo(
    (u, v) => {
      // u: bottom (0) to top (1), v: left (-1) to right (1)
      const y = -0.022 + u * 0.050;
      const halfW = (0.013 + 0.0055 * u) * (0.94 + 0.06 * Math.sin(u * Math.PI));
      const x = v * halfW;
      const z = 0.008;
      return [x, y, z];
    },
    (u, v) => {
      const envU = Math.pow(Math.max(0, Math.sin(u * Math.PI)), 0.55);
      const envV = Math.pow(Math.max(0, 1 - v * v), 0.52);
      return 0.024 * envU * envV;
    },
    14,
    12
  );
  bow.add(new T.Mesh(knotGeo, foilMat));

  // 3. Left & Right Wide Outward-Flaring Puffy Swallowtail Tails
  for (const side of [-1, 1]) {
    const tailCurve = new T.CatmullRomCurve3([
      new T.Vector3(side * 0.010, -0.015, 0.002),
      new T.Vector3(side * 0.036, -0.042, 0.006),
      new T.Vector3(side * 0.064, -0.078, 0.005),
      new T.Vector3(side * 0.088, -0.118, 0.002),
    ]);
    const pt = new T.Vector3();
    const tan = new T.Vector3();
    const perp = new T.Vector3();

    const tailGeo = createInflatedCushionGeo(
      (u, v) => {
        tailCurve.getPointAt(u, pt);
        tailCurve.getTangentAt(u, tan).normalize();
        // Perpendicular vector in XY plane pointing outward across tail width
        perp.set(-tan.y * side, tan.x * side, 0).normalize();
        const halfW = 0.012 + 0.024 * Math.pow(u, 0.78);
        // Crisp V-notch swallowtail cut at bottom tip
        const notchPull = (1 - Math.abs(v)) * 0.030 * Math.pow(u, 3.6);
        const x = pt.x + perp.x * (v * halfW) - tan.x * notchPull;
        const y = pt.y + perp.y * (v * halfW) - tan.y * notchPull;
        const z = pt.z;
        return [x, y, z];
      },
      (u, v) => {
        const envU = Math.pow(Math.max(0, Math.sin(u * Math.PI)), 0.55);
        const envV = Math.pow(Math.max(0, 1 - v * v), 0.50);
        const gather = Math.cos(v * Math.PI * 2.0) * 0.0022 * (1 - u) * envU;
        return 0.019 * envU * envV + gather;
      },
      20,
      12
    );
    bow.add(new T.Mesh(tailGeo, foilMat));
  }

  return bow;
}

function batchGeos(name, geos, material) {
  const normalized = geos.map(g => {
    const nonIdx = g.index ? g.toNonIndexed() : g.clone();
    g.dispose();
    if (!nonIdx.attributes.normal) nonIdx.computeVertexNormals();
    if (!nonIdx.attributes.uv) {
      nonIdx.setAttribute('uv', new T.BufferAttribute(new Float32Array(nonIdx.attributes.position.count * 2), 2));
    }
    return nonIdx;
  });
  const merged = mergeGeometries(normalized);
  for (const g of normalized) g.dispose();
  const mesh = new T.Mesh(merged, material);
  mesh.name = name;
  return mesh;
}

// ---------------------------------------------------------------------------
// 3D Korean Wall-Banner Decor: pastel bunting flags, swaying stars & moon,
// miniature glowing glass fairy lights, and 3D ribbon bows!
// Mounted on west-paper-wall in local coordinates centered at the tapestry top.
// ---------------------------------------------------------------------------
export function createWallBannerDecor(bannerWidth, bannerHeight) {
  const group = new T.Group();
  group.name = 'left-wall-korean-decor-3d';

  const topY = bannerHeight / 2;
  const spanHalf = bannerWidth * 0.53;

  // 1. Swagged cotton cord across top of tapestry
  const cordCurve = new T.CatmullRomCurve3([
    new T.Vector3(-spanHalf, topY + 0.06, 0.018),
    new T.Vector3(-spanHalf * 0.5, topY - 0.035, 0.026),
    new T.Vector3(0, topY - 0.068, 0.030),
    new T.Vector3(spanHalf * 0.5, topY - 0.035, 0.026),
    new T.Vector3(spanHalf, topY + 0.06, 0.018),
  ]);
  const cordMat = createPaperMaterial({color: 0xdccbb0, kind: 0, lightResponse: 0.45});
  const cord = new T.Mesh(new T.TubeGeometry(cordCurve, 36, 0.004, 6, false), cordMat);
  cord.name = 'banner-cotton-cord';
  group.add(cord);

  // 2. Cute Korean pastel fabric pennants along the cord (9 alternating flags)
  const flagGeos = [];
  const flagCount = 9;
  for (let i = 0; i < flagCount; i++) {
    const t = 0.08 + (i / (flagCount - 1)) * 0.84;
    const pt = cordCurve.getPointAt(t);
    const tang = cordCurve.getTangentAt(t);
    const angle = Math.atan2(tang.y, tang.x);
    const g = createPennantGeo(i % 2, 0.135, 0.155, i % 4);
    g.rotateZ(angle);
    g.translate(pt.x, pt.y - 0.002, pt.z + 0.006);
    flagGeos.push(g);
  }
  const flagMat = createPaperMaterial({map: makeFlagTexture(), color: 0xffffff, kind: 0, lightResponse: 0.10});
  group.add(batchGeos('banner-korean-pennants', flagGeos, flagMat));

  // 3. Miniature realistic 3D glass fairy lights draped along the tapestry top
  const socketPts = [
    [0.001, 0], [0.003, -0.008], [0.007, -0.011], [0.008, -0.022], [0.0065, -0.026], [0.001, -0.026],
  ].map(([r, y]) => new T.Vector2(r, y));
  const bulbPts = [
    [0.006, -0.024], [0.010, -0.034], [0.0145, -0.046], [0.013, -0.058], [0.006, -0.065], [0.001, -0.067],
  ].map(([r, y]) => new T.Vector2(r, y));
  const socketTpl = new T.LatheGeometry(socketPts, 10);
  const bulbTpl = new T.LatheGeometry(bulbPts, 14);

  const sockets = [];
  const bulbs = [];
  const haloPos = [];
  const haloCol = [];
  const palette = [0xffe09c, 0xffc6b8, 0xfff3c8, 0xd4e8be, 0xffe09c];
  const lightCount = 11;
  for (let i = 0; i < lightCount; i++) {
    const t = 0.05 + (i / (lightCount - 1)) * 0.90;
    const pt = cordCurve.getPointAt(t);
    sockets.push(socketTpl.clone().translate(pt.x, pt.y, pt.z + 0.016));
    const b = bulbTpl.clone().translate(pt.x, pt.y, pt.z + 0.016);
    const c = new T.Color(palette[i % palette.length]);
    const colors = new Float32Array(b.attributes.position.count * 3);
    for (let j = 0; j < b.attributes.position.count; j++) c.toArray(colors, j * 3);
    b.setAttribute('color', new T.BufferAttribute(colors, 3));
    bulbs.push(b);
    haloPos.push(pt.x, pt.y - 0.048, pt.z + 0.020);
    haloCol.push(c.r, c.g, c.b);
  }
  socketTpl.dispose();
  bulbTpl.dispose();

  const socketMat = new T.MeshBasicMaterial({color: 0x9b8052});
  const bulbMat = new T.MeshBasicMaterial({vertexColors: true, transparent: true, opacity: 0.92});
  group.add(batchGeos('banner-mini-sockets', sockets, socketMat));
  const miniBulbs = batchGeos('banner-mini-bulbs', bulbs, bulbMat);
  miniBulbs.renderOrder = 2;
  group.add(miniBulbs);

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
        gl_PointSize = clamp(42.0 / -mv.z, 12.0, 68.0);
        vC = color;
      }
    `,
    fragmentShader: `
      varying vec3 vC;
      void main(){
        float r = length(gl_PointCoord - 0.5) * 2.0;
        float glow = exp(-r * r * 4.5) * 0.42;
        gl_FragColor = vec4(mix(vC, vec3(1.0, 0.96, 0.85), 0.45), glow);
        #include <colorspace_fragment>
      }
    `,
  });
  const halos = new T.Points(haloGeo, haloMat);
  halos.name = 'banner-mini-light-halos';
  halos.renderOrder = 3;
  group.add(halos);

  // 4. Swaying 3D sparkling glitter stars, crescent moon & mini sequin discs
  const glitterTime = {value: 0};
  const goldMat = createGlitterCharmMaterial(0xf3d482, glitterTime);
  const creamStarMat = createGlitterCharmMaterial(0xf8e5c0, glitterTime);
  const roseGoldMat = createGlitterCharmMaterial(0xeab5ac, glitterTime);
  const threadMat = new T.MeshBasicMaterial({color: 0xdcc79f});

  const starGeo = createStarCharmGeo(0.044, 0.021, 0.008);
  const smallStarGeo = createStarCharmGeo(0.030, 0.014, 0.006);
  const moonGeo = createCrescentMoonGeo(0.046);
  const sequinGeo = new T.RingGeometry(0.002, 0.011, 12);

  const charmSpecs = [
    {t: 0.14, drop: 0.16, geo: starGeo, mat: goldMat},
    {t: 0.30, drop: 0.23, geo: smallStarGeo, mat: roseGoldMat},
    {t: 0.50, drop: 0.18, geo: moonGeo, mat: goldMat},
    {t: 0.70, drop: 0.22, geo: smallStarGeo, mat: creamStarMat},
    {t: 0.86, drop: 0.16, geo: starGeo, mat: goldMat},
  ];
  const charms = [];
  for (const spec of charmSpecs) {
    const pt = cordCurve.getPointAt(spec.t);
    const pivot = new T.Group();
    pivot.position.set(pt.x, pt.y, pt.z + 0.022);
    const thread = new T.Mesh(new T.CylinderGeometry(0.0014, 0.0014, spec.drop, 5), threadMat);
    thread.position.y = -spec.drop / 2;
    const charm = new T.Mesh(spec.geo.clone(), spec.mat);
    charm.position.y = -spec.drop - 0.018;
    // Tiny sparkling sequin disc mid-way down the thread
    const seq = new T.Mesh(sequinGeo.clone(), creamStarMat);
    seq.position.y = -spec.drop * 0.48;
    seq.rotation.y = spec.t * 4.2;
    pivot.add(thread, seq, charm);
    group.add(pivot);
    charms.push(pivot);
  }
  starGeo.dispose();
  smallStarGeo.dispose();
  moonGeo.dispose();
  sequinGeo.dispose();

  // 5. Sculpted Couture Silk Satin Ribbon Bows (bright pastel pink + mint tied together) at both corners
  const leftBow = createRibbonBow(0xffb4c8, 0xaef0cc, 1);
  leftBow.position.set(-spanHalf, topY + 0.055, 0.022);

  const rightBow = createRibbonBow(0xffb4c8, 0xaef0cc, -1);
  rightBow.position.set(spanHalf, topY + 0.055, 0.022);

  group.add(leftBow, rightBow);

  group.userData.setLights = enabled => {
    halos.visible = enabled;
    bulbMat.color.setScalar(enabled ? 1 : 0.25);
  };
  group.userData.update = time => {
    glitterTime.value = time * 0.001;
    for (let i = 0; i < charms.length; i++) {
      charms[i].rotation.z = Math.sin(time * 0.0012 + i * 1.4) * 0.055;
      charms[i].rotation.y = Math.sin(time * 0.0008 + i * 2.1) * 0.16;
    }
  };

  return group;
}
