import * as T from 'three';

const packages = [
  // Core front-mid boxes
  {position: [-.255, 0, -.025], size: [.30, .24, .245], yaw: -.12, tile: 0, paper: 0xd9a7a9, ribbon: 0xe5d8ca, bow: 'loops'},
  {position: [.055, 0, -.055], size: [.32, .205, .25], yaw: .10, tile: 1, paper: 0xa9b7a1, ribbon: 0xd4a0a3, bow: 'flower'},
  {position: [.318, 0, .035], size: [.195, .276, .19], yaw: -.22, tile: 2, paper: 0xeee0c9, ribbon: 0x809db2, bow: 'cord'},
  {position: [-.255, .24, -.027], size: [.211, .126, .175], yaw: .19, tile: 3, paper: 0xc8acc4, ribbon: 0xded1a6, bow: 'loops'},
  // Abundant additional gifts for a lively birthday corner
  {position: [-.565, 0, -.065], size: [.31, .26, .25], yaw: .14, tile: 2, paper: 0xf4dfa6, ribbon: 0xe8a4b2, bow: 'flower'},
  {position: [-.555, .26, -.055], size: [.185, .135, .17], yaw: -.24, tile: 0, paper: 0xd5bde6, ribbon: 0xb7dec8, bow: 'loops'},
  {position: [-.065, 0, .205], size: [.165, .115, .145], yaw: .28, tile: 1, paper: 0xb8dfc9, ribbon: 0xf5c09e, bow: 'loops'},
  {position: [.245, 0, .235], size: [.14, .095, .135], yaw: -.35, tile: 3, paper: 0xf5b8c6, ribbon: 0xf8e49e, bow: 'cord'},
];

function paperMaterial(color, map = null, sheen = 0) {
  const material = new T.MeshBasicMaterial({color, map, side: T.DoubleSide});
  material.onBeforeCompile = shader => {
    shader.uniforms.uGiftSheen = {value: sheen};
    shader.vertexShader = 'varying vec3 vGiftNormal;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', `
        #include <begin_vertex>
        vGiftNormal = mat3(modelMatrix) * normal;
      `);
    shader.fragmentShader = 'varying vec3 vGiftNormal;\nuniform float uGiftSheen;\n' +
      shader.fragmentShader.replace('#include <opaque_fragment>', `
        vec3 n = normalize(vGiftNormal) * (gl_FrontFacing ? 1.0 : -1.0);
        float light = max(0.0, dot(n, normalize(vec3(0.65, 1.0, 0.38))));
        outgoingLight *= 0.43 + 0.31 * light;
        outgoingLight += vec3(0.86, 0.75, 0.63) * uGiftSheen * pow(light, 6.0);
        #include <opaque_fragment>
      `);
  };
  return material;
}

function softenedBox(width, height, depth) {
  const geometry = new T.BoxGeometry(width, height, depth, 8, 8, 8);
  const positions = geometry.attributes.position;
  const radius = .009;
  const core = [width / 2 - radius, height / 2 - radius, depth / 2 - radius];
  const point = new T.Vector3();
  const base = new T.Vector3();
  for (let i = 0; i < positions.count; i++) {
    point.fromBufferAttribute(positions, i);
    base.set(
      T.MathUtils.clamp(point.x, -core[0], core[0]),
      T.MathUtils.clamp(point.y, -core[1], core[1]),
      T.MathUtils.clamp(point.z, -core[2], core[2]),
    );
    point.sub(base).setLength(radius).add(base);
    positions.setXYZ(i, point.x, point.y, point.z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function strip(points, width, material) {
  const curve = new T.CatmullRomCurve3(points.map(point => new T.Vector3(...point)));
  const geometry = new T.PlaneGeometry(1, 1, 18, 3);
  const positions = geometry.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const t = positions.getX(i) + .5;
    const cross = positions.getY(i) * 2;
    const point = curve.getPoint(t);
    const taper = .38 + .62 * Math.sin(Math.PI * t) ** .6;
    point.z += cross * width * taper / 2;
    point.y += .003 * (1 - cross * cross) * Math.sin(Math.PI * t);
    positions.setXYZ(i, point.x, point.y, point.z);
  }
  geometry.computeVertexNormals();
  return new T.Mesh(geometry, material);
}

function addBow(box, style, height, ribbon) {
  const bow = new T.Group();
  bow.position.y = height + .004;
  box.add(bow);
  const count = style === 'flower' ? 9 : 2;
  for (let i = 0; i < count; i++) {
    const flower = style === 'flower';
    const size = flower ? .050 + .01 * (i % 2) : .077;
    const points = [[0, 0, 0], [size * .48, .031, 0], [size, .022, .008], [size * .63, .008, -.004], [0, 0, 0]];
    const loop = style === 'cord'
      ? new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p))), 18, .0025, 5), ribbon)
      : strip(points, flower ? .033 : .037, ribbon);
    loop.rotation.y = flower ? i * Math.PI * 2 / count : i * Math.PI + .10;
    bow.add(loop);
  }
  if (style !== 'flower') {
    for (const sign of [-1, 1]) {
      const tail = strip([[0, .007, 0], [.033, .010, .012 * sign], [.064, .005, .019 * sign], [.085, -.002, .028 * sign]],
        style === 'cord' ? .005 : .021, ribbon);
      tail.rotation.y = sign * .98 + (sign < 0 ? Math.PI : 0);
      bow.add(tail);
    }
  }
  const knot = new T.Mesh(new T.SphereGeometry(style === 'cord' ? .008 : .017, 12, 8), ribbon);
  knot.position.y = .010;
  knot.scale.set(1, .68, .78);
  bow.add(knot);
}

export function createGiftStack(atlas) {
  const stack = new T.Group();
  stack.name = 'stacked-birthday-gifts';
  for (const {position, size, yaw, paper, ribbon, tile, bow} of packages) {
    const [width, height, depth] = size;
    const gift = new T.Group();
    gift.position.fromArray(position);
    gift.rotation.y = yaw;
    let map = null;
    if (atlas) {
      map = atlas.clone();
      map.repeat.set(.48, .48);
      map.offset.set((tile % 2) * .5 + .01, tile < 2 ? .51 : .01);
      map.needsUpdate = true;
    }
    const body = new T.Mesh(softenedBox(...size), paperMaterial(map ? 0xffffff : paper, map));
    body.position.y = height / 2;
    gift.add(body);
    const ribbonMaterial = paperMaterial(ribbon, null, .13);
    const bandWidth = bow === 'cord' ? .006 : .028;
    const strips = [
      [bandWidth, height + .002, depth + .004],
      [width + .004, height + .004, bandWidth],
    ];
    for (const [w, h, d] of strips) {
      const band = new T.Mesh(new T.BoxGeometry(w, h, d), ribbonMaterial);
      band.position.y = height / 2 + .001;
      // Draw only the thin exterior planes; the box hides the rest of the ribbon.
      gift.add(band);
    }
    addBow(gift, bow, height, ribbonMaterial);
    stack.add(gift);
  }

  // Cute Korean round pastel hatbox stacked on top of the sage green box
  const hatbox = new T.Group();
  hatbox.position.set(.055, .205, -.055);
  hatbox.rotation.y = -.18;
  const hatBodyMat = paperMaterial(0xbcdaf0, null, .06);
  const hatLidMat = paperMaterial(0xfaf0dc, null, .08);
  const hatRibbonMat = paperMaterial(0xf2a8bc, null, .16);
  const cylBody = new T.Mesh(new T.CylinderGeometry(.102, .102, .135, 22), hatBodyMat);
  cylBody.position.y = .0675;
  const cylLid = new T.Mesh(new T.CylinderGeometry(.108, .108, .032, 22), hatLidMat);
  cylLid.position.y = .130;
  const cylBand = new T.Mesh(new T.CylinderGeometry(.104, .104, .020, 22), hatRibbonMat);
  cylBand.position.y = .068;
  hatbox.add(cylBody, cylLid, cylBand);
  addBow(hatbox, 'loops', .146, hatRibbonMat);
  stack.add(hatbox);

  // Cute pastel strawberry-pink standing paper gift bag with tissue paper & ribbon handles
  const bag = new T.Group();
  bag.position.set(.545, 0, -.045);
  bag.rotation.y = -.36;
  const bagMat = paperMaterial(0xf3b8c6, null, .06);
  const bagInnerMat = paperMaterial(0xdfa0b0, null, 0);
  const tissueMat = paperMaterial(0xfff6e6, null, .04);
  const handleMat = paperMaterial(0xf7e3a4, null, .14);
  const bagBody = new T.Mesh(softenedBox(.20, .25, .12), bagMat);
  bagBody.position.y = .125;
  bag.add(bagBody);
  const bagRim = new T.Mesh(new T.BoxGeometry(.188, .012, .108), bagInnerMat);
  bagRim.position.y = .248;
  bag.add(bagRim);
  // Fluffy pleated tissue paper puffs peeking out of the gift bag
  for (const [tx, tz, ry, s] of [[-.045, .01, .3, 1.0], [0, -.01, -.2, 1.15], [.048, .008, .6, .95]]) {
    const puff = new T.Mesh(new T.ConeGeometry(.046 * s, .095 * s, 7), tissueMat);
    puff.position.set(tx, .272, tz);
    puff.rotation.set(Math.PI + .15, ry, tx * 2.2);
    bag.add(puff);
  }
  // Curved ribbon carry handles on front and back
  for (const side of [-1, 1]) {
    const hCurve = new T.CatmullRomCurve3([
      new T.Vector3(-.044, .238, side * .058),
      new T.Vector3(-.034, .312, side * .064),
      new T.Vector3(.034, .312, side * .064),
      new T.Vector3(.044, .238, side * .058),
    ]);
    bag.add(new T.Mesh(new T.TubeGeometry(hCurve, 14, .0045, 6, false), handleMat));
  }
  stack.add(bag);

  // Playful pastel birthday party cone hat sitting on the front-left lavender box!
  const hat = new T.Group();
  hat.position.set(-.555, .395, -.055);
  hat.rotation.set(.08, .4, -.12);
  const hatCone = new T.Mesh(new T.ConeGeometry(.064, .165, 18), paperMaterial(0xf9e29c, null, .08));
  hatCone.position.y = .0825;
  hat.add(hatCone);
  // Decorative pastel polka dots / stripes band on the party hat
  const hatBand = new T.Mesh(new T.TorusGeometry(.063, .009, 8, 20), paperMaterial(0xf4b2c4, null, .06));
  hatBand.rotation.x = Math.PI / 2;
  hatBand.position.y = .009;
  const hatPom = new T.Mesh(new T.SphereGeometry(.021, 12, 10), paperMaterial(0xfff7ea, null, .05));
  hatPom.position.y = .170;
  hat.add(hatBand, hatPom);
  stack.add(hat);

  const anchor = new T.Vector3(...packages[3].position);
  anchor.y += packages[3].size[1] + .014;
  const anchor2 = new T.Vector3(.318, .276 + .014, .035);
  return {stack, anchor, anchor2};
}
