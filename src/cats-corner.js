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
      lidsBone: rigModel.getObjectByName('Lids') ?? null,
      headBone: rigModel.getObjectByName('Head') ?? null,
      earLBone: rigModel.getObjectByName('Ear_L') ?? null,
      earRBone: rigModel.getObjectByName('Ear_R') ?? null,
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

  function update(now, dt, cameraPos = null, doorOpened = false, reducedMotion = false) {
    const t = now * 0.001;
    const stepDt = Math.min(dt, 0.05);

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
          cat.stateTimer -= stepDt;
          if (cat.stateTimer <= 0) startWakeAndStretch(cat);
        }
        cat.mixer.update(reducedMotion ? 0 : stepDt);
        continue;
      }

      const feedBob = (!reducedMotion && cat.feedPulse > 0) ? Math.sin(t * 14.0) * 0.024 : 0;
      cat.rigModel.position.y = 0;
      cat.rigModel.scale.set(CAT_SCALE * (1 - feedBob * 0.4), CAT_SCALE * (1 + feedBob), CAT_SCALE);
      cat.rigModel.rotation.z = (!reducedMotion && cat.petPulse > 0 && cat.state === 'STRETCHING') ? Math.sin(t * 8.0) * 0.035 : 0;

      if (reducedMotion) {
        cat.mixer.update(0);
        continue;
      }

      if (cat.state === 'HOP_OUT') {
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
          beginStretch(cat, 'WALKING');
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

      // Apply affectionate squinting-eyes ("眯眯眼") + head nuzzle + relaxed ears while being petted
      const targetSquint = cat.petPulse > 0 ? Math.min(1, cat.petPulse / 0.45) : 0;
      cat.squintWeight = reducedMotion
        ? targetSquint
        : cat.squintWeight + (targetSquint - cat.squintWeight) * Math.min(1, stepDt * 12);
      if (cat.squintWeight > 0.005) {
        if (cat.lidsBone) {
          cat.lidsBone.position.lerp(SQUINT_LIDS_POS, cat.squintWeight);
        }
        if (!reducedMotion) {
          if (cat.headBone) {
            cat.headBone.rotation.z += Math.sin(t * 4.2 + cat.phase) * 0.09 * cat.squintWeight;
            cat.headBone.rotation.x -= 0.07 * cat.squintWeight;
          }
          if (cat.earLBone) cat.earLBone.rotation.z -= 0.14 * cat.squintWeight;
          if (cat.earRBone) cat.earRBone.rotation.z += 0.14 * cat.squintWeight;
        }
      }
    }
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
      message = `${cat.label} · 开心地追着逗猫棒跳`;
    } else if (actionType === 'feed') {
      cat.feedPulse = 2.6;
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
      message = `${cat.label} · 正朝你小跑过来`;
    } else if (actionType === 'sleep') {
      recallToBowl(cat);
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
    interactCat,
    getCatEyeLevelView,
    moveBowl,
    getBowlPos,
    interactBowl,
    update,
    getCatsState,
    forceStroll,
  };
}
