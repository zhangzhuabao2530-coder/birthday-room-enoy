import * as T from 'three';
import {mergeGeometries} from '../vendor/BufferGeometryUtils.js';

const MACARON_COLORS = [
  0xffa6c4, // bright strawberry pink
  0xffe87a, // bright butter yellow
  0x9eecc4, // bright mint green
  0x9cd8ff, // bright baby sky blue
  0xddb6ff, // bright soft lavender
  0xffbe94, // bright warm peach
  0xfff5d6, // bright milk cream
];

// Deterministic PRNG so room layout is stable and reproducible
function makeRng(seed = 20261205) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function createLatexBalloonGeo() {
  const geo = new T.SphereGeometry(1, 20, 14);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const w = 1 + 0.19 * y;
    pos.setXYZ(i, pos.getX(i) * w, y * 1.20, pos.getZ(i) * w);
  }
  geo.computeVertexNormals();
  return geo;
}

function createFoilStarGeo() {
  const shape = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 + Math.PI / 2;
    const r = i % 2 === 0 ? 1.12 : 0.55;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new T.ExtrudeGeometry(shape, {
    depth: 0.22, bevelEnabled: true, bevelThickness: 0.20, bevelSize: 0.13, bevelSegments: 3, curveSegments: 5,
  });
  geo.translate(0, 0, -0.11);
  geo.computeVertexNormals();
  return geo;
}

function createBalloonLatexMat(color, map) {
  const mat = new T.MeshBasicMaterial({color, map});
  mat.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec3 vCeilBN;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', `
        #include <begin_vertex>
        vCeilBN = normalize(normalMatrix * normal);
      `);
    shader.fragmentShader = 'varying vec3 vCeilBN;\n' +
      shader.fragmentShader.replace('#include <opaque_fragment>', `
        vec3 n = normalize(vCeilBN);
        float body = smoothstep(-0.85, 0.9, n.y + n.x * -0.2);
        float gloss = pow(max(0.0, dot(n, normalize(vec3(-0.45, 0.45, 0.76)))), 11.0);
        outgoingLight = outgoingLight * (0.46 + 0.42 * body) + vec3(0.28, 0.25, 0.22) * gloss;
        #include <opaque_fragment>
      `);
  };
  return mat;
}

function createWavyRibbonGeo(length, amp = 0.022, turns = 2.6, width = 0.008) {
  const segs = 22;
  const positions = [];
  const indices = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const y = -t * length;
    const waveX = Math.sin(t * Math.PI * 2 * turns) * amp * (0.35 + 0.65 * t);
    const waveZ = Math.cos(t * Math.PI * 2 * turns) * amp * 0.6 * (0.35 + 0.65 * t);
    const twist = t * Math.PI * 3.0;
    const dx = Math.cos(twist) * width * 0.5;
    const dz = Math.sin(twist) * width * 0.5;
    positions.push(waveX - dx, y, waveZ - dz);
    positions.push(waveX + dx, y, waveZ + dz);
  }
  for (let i = 0; i < segs; i++) {
    const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
    indices.push(a, b, c, b, d, c);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createTwistedStreamerGeo(length, width = 0.036, turns = 5.5) {
  const segs = 40;
  const positions = [];
  const indices = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const y = -t * length;
    const swayX = Math.sin(t * Math.PI * 1.4) * 0.028 * t;
    const swayZ = Math.cos(t * Math.PI * 1.1) * 0.022 * t;
    const twist = t * Math.PI * 2 * turns;
    const dx = Math.cos(twist) * width * 0.5;
    const dz = Math.sin(twist) * width * 0.5;
    positions.push(swayX - dx, y, swayZ - dz);
    positions.push(swayX + dx, y, swayZ + dz);
  }
  for (let i = 0; i < segs; i++) {
    const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
    indices.push(a, b, c, b, d, c);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createWallSwagFlags(start, end, sag, flagCount, inwardNormal, flagMatList, cordMat, parent) {
  const pts = [];
  const steps = 28;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const p = new T.Vector3().lerpVectors(start, end, t);
    p.y -= sag * 4 * t * (1 - t);
    p.addScaledVector(inwardNormal, 0.014 + Math.sin(t * Math.PI) * 0.010);
    pts.push(p);
  }
  const curve = new T.CatmullRomCurve3(pts);
  parent.add(new T.Mesh(new T.TubeGeometry(curve, 32, 0.0032, 5, false), cordMat));

  // Alternate crisp triangle & scalloped flags
  const triShape = new T.Shape();
  triShape.moveTo(-0.046, 0);
  triShape.lineTo(0.046, 0);
  triShape.lineTo(0, -0.105);
  triShape.closePath();
  const triGeo = new T.ShapeGeometry(triShape);

  const scalShape = new T.Shape();
  scalShape.moveTo(-0.044, 0);
  scalShape.lineTo(0.044, 0);
  scalShape.lineTo(0.044, -0.072);
  scalShape.quadraticCurveTo(0.022, -0.104, 0, -0.078);
  scalShape.quadraticCurveTo(-0.022, -0.104, -0.044, -0.072);
  scalShape.closePath();
  const scalGeo = new T.ShapeGeometry(scalShape);

  const yaw = Math.atan2(inwardNormal.x, inwardNormal.z);
  for (let i = 0; i < flagCount; i++) {
    const u = 0.06 + (i / (flagCount - 1)) * 0.88;
    const pt = curve.getPointAt(u);
    const flag = new T.Mesh(i % 2 === 0 ? triGeo : scalGeo, flagMatList[i % flagMatList.length]);
    flag.position.copy(pt);
    flag.rotation.y = yaw;
    flag.rotation.x = 0.06;
    parent.add(flag);
  }
}

function createStarSequinGeo(outerR = 0.016, innerR = 0.0075) {
  const shape = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 + Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new T.ShapeGeometry(shape);
  geo.rotateX(-Math.PI / 2);
  return geo;
}

// ---------------------------------------------------------------------------
// Whole-Room Festive Birthday Atmosphere:
// 1. 24 Ceiling-floating pastel & foil-star helium balloons with curling ribbons
// 2. Surrounding 4-wall bunting flag swags & cascading twisted corner streamers
//    (strictly clear of right-wall projection screen y=1.13..2.31, z=-2.05..0.05!)
// 3. ~260 Sparkling metallic floor sequins & pastel confetti scattered room-wide
// ---------------------------------------------------------------------------
export function createPartyAtmosphere(balloonPrint) {
  const group = new T.Group();
  group.name = 'whole-room-party-atmosphere';
  const rand = makeRng(20261205);

  // =========================================================================
  // 1. CEILING-FLOATING HELIUM BALLOONS ACROSS THE WHOLE ROOM
  // =========================================================================
  const ceilingSpecs = [
    // Over bed & north-west area
    {x: -1.68, z: -1.88, y: 2.52, r: 0.130, c: 0xf4a8ba, kind: 'latex', rib: 0.52},
    {x: -1.18, z: -1.52, y: 2.55, r: 0.122, c: 0xf9e294, kind: 'latex', rib: 0.44},
    {x: -1.85, z: -1.18, y: 2.50, r: 0.118, c: 0xb2e2c8, kind: 'latex', rib: 0.56},
    {x: -0.78, z: -2.05, y: 2.54, r: 0.126, c: 0xdcb8ee, kind: 'latex', rib: 0.48},
    // Over desk & north-east area
    {x: 0.62,  z: -1.96, y: 2.53, r: 0.128, c: 0xa8d4ea, kind: 'latex', rib: 0.50},
    {x: 1.24,  z: -1.78, y: 2.50, r: 0.125, c: 0xf8dc96, kind: 'star',  rib: 0.58},
    {x: 1.72,  z: -1.42, y: 2.54, r: 0.120, c: 0xf4a8ba, kind: 'latex', rib: 0.45},
    {x: 0.12,  z: -1.45, y: 2.56, r: 0.118, c: 0xf8c69e, kind: 'latex', rib: 0.42},
    // Central cozy canopy
    {x: -0.68, z: -0.58, y: 2.54, r: 0.132, c: 0xf8dc96, kind: 'star',  rib: 0.54},
    {x: -0.18, z: -0.22, y: 2.55, r: 0.124, c: 0xf4a8ba, kind: 'latex', rib: 0.46},
    {x: 0.54,  z: -0.52, y: 2.52, r: 0.126, c: 0xb2e2c8, kind: 'latex', rib: 0.50},
    {x: 1.15,  z: -0.35, y: 2.55, r: 0.118, c: 0xdcb8ee, kind: 'latex', rib: 0.44},
    {x: -1.28, z: 0.12,  y: 2.53, r: 0.124, c: 0xa8d4ea, kind: 'latex', rib: 0.48},
    {x: 0.18,  z: 0.55,  y: 2.54, r: 0.128, c: 0xf9e294, kind: 'latex', rib: 0.52},
    {x: 0.92,  z: 0.62,  y: 2.52, r: 0.122, c: 0xf4b2c6, kind: 'star',  rib: 0.56},
    {x: 1.62,  z: 0.78,  y: 2.54, r: 0.120, c: 0xf8c69e, kind: 'latex', rib: 0.46},
    // South & entrance celebration zone
    {x: -1.62, z: 1.12,  y: 2.53, r: 0.126, c: 0xdcb8ee, kind: 'latex', rib: 0.50},
    {x: -0.82, z: 1.48,  y: 2.55, r: 0.120, c: 0xf4a8ba, kind: 'latex', rib: 0.45},
    {x: -0.12, z: 1.72,  y: 2.52, r: 0.125, c: 0xb2e2c8, kind: 'latex', rib: 0.52},
    {x: 0.68,  z: 1.56,  y: 2.54, r: 0.122, c: 0xa8d4ea, kind: 'latex', rib: 0.46},
    {x: 1.48,  z: 1.85,  y: 2.51, r: 0.124, c: 0xf8dc96, kind: 'star',  rib: 0.58},
    {x: -1.35, z: 2.08,  y: 2.54, r: 0.118, c: 0xf9e294, kind: 'latex', rib: 0.44},
    {x: 0.22,  z: 2.18,  y: 2.55, r: 0.116, c: 0xf8c69e, kind: 'latex', rib: 0.42},
    {x: 1.05,  z: 2.12,  y: 2.53, r: 0.120, c: 0xdcb8ee, kind: 'latex', rib: 0.48},
  ];

  const latexGeo = createLatexBalloonGeo();
  const starGeo = createFoilStarGeo();
  const knotGeo = new T.ConeGeometry(0.11, 0.16, 8).rotateZ(Math.PI).translate(0, -1.26, 0);
  const ribMats = [0xf7e7c8, 0xf5c8d6, 0xd4eadb, 0xf8e6a8].map(c =>
    new T.MeshBasicMaterial({color: c, side: T.DoubleSide}),
  );
  const ceilBalloons = [];

  ceilingSpecs.forEach((spec, idx) => {
    const holder = new T.Group();
    holder.position.set(spec.x, spec.y, spec.z);

    const body = new T.Group();
    if (spec.kind === 'star') {
      const fMat = new T.MeshStandardMaterial({
        color: spec.c, roughness: 0.22, metalness: 0.58, emissive: spec.c, emissiveIntensity: 0.18,
      });
      body.add(new T.Mesh(starGeo, fMat));
    } else {
      const lMat = createBalloonLatexMat(spec.c, balloonPrint);
      body.add(new T.Mesh(latexGeo, lMat), new T.Mesh(knotGeo, lMat));
    }
    body.scale.setScalar(spec.r);
    holder.add(body);

    const ribGeo = createWavyRibbonGeo(spec.rib, 0.018 + (idx % 3) * 0.004, 2.4 + (idx % 2) * 0.6, 0.007);
    const rib = new T.Mesh(ribGeo, ribMats[idx % ribMats.length]);
    rib.position.y = -spec.r * (spec.kind === 'star' ? 1.05 : 1.28);
    holder.add(rib);

    group.add(holder);
    ceilBalloons.push({holder, body, spec, phase: idx * 1.17});
  });

  // =========================================================================
  // 2. SURROUNDING 4-WALL BUNTING FLAGS & CASCADING CORNER STREAMERS
  // =========================================================================
  const flagMats = MACARON_COLORS.map(c => new T.MeshStandardMaterial({
    color: c, roughness: 0.60, metalness: 0.02, emissive: c, emissiveIntensity: 0.38, side: T.DoubleSide,
  }));
  const cordMat = new T.MeshStandardMaterial({color: 0xfff4de, roughness: 0.72, emissive: 0xfff0d0, emissiveIntensity: 0.22});

  const wallSwags = [
    // North wall (z = -2.68, inward +Z): two graceful swags framing window & shelf
    {from: [-2.32, 2.61, -2.67], to: [-0.08, 2.58, -2.67], sag: 0.22, count: 13, norm: [0, 0, 1]},
    {from: [-0.08, 2.58, -2.67], to: [2.32, 2.61, -2.67],  sag: 0.22, count: 13, norm: [0, 0, 1]},
    // East wall (x = +2.37, inward -X): high swag strictly ABOVE projection (y >= 2.42!), plus south-east swag
    {from: [2.37, 2.62, -2.55], to: [2.37, 2.60, 0.15],    sag: 0.14, count: 14, norm: [-1, 0, 0]},
    {from: [2.37, 2.60, 0.15],  to: [2.37, 2.61, 2.58],    sag: 0.24, count: 13, norm: [-1, 0, 0]},
    // South wall (z = +2.67, inward -Z): framing doorway & corners
    {from: [-2.32, 2.60, 2.67], to: [-0.45, 2.58, 2.67],   sag: 0.24, count: 11, norm: [0, 0, -1]},
    {from: [-0.45, 2.58, 2.67], to: [0.65, 2.58, 2.67],    sag: 0.12, count: 7,  norm: [0, 0, -1]},
    {from: [0.65, 2.58, 2.67],  to: [2.32, 2.60, 2.67],    sag: 0.22, count: 10, norm: [0, 0, -1]},
    // West wall south half (x = -2.37, inward +X): above guitar & gift mountain (tapestry covers z=-1.9..+0.2)
    {from: [-2.37, 2.58, 0.28], to: [-2.37, 2.60, 2.58],   sag: 0.26, count: 12, norm: [1, 0, 0]},
  ];

  for (const sw of wallSwags) {
    createWallSwagFlags(
      new T.Vector3(...sw.from),
      new T.Vector3(...sw.to),
      sw.sag,
      sw.count,
      new T.Vector3(...sw.norm),
      flagMats,
      cordMat,
      group,
    );
  }

  // Cascading twisted pastel crepe-paper streamers in all 4 room corners
  const streamerMats = [0xffa6c4, 0xffe87a, 0x9eecc4, 0xddb6ff, 0x9cd8ff].map(c =>
    new T.MeshStandardMaterial({color: c, roughness: 0.52, metalness: 0.04, emissive: c, emissiveIntensity: 0.40, side: T.DoubleSide}),
  );
  const corners = [
    {x: -2.31, z: -2.60, dx: 1, dz: 1},  // NW
    {x: 2.31,  z: -2.60, dx: -1, dz: 1}, // NE
    {x: -2.31, z: 2.60,  dx: 1, dz: -1}, // SW (above gift corner!)
    {x: 2.31,  z: 2.60,  dx: -1, dz: -1},// SE
  ];
  const streamers = [];
  corners.forEach((cn, ci) => {
    for (let s = 0; s < 3; s++) {
      const len = 0.85 + s * 0.22 + (ci % 2) * 0.12;
      const geo = createTwistedStreamerGeo(len, 0.032, 4.5 + s * 1.1);
      const mesh = new T.Mesh(geo, streamerMats[(ci * 2 + s) % streamerMats.length]);
      mesh.position.set(
        cn.x + cn.dx * (0.04 + s * 0.065),
        2.66,
        cn.z + cn.dz * (0.04 + (2 - s) * 0.065),
      );
      group.add(mesh);
      streamers.push({mesh, phase: ci * 1.9 + s * 1.1});
    }
  });

  // =========================================================================
  // 3. SPARKLING METALLIC SEQUINS & PASTEL CONFETTI ALL OVER THE FLOOR
  // =========================================================================
  const sequinTime = {value: 0};
  const roundSeqGeo = new T.CircleGeometry(0.013, 10).rotateX(-Math.PI / 2);
  const starSeqGeo = createStarSequinGeo(0.016, 0.0075);

  // Shimmering metallic floor sequins with animated light-catching twinkle
  const floorSequinMat = new T.MeshBasicMaterial({color: 0xffffff, side: T.DoubleSide});
  floorSequinMat.onBeforeCompile = shader => {
    shader.uniforms.uSeqTime = sequinTime;
    shader.vertexShader = `
      varying vec3 vSeqWorld;
    ` + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      #ifdef USE_INSTANCING
        vSeqWorld = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
      #else
        vSeqWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
      #endif
    `);
    shader.fragmentShader = `
      uniform float uSeqTime;
      varying vec3 vSeqWorld;
      float sHash(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }
    ` + shader.fragmentShader.replace('#include <opaque_fragment>', `
      float h = sHash(floor(vSeqWorld.xz * 26.0));
      float glint = pow(0.5 + 0.5 * sin(uSeqTime * (2.6 + h * 3.8) + h * 42.0), 6.0);
      outgoingLight = outgoingLight * (0.78 + 0.35 * glint) + vec3(1.0, 0.96, 0.84) * glint * 0.65;
      #include <opaque_fragment>
    `);
  };

  const seqColors = [
    new T.Color(0xffe498), // champagne gold
    new T.Color(0xfff6e4), // pearl white
    new T.Color(0xffc0d4), // rose pink
    new T.Color(0xe0c4fa), // iridescent lilac
    new T.Color(0xbce2fa), // sky shimmer
    new T.Color(0xc4eed4), // mint shimmer
  ];

  const roundCount = 140;
  const starCount = 110;
  const roundInst = new T.InstancedMesh(roundSeqGeo, floorSequinMat, roundCount);
  const starInst = new T.InstancedMesh(starSeqGeo, floorSequinMat, starCount);
  roundInst.name = 'floor-sparkle-sequins-round';
  starInst.name = 'floor-sparkle-sequins-star';
  roundInst.raycast = () => {};
  starInst.raycast = () => {};

  const dummy = new T.Object3D();
  const populateFloor = (inst, count, yBase) => {
    for (let i = 0; i < count; i++) {
      // Spread organically across the room floor (-2.2..2.2, -2.4..2.45)
      const x = (rand() - 0.5) * 4.35;
      const z = (rand() - 0.5) * 4.85;
      const sc = 0.65 + rand() * 0.95;
      dummy.position.set(x, yBase + (i % 7) * 0.0003, z);
      dummy.rotation.set(0, rand() * Math.PI * 2, 0);
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
      inst.setColorAt(i, seqColors[Math.floor(rand() * seqColors.length)]);
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    group.add(inst);
  };

  populateFloor(roundInst, roundCount, 0.0045);
  populateFloor(starInst, starCount, 0.0052);

  function update(time) {
    const t = time * 0.001;
    sequinTime.value = t;
    for (let i = 0; i < ceilBalloons.length; i++) {
      const b = ceilBalloons[i];
      b.holder.position.x = b.spec.x + Math.sin(t * 0.75 + b.phase) * 0.022;
      b.holder.position.z = b.spec.z + Math.cos(t * 0.65 + b.phase * 1.3) * 0.018;
      b.holder.position.y = b.spec.y + Math.sin(t * 1.15 + b.phase) * 0.012;
      if (b.spec.kind === 'star') {
        b.body.rotation.y = Math.sin(t * 0.8 + b.phase) * 0.35;
      }
    }
    for (let i = 0; i < streamers.length; i++) {
      const s = streamers[i];
      s.mesh.rotation.y = Math.sin(t * 0.9 + s.phase) * 0.14;
      s.mesh.rotation.z = Math.sin(t * 0.7 + s.phase) * 0.025;
    }
  }

  update(0);
  return {group, update};
}
