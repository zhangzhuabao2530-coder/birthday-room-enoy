import * as T from 'three';
import {createGiftStack} from './gift-boxes.js';

const groundBalloons = [
  {position: [-.54, 0, .34], radius: .112, color: 0xdfa3ab, tilt: -.95},
  {position: [.42, 0, .42], radius: .108, color: 0xf0d28b, tilt: .86},
  {position: [.68, 0, .18], radius: .098, color: 0xa4c8ae, tilt: -.78},
  {position: [-.32, 0, .54], radius: .088, color: 0xa3c8de, tilt: 1.01},
  {position: [-.78, 0, .12], radius: .102, color: 0xd3b8e6, tilt: .68},
  {position: [.14, 0, .58], radius: .086, color: 0xf2b4c2, tilt: -.62},
  {position: [.82, 0, -.12], radius: .092, color: 0xf4c49c, tilt: .90},
  {position: [-.05, 0, .44], radius: .078, color: 0xf7e4a8, tilt: -.45},
  {position: [-.66, 0, .48], radius: .082, color: 0xb6dfc4, tilt: .75},
];

const floatingBalloons = [
  // Left lush bouquet (anchored to left gift stack)
  {position: [-.56, 1.18, .08], radius: .124, color: 0xa4c8ae, anchorIdx: 0, kind: 'latex'},
  {position: [-.26, 1.54, -.06], radius: .134, color: 0xe8a5b2, anchorIdx: 0, kind: 'latex'},
  {position: [-.02, 1.30, .06], radius: .122, color: 0xf4d88c, anchorIdx: 0, kind: 'latex'},
  {position: [-.46, 1.72, -.02], radius: .128, color: 0xf8dc96, anchorIdx: 0, kind: 'star'},
  {position: [-.68, 1.44, -.04], radius: .114, color: 0xd5b8e8, anchorIdx: 0, kind: 'latex'},
  // Right lively bouquet (anchored to right tall gift box)
  {position: [.26, 1.48, -.02], radius: .126, color: 0xa7cfe6, anchorIdx: 1, kind: 'latex'},
  {position: [.50, 1.24, .06], radius: .118, color: 0xf4be9c, anchorIdx: 1, kind: 'latex'},
  {position: [.40, 1.74, -.05], radius: .122, color: 0xf4b2c6, anchorIdx: 1, kind: 'heart'},
  {position: [.12, 1.12, .12], radius: .112, color: 0xf7df9a, anchorIdx: 1, kind: 'star'},
];

const seCornerFloating = [
  {position: [-.16, 1.28, .04], radius: .118, color: 0xeaa8b6, kind: 'latex'},
  {position: [.06, 1.56, -.04], radius: .124, color: 0xf7dd94, kind: 'star'},
  {position: [.22, 1.18, .06], radius: .112, color: 0xa8d0e6, kind: 'latex'},
  {position: [-.04, 1.06, .12], radius: .108, color: 0xb4dfc2, kind: 'latex'},
];

const seCornerGround = [
  {position: [-.28, 0, .24], radius: .095, color: 0xd8bce8, tilt: -.72},
  {position: [.26, 0, .22], radius: .088, color: 0xf5d98e, tilt: .85},
  {position: [.02, 0, .34], radius: .082, color: 0xf2b0c0, tilt: -.50},
];

function balloonGeometry() {
  const geometry = new T.SphereGeometry(1, 24, 16);
  const points = geometry.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const y = points.getY(i);
    const width = 1 + .19 * y;
    points.setXYZ(i, points.getX(i) * width, y * 1.22, points.getZ(i) * width);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function foilStarGeometry() {
  const shape = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 + Math.PI / 2;
    const r = i % 2 === 0 ? 1.15 : 0.56;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new T.ExtrudeGeometry(shape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.22,
    bevelSize: 0.14,
    bevelSegments: 4,
    curveSegments: 6,
  });
  geo.translate(0, 0, -0.12);
  geo.computeVertexNormals();
  return geo;
}

function foilHeartGeometry() {
  const shape = new T.Shape();
  shape.moveTo(0, -0.95);
  shape.bezierCurveTo(0.85, -0.35, 1.18, 0.35, 0.68, 0.85);
  shape.bezierCurveTo(0.32, 1.12, 0.04, 0.78, 0, 0.52);
  shape.bezierCurveTo(-0.04, 0.78, -0.32, 1.12, -0.68, 0.85);
  shape.bezierCurveTo(-1.18, 0.35, -0.85, -0.35, 0, -0.95);
  const geo = new T.ExtrudeGeometry(shape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.22,
    bevelSize: 0.14,
    bevelSegments: 4,
    curveSegments: 12,
  });
  geo.translate(0, 0, -0.12);
  geo.computeVertexNormals();
  return geo;
}

function latexMaterial(color, map) {
  const material = new T.MeshBasicMaterial({color, map});
  material.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec3 vBalloonNormal;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', `
        #include <begin_vertex>
        vBalloonNormal = normalize(normalMatrix * normal);
      `);
    shader.fragmentShader = 'varying vec3 vBalloonNormal;\n' +
      shader.fragmentShader.replace('#include <opaque_fragment>', `
        vec3 n = normalize(vBalloonNormal);
        float body = smoothstep(-0.85, 0.9, n.y + n.x * -0.22);
        float gloss = pow(max(0.0, dot(n, normalize(vec3(-0.49, 0.49, 0.72)))), 12.0);
        outgoingLight = outgoingLight * (0.42 + 0.44 * body) + vec3(0.30, 0.26, 0.22) * gloss;
        #include <opaque_fragment>
      `);
  };
  return material;
}

function foilMaterial(color) {
  return new T.MeshStandardMaterial({
    color,
    roughness: 0.22,
    metalness: 0.58,
    emissive: color,
    emissiveIntensity: 0.16,
  });
}

function addFloorConfetti(parent, count, spreadX, spreadZ, centerX = 0, centerZ = 0.25) {
  const palette = [0xf4a8ba, 0xf9e292, 0xb2e2c8, 0xa8d4ea, 0xdcb8ee, 0xf8c69e, 0xffe8a6];
  const mats = palette.map(c => new T.MeshBasicMaterial({color: c, side: T.DoubleSide}));
  const dotGeo = new T.CircleGeometry(0.013, 8);
  const rectGeo = new T.PlaneGeometry(0.022, 0.010);
  let seed = 9001;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let i = 0; i < count; i++) {
    const m = new T.Mesh(i % 3 === 0 ? rectGeo : dotGeo, mats[i % mats.length]);
    m.rotation.x = -Math.PI / 2;
    m.rotation.z = rand() * Math.PI * 2;
    const scale = 0.65 + rand() * 0.75;
    m.scale.setScalar(scale);
    m.position.set(
      centerX + (rand() - 0.5) * spreadX,
      0.004 + (i % 5) * 0.0004,
      centerZ + (rand() - 0.5) * spreadZ,
    );
    parent.add(m);
  }
}

export function createBirthdayGifts(wrappingAtlas, balloonPrint) {
  const group = new T.Group();
  group.name = 'birthday-gifts-and-balloons';

  // Primary lush gift & balloon corner (south-west corner near guitar)
  const swCorner = new T.Group();
  swCorner.position.set(-1.52, 0, 1.56);
  swCorner.rotation.y = 1.48;
  group.add(swCorner);

  const {stack, anchor, anchor2} = createGiftStack(wrappingAtlas);
  swCorner.add(stack);
  addFloorConfetti(swCorner, 44, 1.85, 0.95, 0.02, 0.26);

  const envelope = balloonGeometry();
  const starGeo = foilStarGeometry();
  const heartGeo = foilHeartGeometry();
  const knotGeometry = new T.ConeGeometry(.11, .17, 9).rotateZ(Math.PI).translate(0, -1.28, 0);
  const tasselMat = new T.MeshBasicMaterial({color: 0xf7e7c8});

  function createBalloonMesh({position, radius, color, tilt = 0, kind = 'latex'}) {
    const balloon = new T.Group();
    if (kind === 'star') {
      balloon.add(new T.Mesh(starGeo, foilMaterial(color)));
    } else if (kind === 'heart') {
      balloon.add(new T.Mesh(heartGeo, foilMaterial(color)));
    } else {
      const material = latexMaterial(color, balloonPrint);
      balloon.add(new T.Mesh(envelope, material), new T.Mesh(knotGeometry, material));
    }
    balloon.position.fromArray(position);
    balloon.scale.setScalar(radius);
    balloon.rotation.z = tilt;
    return balloon;
  }

  const bounds = new T.Box3();
  const balloonMeshes = [];
  const groundList = [];
  const giftMeshes = [];
  const giftEntries = [];

  function registerGiftGroup(obj) {
    const entry = { obj, baseRotY: obj.rotation.y, shakeTimer: 0 };
    obj.traverse(o => { if (o.isMesh) { o.userData.giftEntry = entry; giftMeshes.push(o); } });
    giftEntries.push(entry);
  }
  registerGiftGroup(stack);

  function registerGroundBalloon(parent, config) {
    const balloon = createBalloonMesh(config);
    parent.add(balloon);
    bounds.setFromObject(balloon, true);
    balloon.position.y -= bounds.min.y + .005;
    const entry = {
      balloon,
      baseY: balloon.position.y,
      baseTilt: balloon.rotation.z,
      isFoil: config.kind === 'star' || config.kind === 'heart',
      bounceY: 0,
      bounceVel: 0,
      wobble: 0,
      wobbleVel: 0,
    };
    balloon.traverse(o => { if (o.isMesh) { o.userData.balloonEntry = entry; balloonMeshes.push(o); } });
    groundList.push(entry);
  }

  for (const config of groundBalloons) {
    registerGroundBalloon(swCorner, config);
  }

  const cordMaterial = new T.LineBasicMaterial({color: 0xd8c6a2});
  const sampleCount = 26;
  const sample = new T.Vector3();
  const anchors = [anchor, anchor2];
  const floating = [];

  function mountFloating(parent, configs, getTiePoint) {
    configs.forEach((config, idx) => {
      const balloon = createBalloonMesh(config);
      // Tiny dainty ribbon bow knot under floating balloons
      const tinyBow = new T.Mesh(new T.TorusGeometry(0.11, 0.035, 5, 10), tasselMat);
      tinyBow.position.y = config.kind === 'latex' ? -1.30 : -1.06;
      tinyBow.scale.set(1.2, 0.55, 0.5);
      balloon.add(tinyBow);
      parent.add(balloon);

      const tiePoint = getTiePoint(config, idx);
      const cordPoints = new T.BufferAttribute(new Float32Array(sampleCount * 3), 3)
        .setUsage(T.DynamicDrawUsage);
      const cord = new T.Line(new T.BufferGeometry().setAttribute('position', cordPoints), cordMaterial);
      cord.frustumCulled = false;
      parent.add(cord);
      const entry = {
        balloon,
        cordPoints,
        config,
        idx: floating.length,
        isFoil: config.kind === 'star' || config.kind === 'heart',
        bounceX: 0,
        bounceY: 0,
        bounceZ: 0,
        velX: 0,
        velY: 0,
        velZ: 0,
        curve: new T.CubicBezierCurve3(
          tiePoint, tiePoint.clone(), balloon.position.clone(), balloon.position.clone(),
        ),
      };
      balloon.traverse(o => { if (o.isMesh) { o.userData.balloonEntry = entry; balloonMeshes.push(o); } });
      floating.push(entry);
    });
  }

  mountFloating(swCorner, floatingBalloons, (cfg, idx) => {
    const base = anchors[cfg.anchorIdx ?? 0];
    return base.clone().add(new T.Vector3(((idx % 3) - 1) * .008, 0, 0));
  });

  // Secondary festive corner (south-east corner near entrance, clear of floor lamp)
  const seCorner = new T.Group();
  seCorner.position.set(1.58, 0, 2.24);
  seCorner.rotation.y = -0.68;
  group.add(seCorner);

  // Mini pastel gift duo acting as balloon weight in the SE corner
  const miniBox1 = new T.Mesh(
    new T.BoxGeometry(0.24, 0.18, 0.20),
    new T.MeshStandardMaterial({color: 0xf4c2cf, roughness: 0.78}),
  );
  miniBox1.position.set(-0.04, 0.09, 0);
  miniBox1.rotation.y = 0.14;
  const miniRib1A = new T.Mesh(new T.BoxGeometry(0.024, 0.184, 0.204), new T.MeshStandardMaterial({color: 0xfaf0d8, roughness: 0.55}));
  const miniRib1B = new T.Mesh(new T.BoxGeometry(0.244, 0.184, 0.024), new T.MeshStandardMaterial({color: 0xfaf0d8, roughness: 0.55}));
  miniBox1.add(miniRib1A, miniRib1B);

  const miniBox2 = new T.Mesh(
    new T.BoxGeometry(0.15, 0.12, 0.15),
    new T.MeshStandardMaterial({color: 0xbce2cb, roughness: 0.78}),
  );
  miniBox2.position.set(0.14, 0.06, 0.08);
  miniBox2.rotation.y = -0.26;
  const miniRib2A = new T.Mesh(new T.BoxGeometry(0.020, 0.124, 0.154), new T.MeshStandardMaterial({color: 0xf3a8bc, roughness: 0.55}));
  const miniRib2B = new T.Mesh(new T.BoxGeometry(0.154, 0.124, 0.020), new T.MeshStandardMaterial({color: 0xf3a8bc, roughness: 0.55}));
  miniBox2.add(miniRib2A, miniRib2B);
  const seGiftGroup = new T.Group();
  seGiftGroup.add(miniBox1, miniBox2);
  seCorner.add(seGiftGroup);
  registerGiftGroup(seGiftGroup);

  for (const config of seCornerGround) {
    registerGroundBalloon(seCorner, config);
  }
  addFloorConfetti(seCorner, 22, 0.95, 0.75, 0, 0.18);

  const seAnchor = new T.Vector3(-0.04, 0.19, 0);
  mountFloating(seCorner, seCornerFloating, (_cfg, idx) =>
    seAnchor.clone().add(new T.Vector3((idx - 1.5) * .006, 0, 0)),
  );

  function tapBalloon(hitObject) {
    const entry = hitObject?.userData?.balloonEntry;
    if (!entry) return null;
    if ('bounceVel' in entry) {
      entry.bounceVel = 0.72;
      entry.wobbleVel = (Math.random() > 0.5 ? 1 : -1) * 4.5;
    } else {
      entry.velY += 0.58;
      entry.velX += (Math.random() - 0.5) * 0.42;
      entry.velZ += (Math.random() - 0.5) * 0.42;
    }
    return { isFoil: entry.isFoil };
  }

  function shakeGift(hitObject) {
    const entry = hitObject?.userData?.giftEntry;
    if (!entry) return null;
    entry.shakeTimer = 0.55;
    const wp = new T.Vector3();
    entry.obj.getWorldPosition(wp);
    return wp;
  }

  function update(time, dt = 0.016) {
    const t = time * 0.001;
    // Floating balloons with spring bounce offset
    for (const item of floating) {
      const {balloon, cordPoints, curve, config, idx} = item;
      const {position, radius, kind} = config;
      item.velX += (-item.bounceX * 26 - item.velX * 3.8) * dt;
      item.velY += (-item.bounceY * 22 - item.velY * 3.5) * dt;
      item.velZ += (-item.bounceZ * 26 - item.velZ * 3.8) * dt;
      item.bounceX += item.velX * dt;
      item.bounceY += item.velY * dt;
      item.bounceZ += item.velZ * dt;

      balloon.position.set(
        position[0] + .026 * Math.sin(time * .00112 + idx * 1.7) + item.bounceX,
        position[1] + .018 * Math.sin(time * .00142 + idx * 2.1) + item.bounceY,
        position[2] + .020 * Math.sin(time * .00086 + idx * 1.3) + item.bounceZ,
      );
      if (kind === 'star' || kind === 'heart') {
        balloon.rotation.y = Math.sin(time * .00095 + idx * 1.4) * 0.35 + item.bounceX * 3.2;
      }
      curve.v3.copy(balloon.position);
      curve.v3.y -= radius * (kind === 'latex' ? 1.32 : 1.06);
      curve.v1.copy(curve.v0).lerp(curve.v3, .30);
      curve.v1.x += .048 * ((idx % 3) - 1);
      curve.v2.copy(curve.v0).lerp(curve.v3, .72);
      curve.v2.x -= .055 * Math.cos(time * .001 + idx);
      for (let i = 0; i < sampleCount; i++) {
        curve.getPoint(i / (sampleCount - 1), sample);
        cordPoints.setXYZ(i, sample.x, sample.y, sample.z);
      }
      cordPoints.needsUpdate = true;
    }

    // Ground balloons hop & wobble
    for (const g of groundList) {
      if (g.bounceY > 0.0005 || Math.abs(g.bounceVel) > 0.005) {
        g.bounceVel -= 2.4 * dt;
        g.bounceY += g.bounceVel * dt;
        if (g.bounceY < 0) {
          g.bounceY = 0;
          g.bounceVel = Math.abs(g.bounceVel) > 0.08 ? -g.bounceVel * 0.42 : 0;
        }
        g.balloon.position.y = g.baseY + g.bounceY;
      }
      g.wobbleVel += (-g.wobble * 34 - g.wobbleVel * 4.5) * dt;
      g.wobble += g.wobbleVel * dt;
      g.balloon.rotation.z = g.baseTilt + g.wobble;
    }

    // Gift boxes gentle playful shake
    for (const g of giftEntries) {
      if (g.shakeTimer > 0) {
        g.shakeTimer = Math.max(0, g.shakeTimer - dt);
        const env = g.shakeTimer / 0.55;
        g.obj.rotation.y = g.baseRotY + Math.sin(t * 42.0) * 0.08 * env;
        g.obj.rotation.z = Math.cos(t * 36.0) * 0.04 * env;
      } else if (g.obj.rotation.z !== 0) {
        g.obj.rotation.y = g.baseRotY;
        g.obj.rotation.z = 0;
      }
    }
  }
  update(0, 0.016);
  return {group, update, balloonMeshes, giftMeshes, tapBalloon, shakeGift};
}
