import * as T from 'three';
import {mergeGeometries} from '../vendor/BufferGeometryUtils.js';
import {createPaperMaterial} from './materials.js';

const palette = [
  0xfff4d4, 0xffa6c2, 0xffbe98, 0xffe87a, 0xb2ecb8,
  0x9cead0, 0x9cd8ff, 0xddb6ff, 0xff9eb6,
];
const center = [0, -.20];
const strands = [
  {name: 'northwest', to: [-1.95, -2.16], sag: .48, letters: 'YPPAH', colors: [2, 5, 3, 1, 0]},
  {name: 'northeast', to: [1.92, -2.09], sag: .54, letters: 'BIRTHDAY', colors: [4, 0, 8, 3, 6, 2, 5, 1]},
  {name: 'southwest', to: [-1.92, 1.98], sag: .50, colors: [0, 8, 4, 7, 3, 1, 6, 2]},
  {name: 'southeast', to: [1.90, 1.82], sag: .42, colors: [6, 2, 4, 0, 8, 3, 7, 5]},
  {name: 'west', to: [-1.96, .60], sag: .39, colors: [7, 3, 2, 5, 0]},
  {name: 'east', to: [1.94, -.68], sag: .45, colors: [3, 1, 0, 6, 4]},
];
const cordRadius = .005;
const thickness = .003;
const down = new T.Vector3(0, -1, 0);

class BuntingCurve extends T.Curve {
  constructor(start, end, sag) {
    super();
    this.start = start;
    this.end = end;
    this.sag = sag;
  }

  getPoint(t, target = new T.Vector3()) {
    target.lerpVectors(this.start, this.end, t);
    target.y -= this.sag * 4 * t * (1 - t);
    return target;
  }
}

function ceilingAnchor(ceiling, [x, z]) {
  const ray = new T.Raycaster(new T.Vector3(x, 0, z), new T.Vector3(0, 1, 0));
  const [hit] = ray.intersectObject(ceiling, false);
  if (!hit) throw new Error('Birthday bunting anchor missed the room ceiling');
  return hit.point;
}

function flagShape(kind) {
  const shape = new T.Shape();
  shape.moveTo(-.5, 0);
  shape.lineTo(.5, 0);
  if (kind === 0) {
    shape.lineTo(.27, -.46);
    shape.lineTo(.02, -1);
    shape.lineTo(-.30, -.49);
  } else if (kind === 1) {
    shape.lineTo(.48, -.47);
    shape.lineTo(.45, -.96);
    shape.lineTo(-.46, -1);
    shape.lineTo(-.49, -.48);
  } else {
    shape.lineTo(.48, -.49);
    shape.lineTo(.47, -.85);
    shape.quadraticCurveTo(.31, -1.07, .16, -.88);
    shape.quadraticCurveTo(-.01, -1.09, -.16, -.89);
    shape.quadraticCurveTo(-.34, -1.08, -.48, -.86);
    shape.lineTo(-.49, -.48);
  }
  shape.closePath();
  return shape;
}

function createFlag(kind, width, height, curl, color, tile) {
  const flag = new T.ExtrudeGeometry(flagShape(kind), {
    depth: thickness, bevelEnabled: false, curveSegments: 5,
  });
  const positions = flag.attributes.position;
  const uv = flag.attributes.uv;
  const pigment = [];
  const edgeStart = flag.groups[1].start;
  const tint = new T.Color(color);
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const drop = -positions.getY(i);
    positions.setXYZ(i, x * width, -drop * height,
      positions.getZ(i) - thickness / 2 + curl * drop * (drop + .45 * x));
    const edge = i >= edgeStart;
    const front = positions.getZ(i) >= curl * drop * (drop + .45 * x);
    const readX = front ? x : -x;
    const u = edge ? .5 : .5 + .84 * readX;
    const v = edge ? .82 : .93 - .86 * drop;
    const cell = edge ? 0 : tile;
    uv.setXY(i, (cell % 4 + u) / 4, (4 - Math.floor(cell / 4) + v) / 5);
    const shade = (i >= edgeStart ? .77 : 1) * (1 - .10 * drop + .045 * x);
    pigment.push(tint.r * shade, tint.g * shade, tint.b * shade);
  }
  flag.setAttribute('color', new T.Float32BufferAttribute(pigment, 3));
  flag.computeVertexNormals();
  return flag;
}

function makeFlags(curve, strand, strandIndex) {
  return strand.colors.map((colorIndex, index) => {
    const spacing = Math.sin(index * 2.1 + strandIndex) * .009;
    const u = .19 + .68 * index / (strand.colors.length - 1) + spacing;
    const point = curve.getPointAt(u);
    const across = curve.getTangentAt(u);
    const vertical = down.clone().addScaledVector(across, -down.dot(across)).normalize().negate();
    const normal = across.clone().cross(vertical);
    const basis = new T.Matrix4().makeBasis(across, vertical, normal);
    const tilt = Math.sin(index * 2.17 + strandIndex) * .13;
    basis.multiply(new T.Matrix4().makeRotationX(tilt));
    basis.setPosition(point);

    const kind = strand.letters ? 1 + index % 2 : (index + strandIndex) % 3;
    const width = (strand.letters ? .22 : .185) + .024 * Math.sin(index * 2 + strandIndex);
    const height = (strand.letters ? .28 : .24) + .034 * Math.cos(index * 1.7 + strandIndex);
    const tile = strand.letters ? 3 + (strandIndex === 0 ? index : 5 + index) : [1, 2, 16, 17, 18, 19][(index + strandIndex * 2) % 6];
    return createFlag(kind, width, height, .027 * Math.cos(index * 2.3 + strandIndex),
      palette[colorIndex], tile).applyMatrix4(basis);
  });
}

function batch(name, parts, material) {
  const geometry = mergeGeometries(parts);
  for (const part of parts) part.dispose();
  const mesh = new T.Mesh(geometry, material);
  mesh.name = name;
  return mesh;
}

function flagAtlas(print, swatches) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1280;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fffaf0';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (print) {
    ctx.globalAlpha = .78;
    ctx.drawImage(print, 256, 0, 256, 256);
    ctx.globalAlpha = 1;
  }
  if (swatches) {
    const half = swatches.width / 2;
    ctx.globalAlpha = .87;
    for (let i = 0; i < 4; i++) {
      ctx.drawImage(swatches, (i % 2) * half + 2, Math.floor(i / 2) * half + 2,
        half - 4, half - 4, i * 256, 1024, 256, 256);
    }
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = '#dcb4a3';
  for (let x = 530; x < 768; x += 53) ctx.fillRect(x, 0, 14, 256);
  ctx.fillStyle = '#40241b';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 128px Georgia, serif';
  for (const [index, letter] of strands.flatMap(strand => [...(strand.letters ?? '')]).entries()) {
    const tile = 3 + index;
    ctx.fillText(letter, (tile % 4 + .5) * 256, (Math.floor(tile / 4) + .45) * 256);
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function ribbonGeometry(curve, width, tint) {
  const geometry = new T.PlaneGeometry(1, 1, 40, 1);
  const positions = geometry.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const t = positions.getX(i) + .5;
    const offset = positions.getY(i) * width * (.32 + .68 * Math.sin(Math.PI * t) ** .45);
    const point = curve.getPoint(t);
    const across = curve.getTangent(t).cross(down).normalize();
    const twist = .57 * Math.sin(t * Math.PI * 2.2 + .3);
    point.addScaledVector(across, offset * Math.cos(twist)).addScaledVector(down, offset * Math.sin(twist));
    positions.setXYZ(i, point.x, point.y, point.z);
  }
  const color = new T.Color(tint);
  const colors = new Float32Array(positions.count * 3);
  for (let i = 0; i < positions.count; i++) color.toArray(colors, i * 3);
  geometry.setAttribute('color', new T.BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

function foilMaterial(color, glitterTime) {
  const material = new T.MeshBasicMaterial({color, side: T.DoubleSide});
  material.onBeforeCompile = shader => {
    shader.uniforms.uGlitterTime = glitterTime;
    shader.vertexShader = `
      varying vec3 vFoilNormal;
      varying vec3 vFoilPosition;
      varying vec3 vFoilViewDir;
    ` + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      vec4 foilMv = modelViewMatrix * vec4(transformed, 1.0);
      vFoilNormal = normalize(normalMatrix * normal);
      vFoilPosition = (modelMatrix * vec4(transformed, 1.0)).xyz;
      vFoilViewDir = normalize(-foilMv.xyz);
    `);
    shader.fragmentShader = `
      uniform float uGlitterTime;
      varying vec3 vFoilNormal;
      varying vec3 vFoilPosition;
      varying vec3 vFoilViewDir;
      float glitterHash(vec3 p) {
        p = fract(p * vec3(443.897, 441.423, 437.195));
        p += dot(p, p.yzx + 19.19);
        return fract((p.x + p.y) * p.z);
      }
    ` + shader.fragmentShader.replace('#include <opaque_fragment>', `
      vec3 n = normalize(vFoilNormal) * (gl_FrontFacing ? 1.0 : -1.0);
      vec3 v = normalize(vFoilViewDir);
      float sheen = pow(max(0.0, dot(n, normalize(vec3(-0.38, 0.42, 0.82)))), 4.0);
      float rim = pow(1.0 - clamp(abs(dot(n, v)), 0.0, 1.0), 2.2);

      // Crisp dual-scale sparkling metallic sequin facets
      vec3 cellA = floor(vFoilPosition * 155.0);
      vec3 cellB = floor(vFoilPosition * 310.0);
      float hA = glitterHash(cellA);
      float hB = glitterHash(cellB);
      float twA = 0.5 + 0.5 * sin(uGlitterTime * (2.6 + hA * 4.5) + hA * 62.8 + dot(v, vec3(9.0, 7.0, 11.0)));
      float twB = 0.5 + 0.5 * sin(uGlitterTime * (3.4 + hB * 5.2) + hB * 47.1 + dot(v, vec3(13.0, 5.0, 8.0)));
      float flakeA = step(0.76, hA) * smoothstep(0.62, 0.99, twA);
      float flakeB = step(0.84, hB) * smoothstep(0.55, 0.98, twB);
      float sparkle = flakeA * 1.15 + flakeB * 0.85;

      vec3 glintColor = mix(vec3(1.0, 0.93, 0.74), vec3(1.0, 0.98, 0.92), hB);
      outgoingLight = outgoingLight * (0.48 + 0.62 * sheen + 0.28 * rim)
        + glintColor * (0.24 * sheen + 1.05 * sparkle);
      #include <opaque_fragment>
    `);
  };
  return material;
}

const flickerShader = `
  float lampPulse(float time, float phase) {
    if (time <= 0.0 || phase < 0.0) return 1.0;
    float wave = 0.5 + 0.5 * sin(time * 2.7 + phase);
    return mix(0.16, 1.0, smoothstep(0.12, 0.88, wave));
  }
`;

function makeLightHalos(positions, colors, phases, time) {
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geometry.setAttribute('twinklePhase', new T.Float32BufferAttribute(phases, 1));
  const material = new T.ShaderMaterial({
    vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    uniforms: {uTwinkleTime: time},
    vertexShader: `
      attribute float twinklePhase;
      uniform float uTwinkleTime;
      varying vec3 vTint;
      varying float vPulse;
      ${flickerShader}
      void main() {
        vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * viewPosition;
        gl_PointSize = clamp(62.0 / -viewPosition.z, 18.0, 112.0);
        vTint = color;
        vPulse = lampPulse(uTwinkleTime, twinklePhase);
      }
    `,
    fragmentShader: `
      varying vec3 vTint;
      varying float vPulse;
      void main() {
        float radius = length(gl_PointCoord - 0.5) * 2.0;
        float core = exp(-radius * radius * 5.2);
        float aura = pow(1.0 - smoothstep(0.0, 1.0, radius), 2.4);
        gl_FragColor = vec4(mix(vTint, vec3(1.0, 0.96, 0.86), core * 0.65), (core * 0.24 + aura * 0.22) * vPulse);
        #include <colorspace_fragment>
      }
    `,
  });
  const halos = new T.Points(geometry, material);
  halos.name = 'birthday-fairy-light-halos';
  return halos;
}

// Sculpted vintage café/festoon bulb geometry helpers (LatheGeometry, batched by material)
function createSocketGeometry() {
  const pts = [
    [0.001, 0.000],
    [0.0045, -0.002],
    [0.005, -0.012],
    [0.010, -0.015],
    [0.0135, -0.020],
    [0.0135, -0.032],
    [0.0152, -0.035],
    [0.0148, -0.040],
    [0.0128, -0.043],
    [0.001, -0.043],
  ].map(([r, y]) => new T.Vector2(r, y));
  return new T.LatheGeometry(pts, 14);
}

function createBrassCollarGeometry() {
  const pts = [
    [0.0112, -0.041],
    [0.0126, -0.044],
    [0.0114, -0.047],
    [0.0126, -0.050],
    [0.0114, -0.053],
    [0.0122, -0.055],
    [0.0106, -0.057],
  ].map(([r, y]) => new T.Vector2(r, y));
  return new T.LatheGeometry(pts, 14);
}

function createGlassBulbGeometry() {
  // Authentic vintage pear/G40 blown-glass bulb silhouette
  const pts = [
    [0.0105, -0.055],
    [0.0112, -0.062],
    [0.0155, -0.070],
    [0.0225, -0.080],
    [0.0268, -0.092],
    [0.0272, -0.104],
    [0.0242, -0.116],
    [0.0176, -0.125],
    [0.0085, -0.131],
    [0.0008, -0.133],
  ].map(([r, y]) => new T.Vector2(r, y));
  return new T.LatheGeometry(pts, 18);
}

function createFilamentGeometry() {
  // Glowing hairpin tungsten filament suspended inside the glass bulb
  const curve = new T.CatmullRomCurve3([
    new T.Vector3(-0.0042, -0.060, 0),
    new T.Vector3(-0.0068, -0.086, 0),
    new T.Vector3(-0.0048, -0.106, 0),
    new T.Vector3(0.0000, -0.111, 0),
    new T.Vector3(0.0048, -0.106, 0),
    new T.Vector3(0.0068, -0.086, 0),
    new T.Vector3(0.0042, -0.060, 0),
  ]);
  return new T.TubeGeometry(curve, 16, 0.0017, 6, false);
}
function hangingStar(point, drop, size, angle, material) {
  const shape = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5 + Math.PI / 2;
    const r = size * (i % 2 ? .44 : 1);
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const star = new T.Mesh(new T.ExtrudeGeometry(shape, {depth: .003, bevelEnabled: false}), material);
  star.position.y = -drop - size;
  star.rotation.y = angle;
  const pivot = new T.Group();
  pivot.position.copy(point);
  pivot.add(star);
  return pivot;
}

export function createBirthdayBunting(ceilingMesh, print, swatches) {
  ceilingMesh.updateWorldMatrix(true, false);
  const group = new T.Group();
  group.name = 'birthday-bunting';
  const cordMaterial = createPaperMaterial({color: 0xf6ead4, kind: 2, lightResponse: .35});
  const flagMaterial = createPaperMaterial({map: flagAtlas(print, swatches), kind: 2, lightResponse: .16});
  flagMaterial.vertexColors = true;
  const hub = ceilingAnchor(ceilingMesh, center);
  const start = hub.clone().addScaledVector(down, .018);
  const cords = [new T.SphereGeometry(.024, 10, 6).translate(...start.toArray())];
  const flags = [];
  const stars = [];
  const bulbs = [];
  const filaments = [];
  const sockets = [];
  const brassCollars = [];
  const sequins = [[], [], []];
  const haloPositions = [];
  const haloColors = [];
  const haloPhases = [];
  const bulbPalette = [0xffcf82, 0xffaca2, 0xfff0be, 0xc3e2a8, 0xaad2ef, 0xdec0eb];
  const socketTemplate = createSocketGeometry();
  const collarTemplate = createBrassCollarGeometry();
  const bulbTemplate = createGlassBulbGeometry();
  const filamentTemplate = createFilamentGeometry();
  const glitterTime = {value: 0};
  const starMaterials = [0xe4c27c, 0xd49d95, 0xb6c7cc].map(c => foilMaterial(c, glitterTime));
  const ribbonParts = [];
  for (const [to, color, sag, width] of [
    [[-1.99, -1.09], 0xffa8c2, .40, .11],
    [[-1.05, -2.24], 0x9eecc4, .29, .084],
    [[.19, -2.24], 0xffe87c, .45, .11],
    [[1.25, -2.22], 0xddb8ff, .31, .078],
    [[1.97, -1.44], 0xffbe98, .41, .10],
    [[1.95, .52], 0x9eecc4, .35, .105],
    [[.92, 2.11], 0xffe87c, .48, .115],
    [[-.39, 2.15], 0x9ed8ff, .35, .088],
    [[-1.30, 2.12], 0xffa8c2, .44, .108],
    [[-1.97, -.24], 0xfff0c4, .30, .072],
  ]) {
    const anchor = ceilingAnchor(ceilingMesh, to);
    const end = anchor.clone().addScaledVector(down, .008);
    ribbonParts.push(ribbonGeometry(new BuntingCurve(start, end, sag), width, color));
    cords.push(new T.SphereGeometry(.012, 6, 4).translate(...end.toArray()));
  }
  const ribbonMaterial = createPaperMaterial({kind: 2, lightResponse: .14});
  ribbonMaterial.vertexColors = true;
  group.add(batch('kraft-paper-ribbons', ribbonParts, ribbonMaterial));
  for (const [index, strand] of strands.entries()) {
    const anchor = ceilingAnchor(ceilingMesh, strand.to);
    const end = anchor.clone().addScaledVector(down, .009);
    const curve = new BuntingCurve(start, end, strand.sag);
    cords.push(new T.TubeGeometry(curve, 36, cordRadius, 6, false));
    cords.push(new T.SphereGeometry(.011, 6, 4).translate(anchor.x, anchor.y - .008, anchor.z));
    flags.push(...makeFlags(curve, strand, index));
    group.userData[strand.name] = {anchors: [hub.toArray(), anchor.toArray()], length: curve.getLength(), flags: strand.colors.length};
    for (const [sequinIndex, u] of [.29, .74].entries()) {
      const position = curve.getPointAt(u);
      const drop = .09 + .038 * ((index + sequinIndex) % 3);
      const size = .023 + .004 * sequinIndex;
      cords.push(new T.CylinderGeometry(.0015, .0015, drop, 5)
        .translate(position.x, position.y - drop / 2, position.z));
      const sequin = new T.RingGeometry(.003, size, 12);
      sequin.rotateY(index * .74 + sequinIndex * .55);
      sequin.rotateZ(index * .29);
      sequin.translate(position.x, position.y - drop, position.z);
      sequins[(index + sequinIndex) % sequins.length].push(sequin);
    }
    if (index >= 4) continue;
    const attachment = curve.getPointAt(.33 + (index % 2) * .24);
    const drop = .27 + (index % 3) * .095;
    const star = hangingStar(attachment, drop, .076 + index * .008, .33 + index * .72,
      starMaterials[index % starMaterials.length]);
    const thread = new T.Mesh(new T.CylinderGeometry(.002, .002, drop, 5), cordMaterial);
    thread.position.y = -drop / 2;
    star.add(thread);
    group.add(star);
    stars.push(star);
    for (let i = 0; i < 6; i++) {
      const position = curve.getPointAt(.17 + i * .135);
      sockets.push(socketTemplate.clone().translate(position.x, position.y, position.z));
      brassCollars.push(collarTemplate.clone().translate(position.x, position.y, position.z));

      const color = new T.Color(bulbPalette[(i + index * 2) % bulbPalette.length]);
      const phase = i === (index + 1) % 3 || i === 5 && index % 2 === 0
        ? index * 1.13 + i * .71 : -1;

      const bulb = bulbTemplate.clone().translate(position.x, position.y, position.z);
      const bCount = bulb.attributes.position.count;
      const bColors = new Float32Array(bCount * 3);
      for (let j = 0; j < bCount; j++) color.toArray(bColors, j * 3);
      bulb.setAttribute('color', new T.BufferAttribute(bColors, 3));
      bulb.setAttribute('twinklePhase', new T.BufferAttribute(new Float32Array(bCount).fill(phase), 1));
      bulbs.push(bulb);

      const filament = filamentTemplate.clone().rotateY(index * .9 + i * 1.1).translate(position.x, position.y, position.z);
      const fCount = filament.attributes.position.count;
      const fColors = new Float32Array(fCount * 3);
      const coreTint = color.clone().lerp(new T.Color(0xfff8e4), .68);
      for (let j = 0; j < fCount; j++) coreTint.toArray(fColors, j * 3);
      filament.setAttribute('color', new T.BufferAttribute(fColors, 3));
      filament.setAttribute('twinklePhase', new T.BufferAttribute(new Float32Array(fCount).fill(phase), 1));
      filaments.push(filament);

      haloPositions.push(position.x, position.y - .095, position.z);
      haloColors.push(color.r, color.g, color.b);
      haloPhases.push(phase);
    }
  }
  socketTemplate.dispose();
  collarTemplate.dispose();
  bulbTemplate.dispose();
  filamentTemplate.dispose();
  group.add(batch('cotton-cords-and-knots', cords, cordMaterial),
    batch('thick-kraft-paper-flags', flags, flagMaterial));

  const twinkleTime = {value: 0};
  const lightsOnUniform = {value: 1};

  // Inner glowing tungsten filaments
  const filamentMaterial = new T.MeshBasicMaterial({vertexColors: true});
  filamentMaterial.onBeforeCompile = shader => {
    shader.uniforms.uTwinkleTime = twinkleTime;
    shader.uniforms.uLightsOn = lightsOnUniform;
    shader.vertexShader = `
      attribute float twinklePhase;
      uniform float uTwinkleTime;
      uniform float uLightsOn;
      ${flickerShader}
    ` + shader.vertexShader.replace('#include <color_vertex>', `
      #include <color_vertex>
      float pulse = lampPulse(uTwinkleTime, twinklePhase);
      vColor.rgb = mix(vec3(0.24, 0.20, 0.18), vColor.rgb * (0.95 + 0.45 * pulse), uLightsOn);
    `);
  };

  // Translucent blown-glass bulbs with Fresnel rim & warm internal glow
  const bulbMaterial = new T.MeshBasicMaterial({
    vertexColors: true, transparent: true, opacity: .82, depthWrite: false,
  });
  bulbMaterial.onBeforeCompile = shader => {
    shader.uniforms.uTwinkleTime = twinkleTime;
    shader.uniforms.uLightsOn = lightsOnUniform;
    shader.vertexShader = `
      attribute float twinklePhase;
      uniform float uTwinkleTime;
      varying vec3 vBulbNormal;
      varying vec3 vBulbViewDir;
      varying float vBulbPulse;
      ${flickerShader}
    ` + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      vec4 mvPos = modelViewMatrix * vec4(transformed, 1.0);
      vBulbNormal = normalize(normalMatrix * normal);
      vBulbViewDir = normalize(-mvPos.xyz);
      vBulbPulse = lampPulse(uTwinkleTime, twinklePhase);
    `);
    shader.fragmentShader = `
      uniform float uLightsOn;
      varying vec3 vBulbNormal;
      varying vec3 vBulbViewDir;
      varying float vBulbPulse;
    ` + shader.fragmentShader.replace('#include <opaque_fragment>', `
      vec3 n = normalize(vBulbNormal);
      vec3 v = normalize(vBulbViewDir);
      float ndotv = clamp(abs(dot(n, v)), 0.0, 1.0);
      float fresnel = pow(1.0 - ndotv, 2.2);
      float spec = pow(max(0.0, dot(n, normalize(vec3(-0.42, 0.56, 0.71)))), 28.0);
      vec3 litGlass = outgoingLight * (0.48 + 0.52 * vBulbPulse)
        + mix(outgoingLight, vec3(1.0, 0.96, 0.86), 0.55) * (0.35 * vBulbPulse * (1.0 - fresnel))
        + vec3(1.0, 0.97, 0.92) * (0.32 * fresnel + 0.65 * spec);
      vec3 offGlass = outgoingLight * (0.28 + 0.20 * fresnel) + vec3(0.55, 0.52, 0.48) * (0.18 * fresnel + 0.35 * spec);
      outgoingLight = mix(offGlass, litGlass, uLightsOn);
      diffuseColor.a = mix(0.46 + 0.34 * fresnel, 0.54 + 0.38 * fresnel + 0.25 * spec, uLightsOn);
      #include <opaque_fragment>
    `);
  };

  const filamentMesh = batch('birthday-fairy-light-filaments', filaments, filamentMaterial);
  const lightString = batch('birthday-fairy-lights', bulbs, bulbMaterial);
  lightString.renderOrder = 2;
  const halos = makeLightHalos(haloPositions, haloColors, haloPhases, twinkleTime);
  halos.renderOrder = 3;
  const socketMaterial = new T.MeshBasicMaterial({color: 0x4b3f36});
  const brassCollarMaterial = new T.MeshBasicMaterial({color: 0xb0935d});
  group.add(
    filamentMesh,
    lightString,
    halos,
    batch('birthday-fairy-light-sockets', sockets, socketMaterial),
    batch('birthday-fairy-light-collars', brassCollars, brassCollarMaterial),
  );
  for (const [index, parts] of sequins.entries()) {
    group.add(batch('birthday-foil-sequins', parts, starMaterials[index]));
  }
  let lightsOn = true;
  group.userData.setLights = enabled => {
    lightsOn = enabled;
    lightsOnUniform.value = enabled ? 1 : 0;
    halos.visible = enabled;
    twinkleTime.value = 0;
  };
  group.userData.setLights(true);
  group.userData.update = time => {
    glitterTime.value = time * .001;
    if (lightsOn) twinkleTime.value = time * .001;
    for (const [index, star] of stars.entries()) {
      star.rotation.z = Math.sin(time * .0009 + index * 1.7) * .032;
      star.rotation.x = Math.sin(time * .0007 + index * .9) * .024;
    }
  };
  return group;
}
