import * as T from 'three';
import {GLTFLoader} from '../vendor/GLTFLoader.js';
import {softenFurnitureMaterials} from './materials.js';

// Round corrugated cardboard scratcher bowl resting in the bed/nightstand corner (draggable on floor)
export const BOWL_WORLD_POS = Object.freeze({ x: -1.10, z: -0.58, rotY: 0.42 });

// Safe open-floor roaming waypoints (clear of bed, desk, nightstand, guitar, shelf, plant, gifts & bowl)
const ROAM_WAYPOINTS = [
  { x: 0.24, z: -0.34 },
  { x: 0.50, z: -0.98 },
  { x: 0.64, z: 0.26 },
  { x: -0.16, z: 0.56 },
  { x: 0.28, z: 1.06 },
  { x: 0.94, z: -0.42 },
  { x: -0.68, z: 0.12 },
  { x: 0.96, z: 0.62 },
];

// Axis-aligned static obstacle boxes [minX, maxX, minZ, maxZ] so cats & bowl never clip furniture
const STATIC_OBSTACLES = [
  [-2.10, -0.12, -2.38, -0.92],  // bed
  [0.14, 1.88, -2.38, -1.52],    // desk
  [-2.10, -1.42, -0.82, -0.02],  // nightstand
  [-2.10, -1.42, 0.20, 0.95],    // guitar corner
  [1.46, 2.10, 0.28, 1.44],      // turntable cabinet
  [1.50, 2.10, -0.22, 0.40],     // potted plant
  [1.48, 2.10, 1.38, 1.96],      // floor lamp
  [-2.10, -0.85, 0.95, 2.38],    // SW gifts corner
  [1.15, 2.10, 1.82, 2.38],      // SE gifts corner
];

function createSoftShadow(rx, rz, opacity = 0.22) {
  const geo = new T.PlaneGeometry(rx, rz);
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      opacity: { value: opacity },
      tint: { value: new T.Color(0x28212b) },
    },
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 vUv;uniform float opacity;uniform vec3 tint;void main(){float d=length((vUv-.5)*2.);float a=pow(1.-smoothstep(0.,1.,d),2.)*opacity;gl_FragColor=vec4(tint,a);\n#include <colorspace_fragment>\n}',
  });
  const m = new T.Mesh(geo, mat);
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.004;
  m.renderOrder = 1;
  m.raycast = () => {};
  return m;
}

const CAT_SCALE = 0.58;
const SQUINT_LIDS_POS = new T.Vector3(0, 0.0455, 0.0207);

const moodTextureCache = new Map();
function getMoodTexture(kind) {
  if (typeof document === 'undefined') return null;
  if (moodTextureCache.has(kind)) return moodTextureCache.get(kind);
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  // Soft translucent cream rounded pill bubble
  ctx.fillStyle = 'rgba(255, 250, 242, 0.92)';
  ctx.strokeStyle = 'rgba(138, 108, 82, 0.28)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(64, 58, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Little tail triangle at bottom
  ctx.fillStyle = 'rgba(255, 250, 242, 0.92)';
  ctx.beginPath();
  ctx.moveTo(54, 96);
  ctx.lineTo(64, 114);
  ctx.lineTo(74, 96);
  ctx.closePath();
  ctx.fill();

  const meta = {
    heart: { text: '♥', color: '#e87a90', font: 'bold 54px system-ui, sans-serif' },
    zzz: { text: 'zZ', color: '#8f96c4', font: 'bold 42px Georgia, serif' },
    fish: { text: '🐟', color: '#c48342', font: '46px system-ui, sans-serif' },
    music: { text: '♪', color: '#d49b4b', font: 'bold 54px Georgia, serif' },
    curious: { text: '?', color: '#7a5c49', font: 'bold 54px Georgia, serif' },
    excited: { text: '!', color: '#e06353', font: 'bold 56px Georgia, serif' },
  }[kind] ?? { text: '♥', color: '#e87a90', font: 'bold 54px system-ui, sans-serif' };

  ctx.fillStyle = meta.color;
  ctx.font = meta.font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(meta.text, 64, 60);

  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  moodTextureCache.set(kind, tex);
  return tex;
}

function createFishTreatMesh() {
  const fish = new T.Group();
  const bodyMat = new T.MeshStandardMaterial({ color: 0xd99b52, roughness: 0.72, metalness: 0.04 });
  const tailMat = new T.MeshStandardMaterial({ color: 0xc2803c, roughness: 0.78, metalness: 0.02 });
  const eyeMat = new T.MeshBasicMaterial({ color: 0x2b1e16 });

  const body = new T.Mesh(new T.SphereGeometry(0.026, 12, 8), bodyMat);
  body.scale.set(1.55, 0.42, 0.78);
  const tail = new T.Mesh(new T.ConeGeometry(0.020, 0.032, 4), tailMat);
  tail.rotation.z = Math.PI / 2;
  tail.scale.set(1.0, 1.0, 0.25);
  tail.position.set(-0.046, 0, 0);
  const eyeL = new T.Mesh(new T.SphereGeometry(0.004, 6, 6), eyeMat);
  eyeL.position.set(0.024, 0.008, 0.010);
  const eyeR = eyeL.clone();
  eyeR.position.z = -0.010;
  fish.add(body, tail, eyeL, eyeR);
  return fish;
}

function calibrateStudioMaterials(root) {
  root.traverse(o => {
    if (!o.isMesh || !o.material) return;
    o.frustumCulled = false;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      // Keep roughness = 1.0 so packed per-pixel ORM map
      // (matte fur vs glossy eyes vs satin nose) drives shading.
      m.roughness = 1.0;
      m.metalness = 0.0;
      if ('flatShading' in m) m.flatShading = false;
      if (m.normalMap) m.normalScale.set(0.85, 0.85);
      m.needsUpdate = true;
    }
  });
}

function shortestAngle(a) {
  return T.MathUtils.euclideanModulo(a + Math.PI, Math.PI * 2) - Math.PI;
}

function localBowlSlotToWorld(bowlPos, lx, lz, lRotY) {
  const c = Math.cos(bowlPos.rotY);
  const s = Math.sin(bowlPos.rotY);
  return {
    x: bowlPos.x + lx * c + lz * s,
    z: bowlPos.z - lx * s + lz * c,
    rotY: bowlPos.rotY + lRotY,
  };
}

function findClip(animations, key) {
  if (!animations?.length) return null;
  const rx = new RegExp(`^${key}$|_${key}$|${key}`, 'i');
  return animations.find(a => rx.test(a.name)) ?? null;
}

export async function createCatsCorner() {
  const group = new T.Group();
  group.name = 'cats-corner';

  const loader = new GLTFLoader();
  const [bowlGltf, blueStudioGltf, torbieStudioGltf] = await Promise.all([
    loader.loadAsync('./assets/models/cat-scratcher-bowl.glb'),
    loader.loadAsync('./assets/models/cat-blue-studio.glb'),
    loader.loadAsync('./assets/models/cat-torbie-studio.glb'),
  ]);

  // 1. Round Corrugated Cardboard Cat Scratcher Bowl (draggable on floor)
  const bowlPos = { x: BOWL_WORLD_POS.x, z: BOWL_WORLD_POS.z, rotY: BOWL_WORLD_POS.rotY };
  const bowl = bowlGltf.scene;
  bowl.name = 'cat-scratcher-bowl';
  softenFurnitureMaterials(bowl);
  bowl.position.set(bowlPos.x, 0, bowlPos.z);
  bowl.rotation.y = bowlPos.rotY;
  bowl.add(createSoftShadow(0.72, 0.72, 0.24));
  group.add(bowl);

  const bowlMeshes = [];
  bowl.traverse(o => {
    if (o.isMesh) {
      o.userData.bowlInteractive = true;
      bowlMeshes.push(o);
    }
  });

  // 2. Build both studio 3D cats driven by THREE.AnimationMixer
  const catMeshes = [];

  function createCatActor(id, studioGltf, slotLocal, opts) {
    const holder = new T.Group();
    holder.name = `cat-actor-${id}`;

    const rigModel = studioGltf.scene;
    rigModel.name = `cat-studio-${id}`;
    calibrateStudioMaterials(rigModel);
    rigModel.scale.setScalar(CAT_SCALE);

    holder.add(rigModel);

    const walkShadow = createSoftShadow(0.32, 0.44, 0.20);
    holder.add(walkShadow);

    const mixer = new T.AnimationMixer(rigModel);
    const actions = {};
    for (const key of ['idle', 'idle_alt', 'walk', 'run', 'sit', 'call', 'sleep']) {
      const clip = findClip(studioGltf.animations, key);
      if (clip) {
        const act = mixer.clipAction(clip);
        act.setLoop(T.LoopRepeat, Infinity);
        actions[key] = act;
      }
    }

    const homeSlot = localBowlSlotToWorld(bowlPos, slotLocal.x, slotLocal.z, slotLocal.rotY);
    const exitPoint = localBowlSlotToWorld(bowlPos, opts.exitLocal.x, opts.exitLocal.z, 0);

    rigModel.traverse(o => {
      if (o.isMesh) {
        o.userData.catId = id;
        o.frustumCulled = false;
        catMeshes.push(o);
      }
    });

    const startSitting = Boolean(opts.startPos);
    if (startSitting) {
      holder.position.set(opts.startPos.x, 0, opts.startPos.z);
      holder.rotation.y = opts.startPos.rotY;
    } else {
      holder.position.set(homeSlot.x, 0, homeSlot.z);
      holder.rotation.y = homeSlot.rotY;
    }
    group.add(holder);

    const actor = {
      id,
      label: opts.label,
      holder,
      rigModel,
      walkShadow,
      mixer,
      actions,
      activeActionName: null,
      slotLocal,
      exitLocal: opts.exitLocal,
      sleepY: opts.sleepY ?? 0.036,
      inBowl: opts.inBowl ?? true,
      homeSlot,
      exitPoint,
      state: startSitting ? 'SITTING' : 'SLEEPING', // SLEEPING | HOP_OUT | STRETCHING | PLAYING | WALKING | SITTING | RETURNING | HOP_IN
      stateTimer: opts.initialWait,
      phase: opts.phase,
      currentSpeed: 0,
      maxSpeed: opts.speed,
      target: null,
      strollCount: 0,
      afterStretchState: 'WALKING',
      lastWaypointIdx: -1,
      petPulse: 0,
      feedPulse: 0,
      squintWeight: 0,
      strokeAccum: 0,
      lastHeartAt: 0,
      lastZzzAt: 0,
      friendSummoned: false,
      eatingFish: null,
      gazeYaw: 0,
      gazePitch: 0,
      lidsBone: rigModel.getObjectByName('Lids') ?? null,
      headBone: rigModel.getObjectByName('Head') ?? null,
      jawBone: rigModel.getObjectByName('Jaw') ?? null,
      earLBone: rigModel.getObjectByName('Ear_L') ?? null,
      earRBone: rigModel.getObjectByName('Ear_R') ?? null,
      tail1Bone: rigModel.getObjectByName('Tail_1') ?? null,
      tail2Bone: rigModel.getObjectByName('Tail_2') ?? null,
    };

    if (startSitting) {
      playAction(actor, 'sit', 0);
    } else if (actions.sleep) {
      rigModel.position.y = actor.sleepY;
      playAction(actor, 'sleep', 0);
    } else if (actions.idle) {
      playAction(actor, 'idle', 0);
    }
    return actor;
  }

  function playAction(cat, name, fadeSec = 0.36) {
    const key = String(name).toLowerCase();
    const next = cat.actions[key]
      ?? (key === 'call' ? (cat.actions.idle_alt ?? cat.actions.idle) : cat.actions.idle);
    if (!next) return false;
    const resolvedKey = cat.actions[key] ? key : (cat.actions.idle_alt && key === 'call' ? 'idle_alt' : 'idle');
    if (cat.activeActionName === resolvedKey && resolvedKey !== 'call') return true;
    const prev = cat.activeActionName ? cat.actions[cat.activeActionName] : null;
    next.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play();
    if (prev && prev !== next && fadeSec > 0) {
      prev.crossFadeTo(next, fadeSec, false);
    }
    cat.activeActionName = resolvedKey;
    return true;
  }

  // On entry: Grey Cat curled peacefully asleep in the round scratcher bowl,
  // Calico/Tabby Cat sitting upright adorably beside the bowl facing the visitor!
  const cats = [
    createCatActor('blue', blueStudioGltf, { x: 0.0, z: 0.0, rotY: 0.25 }, {
      label: '蓝猫',
      initialWait: 22,
      phase: 0.0,
      speed: 0.22,
      sleepY: 0.036,
      inBowl: true,
      exitLocal: { x: 0.10, z: 0.48 },
      startPos: null,
    }),
    createCatActor('torbie', torbieStudioGltf, { x: 0.48, z: -0.04, rotY: -0.45 }, {
      label: '三花狸花',
      initialWait: 10,
      phase: 1.8,
      speed: 0.25,
      sleepY: 0.0,
      inBowl: false,
      exitLocal: { x: 0.44, z: 0.30 },
      startPos: { x: -0.54, z: -0.68, rotY: 0.52 },
    }),
  ];

  function getActiveObstacles() {
    return [
      ...STATIC_OBSTACLES,
      [bowlPos.x - 0.34, bowlPos.x + 0.34, bowlPos.z - 0.34, bowlPos.z + 0.34],
    ];
  }

  function pushOutOfObstacles(x, z, obstacles, pad) {
    let rx = x;
    let rz = z;
    for (const [minX, maxX, minZ, maxZ] of obstacles) {
      if (rx > minX - pad && rx < maxX + pad && rz > minZ - pad && rz < maxZ + pad) {
        const dLeft = Math.abs(rx - (minX - pad));
        const dRight = Math.abs((maxX + pad) - rx);
        const dFront = Math.abs(rz - (minZ - pad));
        const dBack = Math.abs((maxZ + pad) - rz);
        const m = Math.min(dLeft, dRight, dFront, dBack);
        if (m === dLeft) rx = minX - pad;
        else if (m === dRight) rx = maxX + pad;
        else if (m === dFront) rz = minZ - pad;
        else rz = maxZ + pad;
      }
    }
    return { x: rx, z: rz };
  }

  function moveBowl(nextX, nextZ) {
    const clampedX = T.MathUtils.clamp(nextX, -1.48, 1.38);
    const clampedZ = T.MathUtils.clamp(nextZ, -1.15, 1.55);
    const safe = pushOutOfObstacles(clampedX, clampedZ, STATIC_OBSTACLES, 0.28);
    bowlPos.x = T.MathUtils.clamp(safe.x, -1.48, 1.38);
    bowlPos.z = T.MathUtils.clamp(safe.z, -1.15, 1.55);
    bowl.position.set(bowlPos.x, 0, bowlPos.z);

    for (const cat of cats) {
      let nextHome = localBowlSlotToWorld(bowlPos, cat.slotLocal.x, cat.slotLocal.z, cat.slotLocal.rotY);
      if (!cat.inBowl) {
        const clampedHomeX = T.MathUtils.clamp(nextHome.x, -1.50, 1.44);
        const clampedHomeZ = T.MathUtils.clamp(nextHome.z, -1.25, 1.60);
        const safeHome = pushOutOfObstacles(clampedHomeX, clampedHomeZ, STATIC_OBSTACLES, 0.22);
        nextHome = {
          x: T.MathUtils.clamp(safeHome.x, -1.50, 1.44),
          z: T.MathUtils.clamp(safeHome.z, -1.25, 1.60),
          rotY: nextHome.rotY,
        };
      }
      cat.homeSlot = nextHome;
      cat.exitPoint = localBowlSlotToWorld(bowlPos, cat.exitLocal.x, cat.exitLocal.z, 0);
      if (cat.state === 'SLEEPING') {
        cat.holder.position.set(cat.homeSlot.x, 0, cat.homeSlot.z);
        cat.holder.rotation.y = cat.homeSlot.rotY;
      } else if (cat.state === 'RETURNING') {
        cat.target = { x: cat.homeSlot.x, z: cat.homeSlot.z };
      }
    }
    return { x: bowlPos.x, z: bowlPos.z };
  }

  function pickWaypoint(cat) {
    let bestIdx = Math.floor(Math.random() * ROAM_WAYPOINTS.length);
    if (bestIdx === cat.lastWaypointIdx) {
      bestIdx = (bestIdx + 1) % ROAM_WAYPOINTS.length;
    }
    cat.lastWaypointIdx = bestIdx;
    return { ...ROAM_WAYPOINTS[bestIdx] };
  }

  function avoidObstacles(cat, nextX, nextZ) {
    const clampedX = T.MathUtils.clamp(nextX, -1.55, 1.48);
    const clampedZ = T.MathUtils.clamp(nextZ, -1.35, 1.65);
    let { x, z } = pushOutOfObstacles(clampedX, clampedZ, getActiveObstacles(), 0.20);
    for (const other of cats) {
      if (other === cat || other.state === 'SLEEPING') continue;
      const dx = x - other.holder.position.x;
      const dz = z - other.holder.position.z;
      const d = Math.hypot(dx, dz);
      if (d > 0.001 && d < 0.48) {
        const push = (0.48 - d) * 0.5;
        x += (dx / d) * push;
        z += (dz / d) * push;
      }
    }
    return { x, z };
  }

  function startWakeAndStretch(cat) {
    if (cat.state !== 'SLEEPING') return false;
    cat.state = 'HOP_OUT';
    cat.stateTimer = 0;
    cat.strollCount = 0;
    cat.target = { ...cat.exitPoint };
    cat.rigModel.position.y = 0;
    cat.rigModel.scale.setScalar(CAT_SCALE);
    cat.rigModel.rotation.z = 0;
    playAction(cat, 'idle', 0.15);
    return true;
  }

  function beginStretch(cat, nextState = 'WALKING') {
    cat.state = 'STRETCHING';
    cat.stateTimer = 0;
    cat.currentSpeed = 0;
    cat.afterStretchState = nextState;
    playAction(cat, 'call', 0.32);
  }

  function recallToBowl(cat) {
    if (cat.state === 'SLEEPING' || cat.state === 'HOP_IN') return false;
    cat.state = 'RETURNING';
    cat.target = { x: cat.homeSlot.x, z: cat.homeSlot.z };
    playAction(cat, 'walk', 0.32);
    return true;
  }

  // 3D Floating Mood Bubbles & Laser Pointer Dot
  const activeBubbles = [];
  function spawnMoodBubble(catOrId, kind = 'heart', customPos = null) {
    const tex = getMoodTexture(kind);
    if (!tex) return;
    if (activeBubbles.length >= 16) {
      const oldest = activeBubbles.shift();
      group.remove(oldest.sprite);
      oldest.mat.dispose();
    }
    const cat = typeof catOrId === 'string' ? (cats.find(c => c.id === catOrId) ?? cats[0]) : catOrId;
    const base = customPos ?? cat?.holder.position ?? new T.Vector3();
    const mat = new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0.0 });
    const sprite = new T.Sprite(mat);
    sprite.renderOrder = 18;
    sprite.position.set(base.x + (Math.random() - 0.5) * 0.08, (cat?.state === 'SLEEPING' ? 0.30 : 0.42), base.z + (Math.random() - 0.5) * 0.06);
    sprite.scale.set(0.11, 0.11, 1);
    group.add(sprite);
    activeBubbles.push({
      sprite,
      mat,
      age: 0,
      life: kind === 'zzz' ? 1.85 : 1.35,
      startX: sprite.position.x,
      startY: sprite.position.y,
      phase: Math.random() * Math.PI * 2,
    });
  }

  const laserGroup = new T.Group();
  laserGroup.name = 'cat-laser-dot';
  laserGroup.visible = false;
  const laserCore = new T.Mesh(
    new T.CircleGeometry(0.022, 16),
    new T.MeshBasicMaterial({ color: 0xff2b38, depthWrite: false })
  );
  laserCore.rotation.x = -Math.PI / 2;
  laserCore.position.y = 0.008;
  const laserHalo = new T.Mesh(
    new T.CircleGeometry(0.065, 20),
    new T.MeshBasicMaterial({ color: 0xff4b5c, transparent: true, opacity: 0.36, blending: T.AdditiveBlending, depthWrite: false })
  );
  laserHalo.rotation.x = -Math.PI / 2;
  laserHalo.position.y = 0.007;
  laserGroup.add(laserHalo, laserCore);
  laserGroup.traverse(o => { o.raycast = () => {}; });
  group.add(laserGroup);

  let laserActive = false;
  const laserTarget = { x: 0, z: 0 };
  let gazeTarget = null;

  function setGazeTarget(pt) {
    gazeTarget = pt ? { x: pt.x, y: pt.y, z: pt.z } : null;
  }

  function setLaserPoint(x, z) {
    const firstOn = !laserActive;
    laserActive = true;
    laserTarget.x = T.MathUtils.clamp(x, -1.72, 1.72);
    laserTarget.z = T.MathUtils.clamp(z, -1.78, 1.78);
    laserGroup.position.set(laserTarget.x, 0, laserTarget.z);
    laserGroup.visible = true;
    for (const cat of cats) {
      if (cat.state === 'SLEEPING') {
        startWakeAndStretch(cat);
      }
      if (cat.state !== 'CHASE_LASER' && cat.state !== 'HOP_OUT') {
        cat.state = 'CHASE_LASER';
        playAction(cat, cat.actions.run ? 'run' : 'walk', 0.20);
        if (firstOn) spawnMoodBubble(cat, 'excited');
      } else if (firstOn) {
        spawnMoodBubble(cat, 'excited');
      }
    }
  }

  function clearLaser() {
    if (!laserActive) return;
    laserActive = false;
    laserGroup.visible = false;
    for (const cat of cats) {
      if (cat.state === 'CHASE_LASER') {
        cat.rigModel.position.y = 0;
        cat.currentSpeed = 0;
        cat.state = 'SITTING';
        cat.stateTimer = 7.0 + Math.random() * 3.0;
        playAction(cat, 'sit', 0.30);
        spawnMoodBubble(cat, 'music');
      }
    }
  }

  function update(now, dt, cameraPos = null, doorOpened = false, reducedMotion = false) {
    const t = now * 0.001;
    const stepDt = Math.min(dt, 0.05);

    // Update floating mood bubbles
    for (let i = activeBubbles.length - 1; i >= 0; i--) {
      const b = activeBubbles[i];
      b.age += stepDt;
      const p = b.age / b.life;
      if (p >= 1) {
        group.remove(b.sprite);
        b.mat.dispose();
        activeBubbles.splice(i, 1);
        continue;
      }
      const fadeIn = Math.min(1, p / 0.18);
      const fadeOut = p > 0.65 ? Math.max(0, 1 - (p - 0.65) / 0.35) : 1;
      b.mat.opacity = fadeIn * fadeOut * 0.96;
      const sc = 0.09 + 0.055 * Math.sin(Math.min(1, p * 2.2) * Math.PI * 0.5);
      b.sprite.scale.set(sc, sc, 1);
      b.sprite.position.y = b.startY + p * 0.24;
      b.sprite.position.x = b.startX + Math.sin(t * 3.0 + b.phase) * 0.024;
    }

    if (laserActive) {
      const pulse = 0.92 + Math.sin(t * 18.0) * 0.16;
      laserHalo.scale.setScalar(pulse);
    }

    for (const cat of cats) {
      const isSleep = cat.state === 'SLEEPING';
      cat.walkShadow.material.uniforms.opacity.value = isSleep ? (cat.inBowl ? 0.0 : 0.19) : 0.21;

      if (cat.petPulse > 0) {
        cat.petPulse = Math.max(0, cat.petPulse - stepDt);
      }
      if (cat.feedPulse > 0) {
        cat.feedPulse = Math.max(0, cat.feedPulse - stepDt);
      }

      if (isSleep) {
        cat.squintWeight = 0;
        cat.rigModel.position.y = cat.sleepY;
        const breath = reducedMotion ? 0 : Math.sin(t * 2.0 + cat.phase) * (cat.petPulse > 0 ? 0.045 : 0.020);
        cat.rigModel.scale.set(
          CAT_SCALE * (1 + breath * 0.55),
          CAT_SCALE * (1 + breath),
          CAT_SCALE * (1 + breath * 0.45)
        );
        cat.rigModel.rotation.z = (!reducedMotion && cat.petPulse > 0) ? Math.sin(t * 9.0) * 0.04 : 0;
        cat.holder.position.set(cat.homeSlot.x, 0, cat.homeSlot.z);
        cat.holder.rotation.y = cat.homeSlot.rotY;
        if (doorOpened && !reducedMotion) {
          cat.lastZzzAt += stepDt;
          if (cat.lastZzzAt >= 4.6) {
            cat.lastZzzAt = 0;
            spawnMoodBubble(cat, 'zzz');
          }
          cat.stateTimer -= stepDt;
          if (cat.stateTimer <= 0) startWakeAndStretch(cat);
        }
        cat.mixer.update(reducedMotion ? 0 : stepDt);
        continue;
      }

      // Update 3D fish treat drop & chew animation
      let isEating = false;
      if (cat.eatingFish) {
        const f = cat.eatingFish;
        if (f.dropT < 0.42) {
          f.dropT = Math.min(0.42, f.dropT + stepDt);
          const u = f.dropT / 0.42;
          const bounce = u > 0.72 ? Math.sin(((u - 0.72) / 0.28) * Math.PI) * 0.045 : 0;
          f.mesh.position.y = T.MathUtils.lerp(0.46, 0.016, u * u) + bounce;
          f.mesh.rotation.z = Math.sin(u * Math.PI * 2) * 0.18;
        } else {
          isEating = true;
          f.eatT += stepDt;
          const progress = Math.min(1, f.eatT / 2.2);
          const bites = progress < 0.33 ? 1.0 : (progress < 0.66 ? 0.66 : 0.34);
          f.mesh.position.y = 0.016;
          f.mesh.rotation.z = 0;
          f.mesh.scale.setScalar(bites);
          if (f.eatT >= 2.2) {
            group.remove(f.mesh);
            cat.eatingFish = null;
            isEating = false;
            cat.petPulse = 2.2;
            spawnMoodBubble(cat, 'heart');
          }
        }
      }

      const feedBob = (!reducedMotion && cat.feedPulse > 0) ? Math.sin(t * 14.0) * 0.024 : 0;
      cat.rigModel.position.y = 0;
      cat.rigModel.scale.set(CAT_SCALE * (1 - feedBob * 0.4), CAT_SCALE * (1 + feedBob), CAT_SCALE);
      cat.rigModel.rotation.z = (!reducedMotion && cat.petPulse > 0 && cat.state === 'STRETCHING') ? Math.sin(t * 8.0) * 0.035 : 0;

      if (reducedMotion) {
        cat.mixer.update(0);
        continue;
      }

      if (cat.state === 'CHASE_LASER' && laserActive) {
        const dx = laserTarget.x - cat.holder.position.x;
        const dz = laserTarget.z - cat.holder.position.z;
        const dist = Math.hypot(dx, dz);
        const desiredYaw = Math.atan2(dx, dz);
        cat.holder.rotation.y += shortestAngle(desiredYaw - cat.holder.rotation.y) * Math.min(1, stepDt * 7.0);
        if (dist > 0.24) {
          playAction(cat, cat.actions.run ? 'run' : 'walk', 0.18);
          const speed = 0.58;
          const step = Math.min(dist - 0.18, speed * stepDt);
          const safe = avoidObstacles(
            cat,
            cat.holder.position.x + Math.sin(cat.holder.rotation.y) * step,
            cat.holder.position.z + Math.cos(cat.holder.rotation.y) * step
          );
          cat.holder.position.x = safe.x;
          cat.holder.position.z = safe.z;
          cat.rigModel.position.y = 0;
        } else {
          playAction(cat, cat.actions.idle_alt ? 'idle_alt' : 'idle', 0.18);
          cat.rigModel.position.y = Math.abs(Math.sin(t * 9.5 + cat.phase)) * 0.055;
        }
      } else if (cat.state === 'HOP_OUT') {
        cat.stateTimer += stepDt;
        const p = Math.min(1, cat.stateTimer / 0.68);
        const s = p * p * (3 - 2 * p);
        cat.holder.position.x = T.MathUtils.lerp(cat.homeSlot.x, cat.exitPoint.x, s);
        cat.holder.position.z = T.MathUtils.lerp(cat.homeSlot.z, cat.exitPoint.z, s);
        cat.holder.position.y = Math.sin(p * Math.PI) * 0.11;
        const yaw = Math.atan2(cat.exitPoint.x - cat.homeSlot.x, cat.exitPoint.z - cat.homeSlot.z);
        cat.holder.rotation.y += shortestAngle(yaw - cat.holder.rotation.y) * Math.min(1, stepDt * 7);
        if (p >= 1) {
          cat.holder.position.y = 0;
          for (const other of cats) {
            if (other === cat) continue;
            const dx = cat.holder.position.x - other.holder.position.x;
            const dz = cat.holder.position.z - other.holder.position.z;
            const d = Math.hypot(dx, dz);
            if (d > 0.001 && d < 0.46) {
              cat.holder.position.x += (dx / d) * (0.46 - d);
              cat.holder.position.z += (dz / d) * (0.46 - d);
            }
          }
          beginStretch(cat, laserActive ? 'CHASE_LASER' : 'WALKING');
          if (laserActive) {
            cat.state = 'CHASE_LASER';
            playAction(cat, cat.actions.run ? 'run' : 'walk', 0.18);
          }
        }
      } else if (cat.state === 'PLAYING') {
        cat.stateTimer += stepDt;
        cat.rigModel.position.y = Math.abs(Math.sin(cat.stateTimer * 7.5)) * 0.055;
        cat.holder.rotation.y += Math.sin(cat.stateTimer * 6.0) * stepDt * 2.1;
        if (cat.stateTimer >= 2.2) {
          cat.rigModel.position.y = 0;
          cat.state = 'SITTING';
          cat.stateTimer = 6.0 + Math.random() * 4.0;
          playAction(cat, 'sit', 0.35);
        }
      } else if (cat.state === 'STRETCHING') {
        cat.stateTimer += stepDt;
        if (cat.stateTimer >= 2.0) {
          if (cat.afterStretchState === 'SITTING') {
            cat.state = 'SITTING';
            cat.stateTimer = 5.5 + Math.random() * 4.0;
            playAction(cat, 'sit', 0.40);
          } else {
            cat.state = 'WALKING';
            cat.target = pickWaypoint(cat);
            playAction(cat, 'walk', 0.36);
          }
        }
      } else if (cat.state === 'WALKING' || cat.state === 'RETURNING') {
        const tgt = cat.target ?? { x: cat.homeSlot.x, z: cat.homeSlot.z };
        const dx = tgt.x - cat.holder.position.x;
        const dz = tgt.z - cat.holder.position.z;
        const dist = Math.hypot(dx, dz);

        if (dist < 0.08 || (cat.state === 'RETURNING' && dist < 0.44)) {
          cat.currentSpeed = 0;
          if (cat.state === 'RETURNING') {
            cat.state = 'HOP_IN';
            cat.stateTimer = 0;
            cat.returnStart = { x: cat.holder.position.x, z: cat.holder.position.z };
            playAction(cat, 'idle', 0.2);
          } else {
            cat.strollCount += 1;
            cat.state = 'SITTING';
            cat.stateTimer = 5.5 + Math.random() * 4.5;
            playAction(cat, 'sit', 0.42);
          }
        } else {
          const slowFactor = T.MathUtils.smoothstep(dist, 0.08, 0.45);
          const desiredSpeed = cat.maxSpeed * Math.max(0.32, slowFactor);
          cat.currentSpeed += (desiredSpeed - cat.currentSpeed) * Math.min(1, stepDt * 4.0);

          const desiredYaw = Math.atan2(dx, dz);
          cat.holder.rotation.y += shortestAngle(desiredYaw - cat.holder.rotation.y) * Math.min(1, stepDt * 3.8);

          const step = Math.min(dist, cat.currentSpeed * stepDt);
          const rawX = cat.holder.position.x + Math.sin(cat.holder.rotation.y) * step;
          const rawZ = cat.holder.position.z + Math.cos(cat.holder.rotation.y) * step;
          if (cat.state === 'RETURNING') {
            cat.holder.position.x = rawX;
            cat.holder.position.z = rawZ;
          } else {
            const safe = avoidObstacles(cat, rawX, rawZ);
            cat.holder.position.x = safe.x;
            cat.holder.position.z = safe.z;
          }
          if (cat.actions.walk) {
            cat.actions.walk.setEffectiveTimeScale(T.MathUtils.clamp(cat.currentSpeed / 0.20, 0.5, 1.35));
          }
        }
      } else if (cat.state === 'SITTING') {
        if (cameraPos) {
          const desired = Math.atan2(cameraPos.x - cat.holder.position.x, cameraPos.z - cat.holder.position.z);
          cat.holder.rotation.y += shortestAngle(desired - cat.holder.rotation.y) * Math.min(1, stepDt * 1.2);
        }
        if (doorOpened) {
          cat.stateTimer -= stepDt;
          if (cat.stateTimer <= 0) {
            if (cat.strollCount >= 2 + Math.floor(Math.random() * 2)) {
              recallToBowl(cat);
            } else if (Math.random() < 0.35) {
              beginStretch(cat, 'WALKING');
            } else {
              cat.state = 'WALKING';
              cat.target = pickWaypoint(cat);
              playAction(cat, 'walk', 0.38);
            }
          }
        }
      } else if (cat.state === 'HOP_IN') {
        cat.stateTimer += stepDt;
        const p = Math.min(1, cat.stateTimer / 0.68);
        const s = p * p * (3 - 2 * p);
        const start = cat.returnStart ?? cat.exitPoint;
        cat.holder.position.x = T.MathUtils.lerp(start.x, cat.homeSlot.x, s);
        cat.holder.position.z = T.MathUtils.lerp(start.z, cat.homeSlot.z, s);
        cat.holder.position.y = cat.inBowl ? Math.sin(p * Math.PI) * 0.11 : 0;
        cat.holder.rotation.y += shortestAngle(cat.homeSlot.rotY - cat.holder.rotation.y) * Math.min(1, stepDt * 6);
        if (p >= 1) {
          cat.holder.position.set(cat.homeSlot.x, 0, cat.homeSlot.z);
          cat.holder.rotation.y = cat.homeSlot.rotY;
          cat.state = 'SLEEPING';
          cat.stateTimer = 20 + Math.random() * 14;
          cat.rigModel.position.y = cat.sleepY;
          playAction(cat, 'sleep', 0.32);
        }
      }

      cat.mixer.update(stepDt);

      // Eating fish: dip head & chew with Jaw bone
      if (isEating && !reducedMotion) {
        if (cat.headBone) cat.headBone.rotation.x += 0.34;
        if (cat.jawBone) cat.jawBone.rotation.x += Math.abs(Math.sin(t * 14.0)) * 0.22;
      }

      // Gaze / head tracking toward cursor/finger when sitting attentively
      if (!isEating && !laserActive && cat.state === 'SITTING' && gazeTarget && cat.headBone && !reducedMotion) {
        const dx = gazeTarget.x - cat.holder.position.x;
        const dz = gazeTarget.z - cat.holder.position.z;
        const dy = (gazeTarget.y ?? 0.24) - 0.24;
        const relYaw = T.MathUtils.clamp(shortestAngle(Math.atan2(dx, dz) - cat.holder.rotation.y), -0.38, 0.38);
        const relPitch = T.MathUtils.clamp(-Math.atan2(dy, Math.max(0.25, Math.hypot(dx, dz))), -0.22, 0.22);
        cat.gazeYaw += (relYaw - cat.gazeYaw) * Math.min(1, stepDt * 7);
        cat.gazePitch += (relPitch - cat.gazePitch) * Math.min(1, stepDt * 7);
        cat.headBone.rotation.y += cat.gazeYaw;
        cat.headBone.rotation.x += cat.gazePitch;
      } else {
        cat.gazeYaw *= Math.max(0, 1 - stepDt * 6);
        cat.gazePitch *= Math.max(0, 1 - stepDt * 6);
      }

      // Apply affectionate squinting-eyes ("眯眯眼") + head nuzzle + relaxed ears + happy tail wag while being petted
      const targetSquint = cat.petPulse > 0 ? Math.min(1, cat.petPulse / 0.45) : 0;
      cat.squintWeight = reducedMotion
        ? targetSquint
        : cat.squintWeight + (targetSquint - cat.squintWeight) * Math.min(1, stepDt * 12);
      if (cat.squintWeight > 0.005) {
        if (cat.lidsBone) {
          cat.lidsBone.position.lerp(SQUINT_LIDS_POS, cat.squintWeight);
        }
        if (!reducedMotion) {
          if (cat.headBone && !isEating) {
            cat.headBone.rotation.z += Math.sin(t * 4.2 + cat.phase) * 0.09 * cat.squintWeight;
            cat.headBone.rotation.x -= 0.07 * cat.squintWeight;
          }
          if (cat.earLBone) cat.earLBone.rotation.z -= 0.14 * cat.squintWeight;
          if (cat.earRBone) cat.earRBone.rotation.z += 0.14 * cat.squintWeight;
          if (cat.tail1Bone) cat.tail1Bone.rotation.z += Math.sin(t * 3.8 + cat.phase) * 0.22 * cat.squintWeight;
          if (cat.tail2Bone) cat.tail2Bone.rotation.z += Math.sin(t * 3.8 - 0.6 + cat.phase) * 0.26 * cat.squintWeight;
        }
      }
    }
  }

  function strokeCat(catId, worldPoint = null, viewerPos = null) {
    const cat = cats.find(c => c.id === catId) ?? cats[0];
    cat.petPulse = 2.8;
    if (cat.state === 'SITTING' || cat.state === 'WALKING' || cat.state === 'PLAYING') {
      if (viewerPos) {
        cat.holder.rotation.y += shortestAngle(
          Math.atan2(viewerPos.x - cat.holder.position.x, viewerPos.z - cat.holder.position.z) - cat.holder.rotation.y
        ) * 0.22;
      }
      cat.state = 'SITTING';
      cat.stateTimer = Math.max(cat.stateTimer, 8.0);
      playAction(cat, 'sit', 0.28);
    }
    const nowMs = performance.now();
    let spawnedHeart = false;
    if (nowMs - cat.lastHeartAt > 260) {
      cat.lastHeartAt = nowMs;
      cat.strokeAccum += 0.35;
      spawnMoodBubble(cat, 'heart', worldPoint);
      spawnedHeart = true;
      try { navigator.vibrate?.(10); } catch { /* ignore */ }
    }
    // Curious other cat wanders over after prolonged petting!
    if (!cat.friendSummoned && cat.strokeAccum >= 2.1) {
      cat.friendSummoned = true;
      const other = cats.find(c => c !== cat);
      if (other && other.state !== 'CHASE_LASER') {
        if (other.state === 'SLEEPING') startWakeAndStretch(other);
        const angle = cat.holder.rotation.y + Math.PI * 0.42;
        const near = avoidObstacles(other, cat.holder.position.x + Math.sin(angle) * 0.54, cat.holder.position.z + Math.cos(angle) * 0.54);
        if (other.state !== 'HOP_OUT') {
          other.state = 'WALKING';
          other.target = near;
          playAction(other, 'walk', 0.28);
        }
        spawnMoodBubble(other, 'curious');
      }
    }
    return { catId: cat.id, label: cat.label, spawnedHeart, message: `${cat.label} · 呼噜呼噜好舒服~` };
  }

  function interactCat(catId, actionType = 'pet', viewerPos = null) {
    const cat = cats.find(c => c.id === catId) ?? cats[0];
    let message = `${cat.label} · 呼噜呼噜`;
    if (actionType === 'pet') {
      cat.petPulse = 2.8;
      if (cat.state === 'SITTING' || cat.state === 'WALKING' || cat.state === 'PLAYING') {
        if (viewerPos) {
          cat.holder.rotation.y = Math.atan2(viewerPos.x - cat.holder.position.x, viewerPos.z - cat.holder.position.z);
        }
        cat.state = 'SITTING';
        cat.stateTimer = Math.max(cat.stateTimer, 7.5);
        playAction(cat, 'sit', 0.28);
      }
      spawnMoodBubble(cat, 'heart');
      try { navigator.vibrate?.(12); } catch { /* ignore */ }
      message = cat.state === 'SLEEPING' ? `${cat.label} · 睡梦中眯眼呼噜~` : `${cat.label} · 眯眯眼呼噜呼噜~`;
    } else if (actionType === 'play') {
      if (cat.state === 'SLEEPING') {
        startWakeAndStretch(cat);
      } else {
        cat.state = 'PLAYING';
        cat.stateTimer = 0;
        cat.currentSpeed = 0;
        if (viewerPos) {
          cat.holder.rotation.y = Math.atan2(viewerPos.x - cat.holder.position.x, viewerPos.z - cat.holder.position.z);
        }
        playAction(cat, cat.actions.run ? 'run' : 'idle_alt', 0.22);
      }
      spawnMoodBubble(cat, 'excited');
      message = `${cat.label} · 开心地扑跳起来啦`;
    } else if (actionType === 'feed') {
      cat.feedPulse = 2.6;
      if (cat.eatingFish) group.remove(cat.eatingFish.mesh);
      const yaw = cat.holder.rotation.y;
      const fx = cat.holder.position.x + Math.sin(yaw) * 0.22;
      const fz = cat.holder.position.z + Math.cos(yaw) * 0.22;
      const fishMesh = createFishTreatMesh();
      fishMesh.position.set(fx, 0.46, fz);
      fishMesh.rotation.y = yaw + Math.PI * 0.35;
      group.add(fishMesh);
      cat.eatingFish = { mesh: fishMesh, dropT: 0, eatT: 0 };

      if (cat.state === 'SLEEPING') {
        startWakeAndStretch(cat);
      } else {
        cat.state = 'SITTING';
        cat.stateTimer = 9.0;
        if (viewerPos) {
          cat.holder.rotation.y = Math.atan2(viewerPos.x - cat.holder.position.x, viewerPos.z - cat.holder.position.z);
        }
        playAction(cat, 'sit', 0.28);
      }
      spawnMoodBubble(cat, 'fish');
      message = `${cat.label} · 咔嚓咔嚓吃小鱼干`;
    } else if (actionType === 'come') {
      if (cat.state === 'SLEEPING') {
        startWakeAndStretch(cat);
      }
      const v = viewerPos ?? { x: 0, z: 0.4 };
      const dx = cat.holder.position.x - v.x;
      const dz = cat.holder.position.z - v.z;
      const d = Math.hypot(dx, dz) || 1;
      const goal = avoidObstacles(cat, v.x + (dx / d) * 0.65, v.z + (dz / d) * 0.65);
      if (cat.state !== 'HOP_OUT') {
        cat.state = 'WALKING';
        cat.target = goal;
        playAction(cat, 'walk', 0.28);
      }
      spawnMoodBubble(cat, 'music');
      message = `${cat.label} · 正朝你小跑过来`;
    } else if (actionType === 'sleep') {
      clearLaser();
      recallToBowl(cat);
      spawnMoodBubble(cat, 'zzz');
      message = `${cat.label} · 跑回猫窝打盹啦`;
    }
    const wp = new T.Vector3();
    cat.holder.getWorldPosition(wp);
    return { catId: cat.id, label: cat.label, worldPos: wp, state: cat.state, message };
  }

  function petCat(hitObject) {
    const id = hitObject?.userData?.catId;
    return interactCat(id, 'pet');
  }

  function getCatEyeLevelView(catId, currentCamPos = null) {
    const cat = cats.find(c => c.id === catId) ?? cats[0];
    const wp = new T.Vector3();
    cat.holder.getWorldPosition(wp);
    const ref = currentCamPos ?? { x: 0, z: 0.25 };
    let dx = ref.x - wp.x;
    let dz = ref.z - wp.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.05) {
      dx = 0 - wp.x;
      dz = 0.25 - wp.z;
    }
    const norm = Math.hypot(dx, dz) || 1;
    let cx = wp.x + (dx / norm) * 0.78;
    let cz = wp.z + (dz / norm) * 0.78;
    cx = T.MathUtils.clamp(cx, -1.55, 1.55);
    cz = T.MathUtils.clamp(cz, -1.45, 1.75);
    const safe = pushOutOfObstacles(cx, cz, STATIC_OBSTACLES, 0.16);
    return {
      catId: cat.id,
      label: cat.label,
      position: [T.MathUtils.clamp(safe.x, -1.55, 1.55), 0.34, T.MathUtils.clamp(safe.z, -1.45, 1.75)],
      lookAt: [wp.x, 0.20, wp.z],
    };
  }

  function getBowlPos() {
    return { x: bowlPos.x, z: bowlPos.z, rotY: bowlPos.rotY };
  }

  function interactBowl() {
    const awake = cats.filter(c => c.state !== 'SLEEPING' && c.state !== 'HOP_IN');
    if (awake.length > 0) {
      awake.forEach(c => recallToBowl(c));
      return { action: 'recall', count: awake.length };
    }
    const target = cats[Math.random() > 0.5 ? 1 : 0];
    startWakeAndStretch(target);
    return { action: 'stroll', catId: target.id, label: target.label };
  }

  function getCatsState() {
    return cats.map(c => ({
      id: c.id,
      state: c.state,
      action: c.activeActionName,
      clips: Object.keys(c.actions),
      pos: [Number(c.holder.position.x.toFixed(3)), Number(c.holder.position.y.toFixed(3)), Number(c.holder.position.z.toFixed(3))],
    }));
  }

  function forceStroll(id = 'blue') {
    const cat = cats.find(c => c.id === id) ?? cats[0];
    if (cat.state === 'SLEEPING') startWakeAndStretch(cat);
    else if (cat.state === 'SITTING') beginStretch(cat, 'WALKING');
    return getCatsState();
  }

  update(0, 0.016, null, false, false);

  return {
    group,
    catMeshes,
    bowlMeshes,
    petCat,
    strokeCat,
    interactCat,
    setGazeTarget,
    setLaserPoint,
    clearLaser,
    spawnMoodBubble,
    getCatEyeLevelView,
    moveBowl,
    getBowlPos,
    interactBowl,
    update,
    getCatsState,
    forceStroll,
  };
}
