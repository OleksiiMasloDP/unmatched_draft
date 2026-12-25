import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const TAU = Math.PI * 2;
const R = 0.86;

const rand = (seed) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const gold = (roughness = 0.22, color = 0xf2c35b) =>
  new THREE.MeshStandardMaterial({ color, metalness: 1, roughness });

const torus = (radius, tube, material, z = 0) => {
  const mesh = new THREE.Mesh(
    new THREE.TorusGeometry(radius, tube, 24, 160),
    material,
  );
  mesh.position.z = z;
  return mesh;
};

const ringOf = (geometry, material, count, place) => {
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  const o = new THREE.Object3D();
  for (let i = 0; i < count; i += 1) {
    o.position.set(0, 0, 0);
    o.rotation.set(0, 0, 0);
    o.scale.set(1, 1, 1);
    place(o, i);
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
  }
  return mesh;
};

const polar = (o, angle, radius, z = 0) => {
  o.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, z);
};

class Twist extends THREE.Curve {
  constructor(radius, amp, turns, phase, wobble = 0, seed = 1) {
    super();
    this.radius = radius;
    this.amp = amp;
    this.turns = turns;
    this.phase = phase;
    this.wobble = wobble;
    this.seed = seed;
  }
  getPoint(t, target = new THREE.Vector3()) {
    const angle = t * TAU;
    const psi = angle * this.turns + this.phase;
    const w = this.wobble
      ? Math.sin(angle * 7 + this.seed) *
        Math.sin(angle * 3 + this.seed * 2) *
        this.wobble
      : 0;
    const radial = this.radius + Math.cos(psi) * this.amp + w;
    return target.set(
      Math.cos(angle) * radial,
      Math.sin(angle) * radial,
      Math.sin(psi) * this.amp,
    );
  }
}

const noiseTexture = (width, height, paint) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  const data = ctx.createImageData(width, height);
  const lattice = new Float32Array(64 * 64);
  const random = rand(7);
  for (let i = 0; i < lattice.length; i += 1) lattice[i] = random();
  const at = (x, y) =>
    lattice[(((y % 64) + 64) % 64) * 64 + (((x % 64) + 64) % 64)];
  const smooth = (x, y) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const fx = x - xi;
    const fy = y - yi;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * ux;
    const b = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * ux;
    return a + (b - a) * uy;
  };
  const fbm = (x, y) => {
    let v = 0;
    let amp = 0.5;
    for (let k = 0; k < 5; k += 1) {
      v += amp * smooth(x, y);
      x = x * 2 + 5.3;
      y = y * 2 + 1.7;
      amp *= 0.5;
    }
    return v;
  };
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const [r, g, b] = paint(x / width, y / height, fbm);
      const i = (y * width + x) * 4;
      data.data[i] = r;
      data.data[i + 1] = g;
      data.data[i + 2] = b;
      data.data[i + 3] = 255;
    }
  }
  ctx.putImageData(data, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  return texture;
};

const chain = (scene) => {
  const steel = new THREE.MeshStandardMaterial({
    color: 0xaab4bf,
    metalness: 1,
    roughness: 0.32,
  });
  const link = new THREE.TorusGeometry(0.058, 0.019, 14, 40);
  const count = 40;
  scene.add(
    ringOf(link, steel, count, (o, i) => {
      const angle = (i / count) * TAU;
      polar(o, angle, R);
      o.rotation.set(0, 0, angle + Math.PI / 2);
      o.rotateX(i % 2 ? Math.PI / 2 : 0.25);
      o.scale.set(1.55, 1, 1);
    }),
  );
};

const thorns = (scene) => {
  const wood = new THREE.MeshStandardMaterial({
    color: 0x4a2d18,
    metalness: 0,
    roughness: 0.8,
  });
  const curves = [0, 1, 2].map(
    (k) => new Twist(R, 0.035, 4 + k, k * 2.1, 0.025, k + 1),
  );
  curves.forEach((curve) =>
    scene.add(
      new THREE.Mesh(new THREE.TubeGeometry(curve, 600, 0.022, 10, true), wood),
    ),
  );
  const thorn = new THREE.ConeGeometry(0.011, 0.075, 6);
  thorn.translate(0, 0.0375, 0);
  const random = rand(11);
  const point = new THREE.Vector3();
  scene.add(
    ringOf(
      thorn,
      new THREE.MeshStandardMaterial({ color: 0x2c1a0e, roughness: 0.6 }),
      90,
      (o) => {
        const curve = curves[Math.floor(random() * 3)];
        const t = random();
        curve.getPoint(t, point);
        o.position.copy(point);
        const angle = t * TAU;
        o.rotation.z = angle - Math.PI / 2 + (random() - 0.5) * 2.6;
        o.rotateX((random() - 0.5) * 1.2);
        o.scale.setScalar(0.7 + random() * 0.6);
      },
    ),
  );
  const petal = new THREE.SphereGeometry(1, 16, 12);
  const red = new THREE.MeshPhysicalMaterial({
    color: 0x9b0d1c,
    roughness: 0.45,
    sheen: 1,
    sheenColor: 0xff4d6a,
  });
  [Math.PI * 0.75, Math.PI * 1.5, Math.PI * 0.1].forEach((angle, j) => {
    const rose = new THREE.Group();
    for (let k = 0; k < 9; k += 1) {
      const p = new THREE.Mesh(petal, red);
      const a = (k / 9) * TAU * 2;
      const rr = 0.012 + k * 0.004;
      p.position.set(Math.cos(a) * rr, Math.sin(a) * rr, 0.02 - k * 0.003);
      p.scale.set(0.035, 0.022 + k * 0.002, 0.012);
      p.rotation.z = a + Math.PI / 2;
      rose.add(p);
    }
    polar(rose, angle, R, 0.05);
    rose.scale.setScalar(j === 1 ? 1.3 : 1);
    scene.add(rose);
  });
};

const marble = (scene) => {
  const map = noiseTexture(2048, 192, (u, v, fbm) => {
    const n = fbm(u * 18, v * 2.5);
    const m = fbm(u * 50 + 3, v * 6 + 1);
    const veinA = Math.pow(1 - Math.abs(Math.sin(u * 34 + v * 3 + n * 10)), 5);
    const veinB = Math.pow(
      1 - Math.abs(Math.sin(u * 71 - v * 5 + m * 7 + 2)),
      12,
    );
    const goldVein = Math.pow(1 - Math.abs(Math.sin(u * 11 + n * 7 + 1.3)), 60);
    const cloud = fbm(u * 8, v * 1.5);
    const base = 242 - cloud * 26;
    const dark = Math.min(1, veinA * 0.85 + veinB * 0.6);
    return [
      base - dark * 175 + goldVein * 8,
      base - 3 - dark * 172 - goldVein * 40,
      base - 6 - dark * 165 - goldVein * 140,
    ];
  });
  map.repeat.set(1, 1);
  const stone = new THREE.MeshPhysicalMaterial({
    map,
    roughness: 0.12,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
  });
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(R, 0.095, 48, 240),
    stone,
  );
  ring.scale.z = 0.8;
  scene.add(ring);
  const metal = gold(0.16);
  scene.add(torus(R - 0.098, 0.018, metal, 0.015));
  scene.add(torus(R + 0.098, 0.018, metal, 0.015));
  const bead = new THREE.SphereGeometry(1, 12, 10);
  scene.add(
    ringOf(bead, metal, 64, (o, i) => {
      polar(o, (i / 64) * TAU, R + 0.098, 0.035);
      o.scale.setScalar(0.011);
    }),
  );
};

const gearGeometry = (teeth, pitch, module, windows) => {
  const root = pitch - module * 1.15;
  const tip = pitch + module;
  const step = TAU / teeth;
  const shape = new THREE.Shape();
  for (let i = 0; i < teeth; i += 1) {
    const a = i * step;
    const pts = [
      [root, a],
      [root, a + step * 0.08],
      [tip, a + step * 0.2],
      [tip, a + step * 0.38],
      [root, a + step * 0.5],
    ];
    pts.forEach(([r, angle], k) => {
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
      if (i === 0 && k === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    });
    shape.absarc(0, 0, root, a + step * 0.5, a + step, false);
  }
  const hole = new THREE.Path();
  hole.absarc(0, 0, pitch * 0.14, 0, TAU, true);
  shape.holes.push(hole);
  if (windows) {
    const inner = pitch * 0.3;
    const outer = root - module * 1.4;
    const span = TAU / windows;
    for (let w = 0; w < windows; w += 1) {
      const a0 = w * span + span * 0.16;
      const a1 = (w + 1) * span - span * 0.16;
      const path = new THREE.Path();
      path.absarc(0, 0, outer, a0, a1, false);
      path.absarc(0, 0, inner, a1, a0, true);
      path.closePath();
      shape.holes.push(path);
    }
  }
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.004,
    bevelSegments: 2,
    curveSegments: 10,
  });
  geometry.translate(0, 0, -0.011);
  return geometry;
};

const gears = (scene) => {
  const count = 26;
  const module = 0.016;
  const big = { teeth: 16, pitch: (16 * module) / 2 };
  const small = { teeth: 9, pitch: (9 * module) / 2 };
  const radius = (count * (big.pitch + small.pitch)) / TAU;
  const brass = new THREE.MeshStandardMaterial({
    color: 0xd1a34e,
    metalness: 1,
    roughness: 0.32,
  });
  const copper = new THREE.MeshStandardMaterial({
    color: 0xc9724a,
    metalness: 1,
    roughness: 0.3,
  });
  const steel = new THREE.MeshStandardMaterial({
    color: 0x8d949c,
    metalness: 1,
    roughness: 0.25,
  });
  const bigGeo = gearGeometry(big.teeth, big.pitch, module, 5);
  const smallGeo = gearGeometry(small.teeth, small.pitch, module, 0);
  const bolt = new THREE.CylinderGeometry(1, 1, 1, 6);
  scene.add(
    torus(
      radius,
      0.05,
      new THREE.MeshStandardMaterial({
        color: 0x2a2420,
        metalness: 0.8,
        roughness: 0.55,
      }),
      -0.04,
    ),
  );
  const parts = [];
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * TAU;
    const isBig = i % 2 === 0;
    const gear = new THREE.Mesh(
      isBig ? bigGeo : smallGeo,
      isBig ? brass : copper,
    );
    polar(gear, angle, radius, isBig ? 0 : 0.004);
    const toward = angle + Math.PI / 2 + Math.PI / count;
    const phase = isBig
      ? toward - (0.29 * TAU) / big.teeth
      : toward + Math.PI - (0.79 * TAU) / small.teeth;
    scene.add(gear);
    const cap = new THREE.Mesh(bolt, steel);
    polar(cap, angle, radius, 0.02);
    cap.rotation.x = Math.PI / 2;
    cap.scale.set(isBig ? 0.022 : 0.014, 0.02, isBig ? 0.022 : 0.014);
    scene.add(cap);
    parts.push({ gear, phase, speed: isBig ? 1 : -big.teeth / small.teeth });
  }
  return (t) => {
    const spin = t * 0.35;
    for (const part of parts)
      part.gear.rotation.z = part.phase + spin * part.speed;
  };
};

const wheel = (scene) => {
  const map = noiseTexture(1024, 128, (u, v, fbm) => {
    const n = fbm(u * 10, v * 3);
    const plank = Math.floor(u * 8);
    const seam = Math.abs(((u * 8) % 1) - 0.5) > 0.494 ? 0.35 : 1;
    const grain = Math.pow(
      (Math.sin((v * 9 + n * 4 + plank * 1.7) * TAU) + 1) / 2,
      2,
    );
    const fine = fbm(u * 260, v * 40);
    const k = (grain * 0.6 + fine * 0.4) * seam;
    const tone = (plank % 2) * 10;
    return [70 + k * 110 + tone, 36 + k * 70 + tone * 0.6, 16 + k * 36];
  });
  const timber = new THREE.MeshStandardMaterial({ map, roughness: 0.55 });
  const rimR = 0.77;
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(rimR, 0.06, 32, 200),
    timber,
  );
  rim.scale.z = 0.75;
  scene.add(rim);
  const brass = gold(0.28, 0xd4a650);
  scene.add(torus(rimR, 0.012, brass, 0.046));
  scene.add(torus(rimR - 0.062, 0.01, brass, 0));
  scene.add(torus(rimR + 0.062, 0.01, brass, 0));
  const profile = [
    [0.0, 0.0],
    [0.024, 0.0],
    [0.024, 0.012],
    [0.03, 0.018],
    [0.03, 0.026],
    [0.019, 0.034],
    [0.017, 0.05],
    [0.026, 0.066],
    [0.03, 0.08],
    [0.026, 0.094],
    [0.018, 0.104],
    [0.022, 0.112],
    [0.022, 0.12],
    [0.012, 0.128],
    [0.0, 0.13],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const handle = new THREE.LatheGeometry(profile, 28);
  handle.scale(1.15, 1.35, 1.15);
  const collar = new THREE.CylinderGeometry(0.028, 0.028, 0.014, 24);
  const handleMat = new THREE.MeshStandardMaterial({ map, roughness: 0.45 });
  for (let i = 0; i < 8; i += 1) {
    const angle = Math.PI / 2 + (i / 8) * TAU;
    const h = new THREE.Mesh(handle, handleMat);
    polar(h, angle, rimR + 0.05, 0);
    h.rotation.z = angle - Math.PI / 2;
    scene.add(h);
    const c = new THREE.Mesh(collar, brass);
    polar(c, angle, rimR + 0.066, 0);
    c.rotation.z = angle - Math.PI / 2;
    scene.add(c);
  }
  const rivet = new THREE.SphereGeometry(1, 12, 8, 0, TAU, 0, Math.PI / 2);
  scene.add(
    ringOf(rivet, brass, 16, (o, i) => {
      polar(o, (i / 16) * TAU + Math.PI / 16, rimR, 0.04);
      o.rotation.x = Math.PI / 2;
      o.scale.setScalar(0.012);
    }),
  );
};

const barbed = (scene) => {
  const steel = new THREE.MeshStandardMaterial({
    color: 0xa7b0b8,
    metalness: 1,
    roughness: 0.38,
  });
  const rust = new THREE.MeshStandardMaterial({
    color: 0x8a5a3a,
    metalness: 0.6,
    roughness: 0.7,
  });
  const strands = [0, Math.PI].map((phase) => new Twist(R, 0.016, 60, phase));
  strands.forEach((curve) =>
    scene.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(curve, 2400, 0.012, 10, true),
        steel,
      ),
    ),
  );
  const coil = new THREE.TorusGeometry(0.026, 0.009, 10, 28);
  const spike = new THREE.ConeGeometry(0.008, 0.1, 8);
  spike.translate(0, 0.05, 0);
  const barbs = 22;
  const random = rand(4);
  for (let i = 0; i < barbs; i += 1) {
    const angle = (i / barbs) * TAU + 0.07;
    const group = new THREE.Group();
    polar(group, angle, R);
    group.rotation.z = angle;
    const c1 = new THREE.Mesh(coil, i % 5 === 2 ? rust : steel);
    c1.rotation.y = Math.PI / 2;
    c1.position.y = -0.008;
    const c2 = c1.clone();
    c2.position.y = 0.008;
    group.add(c1, c2);
    [0.75, -0.75, Math.PI + 0.75, Math.PI - 0.75].forEach((off, k) => {
      const sp = new THREE.Mesh(spike, steel);
      sp.rotation.z = off - Math.PI / 2 + (random() - 0.5) * 0.3;
      sp.rotateX((k % 2 ? 1 : -1) * (0.25 + random() * 0.2));
      group.add(sp);
    });
    scene.add(group);
  }
};

const ivy = (scene) => {
  const vineMat = new THREE.MeshStandardMaterial({
    color: 0x4a3420,
    roughness: 0.85,
  });
  const curves = [
    new Twist(R, 0.03, 5, 0.4, 0.02, 3),
    new Twist(R, 0.035, 3, 2.2, 0.02, 9),
  ];
  curves.forEach((curve) =>
    scene.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(curve, 600, 0.011, 8, true),
        vineMat,
      ),
    ),
  );
  const leaf = new THREE.Shape();
  const L = 0.07;
  for (let k = 0; k <= 80; k += 1) {
    const phi = -Math.PI + (k / 80) * TAU;
    const r =
      L *
      (0.42 + 0.58 * Math.pow(Math.abs(Math.cos(2.5 * phi)), 2.5)) *
      (0.8 + 0.2 * Math.cos(phi));
    const x = Math.sin(phi) * r;
    const y = Math.cos(phi) * r + L * 0.42;
    if (k === 0) leaf.moveTo(x, y);
    else leaf.lineTo(x, y);
  }
  const leafGeo = new THREE.ExtrudeGeometry(leaf, {
    depth: 0.003,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.004,
    bevelSegments: 3,
  });
  const leafMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.6,
    clearcoat: 0.2,
    clearcoatRoughness: 0.4,
    envMapIntensity: 0.6,
  });
  const random = rand(21);
  const point = new THREE.Vector3();
  const count = 130;
  const leaves = ringOf(leafGeo, leafMat, count, (o) => {
    const curve = curves[random() < 0.6 ? 0 : 1];
    const t = random();
    curve.getPoint(t, point);
    o.position.copy(point);
    o.position.z += 0.01 + random() * 0.03;
    const angle = t * TAU;
    o.rotation.z = angle - Math.PI / 2 + (random() - 0.5) * 2.4;
    o.rotateX((random() - 0.5) * 0.9);
    o.rotateY((random() - 0.5) * 0.9);
    o.scale.setScalar(0.65 + random() * 0.7);
  });
  const color = new THREE.Color();
  for (let i = 0; i < count; i += 1) {
    color.setHSL(
      0.28 + random() * 0.07,
      0.55 + random() * 0.3,
      0.03 + random() * 0.06,
    );
    leaves.setColorAt(i, color);
  }
  scene.add(leaves);
  const petal = new THREE.SphereGeometry(1, 12, 8);
  const white = new THREE.MeshPhysicalMaterial({
    color: 0xfff6fa,
    roughness: 0.5,
    sheen: 1,
    sheenColor: 0xffd6e8,
  });
  const yellow = new THREE.MeshStandardMaterial({
    color: 0xf6c343,
    roughness: 0.6,
  });
  for (let f = 0; f < 9; f += 1) {
    const angle = (f / 9) * TAU + random() * 0.3;
    const flower = new THREE.Group();
    for (let k = 0; k < 5; k += 1) {
      const p = new THREE.Mesh(petal, white);
      const a = (k / 5) * TAU;
      p.position.set(Math.cos(a) * 0.014, Math.sin(a) * 0.014, 0);
      p.scale.set(0.014, 0.009, 0.004);
      p.rotation.z = a;
      flower.add(p);
    }
    const center = new THREE.Mesh(petal, yellow);
    center.scale.setScalar(0.007);
    center.position.z = 0.004;
    flower.add(center);
    polar(flower, angle, R + (random() - 0.5) * 0.06, 0.05);
    flower.scale.setScalar(0.8 + random() * 0.6);
    scene.add(flower);
  }
};

const geode = (scene) => {
  const rockGeo = new THREE.TorusGeometry(R, 0.085, 48, 280);
  const pos = rockGeo.attributes.position;
  const v = new THREE.Vector3();
  const c = new THREE.Vector3();
  const d = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 1) {
    v.fromBufferAttribute(pos, i);
    const a = Math.atan2(v.y, v.x);
    c.set(Math.cos(a) * R, Math.sin(a) * R, 0);
    d.copy(v).sub(c);
    const b = Math.atan2(d.z, d.x * Math.cos(a) + d.y * Math.sin(a));
    const bump =
      Math.sin(a * 23 + Math.sin(b * 3) * 2) * 0.5 +
      Math.sin(a * 57 + b * 4) * 0.3 +
      Math.sin(a * 131 - b * 7) * 0.2;
    d.multiplyScalar(1 + bump * 0.12);
    v.copy(c).add(d);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  rockGeo.computeVertexNormals();
  const rock = new THREE.Mesh(
    rockGeo,
    new THREE.MeshStandardMaterial({
      color: 0x4a423c,
      roughness: 0.92,
      flatShading: true,
    }),
  );
  rock.scale.z = 0.5;
  scene.add(rock);
  const crystalParts = [
    new THREE.CylinderGeometry(1, 1, 1, 6),
    new THREE.ConeGeometry(1, 0.6, 6),
  ];
  crystalParts[0].translate(0, 0.5, 0);
  crystalParts[1].translate(0, 1.3, 0);
  const crystal = mergeGeometries(crystalParts);
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.12,
    metalness: 0,
    clearcoat: 0.6,
    flatShading: true,
    envMapIntensity: 1.1,
    specularIntensity: 1,
  });
  const random = rand(13);
  const count = 220;
  const mesh = ringOf(crystal, mat, count, (o, i) => {
    const angle = (i / count) * TAU + random() * 0.03;
    const across = (random() - 0.5) * 2;
    polar(o, angle, R + across * 0.055, 0.05 - Math.abs(across) * 0.02);
    o.rotation.z = angle - Math.PI / 2 + across * 0.9 + (random() - 0.5) * 0.5;
    o.rotateX(-0.6 - random() * 0.6);
    const len = 0.035 + Math.pow(random(), 1.5) * 0.07;
    const w = 0.009 + random() * 0.011;
    o.scale.set(w, len, w);
  });
  const color = new THREE.Color();
  for (let i = 0; i < count; i += 1) {
    color.setHSL(
      0.75 + random() * 0.06,
      0.7 + random() * 0.3,
      0.14 + random() * 0.22,
    );
    mesh.setColorAt(i, color);
  }
  scene.add(mesh);
};

export const builders = {
  chain,
  thorns,
  marble,
  gears,
  wheel,
  barbed,
  ivy,
  geode,
};
